import { LanguageMode } from '../types/project';

const TAG_PALETTE = [
  'border-indigo-500/30 bg-indigo-500/12 text-indigo-600 dark:text-indigo-300',
  'border-cyan-500/30 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300',
  'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  'border-violet-500/30 bg-violet-500/12 text-violet-700 dark:text-violet-300',
  'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300',
  'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  'border-fuchsia-500/30 bg-fuchsia-500/12 text-fuchsia-700 dark:text-fuchsia-300',
];

export function getTagBadgeClass(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i += 1) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0;
  }
  return TAG_PALETTE[hash % TAG_PALETTE.length];
}

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, '').toLowerCase();
}

export const LANGUAGE_BADGE_CLASS: Record<LanguageMode, string> = {
  web: 'border-violet-500/30 bg-violet-500/15 text-violet-600 dark:text-violet-300',
  javascript: 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  typescript: 'border-blue-500/30 bg-blue-500/15 text-blue-600 dark:text-blue-300',
  html: 'border-orange-500/30 bg-orange-500/15 text-orange-600 dark:text-orange-300',
  css: 'border-sky-500/30 bg-sky-500/15 text-sky-600 dark:text-sky-300',
  json: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  markdown: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
  python: 'border-teal-500/30 bg-teal-500/15 text-teal-600 dark:text-teal-300',
  sql: 'border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-300',
};
