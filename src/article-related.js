const normalize = (value = '') => String(value)
  .toLocaleLowerCase('el')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/ς/g, 'σ')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();

export function getRelatedArticles(article, articles = [], limit = 3) {
  if (!article?.id || !Array.isArray(articles)) return [];
  const terms = [article.focus_keyword, ...(article.secondary_keywords || []), ...(article.tags || [])]
    .filter(Boolean).map(normalize).filter((term) => term.length >= 3);
  return articles
    .filter((candidate) => candidate?.id && candidate.id !== article.id && candidate.status === 'published')
    .map((candidate) => {
      const candidateText = normalize([candidate.title, candidate.excerpt, ...(candidate.tags || [])].join(' '));
      const matches = terms.filter((term) => candidateText.includes(term)).length;
      const sameCategory = Boolean(article.category && candidate.category === article.category);
      const score = matches * 3 + (sameCategory ? 2 : 0);
      return { candidate, score, matches };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || new Date(b.candidate.published_at || b.candidate.created_at || 0) - new Date(a.candidate.published_at || a.candidate.created_at || 0))
    .slice(0, limit)
    .map((item) => item.candidate);
}
