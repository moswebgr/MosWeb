const CATEGORY_SLUGS = {
  'AI & Τεχνητή Νοημοσύνη': 'ai-texniti-noimosyni',
  'Gaming': 'gaming',
  'Internet & Δίκτυα': 'internet-diktya',
  'Smartphones': 'smartphones',
  'Επιχειρήσεις': 'epicheiriseis',
  'Κρυπτονομίσματα': 'kryptonomismata',
  'Κυβερνο-ασφάλεια': 'kyverno-asfaleia',
  'Λειτουργικά Συστήματα': 'leitourgika-systimata',
  'Λογισμικό': 'logismiko',
  'Υλικό Υπολογιστών': 'yliko-ypologiston',
};

export function categorySlug(category) {
  return CATEGORY_SLUGS[category] || 'articles';
}

export function articleUrl(article) {
  if (!article?.slug) return '/';
  if (!article?.article_number) return '/share/' + encodeURIComponent(article.slug);
  return '/' + categorySlug(article.category) + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug);
}
