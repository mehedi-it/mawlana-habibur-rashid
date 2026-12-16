import { ArticleItem } from '../types';
import { escapeHtml } from './layout';

export function renderArticlePage(article: ArticleItem): string {
  return `
  <article class="max-w-4xl mx-auto px-4 py-12">
    <div class="mb-6">
      <a href="/#articles" class="inline-flex items-center gap-2 text-sm font-bold text-primary-theme hover:underline">
        <i class="fa-solid fa-arrow-left"></i> সকল প্রবন্ধে ফিরে যান
      </a>
    </div>

    <div class="bg-white rounded-3xl overflow-hidden shadow-lg border border-amber-900/15">
      <img src="${escapeHtml(article.cover_image)}" alt="${escapeHtml(article.title)}" class="w-full h-64 sm:h-96 object-cover" />
      <div class="p-6 sm:p-10 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-800 font-semibold">
          <span class="bg-amber-100 px-3 py-1 rounded-full">${escapeHtml(article.category_name || 'প্রবন্ধ')}</span>
          <span><i class="fa-regular fa-calendar mr-1"></i>${escapeHtml(article.published_at)}</span>
        </div>

        <h1 class="text-2xl sm:text-4xl font-bold text-primary-theme leading-snug">
          ${escapeHtml(article.title)}
        </h1>

        <p class="text-base sm:text-lg text-stone-600 font-medium border-l-4 border-amber-500 pl-4 py-1 bg-amber-50/50 rounded-r-lg">
          ${escapeHtml(article.excerpt)}
        </p>

        <div class="text-stone-800 leading-relaxed text-base sm:text-lg whitespace-pre-line pt-2">
          ${escapeHtml(article.content)}
        </div>
      </div>
    </div>
  </article>`;
}
