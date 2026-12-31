-- Lean, Indexed D1 Schema for Alhaj Mawlana Mohammad Habibur Rashid
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS site_config;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS education;
DROP TABLE IF EXISTS mahfil_gallery;
DROP TABLE IF EXISTS mahfil_schedules;
DROP TABLE IF EXISTS videos;
DROP TABLE IF EXISTS scholar_reviews;
DROP TABLE IF EXISTS invitations;
DROP TABLE IF EXISTS sync_logs;
DROP TABLE IF EXISTS fb_sync_logs;
DROP TABLE IF EXISTS pages;
DROP TABLE IF EXISTS media_files;

CREATE TABLE site_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  site_title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  hero_badge TEXT NOT NULL,
  bio_short TEXT NOT NULL,
  bio_long TEXT NOT NULL,
  phone_primary TEXT NOT NULL,
  phone_secondary TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  facebook_url TEXT NOT NULL,
  facebook_page_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/mawlanahabiburrashid.5',
  facebook_id_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/mawlana.habibur.rashid/',
  fb_page_width INTEGER NOT NULL DEFAULT 0,
  fb_page_height INTEGER NOT NULL DEFAULT 380,
  fb_id_width INTEGER NOT NULL DEFAULT 0,
  fb_id_height INTEGER NOT NULL DEFAULT 380,
  fb_rss_feed_url TEXT NOT NULL DEFAULT '',
  mosque_address TEXT NOT NULL,
  permanent_address TEXT NOT NULL,
  primary_color TEXT NOT NULL DEFAULT '#064e3b',
  accent_color TEXT NOT NULL DEFAULT '#d97706',
  bg_color TEXT NOT NULL DEFAULT '#fcfaf5',
  hero_image_url TEXT NOT NULL,
  site_icon_url TEXT NOT NULL DEFAULT '/assets/site-icon.svg',
  openrouter_api_key TEXT NOT NULL DEFAULT '',
  openrouter_model TEXT NOT NULL DEFAULT 'openrouter/free',
  ai_api_base_url TEXT NOT NULL DEFAULT 'https://openrouter.ai/api/v1/chat/completions',
  youtube_channel_input TEXT NOT NULL DEFAULT 'https://youtube.com/c/MawlanaHabiburRashid',
  youtube_api_key TEXT NOT NULL DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  period TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'mosque',
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  degree_or_title TEXT NOT NULL,
  institution TEXT NOT NULL,
  year_note TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_bn TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  source_url TEXT,
  published_at TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE mahfil_gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  event_date TEXT NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  category_label TEXT NOT NULL,
  published_at TEXT DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE fb_sync_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_url TEXT NOT NULL,
  posts_found INTEGER NOT NULL DEFAULT 0,
  posts_created INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success',
  message TEXT,
  synced_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  show_roles INTEGER NOT NULL DEFAULT 1,
  show_about INTEGER NOT NULL DEFAULT 1,
  show_articles INTEGER NOT NULL DEFAULT 1,
  show_gallery INTEGER NOT NULL DEFAULT 1,
  show_videos INTEGER NOT NULL DEFAULT 1,
  show_invite INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE media_files (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO pages (slug, title, meta_description, show_roles, show_about, show_articles, show_gallery, show_videos, show_invite)
VALUES ('home', 'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদ — অফিসিয়াল ওয়েবসাইট', 'দেশবরেণ্য মুফাচ্ছিরে ক্বোরআন ও ইসলামী চিন্তাবিদ আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদের অফিসিয়াল ওয়েবসাইট।', 1, 1, 1, 1, 1, 1);

-- Indexes for fast D1 reads
CREATE INDEX idx_articles_cat ON articles(category_id, is_published);
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_gallery_order ON mahfil_gallery(sort_order, id);

-- Seed Data
INSERT INTO site_config (
  id, site_title, subtitle, hero_badge, bio_short, bio_long,
  phone_primary, phone_secondary, whatsapp, youtube_url, facebook_url,
  facebook_page_url, facebook_id_url,
  mosque_address, permanent_address, primary_color, accent_color, bg_color,
  hero_image_url, site_icon_url, openrouter_api_key, openrouter_model
) VALUES (
  1,
  'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদ',
  'দেশবরেণ্য মুফাচ্ছিরে ক্বোরআন ও ইসলামী চিন্তাবিদ',
  'খতিব • মুফাসসির • মিডিয়া ব্যক্তিত্ব',
  'চট্টগ্রামের স্বনামধন্য ইসলামী আলোচক, খতিব এবং বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ চট্টগ্রাম মহানগরীর যুগ্ম সম্পাদক। পবিত্র কুরআনের তাফসীর, সীরাতুন্নবী (সা.) এবং ইসলামের সোনালী ইতিহাস নিয়ে নিয়মিত দেশ-বিদেশে আলোচনা ও লেখালেখি করে আসছেন।',
  'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদ চট্টগ্রামের একজন সুপরিচিত আলেমে দ্বীন, বাগ্মী ওয়ায়েজিন ও মিডিয়া ব্যক্তিত্ব। তিনি ১৫ সেপ্টেম্বর ২০০৩ থেকে কর্ণেল হাট, সি.ডি.এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ (আকবরশাহ, চট্টগ্রাম)-এর খতিব হিসেবে দায়িত্ব পালন করছেন। পাশাপাশি তিনি বাংলাদেশ আল-কুরআন গবেষণা পরিষদ (চট্টগ্রাম জেলা)-এর সভাপতি এবং বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ চট্টগ্রাম মহানগরীর জয়েন্ট সেক্রেটারী হিসেবে দ্বীনি খেদমতে নিয়োজিত রয়েছেন। এশিয়ান টিভি, বিজয় টিভি ও বাংলাদেশ টেলিভিশন (বিটিভি)-সহ বিভিন্ন জাতীয় গণমাধ্যমে নিয়মিত ইসলামী আলোচক হিসেবে অংশগ্রহণ করছেন।',
  '+880 1718-006103',
  '+880 1792-408213',
  '+8801718006103',
  'https://youtube.com/c/MawlanaHabiburRashid',
  'https://www.facebook.com/mawlanahabiburrashid.5',
  'https://www.facebook.com/mawlanahabiburrashid.5',
  'https://www.facebook.com/mawlana.habibur.rashid/',
  'কর্ণেল হাট, সি. ডি. এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ, আকবরশাহ্, চট্টগ্রাম।',
  'সিটি গেইট হইতে দক্ষিণ-পশ্চিমে সাবেক মেয়র আলহাজ্ব মনজুরুল আলমের বাড়ী, উত্তর কাট্টলী, ১০নং ওয়ার্ড, আকবরশাহ্, চট্টগ্রাম।',
  '#064e3b',
  '#d97706',
  '#fcfaf5',
  '/assets/scholar-avatar.svg',
  '/assets/site-icon.svg',
  '',
  'openrouter/free'
);

INSERT INTO roles (title, organization, period, icon, sort_order) VALUES
('খতিব', 'কর্ণেল হাট, সি.ডি.এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ, আকবরশাহ্, চট্টগ্রাম', '১৫ সেপ্টেম্বর ২০০৩ - বর্তমান', 'fa-solid fa-mosque', 1),
('সভাপতি', 'বাংলাদেশ আল-কুরআন গবেষণা পরিষদ (চট্টগ্রাম জেলা)', 'বর্তমান দায়িত্বশীল', 'fa-solid fa-book-quran', 2),
('জয়েন্ট সেক্রেটারী (যুগ্ম সম্পাদক)', 'বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ, চট্টগ্রাম মহানগরী', 'বর্তমান দায়িত্বশীল', 'fa-solid fa-users', 3),
('মিডিয়া ব্যক্তিত্ব ও ইসলামী আলোচক', 'এশিয়ান টিভি, বিজয় টিভি ও বিটিভি (BTV)', 'নিয়মিত আলোচক', 'fa-solid fa-tv', 4);

INSERT INTO education (degree_or_title, institution, year_note, sort_order) VALUES
('কামিল (তাফসীর) — প্রথম শ্রেণি (1st Class)', 'বায়তুশ শরফ আদর্শ কামিল মাদরাসা, চট্টগ্রাম', 'পাসের সন: ২০০৪ • প্রথম শ্রেণি (1st Class)', 1),
('কামিল (মাস্টার্স) — প্রথম শ্রেণি (1st Class)', 'বায়তুশ শরফ আদর্শ কামিল মাদরাসা, চট্টগ্রাম', 'পাসের সন: ২০০১ • প্রথম শ্রেণি (1st Class)', 2),
('ফাজিল (স্নাতক) — প্রথম শ্রেণি (1st Class)', 'কাট্টলী জাকেরুল উলুম ফাজিল মাদরাসা, চট্টগ্রাম', 'পাসের সন: ১৯৯৯ • প্রথম শ্রেণি (1st Class)', 3),
('আলিম (উচ্চ মাধ্যমিক) — প্রথম শ্রেণি (1st Class)', 'বাংলাদেশ মাদরাসা শিক্ষা বোর্ড', 'ফলাফল: প্রথম শ্রেণি (1st Class)', 4),
('দাখিল (মাধ্যমিক) — প্রথম শ্রেণি (1st Class)', 'বাংলাদেশ মাদরাসা শিক্ষা বোর্ড', 'ফলাফল: প্রথম শ্রেণি (1st Class)', 5);

INSERT INTO categories (name_bn, slug, description) VALUES
('তাফসীরুল কুরআন', 'tafsir-ul-quran', 'পবিত্র কুরআনের আয়াতের বিষয়ভিত্তিক তাফসীর ও শিক্ষা'),
('সীরাতুন্নবী (সা.)', 'seerat-un-nabi', 'প্রিয় নবী হযরত মুহাম্মদ (সা.)-এর জীবনাদর্শ ও ঐতিহাসিক ঘটনাবলি'),
('ইসলামের সোনালী ইতিহাস', 'islamic-history', 'খিলাফতে রাশেদা, সাহাবায়ে কেরাম ও মুসলিম সভ্যতার ইতিহাস'),
('সমসাময়িক মাসআলা ও সমাজ', 'contemporary-issues', 'পারিবারিক, সামাজিক ও নৈতিক অবক্ষয় রোধে ইসলামের দিকনির্দেশনা'),
('কার্যক্রম ব্লগ', 'activity-blog', 'ফেসবুক ও দৈনন্দিন দ্বীনি কার্যক্রমের নিয়মিত ব্লগ ও আপডেট');

INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, published_at, is_published) VALUES
(3, 'খিলাফতে রাশেদার ন্যায়বিচার ও সুশাসনের সোনালী অধ্যায়', 'khilafat-e-rashida-justice', 'ইসলামের ইতিহাসে খিলাফতে রাশেদার ত্রিশ বছর মানব ইতিহাসের শ্রেষ্ঠ কল্যাণরাষ্ট্রের অনন্য দৃষ্টান্ত।', 'পবিত্র কুরআন ও সুন্নাহর আলোকে পরিচালিত খিলাফতে রাশেদা পৃথিবীকে দেখিয়েছে কীভাবে শাসক জনগণের সেবক হয়ে ওঠেন। হযরত আবু বকর (রা.) ও হযরত উমর (রা.)-এর শাসনামলে রাষ্ট্রীয় কোষাগার বা বায়তুল মালের প্রতিটি পয়সার হিসাব জনগণের সামনে উন্মুক্ত ছিল। চট্টগ্রামের বিভিন্ন তাফসীর মাহফিলে আমরা বারবার স্মরণ করিয়ে দিই—সোনালী ইতিহাস কেবল গল্প নয়, বরং বর্তমান সমাজ বিনির্মাণের পাথেয়।', 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=80', '২০২৬-১২-১০', 1),
(2, 'মদীনা সনদ: বিশ্ব ইতিহাসের প্রথম লিখিত সংবিধান ও সাম্প্রদায়িক সম্প্রীতি', 'madinah-charter-harmony', 'রাসূলুল্লাহ (সা.) মদীনায় হিজরতের পর সকল ধর্ম ও গোত্রের মানুষের অধিকার নিশ্চিত করে ঐতিহাসিক মদীনা সনদ প্রণয়ন করেন।', 'মদীনা সনদ কেবল একটি রাজনৈতিক চুক্তি ছিল না; এটি ছিল বহুধর্মীয় সমাজে শান্তিপূর্ণ সহাবস্থানের চিরন্তন দলিল। এতে মুসলিম, ইহুদি ও অন্যান্য গোত্রের নাগরিক অধিকার, জানমালের নিরাপত্তা এবং পারস্পরিক সহযোগিতার নীতিমালা সুস্পষ্টভাবে লিপিবদ্ধ ছিল।', 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80', '২০২৬-১২-০৪', 1),
(1, 'সূরা হুজুরাতের আলোকে সামাজিক শিষ্টাচার ও গীবত বর্জন', 'surah-hujurat-social-ethics', 'একটি আদর্শ সমাজ গঠনে পারস্পরিক সম্মানবোধ, সত্য যাচাই এবং গীবত থেকে বেঁচে থাকার কুরআনিক নির্দেশনা।', 'সূরা হুজুরাতে আল্লাহ তাআলা মুমিনদের সামাজিক জীবনের মৌলিক নীতিমালা ঘোষণা করেছেন। কোনো সংবাদ যাচাই না করে প্রচার না করা, কাউকে উপহাস না করা এবং অনুমান থেকে দূরে থাকা ঈমানের অপরিহার্য দাবি।', 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=80', '২০২৬-১১-২৫', 1),
(3, 'বাংলার বুকে ইসলামের আগমন ও চট্টগ্রামের ঐতিহাসিক ভূমিকা', 'islam-in-chattogram-history', 'বারো আউলিয়ার পুণ্যভূমি চট্টগ্রামের বন্দর নগরী কীভাবে দক্ষিণ-পূর্ব এশিয়ায় ইসলাম প্রচারের কেন্দ্রবিন্দু হয়েছিল।', 'আরব বণিক ও সুফি সাধকদের পদচারণায় ধন্য চট্টগ্রাম প্রাচীনকাল থেকেই ইসলামী জ্ঞান-বিজ্ঞান ও দাওয়াতের প্রাণকেন্দ্র। আন্দরকিল্লা শাহী জামে মসজিদ থেকে শুরু করে বর্তমানের অসংখ্য মাদরাসা ও খানকাহ এই ঐতিহ্যের ধারক।', 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=900&q=80', '২০২৬-১১-১৮', 1);

INSERT INTO mahfil_gallery (title, location, event_date, image_url, sort_order) VALUES
('বার্ষিক তাফসীরুল কুরআন মহাসম্মেলন', 'কর্ণেল হাট জামে মসজিদ, চট্টগ্রাম', '২০২৬-১২-১০', 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=800&q=80', 1),
('সীরাতুন্নবী (সা.) বিশেষ আলোচনা সভা', 'উত্তর কাট্টলী, আকবরশাহ্', '২০২৬-১২-০৫', 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80', 2),
('যুব সমাজ ও নৈতিকতা শীর্ষক সেমিনার', 'আন্দরকিল্লা, চট্টগ্রাম', '২০২৬-১১-২৮', 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80', 3),
('জাতীয় মুফাচ্ছির পরিষদ সম্মেলন', 'চট্টগ্রাম মহানগরী', '২০২৬-১১-২০', 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=800&q=80', 4),
('জুমার খুতবা ও দোয়া মাহফিল', 'রেলগেইট জামে মসজিদ, চট্টগ্রাম', '২০২৬-১১-১৫', 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=800&q=80', 5),
('ইসলামী সাংস্কৃতিক ও ক্বিরাত অনুষ্ঠান', 'সীতাকুণ্ড, চট্টগ্রাম', '২০২৬-১১-০৮', 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80', 6),
('আল-কুরআন গবেষণা পরিষদ কর্মশালা', 'পটিয়া, চট্টগ্রাম', '২০২৬-১১-০১', 'https://images.unsplash.com/photo-1585036156171-384164a8c675?auto=format&fit=crop&w=800&q=80', 7),
('রমজানুল মোবারক প্রস্তুতিমূলক বয়ান', 'হালিশহর, চট্টগ্রাম', '২০২৬-১০-২৫', 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80', 8);

INSERT INTO videos (title, youtube_id, category_label, featured) VALUES
('তাফসীরুল কুরআন বয়ান — মাওলানা হাবিবুর রশিদ (চট্টগ্রাম)', 'dQw4w9WgXcQ', 'তাফসীর মাহফিল', 1),
('সীরাতুন্নবী (সা.) বিশেষ আলোচনা — এশিয়ান টিভি ইসলামী অনুষ্ঠান', 'M7lc1UVf-VE', 'টিভি প্রোগ্রাম', 1),
('ইসলামের সোনালী ইতিহাস ও যুব সমাজের করণীয়', 'ysz5S6PUM-U', 'ইসলামী ইতিহাস', 0);
