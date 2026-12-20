// Public origin the site is served from. Canonical URLs, Open Graph tags,
// structured data, the sitemap and the RSS feed are all built from this.
export const SITE_URL = 'https://monad.hu';
export const SITE_NAME = 'MONAD SYSTEMS';
export const OG_IMAGE_URL = `${SITE_URL}/og_1200_630.png`;
export const FEED_PATH = '/feed.xml';

// The English homepage meta description. Layout uses it as the default for any
// page that passes none, and the Organization structured data repeats it.
export const SITE_DESCRIPTION =
  'Senior hands-on software consultancy specializing in custom software engineering, API-first delivery, event-driven architecture, and production-grade observability.';

// Topics the homepage lists as the technology and practice tags on its
// "Selected Problems We Solve" cards. Keep in sync with the English `problems`
// tags in pages/[locale]/index.js.
const KNOWS_ABOUT = [
  'Decomposition',
  'Bounded Contexts',
  'Strangler Fig',
  'Event-Driven',
  'Kafka',
  'Async Messaging',
  'OpenAPI',
  'AsyncAPI',
  'Spec-First',
  'JSON Schema',
  'Custom Software Engineering',
  'CI/CD',
  'Developer Experience',
  'OpenTelemetry',
  'Grafana',
  'Prometheus',
  'SLOs',
  'Cost Optimization',
  'Right-Sizing',
  'Architecture Review',
];

export const DEFAULT_OG_IMAGE = {
  url: OG_IMAGE_URL,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'Built for Scale. Trusted by Enterprise. MONAD SYSTEMS, software development and consulting.',
};

// Page share cards: 1200x630 PNGs in public/images/share/. The alt text
// repeats what the card says, in the card's language.
const shareCard = (file, alt) => ({
  url: `${SITE_URL}/images/share/${file}`,
  width: 1200,
  height: 630,
  type: 'image/png',
  alt,
});

const PAGE_OG_IMAGES = {
  home: {
    hu: shareCard(
      'home-hu.png',
      'Növekedésre tervezve. Nagyvállalatok bizalmával. MONAD SYSTEMS, egyedi szoftverfejlesztés és tanácsadás.',
    ),
  },
  'helyi-automatizalas': {
    hu: shareCard(
      'helyi-automatizalas.png',
      'Egy délelőtt alatt felmérjük, mennyi papírmunkát lehet automatizálni Önöknél. A felmérés ingyenes.',
    ),
  },
  'legacy-system-modernization': {
    en: shareCard(
      'legacy-system-modernization-en.png',
      'Legacy system modernization in stages. Architecture review and preparation, then, stage by stage, transition, shutdown of the old part and handover.',
    ),
    hu: shareCard(
      'legacy-system-modernization-hu.png',
      'Legacy rendszerek fokozatos modernizációja. Architektúrareview és előkészítés, majd szakaszonként átállás, a régi rész leállítása és átadás.',
    ),
  },
  'platform-modernization-review': {
    en: shareCard(
      'platform-modernization-review-en.png',
      'Custom Software Engineering Review. Two weeks of assessment that end in a prioritized 90-day roadmap.',
    ),
    hu: shareCard(
      'platform-modernization-review-hu.png',
      'Architektúrareview. A kéthetes felmérés végén rangsorolt, 90 napos roadmapet adunk át.',
    ),
  },
};

// The card for a page in a locale. A page without its own card gets the
// homepage card of that locale.
export const getPageOgImage = (page, locale) =>
  PAGE_OG_IMAGES[page]?.[locale] ??
  PAGE_OG_IMAGES.home[locale] ??
  DEFAULT_OG_IMAGE;

const IMAGE_TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

// A post can set `image: /images/posts/<slug>.jpg` in its front matter to get
// its own link preview. The file must be 1200x630, the size the share tags
// declare; posts without one use the site-wide image.
export const getPostOgImage = (postData) => {
  const image = postData?.image;
  if (!image) return DEFAULT_OG_IMAGE;
  const extension = image.split('.').pop().toLowerCase();
  return {
    url: image.startsWith('http') ? image : `${SITE_URL}${image}`,
    width: 1200,
    height: 630,
    type: IMAGE_TYPES[extension] ?? 'image/jpeg',
  };
};

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const FOUNDER_ID = `${SITE_URL}/#ferenc-sticza`;

// The founder writes every post. Hungarian puts the family name first.
export const getAuthorName = (locale) =>
  locale === 'hu' ? 'Sticza Ferenc' : 'Ferenc Sticza';

const founderJsonLd = {
  '@type': 'Person',
  '@id': FOUNDER_ID,
  name: 'Ferenc Sticza',
  givenName: 'Ferenc',
  familyName: 'Sticza',
  jobTitle: 'Founder',
  url: `${SITE_URL}/#about`,
  worksFor: { '@id': ORGANIZATION_ID },
  sameAs: ['https://www.linkedin.com/in/ferenc-sticza-ab9a1814/'],
};

// Pages are exported as `<path>.html` without a trailing slash, and English is
// served without a locale prefix, so canonical URLs follow that shape:
// `/`, `/posts/slug`, `/hu`, `/hu/posts/slug`.
export const getCanonicalPath = (basePath, locale) => {
  const cleanBasePath = basePath && basePath !== '/' ? basePath : '';
  if (locale === 'hu') {
    return `/hu${cleanBasePath}`;
  }
  return cleanBasePath || '/';
};

export const getCanonicalUrl = (basePath, locale) =>
  `${SITE_URL}${getCanonicalPath(basePath, locale)}`;

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  legalName: 'MONAD SYSTEMS Kft.',
  description: SITE_DESCRIPTION,
  knowsAbout: KNOWS_ABOUT,
  founder: founderJsonLd,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  image: OG_IMAGE_URL,
  email: 'office@monad.hu',
  telephone: '+36306360775',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Dózsa György út 28/A',
    postalCode: '2100',
    addressLocality: 'Gödöllő',
    addressCountry: 'HU',
  },
  areaServed: 'EU',
  sameAs: [
    'https://github.com/monad-systems/',
    'https://www.linkedin.com/company/monad-systems/',
  ],
};

export const webSiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: ['en', 'hu'],
  publisher: { '@id': ORGANIZATION_ID },
};

export const getBlogPostingJsonLd = (postData, description) => {
  // An untranslated post is the English text, so it points at the English URL.
  const contentLocale = postData.isFallbackLocale ? 'en' : postData.locale;
  const url = getCanonicalUrl(`/posts/${postData.id}`, contentLocale);
  const organizationRef = {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: postData.title,
    description,
    url,
    mainEntityOfPage: url,
    image: getPostOgImage(postData).url,
    inLanguage: contentLocale,
    ...(postData.date ? { datePublished: postData.date } : {}),
    ...(postData.dateModified ? { dateModified: postData.dateModified } : {}),
    ...(Array.isArray(postData.tags) && postData.tags.length
      ? { keywords: postData.tags.join(', ') }
      : {}),
    author: { ...founderJsonLd, worksFor: organizationRef },
    publisher: {
      ...organizationRef,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.png` },
    },
  };
};
