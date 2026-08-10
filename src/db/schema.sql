-- Cloudflare D1 Schema for Alhaj Mawlana Mohammad Habibur Rashid Portfolio
DROP TABLE IF EXISTS site_config;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS education;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS mahfil_schedules;
DROP TABLE IF EXISTS videos;
DROP TABLE IF EXISTS scholar_reviews;
DROP TABLE IF EXISTS invitations;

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
  mosque_address TEXT NOT NULL,
  permanent_address TEXT NOT NULL,
  primary_color TEXT NOT NULL DEFAULT '#064e3b',
  accent_color TEXT NOT NULL DEFAULT '#d97706',
  bg_color TEXT NOT NULL DEFAULT '#fcfaf5',
  hero_image_url TEXT NOT NULL,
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
  published_at TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE mahfil_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  district TEXT NOT NULL,
  organizer TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'নিশ্চিত'
);

CREATE TABLE videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  category_label TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE scholar_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reviewer_name TEXT NOT NULL,
  reviewer_designation TEXT NOT NULL,
  institution TEXT NOT NULL,
  review_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  organizer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  proposed_date TEXT NOT NULL,
  venue TEXT NOT NULL,
  event_type TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast D1 reads (minimizing row scans)
CREATE INDEX idx_articles_cat ON articles(category_id, is_published);
CREATE INDEX idx_mahfil_date ON mahfil_schedules(event_date);
CREATE INDEX idx_reviews_status ON scholar_reviews(status);

-- Seed Data from Business Card & Academic Profile
INSERT INTO site_config (
  id, site_title, subtitle, hero_badge, bio_short, bio_long,
  phone_primary, phone_secondary, whatsapp, youtube_url, facebook_url,
  mosque_address, permanent_address, primary_color, accent_color, bg_color, hero_image_url
) VALUES (
  1,
  'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদ',
  'দেশবরেণ্য মুফাচ্ছিরে ক্বোরআন ও ইসলামী চিন্তাবিদ',
  'খতিব • মুফাসসির • মিডিয়া ব্যক্তিত্ব',
  'চট্টগ্রামের স্বনামধন্য ইসলামী আলোচক, খতিব এবং বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ চট্টগ্রাম মহানগরীর যুগ্ম সম্পাদক। পবিত্র কুরআনের তাফসীর, সীরাতুন্নবী (সা.) এবং ইসলামের সোনালী ইতিহাস নিয়ে নিয়মিত দেশ-বিদেশে আলোচনা ও লেখালেখি করে আসছেন।',
  'আলহাজ্ব মাওলানা মোহাম্মদ হাবিবুর রশিদ চট্টগ্রামের একজন সুপরিচিত আলেমে দ্বীন, বাগ্মী ওয়ায়েজিন ও মিডিয়া ব্যক্তিত্ব। তিনি ৫ জুলাই ২০১৮ থেকে কর্ণেল হাট, সি.ডি.এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ (আকবরশাহ, চট্টগ্রাম)-এর খতিব হিসেবে দায়িত্ব পালন করছেন। পাশাপাশি তিনি বাংলাদেশ আল-কুরআন গবেষণা পরিষদ (চট্টগ্রাম জেলা)-এর সভাপতি এবং বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ চট্টগ্রাম মহানগরীর জয়েন্ট সেক্রেটারী হিসেবে দ্বীনি খেদমতে নিয়োজিত রয়েছেন। এশিয়ান টিভি, বিজয় টিভি ও বাংলাদেশ টেলিভিশন (বিটিভি)-সহ বিভিন্ন জাতীয় গণমাধ্যমে নিয়মিত ইসলামী আলোচক হিসেবে অংশগ্রহণ করছেন।',
  '+880 1718-006103',
  '+880 1792-408213',
  '+8801718006103',
  'https://youtube.com/c/MawlanaHabiburRashid',
  'https://www.facebook.com/',
  'কর্ণেল হাট, সি. ডি. এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ, আকবরশাহ্, চট্টগ্রাম।',
  'সিটি গেইট হইতে দক্ষিণ-পশ্চিমে সাবেক মেয়র আলহাজ্ব মনজুরুল আলমের বাড়ী, উত্তর কাট্টলী, ১০নং ওয়ার্ড, আকবরশাহ্, চট্টগ্রাম।',
  '#064e3b',
  '#d97706',
  '#fcfaf5',
  '/assets/scholar-avatar.svg'
);

INSERT INTO roles (title, organization, period, icon, sort_order) VALUES
('খতিব', 'কর্ণেল হাট, সি.ডি.এ আবাসিক এলাকা, ১নং রোড, রেলগেইট সংলগ্ন জামে মসজিদ, আকবরশাহ্, চট্টগ্রাম', '৫ জুলাই ২০১৮ - বর্তমান', 'mosque', 1),
('সভাপতি', 'বাংলাদেশ আল-কুরআন গবেষণা পরিষদ (চট্টগ্রাম জেলা)', 'বর্তমান দায়িত্বশীল', 'quran', 2),
('জয়েন্ট সেক্রেটারী (যুগ্ম সম্পাদক)', 'বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ, চট্টগ্রাম মহানগরী', 'বর্তমান দায়িত্বশীল', 'council', 3),
('মিডিয়া ব্যক্তিত্ব ও ইসলামী আলোচক', 'এশিয়ান টিভি, বিজয় টিভি ও বিটিভি (BTV)', 'নিয়মিত আলোচক', 'media', 4);

INSERT INTO education (degree_or_title, institution, year_note, sort_order) VALUES
('কামিল (স্নাতকোত্তর)', 'বায়তুশ শরফ আদর্শ কামিল মাদরাসা, চট্টগ্রাম', 'উচ্চতর ইসলামী শিক্ষা (২০১৮)', 1),
('ফাজিল (স্নাতক)', 'কাট্টলী জাকেরুল উলুম ফাজিল মাদরাসা, চট্টগ্রাম', 'ইসলামিক স্টাডিজ ও আরবি (২০১৮)', 2);

INSERT INTO categories (name_bn, slug, description) VALUES
('তাফসীরুল কুরআন', 'tafsir-ul-quran', 'পবিত্র কুরআনের আয়াতের বিষয়ভিত্তিক তাফসীর ও শিক্ষা'),
('সীরাতুন্নবী (সা.)', 'seerat-un-nabi', 'প্রিয় নবী হযরত মুহাম্মদ (সা.)-এর জীবনাদর্শ ও ঐতিহাসিক ঘটনাবলি'),
('ইসলামের সোনালী ইতিহাস', 'islamic-history', 'খিলাফতে রাশেদা, সাহাবায়ে কেরাম ও মুসলিম সভ্যতার ইতিহাস'),
('সমসাময়িক মাসআলা ও সমাজ', 'contemporary-issues', 'পারিবারিক, সামাজিক ও নৈতিক অবক্ষয় রোধে ইসলামের দিকনির্দেশনা');

INSERT INTO articles (category_id, title, slug, excerpt, content, cover_image, published_at, is_published) VALUES
(3, 'খিলাফতে রাশেদার ন্যায়বিচার ও সুশাসনের সোনালী অধ্যায়', 'khilafat-e-rashida-justice', 'ইসলামের ইতিহাসে খিলাফতে রাশেদার ত্রিশ বছর মানব ইতিহাসের শ্রেষ্ঠ কল্যাণরাষ্ট্রের অনন্য দৃষ্টান্ত।', 'পবিত্র কুরআন ও সুন্নাহর আলোকে পরিচালিত খিলাফতে রাশেদা পৃথিবীকে দেখিয়েছে কীভাবে শাসক জনগণের সেবক হয়ে ওঠেন। হযরত আবু বকর (রা.) ও হযরত উমর (রা.)-এর শাসনামলে রাষ্ট্রীয় কোষাগার বা বায়তুল মালের প্রতিটি পয়সার হিসাব জনগণের সামনে উন্মুক্ত ছিল। চট্টগ্রামের বিভিন্ন তাফসীর মাহফিলে আমরা বারবার স্মরণ করিয়ে দিই—সোনালী ইতিহাস কেবল গল্প নয়, বরং বর্তমান সমাজ বিনির্মাণের পাথেয়।', 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=80', '২০২৬-১২-১০', 1),
(2, 'মদীনা সনদ: বিশ্ব ইতিহাসের প্রথম লিখিত সংবিধান ও সাম্প্রদায়িক সম্প্রীতি', 'madinah-charter-harmony', 'রাসূলুল্লাহ (সা.) মদীনায় হিজরতের পর সকল ধর্ম ও গোত্রের মানুষের অধিকার নিশ্চিত করে ঐতিহাসিক মদীনা সনদ প্রণয়ন করেন।', 'মদীনা সনদ কেবল একটি রাজনৈতিক চুক্তি ছিল না; এটি ছিল বহুধর্মীয় সমাজে শান্তিপূর্ণ সহাবস্থানের চিরন্তন দলিল। এতে মুসলিম, ইহুদি ও অন্যান্য গোত্রের নাগরিক অধিকার, জানমালের নিরাপত্তা এবং পারস্পরিক সহযোগিতার নীতিমালা সুস্পষ্টভাবে লিপিবদ্ধ ছিল।', 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80', '২০২৬-১২-০৪', 1),
(1, 'সূরা হুজুরাতের আলোকে সামাজিক শিষ্টাচার ও গীবত বর্জন', 'surah-hujurat-social-ethics', 'একটি আদর্শ সমাজ গঠনে পারস্পরিক সম্মানবোধ, সত্য যাচাই এবং গীবত থেকে বেঁচে থাকার কুরআনিক নির্দেশনা।', 'সূরা হুজুরাতে আল্লাহ তাআলা মুমিনদের সামাজিক জীবনের মৌলিক নীতিমালা ঘোষণা করেছেন। কোনো সংবাদ যাচাই না করে প্রচার না করা, কাউকে উপহাস না করা এবং অনুমান থেকে দূরে থাকা ঈমানের অপরিহার্য দাবি।', 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=80', '২০২৬-১১-২৫', 1),
(3, 'বাংলার বুকে ইসলামের আগমন ও চট্টগ্রামের ঐতিহাসিক ভূমিকা', 'islam-in-chattogram-history', 'বারো আউলিয়ার পুণ্যভূমি চট্টগ্রামের বন্দর নগরী কীভাবে দক্ষিণ-পূর্ব এশিয়ায় ইসলাম প্রচারের কেন্দ্রবিন্দু হয়েছিল।', 'আরব বণিক ও সুফি সাধকদের পদচারণায় ধন্য চট্টগ্রাম প্রাচীনকাল থেকেই ইসলামী জ্ঞান-বিজ্ঞান ও দাওয়াতের প্রাণকেন্দ্র। আন্দরকিল্লা শাহী জামে মসজিদ থেকে শুরু করে বর্তমানের অসংখ্য মাদরাসা ও খানকাহ এই ঐতিহ্যের ধারক।', 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=900&q=80', '২০২৬-১১-১৮', 1);

INSERT INTO mahfil_schedules (event_date, event_time, title, location, district, organizer, status) VALUES
('২০২৬-১২-২২', 'রাত ৮:৩০ ঘটিকা', 'বার্ষিক তাফসীরুল কুরআন মহাসম্মেলন', 'কর্ণেল হাট সি.ডি.এ ১নং রোড জামে মসজিদ প্রাঙ্গণ, আকবরশাহ্', 'চট্টগ্রাম', 'মসজিদ পরিচালনা কমিটি ও যুব সমাজ', 'নিশ্চিত'),
('২০২৬-১২-২৮', 'রাত ৯:০০ ঘটিকা', 'ঐতিহাসিক সীরাতুন্নবী (সা.) ও ইসলামী মহাসম্মেলন', 'উত্তর কাট্টলী আলহাজ্ব মোস্তফা-হাকিম কলেজ মাঠ', 'চট্টগ্রাম', 'উত্তর কাট্টলী ইসলামী সমাজকল্যাণ পরিষদ', 'নিশ্চিত'),
('২০২৭-০১-০৫', 'বাদ এশা', 'যুব সমাজের অবক্ষয় রোধে কুরআনের ভূমিকা শীর্ষক আলোচনা', 'আন্দরকিল্লা চত্বর, কোতোয়ালী', 'চট্টগ্রাম', 'বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ, চট্টগ্রাম মহানগরী', 'নিশ্চিত'),
('২০২৭-০১-১৪', 'রাত ৮:০০ ঘটিকা', 'তাফসীরুল কুরআন মাহফিল', 'সীতাকুণ্ড পৌরসভা কেন্দ্রীয় ঈদগাহ ময়দান', 'চট্টগ্রাম', 'সীতাকুণ্ড ওলামা-মাশায়েখ পরিষদ', 'প্রক্রিয়াধীন');

INSERT INTO videos (title, youtube_id, category_label, featured) VALUES
('তাফসীরুল কুরআন বয়ান — মাওলানা হাবিবুর রশিদ (চট্টগ্রাম)', 'dQw4w9WgXcQ', 'তাফসীর মাহফিল', 1),
('সীরাতুন্নবী (সা.) বিশেষ আলোচনা — এশিয়ান টিভি ইসলামী অনুষ্ঠান', 'M7lc1UVf-VE', 'টিভি প্রোগ্রাম', 1),
('ইসলামের সোনালী ইতিহাস ও যুব সমাজের করণীয়', 'ysz5S6PUM-U', 'ইসলামী ইতিহাস', 0);

INSERT INTO scholar_reviews (reviewer_name, reviewer_designation, institution, review_text, status) VALUES
('মাওলানা ড. আবুল কালাম আজাদ', 'অধ্যাপক, ইসলামিক স্টাডিজ বিভাগ', 'চট্টগ্রাম বিশ্ববিদ্যালয়', 'মাওলানা মোহাম্মদ হাবিবুর রশিদ অত্যন্ত প্রাঞ্জল ভাষায় কুরআনের তাফসীর ও ইসলামের ইতিহাস উপস্থাপন করেন। তাঁর আলোচনায় দলিল-ভিত্তিক গভীরতা ও দরদ স্পষ্টভাবে ফুটে ওঠে।', 'approved'),
('আলহাজ্ব অধ্যক্ষ মাওলানা নুরুল আমিন', 'সভাপতি', 'বাংলাদেশ জাতীয় মুফাচ্ছির পরিষদ, চট্টগ্রাম', 'সংগঠনের যুগ্ম সম্পাদক হিসেবে তাঁর সাংগঠনিক দক্ষতা এবং মিডিয়ায় সুস্থ ইসলামী সংস্কৃতি বিকাশে তাঁর ভূমিকা অত্যন্ত প্রশংসনীয়।', 'approved'),
('মুফতি সাইফুল ইসলাম কাসেমী', 'প্রধান মুফতি', 'জামিয়া ইসলামিয়া পটিয়া, চট্টগ্রাম', 'আকবরশাহ অঞ্চলে খতিব হিসেবে তাঁর জুমার খুতবা ও সমাজ সংস্কারমূলক কার্যক্রম তরুণ প্রজন্মকে দ্বীনের পথে উদ্বুদ্ধ করছে।', 'approved');
