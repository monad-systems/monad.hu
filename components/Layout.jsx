import Image from 'next/image';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import {
  LOCALES,
  LOCALE_STORAGE_KEY,
  getLocaleFromPath,
  localizePath,
  normalizeLocale,
  useTranslation,
} from '../lib/i18n';
import {
  FEED_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  getCanonicalUrl,
  getPageOgImage,
} from '../lib/site';

const SocialIconGithub = () => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="currentColor"
  >
    <path d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.69c-2.77.6-3.35-1.17-3.35-1.17-.45-1.15-1.1-1.46-1.1-1.46-.9-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.33 1.08 2.9.83.09-.64.35-1.08.63-1.33-2.21-.25-4.54-1.1-4.54-4.9 0-1.08.39-1.97 1.03-2.66-.1-.26-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.5 9.5 0 0112 6.8c.85 0 1.71.11 2.51.33 1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.69 1.03 1.58 1.03 2.66 0 3.81-2.34 4.65-4.57 4.9.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z" />
  </svg>
);

const SocialIconLinkedIn = () => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="currentColor"
  >
    <path d="M4.98 3.5a2.48 2.48 0 110 4.96 2.48 2.48 0 010-4.96zM3 8.98h3.96V21H3V8.98zM9.02 8.98H13v1.64h.06c.55-1.04 1.9-2.14 3.92-2.14C20.2 8.48 21 10.62 21 13.4V21h-3.96v-6.72c0-1.6-.03-3.66-2.23-3.66-2.23 0-2.57 1.74-2.57 3.54V21H9.02V8.98z" />
  </svg>
);

const DEFAULT_TITLE =
  'MONAD SYSTEMS — Senior Software Consultancy for Custom Software Engineering';
const DEFAULT_DESCRIPTION = SITE_DESCRIPTION;
const DEFAULT_SHARE_TITLE = 'MONAD SYSTEMS';
const DEFAULT_SHARE_DESCRIPTION =
  'Senior hands-on software consultancy for custom software engineering, legacy migration, and production-grade engineering.';

// Pages pass their metadata here instead of rendering their own <Head>.
// next/head re-registers a <Head> each time its component re-renders and the
// last one registered wins, so a second <Head> in Layout (which re-renders on
// scroll) would override the page's title after hydration.
export default function Layout({
  children,
  title,
  description,
  ogTitle,
  ogDescription,
  ogType = 'website',
  // Defaults to the homepage card of the page's canonical locale.
  ogImage,
  jsonLd,
  // False on a page showing English text under /hu (untranslated post), so the
  // English URL stays canonical and no Hungarian alternate is advertised.
  isTranslated = true,
  // True on a page that exists only under /hu (no English version), so the
  // Hungarian URL is canonical and no English alternate is advertised.
  hungarianOnly = false,
  noIndex = false,
}) {
  const pageTitle = title ?? DEFAULT_TITLE;
  const pageDescription = description ?? DEFAULT_DESCRIPTION;
  const shareTitle = ogTitle ?? title ?? DEFAULT_SHARE_TITLE;
  const shareDescription =
    ogDescription ?? description ?? DEFAULT_SHARE_DESCRIPTION;

  const router = useRouter();
  const { t } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const routeLocale = normalizeLocale(
    router.query?.locale || getLocaleFromPath(router.asPath),
  );
  const isHome = router.pathname === '/' || router.pathname === '/[locale]';

  const basePath =
    router.asPath
      .split(/[?#]/)[0]
      .replace(/^\/(en|hu)(?=\/|$)/, '')
      .replace(/\/$/, '') || '/';
  const canonicalLocale = hungarianOnly
    ? 'hu'
    : isTranslated
      ? routeLocale
      : 'en';
  const canonicalUrl = getCanonicalUrl(basePath, canonicalLocale);
  const shareImage = ogImage ?? getPageOgImage('home', canonicalLocale);
  const jsonLdItems = [].concat(jsonLd ?? []);

  const resolveHref = (href) => {
    if (!href?.startsWith('#')) return href;
    if (isHome) return href;
    return routeLocale === 'en' ? `/${href}` : `/${routeLocale}${href}`;
  };

  useEffect(() => {
    const handleScroll = () => {
      const nextIsScrolled = window.scrollY > 20;
      setIsScrolled((previous) =>
        previous === nextIsScrolled ? previous : nextIsScrolled,
      );
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The same page in the other language. A Hungarian-only page has no English
  // version, so its English link goes to the English homepage.
  const currentPath = router.asPath.split('#')[0];
  const languageLinks = LOCALES.map((locale) => ({
    locale,
    label: t(`layout.language.${locale}`, locale.toUpperCase()),
    href:
      hungarianOnly && locale !== 'hu'
        ? localizePath('/', locale)
        : localizePath(currentPath, locale),
    isActive: locale === routeLocale,
  }));

  const rememberLocale = (locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Storage can be unavailable (private mode); the link still works.
    }
  };

  const languageSwitch = (
    <div
      className="lang-switch"
      role="group"
      aria-label={t('layout.language.label', 'Language')}
    >
      {languageLinks.map((link) => (
        <Link
          key={link.locale}
          href={link.href}
          hrefLang={link.locale}
          lang={link.locale}
          className={`lang-switch__link ${link.isActive ? 'is-active' : ''}`}
          aria-current={link.isActive ? 'page' : undefined}
          onClick={() => {
            rememberLocale(link.locale);
            setIsMobileMenuOpen(false);
          }}
          data-umami-event={`language-switch-${link.locale}`}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );

  const navLinks = [
    { label: t('layout.nav.problems', 'Problems'), href: '#services' },
    { label: t('layout.nav.engagements', 'Engagements'), href: '#engage' },
    { label: t('layout.nav.whyMonad', 'Why Us'), href: '#why' },
    { label: t('layout.nav.work', 'Work'), href: '#work' },
    {
      label: t('layout.nav.posts', 'Posts'),
      href: localizePath('/posts', routeLocale),
    },
  ];

  return (
    <div className="app-container">
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={shareTitle} />
        <meta property="og:description" content={shareDescription} />
        <meta property="og:type" content={ogType} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta
          property="og:locale"
          content={canonicalLocale === 'hu' ? 'hu_HU' : 'en_US'}
        />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={shareImage.url} />
        <meta property="og:image:width" content={String(shareImage.width)} />
        <meta property="og:image:height" content={String(shareImage.height)} />
        <meta property="og:image:type" content={shareImage.type} />
        {shareImage.alt ? (
          <meta property="og:image:alt" content={shareImage.alt} />
        ) : null}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={shareTitle} />
        <meta name="twitter:description" content={shareDescription} />
        <meta name="twitter:image" content={shareImage.url} />
        {shareImage.alt ? (
          <meta name="twitter:image:alt" content={shareImage.alt} />
        ) : null}
        {noIndex ? (
          <meta name="robots" content="noindex" />
        ) : (
          <>
            <link rel="canonical" href={canonicalUrl} />
            {hungarianOnly ? null : (
              <>
                <link
                  rel="alternate"
                  hrefLang="en"
                  href={getCanonicalUrl(basePath, 'en')}
                />
                {isTranslated ? (
                  <link
                    rel="alternate"
                    hrefLang="hu"
                    href={getCanonicalUrl(basePath, 'hu')}
                  />
                ) : null}
                <link
                  rel="alternate"
                  hrefLang="x-default"
                  href={getCanonicalUrl(basePath, 'en')}
                />
              </>
            )}
          </>
        )}
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`${SITE_NAME} Posts`}
          href={FEED_PATH}
        />
        {jsonLdItems.map((item, index) => (
          <script
            key={`jsonld-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(item).replace(/</g, '\\u003c'),
            }}
          />
        ))}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#101319" />
      </Head>

      <a className="skip-link" href="#main-content">
        {t('layout.a11y.skipToContent', 'Skip to content')}
      </a>

      <header
        className={`site-header ${isScrolled ? 'is-scrolled' : ''} ${
          isMobileMenuOpen ? 'is-menu-open' : ''
        }`}
      >
        <div className="site-container site-header__bar">
          <Link
            href={localizePath('/', routeLocale)}
            className="site-header__logo"
            aria-label="Monad Systems"
          >
            <Image
              src="/logo.svg"
              alt="MONAD SYSTEMS"
              width={125}
              height={42}
              priority
            />
          </Link>

          <nav
            className="desktop-nav"
            aria-label={t('layout.a11y.primaryNav', 'Primary')}
          >
            {navLinks.map((link) =>
              link.href.startsWith('/') ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="site-nav-link"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={resolveHref(link.href)}
                  className="site-nav-link"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>

          <div className="desktop-cta">
            {languageSwitch}
            <a
              className="btn btn-hero btn-sm"
              href={resolveHref('#contact')}
              data-umami-event="get-in-touch-click"
            >
              {t('layout.cta.getInTouch', 'Get in Touch')}
            </a>
          </div>

          <button
            type="button"
            className={`mobile-toggle ${isMobileMenuOpen ? 'is-open' : ''}`}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={t('layout.a11y.menuToggle', 'Menu')}
          >
            <span className="mobile-toggle-bars" />
          </button>
        </div>

        {isMobileMenuOpen && (
          <div id="mobile-menu" className="mobile-menu animate-fade-in">
            <nav
              className="site-container"
              aria-label={t('layout.a11y.mobileNav', 'Mobile')}
            >
              {navLinks.map((link) =>
                link.href.startsWith('/') ? (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={resolveHref(link.href)}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ),
              )}
              <a
                className="btn btn-hero"
                href={resolveHref('#contact')}
                data-umami-event="get-in-touch-click"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('layout.cta.getInTouch', 'Get in Touch')}
              </a>
              {languageSwitch}
            </nav>
          </div>
        )}
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className={`${isHome ? '' : 'site-main'} site-main-content`}
      >
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Image
                src="/logo.svg"
                alt="MONAD SYSTEMS"
                width={125}
                height={42}
              />
              <p className="footer-tagline">
                {t('layout.footer.taglinePlain', 'Built for Scale.')}{' '}
                <span className="title-muted">
                  {t('layout.footer.taglineAccent', 'Trusted by Enterprise.')}
                </span>
              </p>
              <div className="footer-social">
                <a
                  href="https://github.com/monad-systems/"
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={t('layout.social.github', 'GitHub')}
                >
                  <SocialIconGithub />
                </a>
                <a
                  href="https://www.linkedin.com/company/monad-systems/"
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={t('layout.social.linkedin', 'LinkedIn')}
                >
                  <SocialIconLinkedIn />
                </a>
              </div>
            </div>

            <nav aria-label={t('layout.a11y.footerNav', 'Footer')}>
              <p className="mono-label footer-heading">
                {t('layout.footer.company', 'Company')}
              </p>
              <ul className="footer-links">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('/') ? (
                      <Link href={link.href}>{link.label}</Link>
                    ) : (
                      <a href={resolveHref(link.href)}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="mono-label footer-heading">
                {t('layout.nav.contact', 'Contact')}
              </p>
              <ul className="footer-links">
                <li>
                  <a href="mailto:office@monad.hu">office@monad.hu</a>
                </li>
                <li>
                  <a href="tel:+36306360775">+36 30 636 0775</a>
                </li>
                <li>{t('layout.footer.location', 'Gödöllő, Hungary (EU)')}</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} MONAD SYSTEMS Kft. ·{' '}
              <Link href={localizePath('/privacy', routeLocale)}>
                {t('layout.footer.privacy', 'Privacy notice')}
              </Link>
            </span>
            <span>
              {t(
                'layout.footer.descriptor',
                'Senior software consultancy · Architecture & delivery',
              )}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
