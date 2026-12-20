import Link from 'next/link';

import { LOCALES, localizePath, useTranslation } from '../../lib/i18n';
import en from '../../lib/legacy-modernization/en';
import hu from '../../lib/legacy-modernization/hu';
import {
  SITE_URL,
  getCanonicalUrl,
  getPageOgImage,
  organizationJsonLd,
} from '../../lib/site';
import HeroStack from '../../components/HeroStack';
import Layout from '../../components/Layout';

/* ── Inline Icons ── */
function CheckIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ArrowRightIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

const listStyle = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: '0.9rem',
};

const cardTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: 700,
  marginBottom: '0.5rem',
};

const cardTextStyle = {
  color: 'var(--text-body)',
  fontSize: '0.95rem',
  lineHeight: 1.65,
  margin: 0,
};

const cardNoteStyle = {
  margin: 0,
  fontSize: '0.9rem',
  lineHeight: 1.55,
  borderTop: '1px solid hsl(var(--border))',
  paddingTop: '0.75rem',
};

const contentByLocale = { en, hu };

export default function LegacyModernizationPage() {
  const { locale } = useTranslation();
  const content = contentByLocale[locale] ?? en;
  const contactHref = localizePath('/#contact', locale);
  const reviewHref = localizePath('/platform-modernization-review', locale);
  const pageUrl = getCanonicalUrl('/legacy-system-modernization', locale);
  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${pageUrl}#service`,
    ...content.service,
    url: pageUrl,
    provider: { '@id': `${SITE_URL}/#organization` },
    description: content.description,
  };

  return (
    <Layout
      title={content.title}
      description={content.description}
      ogImage={getPageOgImage('legacy-system-modernization', locale)}
      jsonLd={[organizationJsonLd, serviceJsonLd]}
    >
      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden"
        style={{ paddingTop: '8rem', paddingBottom: '6.5rem' }}
      >
        <HeroStack />
        <div className="site-container relative z-10">
          <div style={{ maxWidth: '760px' }}>
            <div className="section-eyebrow">{content.hero.eyebrow}</div>
            <h1 className="hero-title">{content.hero.title}</h1>
            <p
              className="text-base md:text-xl leading-relaxed mb-8"
              style={{ color: 'var(--text-body)', maxWidth: '60ch' }}
            >
              {content.hero.lead}
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Link
                className="btn btn-hero btn-lg group"
                href={contactHref}
                data-umami-event="legacy-modernization-hero-cta"
              >
                {content.cta}
                <ArrowRightIcon
                  className="btn-icon transition-transform duration-300 group-hover:translate-x-1"
                  style={{ width: 18, height: 18 }}
                />
              </Link>
              <a
                className="btn btn-outline btn-lg"
                href={`#${content.options.id}`}
              >
                {content.hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── When it is worth it ── */}
      <section
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">{content.fit.eyebrow}</div>
            <h2 className="section-title">{content.fit.title}</h2>
            <p className="section-lead">{content.fit.lead}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ ...cardTitleStyle, marginBottom: '1rem' }}>
                {content.fit.yesTitle}
              </h3>
              <ul style={listStyle}>
                {content.fit.yes.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckIcon
                      style={{
                        width: 20,
                        height: 20,
                        flexShrink: 0,
                        marginTop: 3,
                        color: 'hsl(var(--primary))',
                      }}
                    />
                    <span style={{ lineHeight: 1.6 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ ...cardTitleStyle, marginBottom: '1rem' }}>
                {content.fit.noTitle}
              </h3>
              <ul style={listStyle}>
                {content.fit.no.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      style={{
                        width: 20,
                        flexShrink: 0,
                        color: 'hsl(var(--muted-foreground))',
                        fontWeight: 700,
                        textAlign: 'center',
                      }}
                    >
                      –
                    </span>
                    <span style={{ lineHeight: 1.6 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Options ── */}
      <section id={content.options.id} className="section">
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">{content.options.eyebrow}</div>
            <h2 className="section-title">{content.options.title}</h2>
            <p className="section-lead">{content.options.lead}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {content.options.items.map((option) => (
              <div
                key={option.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <h3 style={cardTitleStyle}>{option.title}</h3>
                <p style={{ ...cardTextStyle, marginBottom: '1rem' }}>
                  {option.detail}
                </p>
                <p style={{ ...cardNoteStyle, marginBottom: '0.75rem' }}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    {content.options.whenLabel}
                  </span>
                  {option.when}
                </p>
                <p style={cardNoteStyle}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    {content.options.watchLabel}
                  </span>
                  {option.watch}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Steps ── */}
      <section
        id={content.steps.id}
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">{content.steps.eyebrow}</div>
            <h2 className="section-title">{content.steps.title}</h2>
            <p className="section-lead">{content.steps.lead}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.steps.items.map((step) => (
              <div
                key={step.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <div
                  className="gradient-text"
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    marginBottom: '0.75rem',
                  }}
                >
                  {step.when}
                </div>
                <h3 style={cardTitleStyle}>{step.title}</h3>
                <p style={{ ...cardTextStyle, marginBottom: '1rem' }}>
                  {step.detail}
                </p>
                <p style={cardNoteStyle}>
                  <span className="mono-label" style={{ display: 'block' }}>
                    {content.steps.askLabel}
                  </span>
                  {step.ask}
                </p>
              </div>
            ))}
          </div>
          <p style={{ margin: '2rem 0 0', lineHeight: 1.6 }}>
            {content.steps.note}
          </p>
        </div>
      </section>

      {/* ── References ── */}
      <section className="section">
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">{content.references.eyebrow}</div>
            <h2 className="section-title">{content.references.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {content.references.items.map((item) => (
              <div
                key={item.title}
                className="card hover-lift"
                style={{ padding: '1.75rem' }}
              >
                <div className="card-glow" />
                <h3 style={cardTitleStyle}>{item.title}</h3>
                <p style={cardTextStyle}>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        className="section"
        style={{ background: 'hsl(var(--secondary))' }}
      >
        <div className="site-container">
          <div className="section-header">
            <div className="section-eyebrow">{content.faq.eyebrow}</div>
            <h2 className="section-title">{content.faq.title}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {content.faq.items.map((item) => (
              <div
                key={item.question}
                className="card"
                style={{ padding: '1.75rem' }}
              >
                <h3 style={cardTitleStyle}>{item.question}</h3>
                <p style={cardTextStyle}>{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="section">
        <div className="site-container">
          <div className="section-header">
            <h2 className="section-title">{content.final.title}</h2>
            <p className="section-lead">{content.final.lead}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Link
              className="btn btn-hero btn-lg"
              href={contactHref}
              data-umami-event="legacy-modernization-final-cta"
            >
              {content.cta}
            </Link>
            <Link className="btn btn-outline btn-lg" href={reviewHref}>
              {content.final.reviewCta}
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export function getStaticPaths() {
  return {
    paths: LOCALES.map((locale) => ({ params: { locale } })),
    fallback: false,
  };
}

export function getStaticProps() {
  return {
    props: {},
  };
}
