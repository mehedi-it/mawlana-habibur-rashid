import {
  ArticleItem,
  CategoryItem,
  InvitationBooking,
  MahfilSchedule,
  ScholarReview,
  SiteConfig,
} from '../types';
import { escapeHtml } from './layout';

export function renderAdminLogin(): string {
  return `
  <div class="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl shadow-lg border border-amber-900/15">
    <h1 class="text-2xl font-bold text-primary-theme mb-2">অ্যাডমিন প্যানেল লগইন</h1>
    <p class="text-sm text-stone-600 mb-6">পোর্টফোলিও, ইসলামী প্রবন্ধ, মাহফিল সূচি এবং লাইভ কাস্টমাইজার নিয়ন্ত্রণের জন্য লগইন করুন।</p>
    <form method="POST" action="/admin/login" class="space-y-4">
      <div>
        <label class="block text-sm font-semibold mb-1">অ্যাডমিন পাসওয়ার্ড</label>
        <input type="password" name="password" required placeholder="পাসওয়ার্ড দিন (ডিফল্ট: admin1234)" class="w-full border rounded-lg px-4 py-2.5" />
      </div>
      <button type="submit" class="w-full bg-primary-theme text-white font-bold py-3 rounded-xl">প্রবেশ করুন</button>
    </form>
  </div>`;
}

export function renderAdminDashboard(data: {
  config: SiteConfig;
  categories: CategoryItem[];
  articles: ArticleItem[];
  schedules: MahfilSchedule[];
  reviews: ScholarReview[];
  invitations: InvitationBooking[];
}): string {
  const { categories, articles, schedules, reviews, invitations } = data;

  return `
  <div class="max-w-7xl mx-auto px-4 py-10 space-y-10">
    <div class="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
      <div>
        <h1 class="text-2xl font-bold text-primary-theme">মাস্টার অ্যাডমিন ড্যাশবোর্ড</h1>
        <p class="text-sm text-stone-600">এখান থেকে সকল তথ্য, প্রবন্ধ, মাহফিল সময়সূচি এবং আলেমদের রিভিউ পরিচালনা করুন।</p>
      </div>
      <div class="flex gap-3">
        <a href="/?customize=1" class="bg-amber-500 text-stone-950 font-bold px-4 py-2.5 rounded-xl text-sm shadow">
          🎨 লাইভ কাস্টমাইজার খুলুন
        </a>
        <a href="/admin/logout" class="bg-stone-200 text-stone-800 font-semibold px-4 py-2.5 rounded-xl text-sm">
          লগআউট
        </a>
      </div>
    </div>

    <!-- 1. Add Islamic History / Category Article -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-bold text-primary-theme mb-4">✍️ নতুন ইসলামী ইতিহাস / প্রবন্ধ যুক্ত করুন</h2>
        <form method="POST" action="/admin/articles/create" class="space-y-3 text-sm">
          <select name="category_id" required class="w-full border rounded-lg px-3 py-2">
            ${categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name_bn)}</option>`).join('')}
          </select>
          <input type="text" name="title" required placeholder="প্রবন্ধের শিরোনাম *" class="w-full border rounded-lg px-3 py-2" />
          <input type="text" name="cover_image" value="https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=80" placeholder="কভার ছবির URL" class="w-full border rounded-lg px-3 py-2" />
          <input type="text" name="excerpt" required placeholder="সংক্ষিপ্ত সারসংক্ষেপ *" class="w-full border rounded-lg px-3 py-2" />
          <textarea name="content" rows="4" required placeholder="বিস্তারিত প্রবন্ধ লিখুন *" class="w-full border rounded-lg px-3 py-2"></textarea>
          <button type="submit" class="bg-primary-theme text-white font-bold px-5 py-2.5 rounded-lg">প্রবন্ধ প্রকাশ করুন</button>
        </form>
      </div>

      <!-- 2. Add New Mahfil Schedule -->
      <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
        <h2 class="text-xl font-bold text-primary-theme mb-4">📅 নতুন মাহফিল সিডিউল যুক্ত করুন</h2>
        <form method="POST" action="/admin/schedules/create" class="space-y-3 text-sm">
          <div class="grid grid-cols-2 gap-3">
            <input type="date" name="event_date" required class="w-full border rounded-lg px-3 py-2" />
            <input type="text" name="event_time" required placeholder="সময় (যেমন: রাত ৮:৩০)" class="w-full border rounded-lg px-3 py-2" />
          </div>
          <input type="text" name="title" required placeholder="মাহফিলের শিরোনাম *" class="w-full border rounded-lg px-3 py-2" />
          <input type="text" name="location" required placeholder="মাহফিলের স্থান *" class="w-full border rounded-lg px-3 py-2" />
          <div class="grid grid-cols-2 gap-3">
            <input type="text" name="district" value="চট্টগ্রাম" required class="w-full border rounded-lg px-3 py-2" />
            <input type="text" name="organizer" required placeholder="আয়োজক কমিটি *" class="w-full border rounded-lg px-3 py-2" />
          </div>
          <button type="submit" class="bg-accent-theme text-white font-bold px-5 py-2.5 rounded-lg">সময়সূচি যুক্ত করুন</button>
        </form>
      </div>
    </div>

    <!-- 3. Manage Mahfil Invitations -->
    <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
      <h2 class="text-xl font-bold text-primary-theme mb-4">📩 অনলাইন মাহফিল আমন্ত্রণসমূহ (${invitations.length})</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-stone-100">
            <tr>
              <th class="p-3">তারিখ</th>
              <th class="p-3">আয়োজক</th>
              <th class="p-3">ফোন</th>
              <th class="p-3">স্থান</th>
              <th class="p-3">ধরন</th>
              <th class="p-3">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            ${invitations
              .map(
                (inv) => `
              <tr>
                <td class="p-3 font-bold">${escapeHtml(inv.proposed_date)}</td>
                <td class="p-3">${escapeHtml(inv.organizer_name)}</td>
                <td class="p-3">${escapeHtml(inv.phone)}</td>
                <td class="p-3">${escapeHtml(inv.venue)}</td>
                <td class="p-3">${escapeHtml(inv.event_type)}</td>
                <td class="p-3">
                  <form method="POST" action="/admin/invitations/delete/${inv.id}">
                    <button class="text-red-600 hover:underline text-xs font-bold">মুছুন</button>
                  </form>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- 4. Manage Scholar Reviews -->
    <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
      <h2 class="text-xl font-bold text-primary-theme mb-4">🕌 আলেমদের অভিমত ও অনুমোদন (${reviews.length})</h2>
      <div class="space-y-3">
        ${reviews
          .map(
            (r) => `
          <div class="p-4 border rounded-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="font-bold">${escapeHtml(r.reviewer_name)} <span class="text-xs text-stone-500">(${escapeHtml(r.reviewer_designation)}, ${escapeHtml(r.institution)})</span></div>
              <p class="text-sm text-stone-700 mt-1">${escapeHtml(r.review_text)}</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs px-2 py-1 rounded ${r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${escapeHtml(r.status)}</span>
              ${
                r.status !== 'approved'
                  ? `<form method="POST" action="/admin/reviews/approve/${r.id}"><button class="bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold">অনুমোদন</button></form>`
                  : ''
              }
              <form method="POST" action="/admin/reviews/delete/${r.id}"><button class="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold">মুছুন</button></form>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>

    <!-- 5. Existing Articles & Schedules Quick Delete -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-2xl border border-stone-200">
        <h3 class="font-bold text-lg text-primary-theme mb-3">প্রকাশিত প্রবন্ধসমূহ (${articles.length})</h3>
        <ul class="divide-y text-sm">
          ${articles
            .map(
              (a) => `
            <li class="py-2.5 flex items-center justify-between gap-2">
              <span>${escapeHtml(a.title)}</span>
              <form method="POST" action="/admin/articles/delete/${a.id}">
                <button class="text-red-600 text-xs font-bold">মুছুন</button>
              </form>
            </li>`
            )
            .join('')}
        </ul>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-stone-200">
        <h3 class="font-bold text-lg text-primary-theme mb-3">মাহফিল সময়সূচি তালিকা (${schedules.length})</h3>
        <ul class="divide-y text-sm">
          ${schedules
            .map(
              (s) => `
            <li class="py-2.5 flex items-center justify-between gap-2">
              <span>${escapeHtml(s.event_date)} — ${escapeHtml(s.title)}</span>
              <form method="POST" action="/admin/schedules/delete/${s.id}">
                <button class="text-red-600 text-xs font-bold">মুছুন</button>
              </form>
            </li>`
            )
            .join('')}
        </ul>
      </div>
    </div>
  </div>`;
}
