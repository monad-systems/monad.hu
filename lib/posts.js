import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

import { getModifiedDate } from './git-dates.mjs';
import { LOCALES, normalizeLocale } from './i18n';
import { SITE_URL } from './site';

const postsDirectory = path.join(process.cwd(), 'posts');

const getLocaleDirectory = (locale) =>
  path.join(postsDirectory, normalizeLocale(locale));

const readMarkdownFileIfExists = (fullPath) => {
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  return fs.readFileSync(fullPath, 'utf8');
};

const getCanonicalPostIds = () => {
  const englishDirectory = getLocaleDirectory('en');
  if (!fs.existsSync(englishDirectory)) {
    return [];
  }

  return fs
    .readdirSync(englishDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => fileName.replace(/\.md$/, ''));
};

export function getSortedPostsData(locale = 'en') {
  const requestedLocale = normalizeLocale(locale);
  const postIds = getCanonicalPostIds();

  const allPostsData = postIds.map((id) => {
    const localizedPath = path.join(
      getLocaleDirectory(requestedLocale),
      `${id}.md`,
    );
    const fallbackPath = path.join(getLocaleDirectory('en'), `${id}.md`);

    const localizedContents = readMarkdownFileIfExists(localizedPath);
    const englishContents = readMarkdownFileIfExists(fallbackPath);
    const fileContents = localizedContents || englishContents || '';
    const matterResult = matter(fileContents);

    return {
      id,
      isFallbackLocale: !localizedContents,
      ...matterResult.data,
    };
  });

  // Sort posts by date
  return allPostsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1;
    } else {
      return -1;
    }
  });
}

export function getAllPostIds() {
  const postIds = getCanonicalPostIds();
  return LOCALES.flatMap((locale) =>
    postIds.map((id) => ({
      params: {
        locale,
        id,
      },
    })),
  );
}

// External links open in a new tab, so the article stays open. This runs on the
// rendered HTML because remark-html's sanitizer drops `target` attributes.
const openExternalLinksInNewTab = (contentHtml) =>
  contentHtml.replace(/<a href="(https?:\/\/[^"]*)"/g, (tag, href) =>
    new URL(href).origin === SITE_URL
      ? tag
      : `${tag} target="_blank" rel="noopener noreferrer"`,
  );

export async function getPostData(locale, id) {
  const requestedLocale = normalizeLocale(locale);
  const localizedPath = path.join(
    getLocaleDirectory(requestedLocale),
    `${id}.md`,
  );
  const fallbackPath = path.join(getLocaleDirectory('en'), `${id}.md`);

  const localizedContents = readMarkdownFileIfExists(localizedPath);
  const englishContents = readMarkdownFileIfExists(fallbackPath);

  if (!localizedContents && !englishContents) {
    throw new Error(`Missing post content for id: ${id}`);
  }

  const fileContents = localizedContents || englishContents;

  // Use gray-matter to parse the post metadata section
  const matterResult = matter(fileContents);

  // Use remark to convert markdown into HTML string
  const processedContent = await remark()
    .use(html)
    .process(matterResult.content);
  const contentHtml = openExternalLinksInNewTab(processedContent.toString());

  const image = localizedContents
    ? getLocalizedImage(matterResult.data.image, requestedLocale)
    : matterResult.data.image;

  // Combine the data with the id and contentHtml
  return {
    id,
    locale: requestedLocale,
    isFallbackLocale: !localizedContents,
    contentHtml,
    ...matterResult.data,
    image,
    dateModified: getModifiedDate(
      matterResult.data.date,
      localizedContents ? localizedPath : fallbackPath,
    ),
    imageWebp: getWebpVariant(image),
    imageWebpSrcSet: getWebpSrcSet(image),
  };
}

const publicFileExists = (file) =>
  fs.existsSync(path.join(process.cwd(), 'public', file));

// A translated post uses `<cover>-<locale>.<ext>` when that file exists, so its
// header and link preview carry translated text; otherwise the English cover.
const getLocalizedImage = (image, locale) => {
  if (locale === 'en' || typeof image !== 'string' || !image.startsWith('/')) {
    return image;
  }
  const localized = image.replace(/(\.[a-z]+)$/i, `-${locale}$1`);
  return localized !== image && publicFileExists(localized) ? localized : image;
};

// The cover JPEG stays the Open Graph image; pages serve the WebP made by
// scripts/generate-cover-webp.mjs when one exists next to it.
const getWebpVariant = (image) => {
  if (typeof image !== 'string' || !image.startsWith('/')) return null;
  const webp = image.replace(/\.(jpe?g|png)$/i, '.webp');
  if (webp === image) return null;
  return publicFileExists(webp) ? webp : null;
};

// Covers are 1200px wide; the same script also writes an 800px WebP so phones
// do not download the full-size one.
const getWebpSrcSet = (image) => {
  const webp = getWebpVariant(image);
  if (!webp) return null;
  const small = webp.replace(/\.webp$/, '-800.webp');
  if (!publicFileExists(small)) return null;
  return `${small} 800w, ${webp} 1200w`;
};
