/** Video paints (Figma's video fill): uploading a file and reading what the paint needs from it. */

export const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov';

/** The file goes to the server as it is and is kept once, by content hash, in data/board-assets; the paint holds
 *  its URL, never the bytes. Returns the URL with the video's pixel size and length (seconds). */
export async function uploadVideo(f: File): Promise<{ src: string; w: number; h: number; duration: number }> {
  const r = await fetch('/api/board-assets', { method: 'POST', headers: { 'content-type': f.type || 'application/octet-stream' }, body: f });
  const j = (await r.json().catch(() => ({}))) as { src?: string; error?: string };
  if (!r.ok || !j.src) throw new Error(j.error ?? `Upload failed (${r.status})`);
  const meta = await videoMeta(j.src).catch(() => ({ w: 0, h: 0, duration: 0 }));
  return { src: j.src, ...meta };
}

export function videoMeta(src: string): Promise<{ w: number; h: number; duration: number }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.muted = true;
    v.preload = 'metadata';
    const done = () => (v.removeAttribute('src'), v.load());
    const finish = () => {
      resolve({ w: v.videoWidth || 0, h: v.videoHeight || 0, duration: isFinite(v.duration) ? Math.round(v.duration * 100) / 100 : 0 });
      done();
    };
    v.onloadedmetadata = () => {
      if (isFinite(v.duration)) return finish();
      // a recorded WebM often has no length in its header: seeking past the end makes the browser find it
      v.ontimeupdate = () => ((v.ontimeupdate = null), finish());
      v.currentTime = 1e101;
      setTimeout(finish, 3000);
    };
    v.onerror = () => (reject(new Error('This video can’t be played')), done());
    v.src = src;
  });
}

/** 75.4 → "1:15" */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
