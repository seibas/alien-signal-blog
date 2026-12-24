# Articles as files

Each `.md` file in this folder is one blog post. This is the main way to publish:
no Admin editor and no password needed.

## Publish a new article

1. Put the cover picture in `public/images/articles/` (jpg, about 1600 px wide).
2. Add `content/articles/YYYY-MM-DD-slug.md` with the frontmatter below.
3. Commit with `draft: true` and push a branch. Check the article on the Vercel preview.
4. To go live: set `draft: false` (or remove the line), merge to `main`. Vercel deploys it.

```
---
slug: my-article
title: My Article
date: 2026-12-24
readTime: 4 min
tags: journey, ai
excerpt: One or two sentences for the lists.
cover: /images/articles/my-article.jpg
coverAlt: What the picture shows
draft: true
---
```

## Body

- A blank line separates paragraphs. Each paragraph shows as its own block.
- `## Heading` shows as a heading.
- `- item` shows as a bullet; items that follow each other become one list.
- Code goes in a fence: ```` ```js ```` … ```` ``` ````.
- The cover shows above the text, cut to 16:9. Keep what matters away from the edges.
- `![alt text](/images/articles/picture.jpg)` on its own line adds a picture.
- No bold or italics: the post page shows plain text.

## Rules

- `draft: true` hides the article on the live site only. Previews and local dev show it.
- A file article wins over a database post with the same slug.
- Hidden slugs in `content/hiddenPosts.js` stay hidden here too.
- Edit or remove a file article by changing the file, not in the Admin editor.
- Files starting with `_`, and this README, are ignored.
