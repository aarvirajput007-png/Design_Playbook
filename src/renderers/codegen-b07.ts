/**
 * Code generation for batch 07 (media & social views): video player, mini player, stories, feed post,
 * comment thread, reactions, article card, podcast episode, live badge, now playing.
 * Each generator reads the variation spec and returns React + Tailwind, SwiftUI and Jetpack Compose (M3) snippets.
 */
import type { ComponentSpec } from '../types';
import { num, str } from './util';

type Lang = 'react' | 'swiftui' | 'compose';
type Gen = (s: ComponentSpec) => Record<Lang, string>;

const q = (s: string) => JSON.stringify(s);
const pipes = (s: ComponentSpec, k: string) => {
  const raw = str(s, k);
  return raw ? raw.split('|').map((x) => x.trim()) : [];
};
const kind = (s: ComponentSpec, d: string) => str(s, 'kind', d);
const accentOf = (s: ComponentSpec, web = '#3b5bdb') => {
  const k = kind(s, '');
  return str(s, 'accent', k.startsWith('ios') ? '#007aff' : k.startsWith('m3') ? '#6750a4' : web);
};
function swiftColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '.accentColor';
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  return `Color(red: ${r}, green: ${g}, blue: ${b})`;
}
function kColor(hex: string): string {
  const h = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(h)) return 'MaterialTheme.colorScheme.primary';
  return `Color(0xFF${h.toUpperCase()})`;
}
const swiftArr = (a: string[]) => `[${a.map(q).join(', ')}]`;
const kList = (a: string[]) => `listOf(${a.map(q).join(', ')})`;
const or = (a: string[], fallback: string[]) => (a.filter(Boolean).length ? a : fallback);
const glassy = (s: ComponentSpec) => /glass|expressive/.test(kind(s, ''));

/* ---------------- video player ---------------- */
const videoPlayer: Gen = (s) => {
  const accent = accentOf(s, '#ff3b5c');
  const title = str(s, 'title', 'Video');
  const cur = num(s, 'current', 0);
  const dur = num(s, 'duration', 600);
  const chapters = str(s, 'chapters', '0').split(',').map((x) => Number(x.trim()) || 0);
  const titles = or(pipes(s, 'chapterTitles'), ['Intro']);
  return {
    react: `import { useRef, useState } from 'react';

const CHAPTERS = ${JSON.stringify(chapters.map((t, i) => ({ start: t, title: titles[i] ?? `Chapter ${i + 1}` })))};
const fmt = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`;

export function VideoPlayer({ src, captionsSrc }: { src: string; captionsSrc?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(${cur});
  const [dur, setDur] = useState(${dur});
  const [buffered, setBuffered] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cc, setCc] = useState(${str(s, 'captions', 'true') !== 'false'});
  const v = () => ref.current!;
  const toggle = () => (v().paused ? v().play() : v().pause());

  return (
    <figure className="group relative aspect-video overflow-hidden rounded-xl bg-black" aria-label=${q(title)}>
      <video ref={ref} src={src} className="size-full" playsInline
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuffered(b.end(b.length - 1)); }}>
        {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" default={cc} />}
      </video>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-10 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
        <div className="relative h-1 rounded-full bg-white/30">
          <div className="absolute inset-y-0 left-0 rounded-full bg-white/50" style={{ width: \`\${(buffered / dur) * 100}%\` }} />
          <div className="absolute inset-y-0 left-0 rounded-full bg-[${accent}]" style={{ width: \`\${(t / dur) * 100}%\` }} />
          {CHAPTERS.slice(1).map((c) => <span key={c.start} className="absolute inset-y-0 w-0.5 bg-black/60" style={{ left: \`\${(c.start / dur) * 100}%\` }} />)}
          <input type="range" min={0} max={dur} step={0.1} value={t} aria-label="Seek" aria-valuetext={fmt(t)}
            onChange={(e) => (v().currentTime = +e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0" />
        </div>
        <div className="mt-1.5 flex items-center gap-3 text-white">
          <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="size-10">{playing ? '❚❚' : '▶'}</button>
          <span className="text-sm tabular-nums">{fmt(t)} / {fmt(dur)}</span>
          <span className="flex-1 truncate text-sm opacity-80">{[...CHAPTERS].reverse().find((c) => c.start <= t)?.title}</span>
          <button aria-pressed={cc} onClick={() => setCc(!cc)} aria-label="Captions" className="size-10 text-xs font-bold">CC</button>
          <button aria-label="Picture in picture" onClick={() => v().requestPictureInPicture()} className="size-10">⧉</button>
          <button aria-label="Full screen" onClick={() => v().parentElement?.requestFullscreen()} className="size-10">⛶</button>
        </div>
      </div>
    </figure>
  );
}`,
    swiftui: `import SwiftUI
import AVKit

struct LessonPlayer: View {
    @State private var player = AVPlayer(url: URL(string: "https://example.com/video.m3u8")!)
    let chapters: [(title: String, start: Double)] = [${titles.map((t, i) => `(${q(t)}, ${chapters[i] ?? 0})`).join(', ')}]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // System player: scrubber, AirPlay, PiP, captions and full screen come for free
            VideoPlayer(player: player)
                .aspectRatio(16 / 9, contentMode: .fit)
                .onAppear { player.seek(to: CMTime(seconds: ${cur}, preferredTimescale: 600)) }
            Text(${q(title)}).font(.title3.bold())
            List(chapters, id: \\.start) { chapter in
                Button {
                    player.seek(to: CMTime(seconds: chapter.start, preferredTimescale: 600))
                } label: {
                    LabeledContent(chapter.title, value: Duration.seconds(chapter.start).formatted(.time(pattern: .minuteSecond)))
                }
            }
            .listStyle(.insetGrouped)
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun VideoPlayer(uri: String) {
    val context = LocalContext.current
    val player = remember {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(uri))
            prepare()
            seekTo(${cur * 1000}L)
        }
    }
    DisposableEffect(Unit) { onDispose { player.release() } }
    Column {
        AndroidView(
            factory = { PlayerView(it).apply { this.player = player; setShowSubtitleButton(true) } },
            modifier = Modifier.fillMaxWidth().aspectRatio(16f / 9f).clip(RoundedCornerShape(${glassy(s) ? 24 : 0}.dp)),
        )
        Text(${q(title)}, style = MaterialTheme.typography.titleLarge, modifier = Modifier.padding(16.dp))
        ${kList(titles)}.forEachIndexed { i, chapter ->
            ListItem(
                headlineContent = { Text(chapter) },
                leadingContent = { Text("\${i + 1}") },
                modifier = Modifier.clickable { player.seekTo(${kList(chapters.map(String))}[i].toLong() * 1000) },
            )
        }
    }
}`,
  };
};

/* ---------------- mini player ---------------- */
const miniPlayer: Gen = (s) => {
  const accent = accentOf(s, '#1ed760');
  const title = str(s, 'title', 'Track');
  const artist = str(s, 'artist', 'Artist');
  const p = num(s, 'progress', 0.4);
  return {
    react: `export function MiniPlayer({ playing, onToggle, onNext, onExpand }: { playing: boolean; onToggle: () => void; onNext: () => void; onExpand: () => void }) {
  return (
    <div role="region" aria-label="Now playing" className="relative flex h-16 items-center gap-3 ${glassy(s) ? 'mx-4 rounded-full bg-white/60 shadow-lg backdrop-blur-xl backdrop-saturate-150' : 'bg-neutral-900 text-white'} px-3">
      <button onClick={onExpand} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Open full player">
        <img src="/art.jpg" alt="" className="size-11 rounded-md object-cover" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">${title}</span>
          <span className="block truncate text-xs opacity-70">${artist}</span>
        </span>
      </button>
      <button onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-10 place-items-center rounded-full bg-white text-black">{playing ? '❚❚' : '▶'}</button>
      <button onClick={onNext} aria-label="Next track" className="grid size-10 place-items-center">⏭</button>
      <div role="progressbar" aria-valuenow={${Math.round(p * 100)}} aria-valuemin={0} aria-valuemax={100} className="absolute inset-x-0 bottom-0 h-0.5 bg-white/20">
        <div className="h-full bg-[${accent}]" style={{ width: '${Math.round(p * 100)}%' }} />
      </div>
    </div>
  );
}`,
    swiftui: `struct LibraryTabs: View {
    @State private var isPlaying = true
    @State private var showPlayer = false

    var body: some View {
        TabView {
            Tab("Home", systemImage: "house") { Text("Home") }
            Tab("Library", systemImage: "square.stack") { Text("Library") }
            Tab(role: .search) { Text("Search") }
        }
        // iOS 26: accessory floats above the tab bar in Liquid Glass and minimises on scroll
        .tabViewBottomAccessory {
            HStack(spacing: 12) {
                RoundedRectangle(cornerRadius: 8).fill(.orange.gradient).frame(width: 40, height: 40)
                VStack(alignment: .leading) {
                    Text(${q(title)}).font(.subheadline.weight(.semibold))
                    Text(${q(artist)}).font(.footnote).foregroundStyle(.secondary)
                }
                Spacer()
                Button(isPlaying ? "Pause" : "Play", systemImage: isPlaying ? "pause.fill" : "play.fill") { isPlaying.toggle() }
                Button("Next", systemImage: "forward.fill") {}
            }
            .labelStyle(.iconOnly)
            .padding(.horizontal)
            .contentShape(.rect)
            .onTapGesture { showPlayer = true }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun MiniPlayer(playing: Boolean, onToggle: () -> Unit, onNext: () -> Unit, onExpand: () -> Unit) {
    Surface(
        onClick = onExpand,
        shape = RoundedCornerShape(${glassy(s) ? 28 : 0}.dp),
        color = MaterialTheme.colorScheme.${glassy(s) ? 'secondaryContainer' : 'surfaceContainerHigh'},
        modifier = Modifier.fillMaxWidth()${glassy(s) ? '.padding(horizontal = 12.dp)' : ''},
    ) {
        Column {
            LinearProgressIndicator(progress = { ${p}f }, color = ${kColor(accent)}, modifier = Modifier.fillMaxWidth().height(2.dp))
            Row(Modifier.height(64.dp).padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(${kColor(accent)}))
                Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
                    Text(${q(title)}, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(${q(artist)}, style = MaterialTheme.typography.bodySmall, maxLines = 1)
                }
                IconButton(onClick = onToggle) { Icon(if (playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, if (playing) "Pause" else "Play") }
                IconButton(onClick = onNext) { Icon(Icons.Filled.SkipNext, "Next") }
            }
        }
    }
}`,
  };
};

/* ---------------- stories ---------------- */
const stories: Gen = (s) => {
  const accent = accentOf(s, '#e1306c');
  const names = or(pipes(s, 'names'), [str(s, 'author', 'maya')]);
  const seen = str(s, 'seen').split(',').filter(Boolean).map(Number);
  const segs = num(s, 'segments', 4);
  const cur = num(s, 'current', 0);
  return {
    react: `const STORIES = ${JSON.stringify(names.map((n, i) => ({ name: n, seen: seen.includes(i) })))};

export function StoryRings({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <ul className="flex gap-3 overflow-x-auto px-4 py-3" aria-label="Stories">
      {STORIES.map((s, i) => (
        <li key={s.name}>
          <button onClick={() => onOpen(i)} aria-label={\`\${s.name}'s story\${s.seen ? ', seen' : ', new'}\`} className="flex w-[72px] flex-col items-center gap-1">
            <span className={\`rounded-full p-[2.5px] \${s.seen ? 'bg-neutral-300' : 'bg-[conic-gradient(from_210deg,#f9ce34,${accent},#6228d7,#f9ce34)]'}\`}>
              <span className="block rounded-full bg-white p-[3px]">
                <img src={\`/avatars/\${i}.jpg\`} alt="" className="size-14 rounded-full object-cover" />
              </span>
            </span>
            <span className="w-full truncate text-xs">{s.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function StoryProgress({ count = ${segs}, current = ${cur}, progress }: { count?: number; current?: number; progress: number }) {
  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: \`repeat(\${count}, minmax(0, 1fr))\` }} role="progressbar" aria-valuenow={current + 1} aria-valuemax={count}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-0.5 overflow-hidden rounded-full bg-white/35">
          <span className="block h-full bg-white" style={{ width: i < current ? '100%' : i === current ? \`\${progress * 100}%\` : 0 }} />
        </span>
      ))}
    </div>
  );
}`,
    swiftui: `struct StoryRings: View {
    let stories: [(name: String, seen: Bool)] = [${names.map((n, i) => `(${q(n)}, ${seen.includes(i)})`).join(', ')}]

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 12) {
                ForEach(stories, id: \\.name) { story in
                    VStack(spacing: 4) {
                        Circle()
                            .fill(.gray.opacity(0.3))
                            .padding(4)
                            .overlay(
                                Circle().strokeBorder(
                                    story.seen
                                        ? AnyShapeStyle(Color.secondary.opacity(0.4))
                                        : AnyShapeStyle(AngularGradient(colors: [.yellow, ${swiftColor(accent)}, .purple, .yellow], center: .center)),
                                    lineWidth: story.seen ? 1.5 : 2.5)
                            )
                            .frame(width: 68, height: 68)
                        Text(story.name).font(.caption).lineLimit(1)
                    }
                    .frame(width: 72)
                    .accessibilityElement(children: .combine)
                    .accessibilityHint(story.seen ? "Seen" : "New story")
                }
            }
            .padding(.horizontal)
        }
    }
}`,
    compose: `@Composable
fun StoryRings(onOpen: (Int) -> Unit) {
    val stories = ${kList(names)}
    val seen = setOf(${seen.join(', ')})
    val ring = Brush.sweepGradient(listOf(Color(0xFFF9CE34), ${kColor(accent)}, Color(0xFF6228D7), Color(0xFFF9CE34)))
    LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        itemsIndexed(stories) { i, name ->
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.width(72.dp).clickable(onClickLabel = "Open story") { onOpen(i) },
            ) {
                Box(
                    Modifier.size(66.dp)
                        .border(if (i in seen) 1.5.dp else 2.5.dp, if (i in seen) SolidColor(MaterialTheme.colorScheme.outlineVariant) else ring, ${glassy(s) ? 'MaterialShapes.Cookie9Sided.toShape()' : 'CircleShape'})
                        .padding(5.dp)
                        .clip(${glassy(s) ? 'MaterialShapes.Cookie9Sided.toShape()' : 'CircleShape'})
                        .background(MaterialTheme.colorScheme.primaryContainer),
                )
                Text(name, style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}`,
  };
};

/* ---------------- feed post ---------------- */
const feedPost: Gen = (s) => {
  const accent = accentOf(s, '#0a66c2');
  const author = str(s, 'author', 'Author');
  const handle = str(s, 'handle', author.toLowerCase().replace(/\s+/g, '.'));
  const text = str(s, 'text', str(s, 'headline', ''));
  const time = str(s, 'time', 'now');
  const likes = str(s, 'likes', '0');
  const comments = str(s, 'comments', '0');
  return {
    react: `import { useState } from 'react';

export function FeedPost() {
  const [liked, setLiked] = useState(${str(s, 'liked', 'false') === 'true'});
  const [saved, setSaved] = useState(${str(s, 'saved', 'false') === 'true'});
  return (
    <article aria-labelledby="post-author" className="overflow-hidden rounded-xl bg-white ring-1 ring-[#eaecf0]">
      <header className="flex items-center gap-3 p-4">
        <img src="/avatar.jpg" alt="" className="size-11 rounded-full" />
        <div className="min-w-0 flex-1">
          <p id="post-author" className="font-semibold text-[#101828]">${author}</p>
          <p className="text-sm text-[#667085]">@${handle} · <time>${time}</time></p>
        </div>
        <button aria-label="More options" className="size-9 rounded-full hover:bg-[#f2f4f7]">⋯</button>
      </header>
      <p className="px-4 pb-3 text-[15px] leading-relaxed text-[#101828]">${text}</p>
      <img src="/post.jpg" alt="" className="aspect-video w-full object-cover" />
      <footer className="flex items-center gap-1 p-2 text-sm text-[#667085]">
        <button aria-pressed={liked} onClick={() => setLiked(!liked)} className="flex h-10 items-center gap-1.5 rounded-lg px-3 aria-pressed:text-[${accent}]">
          {liked ? '♥' : '♡'} <span>${likes}</span><span className="sr-only">likes</span>
        </button>
        <button className="flex h-10 items-center gap-1.5 rounded-lg px-3">💬 <span>${comments}</span><span className="sr-only">comments</span></button>
        <button className="flex h-10 items-center gap-1.5 rounded-lg px-3">↗ Share</button>
        <button aria-pressed={saved} aria-label="Save" onClick={() => setSaved(!saved)} className="ml-auto h-10 rounded-lg px-3 aria-pressed:text-[${accent}]">🔖</button>
      </footer>
    </article>
  );
}`,
    swiftui: `struct FeedPost: View {
    @State private var liked = ${str(s, 'liked', 'false') === 'true'}
    @State private var saved = ${str(s, 'saved', 'false') === 'true'}

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Circle().fill(.purple.gradient).frame(width: 36, height: 36)
                VStack(alignment: .leading) {
                    Text(${q(handle)}).font(.subheadline.weight(.semibold))
                    Text(${q(time)}).font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Menu { Button("Report", systemImage: "flag") {} } label: { Image(systemName: "ellipsis") }
            }
            Rectangle().fill(.teal.gradient).aspectRatio(1, contentMode: .fit)
            HStack(spacing: 16) {
                Button { liked.toggle() } label: { Label(${q(likes)}, systemImage: liked ? "heart.fill" : "heart") }
                    .tint(liked ? .red : .primary)
                    .sensoryFeedback(.impact, trigger: liked)
                Label(${q(comments)}, systemImage: "bubble.right")
                Image(systemName: "paperplane")
                Spacer()
                Button { saved.toggle() } label: { Image(systemName: saved ? "bookmark.fill" : "bookmark") }
                    .accessibilityLabel("Save")
            }
            .font(.subheadline.weight(.semibold))
            Text(${q(text)}).font(.subheadline)
        }
        .padding(.horizontal, 12)
    }
}`,
    compose: `@Composable
fun FeedPost() {
    var liked by rememberSaveable { mutableStateOf(${str(s, 'liked', 'false') === 'true'}) }
    var saved by rememberSaveable { mutableStateOf(${str(s, 'saved', 'false') === 'true'}) }
    ${glassy(s) ? 'Card(shape = RoundedCornerShape(32.dp))' : 'ElevatedCard'} {
        ListItem(
            headlineContent = { Text(${q(author)}) },
            supportingContent = { Text("@${handle} · ${time}") },
            leadingContent = { Box(Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer)) },
            trailingContent = { IconButton(onClick = {}) { Icon(Icons.Filled.MoreVert, "More options") } },
        )
        Text(${q(text)}, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.padding(horizontal = 16.dp))
        Box(Modifier.fillMaxWidth().aspectRatio(16f / 9f).padding(top = 12.dp).background(MaterialTheme.colorScheme.tertiaryContainer))
        Row(Modifier.padding(8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilledTonalIconToggleButton(checked = liked, onCheckedChange = { liked = it }) {
                Icon(if (liked) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder, "Like, ${likes}", tint = if (liked) ${kColor(accent)} else LocalContentColor.current)
            }
            TextButton(onClick = {}) { Text("${comments} comments") }
            Spacer(Modifier.weight(1f))
            IconToggleButton(checked = saved, onCheckedChange = { saved = it }) {
                Icon(if (saved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder, "Save")
            }
        }
    }
}`,
  };
};

/* ---------------- comment thread ---------------- */
const commentThread: Gen = (s) => {
  const accent = accentOf(s, '#7f56d9');
  const raw = pipes(s, 'comments').map((c) => c.split('~').map((x) => x.trim()));
  const cs = (raw.length ? raw : [['Alex', 'Great post!', '1h', '3', '0', '']]).map(([name = '', text = '', time = '', likes = '', depth = '0', flags = '']) => ({ name, text, time, likes, depth: Number(depth) || 0, author: flags.includes('author'), pinned: flags.includes('pinned'), more: Number((flags.match(/more=(\d+)/) ?? ['', '0'])[1]) }));
  const authorLabel = str(s, 'authorLabel', 'Author');
  return {
    react: `type Comment = { name: string; text: string; time: string; likes: string; depth: number; author: boolean; pinned: boolean; more: number };
const COMMENTS: Comment[] = ${JSON.stringify(cs)};

export function CommentThread({ onLoadReplies }: { onLoadReplies: (index: number) => void }) {
  return (
    <section aria-label="Comments" className="flex flex-col gap-4">
      {COMMENTS.map((c, i) => (
        <article key={i} className="flex gap-2.5" style={{ paddingLeft: c.depth * 42 }} aria-level={c.depth + 1} role="comment">
          <img src={\`/avatars/\${i}.jpg\`} alt="" className={c.depth ? 'size-7 rounded-full' : 'size-8 rounded-full'} />
          <div className="min-w-0 flex-1">
            {c.pinned && <p className="text-xs text-[#667085]">📌 Pinned</p>}
            <p className="flex items-center gap-1.5 text-sm">
              <span className="font-semibold text-[#101828]">{c.name}</span>
              {c.author && <span className="rounded-full bg-[${accent}]/10 px-1.5 text-[11px] font-semibold text-[${accent}]">${authorLabel}</span>}
              <time className="text-[#667085]">{c.time}</time>
            </p>
            <p className="text-sm leading-relaxed text-[#344054]">{c.text}</p>
            <div className="mt-1 flex gap-3 text-[13px] font-medium text-[#667085]">
              <button aria-label={\`Like, \${c.likes}\`}>👍 {c.likes}</button>
              <button>Reply</button>
            </div>
            {c.more > 0 && (
              <button onClick={() => onLoadReplies(i)} className="mt-1 text-[13px] font-semibold text-[${accent}]">
                View {c.more} more replies
              </button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}`,
    swiftui: `struct Comment: Identifiable {
    let id = UUID()
    let name, text, time, likes: String
    let depth: Int
    var isAuthor = false, isPinned = false, moreReplies = 0
}

struct CommentThread: View {
    let comments: [Comment] = [
${cs.map((c) => `        Comment(name: ${q(c.name)}, text: ${q(c.text)}, time: ${q(c.time)}, likes: ${q(c.likes)}, depth: ${c.depth}, isAuthor: ${c.author}, isPinned: ${c.pinned}, moreReplies: ${c.more}),`).join('\n')}
    ]

    var body: some View {
        List(comments) { c in
            HStack(alignment: .top, spacing: 10) {
                Circle().fill(.blue.gradient).frame(width: c.depth > 0 ? 26 : 34)
                VStack(alignment: .leading, spacing: 3) {
                    if c.isPinned { Label("Pinned", systemImage: "pin.fill").font(.caption).foregroundStyle(.secondary) }
                    HStack(spacing: 6) {
                        Text(c.name).font(.footnote.weight(.semibold))
                        if c.isAuthor { Text(${q(authorLabel)}).font(.caption2.weight(.semibold)).padding(.horizontal, 6).background(.tint.opacity(0.12), in: .capsule) }
                        Text(c.time).font(.footnote).foregroundStyle(.secondary)
                    }
                    Text(c.text)
                    if c.moreReplies > 0 { Button("View \\(c.moreReplies) more replies") {}.font(.footnote.weight(.semibold)) }
                }
                Spacer()
                VStack { Image(systemName: "heart"); Text(c.likes).font(.caption) }.foregroundStyle(.secondary)
            }
            .padding(.leading, CGFloat(c.depth) * 44)
            .listRowSeparator(.hidden)
        }
        .listStyle(.plain)
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `data class Comment(val name: String, val text: String, val time: String, val likes: String, val depth: Int, val author: Boolean, val pinned: Boolean, val more: Int)

@Composable
fun CommentThread(onLoadReplies: (Int) -> Unit) {
    val comments = listOf(
${cs.map((c) => `        Comment(${q(c.name)}, ${q(c.text)}, ${q(c.time)}, ${q(c.likes)}, ${c.depth}, ${c.author}, ${c.pinned}, ${c.more}),`).join('\n')}
    )
    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp), contentPadding = PaddingValues(16.dp)) {
        itemsIndexed(comments) { i, c ->
            Row(Modifier.padding(start = (c.depth * 44).dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(if (c.depth > 0) 28.dp else 36.dp).clip(CircleShape).background(MaterialTheme.colorScheme.secondaryContainer))
                Column(
                    Modifier.weight(1f)${glassy(s) ? '.background(MaterialTheme.colorScheme.surfaceContainer, RoundedCornerShape(20.dp)).padding(12.dp)' : ''},
                ) {
                    if (c.pinned) Text("Pinned", style = MaterialTheme.typography.labelSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(c.name, style = MaterialTheme.typography.titleSmall)
                        if (c.author) AssistChip(onClick = {}, label = { Text(${q(authorLabel)}) })
                        Text(c.time, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(c.text, style = MaterialTheme.typography.bodyMedium)
                    if (c.more > 0) FilledTonalButton(onClick = { onLoadReplies(i) }) { Text("\${c.more} more replies", color = ${kColor(accent)}) }
                }
            }
        }
    }
}`,
  };
};

/* ---------------- reactions ---------------- */
const reactions: Gen = (s) => {
  const accent = accentOf(s, '#1264a3');
  const emojis = or(pipes(s, 'emojis'), ['👍', '❤️', '🎉']);
  const counts = pipes(s, 'counts');
  const mine = str(s, 'mine', str(s, 'selected', '')).split(',').filter(Boolean).map(Number);
  const data = emojis.map((e, i) => ({ emoji: e, count: Number(counts[i]) || 0, mine: mine.includes(i) }));
  return {
    react: `import { useState } from 'react';

type Reaction = { emoji: string; count: number; mine: boolean };

export function Reactions({ onPick }: { onPick: () => void }) {
  const [items, setItems] = useState<Reaction[]>(${JSON.stringify(data)});
  const toggle = (i: number) =>
    setItems((xs) => xs.map((r, j) => (j === i ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) } : r)));
  return (
    <div role="group" aria-label="Reactions" className="flex flex-wrap gap-1">
      {items.map((r, i) => (
        <button key={r.emoji} aria-pressed={r.mine} onClick={() => toggle(i)} aria-label={\`\${r.emoji} \${r.count} reactions\${r.mine ? ', including you' : ''}\`}
          className="flex h-6 items-center gap-1 rounded-full bg-[#f2f4f7] px-2 text-xs font-semibold ring-1 ring-transparent aria-pressed:bg-[${accent}]/10 aria-pressed:text-[${accent}] aria-pressed:ring-[${accent}]">
          <span className="text-sm">{r.emoji}</span>{r.count > 0 && r.count}
        </button>
      ))}
      <button onClick={onPick} aria-label="Add reaction" aria-haspopup="dialog" className="h-6 rounded-full bg-[#f2f4f7] px-2">☺+</button>
    </div>
  );
}`,
    swiftui: `struct ReactionBar: View {
    let emojis = ${swiftArr(emojis)}
    @State private var selected: String? = ${mine.length ? q(emojis[mine[0]] ?? emojis[0]) : 'nil'}

    var body: some View {
        // iOS 26 tapback style: a floating Liquid Glass capsule
        GlassEffectContainer {
            HStack(spacing: 2) {
                ForEach(emojis, id: \\.self) { e in
                    Button { selected = selected == e ? nil : e } label: {
                        Text(e).font(.title2).frame(width: 40, height: 40)
                            .background(selected == e ? AnyShapeStyle(${swiftColor(accent)}) : AnyShapeStyle(.clear), in: .circle)
                    }
                    .accessibilityAddTraits(selected == e ? .isSelected : [])
                }
                Button("More reactions", systemImage: "face.smiling") {}.labelStyle(.iconOnly).frame(width: 40, height: 40)
            }
            .padding(5)
            .glassEffect(.regular.interactive(), in: .capsule)
        }
        .sensoryFeedback(.selection, trigger: selected)
    }
}`,
    compose: `@Composable
fun ReactionChips() {
    val reactions = remember { mutableStateListOf(${data.map((d) => `Triple(${q(d.emoji)}, ${d.count}, ${d.mine})`).join(', ')}) }
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        reactions.forEachIndexed { i, (emoji, count, mine) ->
            FilterChip(
                selected = mine,
                onClick = { reactions[i] = Triple(emoji, count + if (mine) -1 else 1, !mine) },
                label = { Text("$emoji  $count") },
                shape = ${glassy(s) ? 'if (mine) RoundedCornerShape(16.dp) else CircleShape' : 'RoundedCornerShape(8.dp)'},
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = ${kColor(accent)}.copy(alpha = 0.16f)),
            )
        }
        AssistChip(onClick = {}, label = { Text("Add") }, leadingIcon = { Icon(Icons.Outlined.AddReaction, contentDescription = null) })
    }
}`,
  };
};

/* ---------------- article card ---------------- */
const articleCard: Gen = (s) => {
  const accent = accentOf(s, '#e8590c');
  const title = str(s, 'title', pipes(s, 'titles')[0] ?? 'Article');
  const cat = str(s, 'category', pipes(s, 'categories')[0] ?? 'Story');
  const excerpt = str(s, 'excerpt', '');
  const author = str(s, 'author', 'Staff');
  const read = str(s, 'readTime', pipes(s, 'times')[0] ?? '5 min');
  const date = str(s, 'date', 'Today');
  const big = /editorial|expressive/.test(kind(s, ''));
  return {
    react: `export function ArticleCard({ href = '/articles/1' }: { href?: string }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-[#eaecf0] transition hover:shadow-lg">
      <img src="/hero.jpg" alt="" className="aspect-[16/9] w-full object-cover" />
      <div className="flex flex-col gap-2.5 p-5">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-[${accent}]">${cat}</p>
        <h3 className="${big ? 'font-serif text-4xl font-bold leading-none tracking-tight' : 'text-xl font-bold leading-snug'} text-[#101828]">
          <a href={href} className="after:absolute after:inset-0 focus-visible:outline-none">${title}</a>
        </h3>
        ${excerpt ? `<p className="line-clamp-2 text-[15px] leading-relaxed text-[#667085]">${excerpt}</p>` : ''}
        <p className="mt-1 text-sm text-[#667085]"><span className="font-semibold text-[#101828]">${author}</span> · ${date} · ${read}</p>
      </div>
      <button aria-label="Save article" className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/80 backdrop-blur">🔖</button>
    </article>
  );
}`,
    swiftui: `struct ArticleCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Rectangle().fill(.orange.gradient).aspectRatio(16 / 10, contentMode: .fit)
                .clipShape(.rect(cornerRadius: 14))
            Text(${q(cat)}.uppercased()).font(.caption.weight(.bold)).foregroundStyle(${swiftColor(accent)})
            Text(${q(title)}).font(${big ? '.system(.largeTitle, design: .serif, weight: .bold)' : '.title3.bold()'})
            ${excerpt ? `Text(${q(excerpt)}).font(.subheadline).foregroundStyle(.secondary).lineLimit(2)` : 'EmptyView()'}
            Text("${author} · ${read}").font(.footnote).foregroundStyle(.secondary)
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isLink)
    }
}`,
    compose: `@Composable
fun ArticleCard(onOpen: () -> Unit) {
    Card(
        onClick = onOpen,
        shape = RoundedCornerShape(${big ? 32 : 12}.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.${big ? 'primaryContainer' : 'surfaceContainerHighest'}),
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(2f).background(${kColor(accent)}.copy(alpha = 0.3f)))
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(${q(cat.toUpperCase())}, style = MaterialTheme.typography.labelMedium, color = ${kColor(accent)})
            Text(${q(title)}, style = MaterialTheme.typography.${big ? 'displaySmall' : 'titleLarge'})
            ${excerpt ? `Text(${q(excerpt)}, style = MaterialTheme.typography.bodyMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)` : ''}
            Text("${author} · ${read}", style = MaterialTheme.typography.bodySmall)
        }
    }
}`,
  };
};

/* ---------------- podcast episode ---------------- */
const podcastRow: Gen = (s) => {
  const accent = accentOf(s, '#7a5af8');
  const eps = pipes(s, 'episodes').map((e) => e.split('~').map((x) => x.trim()));
  const [date = 'Today', title = 'Episode', , dur = '30', p = '0', state = ''] = eps[0] ?? [];
  const minutes = Number(dur) || 30;
  const prog = Number(p) || 0;
  return {
    react: `type EpisodeState = 'new' | 'played' | 'downloaded' | 'downloading' | 'playing' | '';

export function EpisodeRow({ date = ${q(date)}, title = ${q(title)}, minutes = ${minutes}, progress = ${prog}, state = ${q(state)} as EpisodeState, onPlay, onDownload }: {
  date?: string; title?: string; minutes?: number; progress?: number; state?: EpisodeState; onPlay: () => void; onDownload: () => void;
}) {
  const played = state === 'played';
  const left = played ? 'Played' : progress > 0 ? \`\${Math.round(minutes * (1 - progress))} min left\` : \`\${minutes} min\`;
  return (
    <li className="flex items-center gap-3.5 border-b border-[#eaecf0] px-4 py-3">
      <img src="/show.jpg" alt="" className={\`size-14 rounded-lg \${played ? 'opacity-60' : ''}\`} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-xs font-medium text-[#667085]">
          {state === 'new' && <span className="size-2 rounded-full bg-[${accent}]" aria-label="New" />}{date}
        </p>
        <p className={\`truncate font-semibold \${played ? 'text-[#667085]' : 'text-[#101828]'}\`}>{title}</p>
        <div className="mt-1 flex items-center gap-2 text-xs text-[#667085]">
          {progress > 0 && !played && (
            <span role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} className="h-1 w-20 rounded-full bg-[#eaecf0]">
              <span className="block h-full rounded-full bg-[${accent}]" style={{ width: \`\${progress * 100}%\` }} />
            </span>
          )}
          {left}
        </div>
      </div>
      <button onClick={onDownload} aria-label={state === 'downloaded' ? 'Downloaded' : 'Download episode'} className="size-9">⬇</button>
      <button onClick={onPlay} aria-label={\`Play \${title}\`} className="grid size-10 place-items-center rounded-full bg-[${accent}] text-white">▶</button>
    </li>
  );
}`,
    swiftui: `struct EpisodeRow: View {
    let date = ${q(date)}, title = ${q(title)}
    let minutes = ${minutes}
    let progress = ${prog}
    let isPlayed = ${state === 'played'}

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(date.uppercased()).font(.caption.weight(.semibold)).foregroundStyle(.secondary)
            Text(title).font(.headline).foregroundStyle(isPlayed ? .secondary : .primary)
            HStack {
                Button {} label: {
                    HStack(spacing: 6) {
                        Image(systemName: isPlayed ? "arrow.counterclockwise" : "play.fill")
                        if progress > 0 && !isPlayed { ProgressView(value: progress).frame(width: 28) }
                        Text(isPlayed ? "Played" : progress > 0 ? "\\(Int(Double(minutes) * (1 - progress))) min left" : "\\(minutes) min")
                    }
                    .font(.footnote.weight(.semibold))
                }
                .buttonStyle(.bordered)
                .buttonBorderShape(.capsule)
                Spacer()
                Menu("More", systemImage: "ellipsis") {
                    Button("Download", systemImage: "arrow.down") {}
                    Button(isPlayed ? "Mark as Unplayed" : "Mark as Played", systemImage: "checkmark") {}
                }
                .labelStyle(.iconOnly)
            }
        }
        .tint(${swiftColor(accent)})
    }
}`,
    compose: `@Composable
fun EpisodeRow(onPlay: () -> Unit) {
    val progress = ${prog}f
    val played = ${state === 'played'}
    ListItem(
        overlineContent = { Text(${q(date)}) },
        headlineContent = { Text(${q(title)}, maxLines = 2, overflow = TextOverflow.Ellipsis) },
        supportingContent = { Text(if (played) "Played" else if (progress > 0f) "\${(${minutes} * (1 - progress)).toInt()} min left" else "${minutes} min") },
        leadingContent = { Box(Modifier.size(56.dp).clip(RoundedCornerShape(12.dp)).background(MaterialTheme.colorScheme.tertiaryContainer)) },
        trailingContent = {
            Box(contentAlignment = Alignment.Center) {
                CircularProgressIndicator(progress = { if (played) 1f else progress }, color = ${kColor(accent)}, modifier = Modifier.size(40.dp))
                IconButton(onClick = onPlay) { Icon(if (played) Icons.Filled.Check else Icons.Filled.PlayArrow, "Play ${title.replace(/"/g, '')}") }
            }
        },
    )
}`,
  };
};

/* ---------------- live badge ---------------- */
const liveBadge: Gen = (s) => {
  const red = str(s, 'live', '#e11d48');
  const title = str(s, 'title', 'Live stream');
  const channel = str(s, 'channel', 'Channel');
  const viewers = str(s, 'viewers', '1.2K');
  const countdown = num(s, 'countdown', 3);
  return {
    react: `import { useEffect, useState } from 'react';

export function LiveBadge({ viewers = ${q(viewers)} }: { viewers?: string }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md text-xs font-bold tracking-wide text-white">
      <span className="flex items-center gap-1 bg-[${red}] px-2 py-0.5">
        <span className="size-1.5 animate-pulse rounded-full bg-white motion-reduce:animate-none" aria-hidden />LIVE
      </span>
      <span className="bg-black/60 px-2 py-0.5" aria-label={\`\${viewers} watching\`}>👁 {viewers}</span>
    </span>
  );
}

export function StreamCard() {
  return (
    <a href="#" className="block">
      <div className="relative aspect-video overflow-hidden rounded-xl ring-2 ring-[${red}]">
        <img src="/stream.jpg" alt="" className="size-full object-cover" />
        <span className="absolute left-2.5 top-2.5"><LiveBadge /></span>
      </div>
      <p className="mt-2 truncate font-semibold">${title}</p>
      <p className="text-sm text-[#667085]">${channel}</p>
    </a>
  );
}

/** "Going live in 3…" — announces each tick politely; cancel stays focusable. */
export function GoLiveCountdown({ onLive, onCancel }: { onLive: () => void; onCancel: () => void }) {
  const [n, setN] = useState(${countdown});
  useEffect(() => {
    if (n === 0) { onLive(); return; }
    const id = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(id);
  }, [n, onLive]);
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 text-white">
      <p className="text-sm font-semibold">Going live in</p>
      <p className="grid size-28 place-items-center rounded-full bg-white/15 text-6xl font-bold tabular-nums backdrop-blur-xl">{n}</p>
      <button onClick={onCancel} className="h-10 rounded-full bg-white/15 px-6 font-semibold">Cancel</button>
    </div>
  );
}`,
    swiftui: `struct LiveBadge: View {
    var viewers = ${q(viewers)}

    var body: some View {
        HStack(spacing: 0) {
            Label("LIVE", systemImage: "circle.fill")
                .labelStyle(.titleAndIcon)
                .imageScale(.small)
                .padding(.horizontal, 7).padding(.vertical, 3)
                .background(${swiftColor(red)})
            Label(viewers, systemImage: "eye")
                .padding(.horizontal, 7).padding(.vertical, 3)
                .glassEffect(.regular.tint(.black.opacity(0.3)), in: .rect)
        }
        .font(.caption.weight(.bold))
        .foregroundStyle(.white)
        .clipShape(.rect(cornerRadius: 6))
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Live, \\(viewers) watching")
    }
}

struct GoLiveCountdown: View {
    @State private var count = ${countdown}
    let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(spacing: 12) {
            Text("Going live in").font(.headline)
            Text("\\(count)")
                .font(.system(size: 72, weight: .bold, design: .rounded))
                .contentTransition(.numericText(countsDown: true))
                .frame(width: 150, height: 150)
                .glassEffect(in: .circle)
        }
        .foregroundStyle(.white)
        .sensoryFeedback(.impact, trigger: count)
        .onReceive(timer) { _ in if count > 0 { withAnimation { count -= 1 } } }
    }
}`,
    compose: `@Composable
fun LiveBadge(viewers: String = ${q(viewers)}) {
    Row(
        Modifier.clip(RoundedCornerShape(6.dp)).semantics(mergeDescendants = true) { contentDescription = "Live, $viewers watching" },
    ) {
        Row(Modifier.background(${kColor(red)}).padding(horizontal = 7.dp, vertical = 3.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(6.dp).clip(CircleShape).background(Color.White))
            Spacer(Modifier.width(4.dp))
            Text("LIVE", color = Color.White, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
        }
        Text(viewers, color = Color.White, style = MaterialTheme.typography.labelSmall,
            modifier = Modifier.background(Color.Black.copy(alpha = 0.6f)).padding(horizontal = 7.dp, vertical = 3.dp))
    }
}

@Composable
fun GoLiveCountdown(onLive: () -> Unit) {
    var count by remember { mutableIntStateOf(${countdown}) }
    LaunchedEffect(count) {
        if (count == 0) onLive() else { delay(1000); count-- }
    }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text("Going live in", style = MaterialTheme.typography.titleMedium)
        AnimatedContent(targetState = count, label = "countdown") {
            Text("$it", style = MaterialTheme.typography.displayLarge, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
        }
    }
}`,
  };
};

/* ---------------- now playing ---------------- */
const nowPlaying: Gen = (s) => {
  const title = str(s, 'title', 'Track');
  const artist = str(s, 'artist', 'Artist');
  const cur = num(s, 'current', 60);
  const dur = num(s, 'duration', 200);
  const exp = glassy(s);
  return {
    react: `import { useState } from 'react';

const fmt = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`;

/** Background colours come from the artwork (e.g. sampled with node-vibrant / a canvas average). */
export function NowPlaying({ palette = ['#1e1b4b', '#6d28d9'] }: { palette?: [string, string] }) {
  const [t, setT] = useState(${cur});
  const [playing, setPlaying] = useState(true);
  const dur = ${dur};
  return (
    <section aria-label="Now playing" className="flex flex-col gap-6 rounded-3xl p-6 text-white"
      style={{ background: \`radial-gradient(120% 70% at 20% 0%, \${palette[1]}, transparent 70%), linear-gradient(\${palette[0]}, #0a0a0a)\` }}>
      <img src="/album.jpg" alt="${title} album art" className="aspect-square w-full rounded-xl shadow-2xl" />
      <div>
        <h2 className="text-xl font-bold">${title}</h2>
        <p className="text-white/65">${artist}</p>
      </div>
      <div>
        <input type="range" min={0} max={dur} value={t} onChange={(e) => setT(+e.target.value)} aria-label="Seek" aria-valuetext={fmt(t)} className="w-full accent-white" />
        <div className="flex justify-between text-xs font-semibold text-white/60 tabular-nums"><span>{fmt(t)}</span><span>-{fmt(dur - t)}</span></div>
      </div>
      <div className="flex items-center justify-center gap-12">
        <button aria-label="Previous" className="text-3xl">⏮</button>
        <button aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="${exp ? 'grid size-20 place-items-center rounded-full bg-white/20 backdrop-blur-xl' : ''} text-5xl">{playing ? '⏸' : '▶'}</button>
        <button aria-label="Next" className="text-3xl">⏭</button>
      </div>
      <div className="flex justify-around text-white/80">
        <button aria-label="Lyrics">❝</button><button aria-label="Output device">⌁</button><button aria-label="Queue">☰</button>
      </div>
    </section>
  );
}`,
    swiftui: `struct NowPlayingView: View {
    @State private var position = ${cur}.0
    @State private var isPlaying = true
    let duration = ${dur}.0
    let artColors: [Color] = [.indigo, .purple] // sample from artwork

    var body: some View {
        VStack(spacing: 24) {
            RoundedRectangle(cornerRadius: 12).fill(LinearGradient(colors: artColors, startPoint: .top, endPoint: .bottom))
                .aspectRatio(1, contentMode: .fit)
                .shadow(radius: 24, y: 12)
            VStack(alignment: .leading) {
                Text(${q(title)}).font(.title2.bold())
                Text(${q(artist)}).font(.title3).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            VStack {
                Slider(value: $position, in: 0...duration)
                HStack {
                    Text(Duration.seconds(position).formatted(.time(pattern: .minuteSecond)))
                    Spacer()
                    Text("-" + Duration.seconds(duration - position).formatted(.time(pattern: .minuteSecond)))
                }
                .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
            }
            HStack(spacing: 44) {
                Button("Previous", systemImage: "backward.fill") {}
                Button(isPlaying ? "Pause" : "Play", systemImage: isPlaying ? "pause.fill" : "play.fill") { isPlaying.toggle() }
                    .font(.system(size: 44))${exp ? '\n                    .buttonStyle(.glass)' : ''}
                Button("Next", systemImage: "forward.fill") {}
            }
            .labelStyle(.iconOnly)
            .font(.largeTitle)
            HStack { Image(systemName: "quote.bubble"); Spacer(); AirPlayButton(); Spacer(); Image(systemName: "list.bullet") }
        }
        .padding(30)
        .foregroundStyle(.white)
        .tint(.white)
        .background(LinearGradient(colors: artColors + [.black], startPoint: .top, endPoint: .bottom).ignoresSafeArea())
    }
}

struct AirPlayButton: UIViewRepresentable {
    func makeUIView(context: Context) -> AVRoutePickerView { AVRoutePickerView() }
    func updateUIView(_ uiView: AVRoutePickerView, context: Context) {}
}`,
    compose: `@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun NowPlaying(art: Bitmap) {
    // Material You: derive the scheme from the album art
    val seed = remember(art) { Color(Palette.from(art).generate().getVibrantColor(0xFF6750A4.toInt())) }
    var position by remember { mutableFloatStateOf(${cur}f) }
    var playing by remember { mutableStateOf(true) }
    val duration = ${dur}f
    Column(
        Modifier.fillMaxSize().background(seed.copy(alpha = 0.18f)).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        Image(art.asImageBitmap(), contentDescription = "Album art", modifier = Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(${exp ? 48 : 28}.dp)))
        Text(${q(title)}, style = MaterialTheme.typography.${exp ? 'headlineMedium' : 'titleLarge'})
        Text(${q(artist)}, style = MaterialTheme.typography.bodyLarge)
        ${exp ? `LinearWavyProgressIndicator(progress = { position / duration }, color = seed, modifier = Modifier.fillMaxWidth())` : `Slider(value = position, onValueChange = { position = it }, valueRange = 0f..duration, colors = SliderDefaults.colors(thumbColor = seed, activeTrackColor = seed))`}
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            FilledTonalIconButton(onClick = {}) { Icon(Icons.Filled.SkipPrevious, "Previous") }
            FilledIconButton(
                onClick = { playing = !playing },
                shape = ${exp ? 'RoundedCornerShape(28.dp)' : 'RoundedCornerShape(24.dp)'},
                colors = IconButtonDefaults.filledIconButtonColors(containerColor = seed),
                modifier = Modifier.size(width = ${exp ? 104 : 80}.dp, height = 80.dp),
            ) { Icon(if (playing) Icons.Filled.Pause else Icons.Filled.PlayArrow, if (playing) "Pause" else "Play") }
            FilledTonalIconButton(onClick = {}) { Icon(Icons.Filled.SkipNext, "Next") }
        }
    }
}`,
  };
};

export const CODEGEN_B07: Record<string, Gen> = {
  'video-player': videoPlayer,
  'mini-player': miniPlayer,
  stories,
  'feed-post': feedPost,
  'comment-thread': commentThread,
  reactions,
  'article-card': articleCard,
  'podcast-row': podcastRow,
  'live-badge': liveBadge,
  'now-playing': nowPlaying,
};
