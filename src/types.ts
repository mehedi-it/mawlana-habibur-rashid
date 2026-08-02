export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD_HASH: string;
  SITE_ENV: string;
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
  mosque_address: string;
  permanent_address: string;
  primary_color: string;
  accent_color: string;
  bg_color: string;
  hero_image_url: string;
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
  published_at: string;
  is_published: number;
}

export interface MahfilSchedule {
  id: number;
  event_date: string;
  event_time: string;
  title: string;
  location: string;
  district: string;
  organizer: string;
  status: string;
}

export interface VideoItem {
  id: number;
  title: string;
  youtube_id: string;
  category_label: string;
  featured: number;
}

export interface ScholarReview {
  id: number;
  reviewer_name: string;
  reviewer_designation: string;
  institution: string;
  review_text: string;
  status: string;
  created_at: string;
}

export interface InvitationBooking {
  id: number;
  organizer_name: string;
  phone: string;
  proposed_date: string;
  venue: string;
  event_type: string;
  notes: string;
  status: string;
  created_at: string;
}
