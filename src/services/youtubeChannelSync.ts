import { Env, SiteConfig } from '../types';

interface FetchedVideo {
  youtube_id: string;
  title: string;
  published_at: string;
}

async function resolveChannelId(input: string): Promise<string | null> {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^UC[\w-]{20,}$/.test(trimmed)) return trimmed;

  const directMatch = trimmed.match(/youtube\.com\/channel\/(UC[\w-]{20,})/i);
  if (directMatch) return directMatch[1];

  const url = trimmed.startsWith('http') ? trimmed : `https://www.youtube.com/${trimmed.replace(/^\/+/, '')}`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const metaMatch =
      html.match(/<meta[^>]+itemprop=["']channelId["'][^>]+content=["'](UC[\w-]{20,})["']/i) ||
      html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{20,})["']/i) ||
      html.match(/"channelId"\s*:\s*"(UC[\w-]{20,})"/);
    return metaMatch ? metaMatch[1] : null;
  } catch {
    return null;
  }
}

async function fetchViaYouTubeApi(channelId: string, apiKey: string): Promise<FetchedVideo[]> {
  try {
    const chRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${encodeURIComponent(channelId)}&key=${encodeURIComponent(apiKey)}`
    );
    if (!chRes.ok) return [];
    const chData = (await chRes.json()) as {
      items?: Array<{ contentDetails?: { relatedPlaylists?: { uploads?: string } } }>;
    };
    const uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsId) return [];

    const plRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(uploadsId)}&key=${encodeURIComponent(apiKey)}`
    );
    if (!plRes.ok) return [];
    const plData = (await plRes.json()) as {
      items?: Array<{
        snippet?: {
          title?: string;
          publishedAt?: string;
          resourceId?: { videoId?: string };
        };
      }>;
    };
    return (plData.items || [])
      .map((item) => ({
        youtube_id: item.snippet?.resourceId?.videoId || '',
        title: item.snippet?.title || 'YouTube Video',
        published_at: (item.snippet?.publishedAt || '').slice(0, 10),
      }))
      .filter((v) => Boolean(v.youtube_id));
  } catch {
    return [];
  }
}

async function fetchViaPublicRss(channelId: string): Promise<FetchedVideo[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`);
    if (!res.ok) return [];
    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    return entries
      .map((entry) => {
        const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
        const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
        const pubMatch = entry.match(/<published>([^<]+)<\/published>/);
        return {
          youtube_id: idMatch ? idMatch[1].trim() : '',
          title: titleMatch
            ? titleMatch[1]
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&quot;/g, '"')
                .trim()
            : 'YouTube Video',
          published_at: pubMatch ? pubMatch[1].slice(0, 10) : '',
        };
      })
      .filter((v) => Boolean(v.youtube_id));
  } catch {
    return [];
  }
}

export async function runYouTubeChannelSync(env: Env): Promise<{
  channel_id: string | null;
  fetched: number;
  inserted: number;
}> {
  const config = await env.DB.prepare('SELECT * FROM site_config WHERE id = 1').first<SiteConfig>();
  const channelInput = config?.youtube_channel_input || config?.youtube_url || '';
  const channelId = await resolveChannelId(channelInput);
  if (!channelId) {
    return { channel_id: null, fetched: 0, inserted: 0 };
  }

  let videos: FetchedVideo[] = [];
  if (config?.youtube_api_key) {
    videos = await fetchViaYouTubeApi(channelId, config.youtube_api_key);
  }
  if (videos.length === 0) {
    videos = await fetchViaPublicRss(channelId);
  }

  let inserted = 0;
  for (const v of videos) {
    const exists = await env.DB.prepare('SELECT id FROM videos WHERE youtube_id = ? LIMIT 1')
      .bind(v.youtube_id)
      .first<{ id: number }>();
    if (!exists) {
      await env.DB.prepare(
        'INSERT INTO videos (title, youtube_id, category_label, published_at, featured) VALUES (?, ?, ?, ?, 0)'
      )
        .bind(v.title, v.youtube_id, 'YouTube চ্যানেল', v.published_at)
        .run();
      inserted += 1;
    }
  }

  return { channel_id: channelId, fetched: videos.length, inserted };
}
