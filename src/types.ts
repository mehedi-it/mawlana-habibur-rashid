export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  MEDIA?: R2Bucket;
  ADMIN_PASSWORD_HASH: string;
  SITE_ENV: string;
  FACEBOOK_PAGE_URL?: string;
  FACEBOOK_ID_URL?: string;
  OPENROUTER_MODEL?: string;
}

export interface SiteConfig {
  id: number;
  site_title: string;
  subtitle: string;
  hero_badge: string;
  bio_short: string;
  bio_long: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp: string;
  youtube_url: string;
  facebook_url: string;
  facebook_page_url: string;
  facebook_id_url: string;
  fb_page_width: number;
  fb_page_height: number;
  fb_id_width: number;
  fb_id_height: number;
  fb_rss_feed_url?: string;
  mosque_address: string;
  permanent_address: string;
  primary_color: string;
  accent_color: string;
  bg_color: string;
  hero_image_url: string;
  site_icon_url: string;
  openrouter_api_key: string;
  openrouter_model: string;
  ai_api_base_url: string;
  youtube_channel_input: string;
  youtube_api_key: string;
  updated_at: string;
}

export interface RoleItem {
  id: number;
  title: string;
  organization: string;
  period: string;
  icon: string;
  sort_order: number;
}

export interface EducationItem {
  id: number;
  degree_or_title: string;
  institution: string;
  year_note: string;
  sort_order: number;
}

export interface CategoryItem {
  id: number;
  name_bn: string;
  slug: string;
  description: string;
}

export interface ArticleItem {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  source_url?: string;
  published_at: string;
  is_published: number;
}

export interface MahfilGalleryItem {
  id: number;
  title: string;
  location: string;
  event_date: string;
  image_url: string;
  sort_order: number;
}

export interface VideoItem {
  id: number;
  title: string;
  youtube_id: string;
  category_label: string;
  published_at?: string;
  featured: number;
}

export interface SyncLogItem {
  id: number;
  source_url: string;
  posts_found: number;
  posts_created: number;
  status: string;
  message: string;
  synced_at: string;
}

export interface PageItem {
  id: number;
  slug: string;
  title: string;
  meta_description: string;
  show_roles: number;
  show_about: number;
  show_articles: number;
  show_gallery: number;
  show_videos: number;
  show_invite: number;
  updated_at: string;
}
