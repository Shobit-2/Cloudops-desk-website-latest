// "1 click", "2 clicks". Numbers are left unformatted on the server: AI facts are matched against them digit for digit.
const ONE = { searches: 'search', leads: 'lead', clicks: 'click', impressions: 'impression', sessions: 'session', pages: 'page', views: 'view',
  issues: 'issue', tasks: 'task', links: 'link', words: 'word', articles: 'article', findings: 'finding', visitors: 'visitor', errors: 'error', warnings: 'warning' };
export const plural = (n, word) => `${n} ${Number(n) === 1 ? ONE[word] || word : word}`;
