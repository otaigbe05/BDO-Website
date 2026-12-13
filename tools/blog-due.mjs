#!/usr/bin/env node
// Which blog posts are due (dated today or in the last week, Toronto time) but not on the live site
// yet. Used by .github/workflows/blog-publish.yml: if any, it starts a new build, which publishes them.
// Prints one slug per line; prints nothing when everything due is already live.
import fs from 'fs';
import path from 'path';
import { parsePost, torontoToday } from '../src/lib/blog-core.js';

const SITE = 'https://www.bdoanalyticssolutions.com';
const dir = path.resolve('src/content/blog');
const today = torontoToday();
const weekAgo = torontoToday(new Date(Date.now() - 7 * 864e5));
const due = fs.readdirSync(dir).filter((f) => f.endsWith('.md'))
  .map((f) => parsePost(f.replace(/\.md$/, ''), fs.readFileSync(path.join(dir, f), 'utf8')))
  .filter((p) => !p.meta.draft && p.meta.date <= today && p.meta.date >= weekAgo);
if (!due.length) process.exit(0);
const res = await fetch(`${SITE}/blog/rss.xml`, { headers: { 'cache-control': 'no-cache' } });
if (!res.ok) { console.error(`[ERROR] live feed answered ${res.status}`); process.exit(1); }
const feed = await res.text();
for (const p of due) if (!feed.includes(`${SITE}/blog/${p.slug}<`)) console.log(p.slug);
