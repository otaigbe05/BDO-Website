// The blog's posts in the browser: every src/content/blog/*.md file, read through the shared core
// (src/lib/blog-core.js; tools/seo.js reads the same files in Node to write each post's page,
// the RSS feed and the sitemap).
import { parsePost, sortPosts } from '@/lib/blog-core';

const files = import.meta.glob('../content/blog/*.md', { as: 'raw', eager: true });

// Which posts are out is decided when the site is built (vite.config.js sets these two values):
// the build's date in Toronto, and whether this is a preview build (scheduled posts shown, marked).
/* global __BLOG_TODAY__, __BLOG_SHOW_SCHEDULED__ */
export const posts = sortPosts(
  Object.entries(files).map(([path, raw]) => parsePost(path.replace(/^.*\//, '').replace(/\.md$/, ''), raw)),
  {
    today: typeof __BLOG_TODAY__ !== 'undefined' ? __BLOG_TODAY__ : undefined,
    showScheduled: typeof __BLOG_SHOW_SCHEDULED__ !== 'undefined' ? __BLOG_SHOW_SCHEDULED__ : false,
  },
);

export const postBySlug = (slug) => posts.find((p) => p.slug === slug);
