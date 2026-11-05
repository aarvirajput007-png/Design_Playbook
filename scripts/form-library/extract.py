#!/usr/bin/env python3
"""
Unpacks the Form handoff bundle (data/form-handoff/FORM-LIBRARY.html, kept out of git) into first-class
assets the app renders natively:

  public/form-library/items/motion/<id>.html       180 standalone, working motion pieces
  public/form-library/items/homepages/<id>.html    120 standalone homepages
  public/form-library/posters/...                  a still per item (SVG for vector pieces, JPEG otherwise)
  public/form-library/lottie/<id>.json             the 120 Atlas animations
  public/form-library/figma/*.svg                  state sheets supplied with Lab and Fundamentals
  public/form-library/shared/<sha1>.<ext>          photos and fonts, shared by hash instead of inlined
  src/form/motion.json, src/form/homepages.json    the indexes the pages read

Each source document carries its own builder for a self-contained item, so this script opens
the documents in headless Chromium and calls those builders rather than re-creating anything.
Run once per handoff:  python3 scripts/form-library/extract.py   (needs the python playwright package)
"""
import base64, gzip, hashlib, http.server, json, os, re, socketserver, threading, urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / 'public/form-library'
ITEMS, POSTERS, SHARED = PUB / 'items', PUB / 'posters', PUB / 'shared'
SRC = ROOT / 'src/form'
import shutil
for d in (ITEMS, POSTERS, SHARED, PUB / 'lottie', PUB / 'figma'):
    shutil.rmtree(d, ignore_errors=True)
for d in (ITEMS / 'motion', ITEMS / 'homepages', POSTERS / 'motion', POSTERS / 'homepages', SHARED, PUB / 'lottie', PUB / 'figma', SRC):
    d.mkdir(parents=True, exist_ok=True)
WORK = Path(os.environ.get('FORM_WORK', '/tmp/form-extract')); WORK.mkdir(exist_ok=True)

# ---------- 1. unpack the five source documents
bundle = (ROOT / 'data/form-handoff/FORM-LIBRARY.html').read_text()
docs = {}
for m in re.finditer(r'<script type="application/octet-stream" data-form-document="([^"]+)">([A-Za-z0-9+/=\s]+)</script>', bundle):
    html = gzip.decompress(base64.b64decode(re.sub(r'\s+', '', m.group(2)))).decode()
    (WORK / f'{m.group(1)}.html').write_text(html); docs[m.group(1)] = html
print('unpacked', {k: len(v) for k, v in docs.items()})

# ---------- 2. shared binary store: data URIs become files, deduplicated by content
EXT = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'font/woff2': 'woff2', 'font/woff': 'woff', 'application/font-woff2': 'woff2', 'image/gif': 'gif'}
def externalize(html: str) -> str:
    def swap(m):
        mime, data = m.group(1), m.group(2)
        if len(data) < 2000: return m.group(0)
        raw = base64.b64decode(data)
        name = hashlib.sha1(raw).hexdigest()[:16] + '.' + EXT.get(mime, 'bin')
        f = SHARED / name
        if not f.exists(): f.write_bytes(raw)
        return f'/form-library/shared/{name}'
    return re.sub(r'data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)', swap, html)

def esc(s): return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;').replace("'", '&#39;')
def json_tag(tag_id, html): return json.loads(re.search(r'<script id="%s" type="application/json">([\s\S]*?)</script>' % tag_id, html).group(1))

motion = []
def uid(collection, id):
    """Ids are unique inside a collection, not across them: a clash gets the collection as prefix."""
    return id if not any(m['id'] == id for m in motion) else f'{collection}-{id}'
with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1200, 'height': 800})
    errs = []; page.on('pageerror', lambda e: errs.append(str(e)))
    def open_doc(name):
        page.goto('file://' + str(WORK / f'{name}.html'), wait_until='load'); page.wait_for_timeout(1200)

    # ---------- 3. Motion objects (40): the page builds its own standalone file and SVG still
    open_doc('objects')
    objects = page.evaluate("() => OBJECTS.map(o => ({...o}))")
    for o in objects:
        html = page.evaluate("id => standaloneCode(id)", o['id'])
        key = uid('objects', o['id'])
        (ITEMS / 'motion' / f"{key}.html").write_text(externalize(html))
        svg = page.evaluate("id => serializeObjectSVG(document.querySelector('.motion-object[data-object=\"'+id+'\"]'))", o['id'])
        (POSTERS / 'motion' / f"{key}.svg").write_text(svg)
        motion.append({'id': key, 'collection': 'objects', 'name': o['name'], 'kind': o['kind'], 'title': o['title'], 'material': o['material'],
                       'hint': o['hint'], 'why': o['why'], 'action': o['action'], 'bg': o.get('background'), 'poster': f"/form-library/posters/motion/{key}.svg",
                       'ratio': 560 / o['height'], 'new': bool(o.get('expanded')), 'exports': ['html', 'svg']})
    print('objects', len(objects))

    # ---------- 4. Motion Atlas (120): Lottie + the Form runtime; player and runtime ship once
    open_doc('atlas')
    (SHARED / 'lottie.min.js').write_text(page.evaluate("() => ATLAS_PLAYER"))
    runtime = page.evaluate("() => FORM_MOTION_RUNTIME")
    assert 'bindFormGesture' in runtime, 'runtime is missing the gesture binder'
    (SHARED / 'motion-runtime.js').write_text(runtime)
    index = page.evaluate("() => ATLAS_INDEX")
    for meta in index:
        html = page.evaluate("id => makeMotionDocument(ATLAS_INDEX.find(m => m.id === id), ATLAS_INLINE[id], '@@PLAYER@@', '@@RUNTIME@@')", meta['id'])
        html = html.replace('<script>@@PLAYER@@</script>', '<script src="/form-library/shared/lottie.min.js"></script>').replace('<script>@@RUNTIME@@</script>', '<script src="/form-library/shared/motion-runtime.js"></script>')
        assert '@@' not in html
        coll = 'applied' if meta.get('applied') else 'studies'
        key = uid(coll, meta['id'])
        (ITEMS / 'motion' / f"{key}.html").write_text(html)
        (PUB / 'lottie' / f"{key}.json").write_text(json.dumps(page.evaluate("id => ATLAS_INLINE[id]", meta['id']), separators=(',', ':')))
        poster = page.evaluate("id => ATLAS_POSTERS[id]", meta['id'])
        (POSTERS / 'motion' / f"{key}.svg").write_text(urllib.parse.unquote(poster.split(',', 1)[1]))
        w = meta['workflow']
        motion.append({'id': key, 'collection': coll, 'name': meta['name'], 'kind': meta['category'], 'title': w['screen'],
                       'why': meta['why'], 'use': meta['use'], 'avoid': meta['avoid'], 'before': w['before'], 'action': w['action'], 'after': w['after'],
                       'trigger': meta.get('trigger'), 'duration': f"{meta['duration']} ms", 'mode': meta['mode'], 'palette': meta['palette'], 'bg': meta['bg'],
                       'poster': f"/form-library/posters/motion/{key}.svg", 'ratio': 4 / 3, 'lottie': f"/form-library/lottie/{key}.json", 'exports': ['html', 'lottie', 'svg']})
    print('atlas', len(index))

    # ---------- 5. Interaction Lab (12) and Fundamentals (8): markup + css + js, same wrappers as the originals
    lab = json_tag('patterns', docs['interaction-lab'])
    (PUB / 'figma' / 'interaction-lab-state-sheet.svg').write_text(json_tag('figma-data', docs['interaction-lab']))
    for q in lab:
        html = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(q['name']) + ' / Form Motion Lab</title>'
                '<style>html{color-scheme:dark}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:25px;box-sizing:border-box;background:' + q['bg'] + '}' + q['css'] + '</style></head><body>' + q['markup'] + '<script>' + q['js'] + '</script></body></html>')
        key = uid('lab', q['id'])
        (ITEMS / 'motion' / f"{key}.html").write_text(html)
        motion.append({'id': key, 'collection': 'lab', 'name': q['name'], 'kind': q['kind'], 'title': q['tag'], 'why': q['why'], 'use': q['use'], 'trigger': q.get('trigger'),
                       'duration': f"{q['duration']} ms" if q.get('duration') else None, 'figma': q['figma'], 'bg': q['bg'], 'accent': q.get('color'),
                       'poster': f"/form-library/posters/motion/{key}.jpg", 'ratio': 4 / 3, 'exports': ['html']})
    fund = json_tag('motion-data', docs['fundamentals'])
    (PUB / 'figma' / 'fundamentals-state-sheet.svg').write_text(json_tag('figma-data', docs['fundamentals']))
    for q in fund:
        html = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(q['name']) + ' / Form motion</title>'
                '<style>html{color-scheme:light}body{margin:0;min-height:100dvh;padding:30px;box-sizing:border-box;display:grid;place-items:center;background:#eff0e7}' + q['css'] + '</style></head><body>' + q['markup'] + '<script>' + q['js'] + '</script></body></html>')
        key = uid('fundamentals', q['id'])
        (ITEMS / 'motion' / f"{key}.html").write_text(html)
        motion.append({'id': key, 'collection': 'fundamentals', 'name': q['name'], 'kind': q['group'], 'title': q['title'], 'why': q['brief'], 'use': q['use'], 'avoid': q['avoid'],
                       'states': q['states'], 'duration': q['duration'], 'properties': q['properties'], 'figma': q['recipe'], 'bg': '#eff0e7',
                       'poster': f"/form-library/posters/motion/{key}.jpg", 'ratio': 4 / 3, 'exports': ['html']})
    print('lab', len(lab), 'fundamentals', len(fund))

    # ---------- 6. Homepages (120): the gallery builds each page; photos and fonts go to the shared store
    open_doc('gallery')
    g = page.evaluate("""() => ({concepts: ALL_CONCEPTS.map(c => Object.fromEntries(Object.entries(c).filter(([k]) => !['body','css'].includes(k)))),
        styles: DATA.styles, industries: ALL_INDUSTRIES, credits: DATA.credits, fontLicenses: P_FONT_LICENSES})""")
    homepages = []
    for c in g['concepts']:
        html = page.evaluate("id => homepage(ALL_CONCEPTS.find(c => c.id === id))", c['id'])
        html = externalize(html)
        (ITEMS / 'homepages' / f"{c['id']}.html").write_text(html)
        style = next(s for s in g['styles'] if s['id'] == c['style']); ind = next(i for i in g['industries'] if i['id'] == c['industry'])
        vars_ = {k: (re.search(r'--' + k + r':\s*(#[0-9a-fA-F]{3,8})', html) or [None, None])[1] for k in ('paper', 'ink', 'accent')}
        palette = c.get('palette') or [vars_['paper'], vars_['ink'], vars_['accent']]
        homepages.append({'id': c['id'], 'edition': c.get('edition', 'foundations'), 'brand': c.get('brand') or ind.get('brand'), 'style': c['style'], 'industry': c['industry'],
                          'title': c.get('title') or style['line'], 'headline': c.get('headline', '').replace('\n', ' '), 'palette': palette, 'fonts': c.get('fonts') or style['fonts'],
                          'logic': c.get('logic') or style['logic'], 'traits': c.get('traits') or style['traits'], 'composition': c.get('composition'), 'risk': c.get('risk') or style['risk'],
                          'reference': c.get('reference'), 'poster': f"/form-library/posters/homepages/{c['id']}.jpg", 'number': c.get('number')})
    print('homepages', len(homepages), 'page errors', errs[:3])

    # ---------- 7. stills: serve public/ locally and photograph the HTML-only pieces
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT / 'public'), **k)
    srv = socketserver.TCPServer(('127.0.0.1', 0), Quiet); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    shot = browser.new_page(viewport={'width': 1200, 'height': 800}, device_scale_factor=1)
    for h in homepages:
        shot.goto(f'http://127.0.0.1:{port}/form-library/items/homepages/{h["id"]}.html', wait_until='load'); shot.wait_for_timeout(500)
        shot.screenshot(path=str(POSTERS / 'homepages' / f"{h['id']}.jpg"), type='jpeg', quality=82, clip={'x': 0, 'y': 0, 'width': 1200, 'height': 800})
    demo = browser.new_page(viewport={'width': 640, 'height': 480}, device_scale_factor=2)
    for m in motion:
        if m['collection'] in ('lab', 'fundamentals'):
            demo.goto(f'http://127.0.0.1:{port}/form-library/items/motion/{m["id"]}.html', wait_until='load'); demo.wait_for_timeout(600)
            demo.screenshot(path=str(POSTERS / 'motion' / f"{m['id']}.jpg"), type='jpeg', quality=85)
    srv.shutdown(); browser.close()

(SRC / 'motion.json').write_text(json.dumps(motion, indent=1, ensure_ascii=False))
(SRC / 'homepages.json').write_text(json.dumps({'styles': [{k: s[k] for k in ('id', 'name', 'line', 'palette', 'fonts', 'traits', 'logic', 'best', 'risk')} for s in g['styles']],
    'industries': [{k: i.get(k) for k in ('id', 'label', 'short', 'brand')} for i in g['industries']], 'credits': g['credits'], 'fontLicenses': g['fontLicenses'], 'concepts': homepages}, indent=1, ensure_ascii=False))
print('done: motion', len(motion), 'homepages', len(homepages), 'shared files', len(list(SHARED.iterdir())))
