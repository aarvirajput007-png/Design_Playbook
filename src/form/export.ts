/**
 * Exports for the Form pieces. Each item ships as a small HTML file that points at shared
 * scripts, fonts and photos; a copy that leaves the app gets all of that inlined again so
 * the file works on its own, exactly like the original downloads did.
 */
const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

export async function selfContained(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  let html = await res.text();
  for (const m of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]) {
    const js = await (await fetch(m[1])).text();
    html = html.replace(m[0], `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`);
  }
  const refs = [...new Set(html.match(/\/form-library\/shared\/[a-z0-9.-]+/g) ?? [])];
  for (const ref of refs) {
    const data = await readAsDataUrl(await (await fetch(ref)).blob());
    html = html.split(ref).join(data);
  }
  return html;
}

export function downloadText(text: string, name: string, type = 'text/html;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
