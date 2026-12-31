import { Env } from '../types';

export async function saveMediaFile(
  env: Env,
  key: string,
  buffer: ArrayBuffer,
  contentType: string
): Promise<string> {
  if (env.MEDIA) {
    await env.MEDIA.put(key, buffer, {
      httpMetadata: { contentType },
    });
  } else {
    await env.DB.prepare(
      'INSERT OR REPLACE INTO media_files (key, content_type, data) VALUES (?, ?, ?)'
    )
      .bind(key, contentType, new Uint8Array(buffer))
      .run();
  }
  return `/media/${key}`;
}

export async function downloadAndSaveExternalImage(
  env: Env,
  imageUrl: string,
  prefix = 'fb'
): Promise<string> {
  if (!imageUrl || imageUrl.startsWith('/')) return imageUrl || '/assets/scholar-avatar.svg';
  try {
    const resp = await fetch(imageUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Referer: 'https://www.facebook.com/',
      },
    });
    if (!resp.ok) return imageUrl;
    const contentType = resp.headers.get('content-type') || 'image/jpeg';
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
      ? 'webp'
      : contentType.includes('svg')
      ? 'svg'
      : 'jpg';
    const buffer = await resp.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) return imageUrl;
    const key = `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
    return await saveMediaFile(env, key, buffer, contentType);
  } catch {
    return imageUrl;
  }
}
