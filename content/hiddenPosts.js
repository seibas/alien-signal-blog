// Posts hidden from the site (Dec 23 2026: the blog restarts from a new first post).
// They are NOT deleted: they stay in the database, and a copy was saved on Dec 23 2026.
// To show a post again, remove its slug from this list and redeploy.
export const HIDDEN_POST_SLUGS = new Set([
  'log-011-when-the-tool-stops',
  'log-008-how-i-actually-write-code-with-claude',
  'the-ai-that-emailed-a-researcher-from-a-sandbox-yeah-really',
  'what-does-generate-boilerplate-code-mean',
  'fun-with-my-adorable-family',
  'mobile-first-the-hard-lesson',
  'react-learning-to-think-in-state',
  'my-first-claude-workflow-',
  'claude-code-vs-copilot-two-very-different-ways-of-working-with-ai',
  'ai',
  'LOG-006-my-journey',
  'LOG-005-my-journey',
  'LOG-008-my-journey',
  'log-003-my-journey',
  'log-008-my-journey',
  'log-004-my-jorney',
  'log-003-my-journey-start',
  'log-007-introducing-the-alien-code-translator',
  'log-002-tools-and-aliens',
  'log-001-first-signal',
  // Old built-in example posts (only used if the database is empty or down)
  'log-004-react-hooks-decoded',
  'log-005-next-js-app-router',
  'log-006-css-animations-60fps',
]);

export function isHiddenPost(post) {
  return !!post && HIDDEN_POST_SLUGS.has(post.slug);
}
