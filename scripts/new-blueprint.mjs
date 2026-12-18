#!/usr/bin/env node
// Scaffold a new prospect proposal builder from blueprint-template/.
// Usage: node scripts/new-blueprint.mjs <slug> "<Practice name>" "<Contact, e.g. Dr Jane Smith>" [short name] [tella share link]
// Then edit only the BLUEPRINT object in <slug>-blueprint/index.html (recap points + tailored questions).
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const [rawSlug, practice, contact, short, video = ''] = process.argv.slice(2);
if (!rawSlug || !practice || !contact) { console.error('Usage: node scripts/new-blueprint.mjs <slug> "<Practice>" "<Contact>" [short name] [tella link]'); process.exit(1); }
const slug = rawSlug.endsWith('-blueprint') ? rawSlug : `${rawSlug}-blueprint`;
if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('slug must be lowercase letters, numbers and dashes');
const root = new URL('..', import.meta.url);
const dir = new URL(`${slug}/`, root);
if (existsSync(new URL('index.html', dir))) throw new Error(`${slug}/index.html already exists`);
const tella = v => { const m = v.match(/tella\.(?:tv|com)\/video\/([^/?#]+)/); return m ? `https://www.tella.com/video/${m[1].replace(/\/(embed|view)$/,'')}/embed` : v; };
const draftKey = 'bp_' + randomBytes(15).toString('base64url');
const html = readFileSync(new URL('blueprint-template/index.html', root), 'utf8')
  .replaceAll('__SLUG__', slug).replaceAll('__PRACTICE__', practice).replaceAll('__CONTACT__', contact)
  .replaceAll('__SHORT__', short || practice.replace(/\s+(Dental|Dentistry|Dental Clinic|Clinic|Practice).*$/i, ''))
  .replaceAll('__VIDEO__', video ? tella(video) : '').replaceAll('__DRAFTKEY__', draftKey);
mkdirSync(dir, {recursive: true});
writeFileSync(new URL('index.html', dir), html);
console.log(`Created ${slug}/index.html\nLive after merge: https://altadent.dentalclinichub.com/${slug}\nNext: replace the RECAP POINTs and tailor the questions, then run node --test tests/blueprint-engine.test.mjs`);
