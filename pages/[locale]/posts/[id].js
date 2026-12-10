import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef } from 'react';

import Layout from '../../../components/Layout';
import { normalizeLocale, useTranslation } from '../../../lib/i18n';
import { getAllPostIds, getPostData } from '../../../lib/posts';
import {
  getAuthorName,
  getBlogPostingJsonLd,
  getPostOgImage,
} from '../../../lib/site';

let mermaidRenderCounter = 0;

const formatDate = (value, locale) => {
  if (!value) return '';
  return new Date(`${value}T00:00:00Z`).toLocaleDateString(
    locale === 'hu' ? 'hu-HU' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    },
  );
};

const getMetaDescription = (postData) => {
  return (
    postData.metaDescription ||
    postData.lead ||
    'Technical article from MONAD SYSTEMS.'
  );
};

const normalizeMermaidSource = (source) => {
  if (!source) {
    return source;
  }

  // Prefer top-down flowcharts in posts for better readability on narrower screens.
  return source.replace(
    /^\s*(flowchart|graph)\s+(LR|RL)\b/im,
    (_, keyword) => `${keyword} TD`,
  );
};

const getDiagramCaption = (preBlock) => {
  const heading = preBlock.previousElementSibling;
  if (!heading || !/^H[1-6]$/.test(heading.tagName)) {
    return null;
  }

  const raw = (heading.textContent || '').trim();
  if (!raw) {
    return null;
  }

  // Hungarian posts mark figure headings with "Vizuál:" instead of "Visual:".
  const visualPrefix = /^(visual|vizuál):\s*/i;
  const isVisualHeading = visualPrefix.test(raw);
  const text = raw.replace(visualPrefix, '').trim() || raw;

  return {
    heading,
    text,
    isVisualHeading,
  };
};

export default function PostPage({ postData }) {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const contentRef = useRef(null);
  const postTags = Array.isArray(postData.tags)
    ? postData.tags
        .map((tag) => String(tag).trim())
        .filter((tag) => tag.length > 0)
    : [];

  useEffect(() => {
    if (!router.isReady || locale !== 'en') return;
    const nextPath = router.asPath.replace(/^\/en(?=\/|$)/, '') || '/';
    if (nextPath !== router.asPath) {
      router.replace(nextPath);
    }
  }, [locale, router]);

  useEffect(() => {
    let isCanceled = false;

    const renderMermaid = async () => {
      const root = contentRef.current;
      if (!root) return;

      const mermaidCodeBlocks = root.querySelectorAll(
        'pre > code.language-mermaid',
      );
      if (!mermaidCodeBlocks.length) return;

      const mermaidModule = await import('mermaid');
      const { default: DOMPurify } = await import('dompurify');
      if (isCanceled) return;

      const mermaid = mermaidModule.default;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: {
          darkMode: true,
          background: '#111827',
          textColor: '#E8EEF8',
          primaryColor: '#40E0D0',
          primaryTextColor: '#0F172A',
          primaryBorderColor: '#2FB8AA',
          secondaryColor: '#1E293B',
          secondaryTextColor: '#E8EEF8',
          tertiaryColor: '#162132',
          lineColor: '#7AB8C7',
          clusterBkg: '#0E1827',
          clusterBorder: '#2A3E58',
          edgeLabelBackground: '#0E1827',
        },
        suppressErrorRendering: false,
      });

      const tasks = Array.from(mermaidCodeBlocks).map(async (codeBlock) => {
        const preBlock = codeBlock.parentElement;
        if (!preBlock || preBlock.dataset.mermaidReplaced === 'true') {
          return;
        }

        const source = normalizeMermaidSource(
          (codeBlock.textContent || '').trim(),
        );
        if (!source) {
          return;
        }

        const caption = getDiagramCaption(preBlock);

        const mermaidContainer = document.createElement('div');
        mermaidContainer.className = 'mermaid';

        try {
          mermaidRenderCounter += 1;
          const renderId = `mermaid-${postData.id}-${mermaidRenderCounter}`;
          const { svg } = await mermaid.render(renderId, source);
          if (isCanceled) {
            return;
          }

          mermaidContainer.innerHTML = DOMPurify.sanitize(svg, {
            ADD_TAGS: ['foreignObject'],
            ADD_ATTR: ['dominant-baseline'],
            HTML_INTEGRATION_POINTS: { foreignobject: true },
          });
          const figure = document.createElement('figure');
          figure.className = 'diagram-figure';
          figure.appendChild(mermaidContainer);

          if (caption?.text) {
            const figcaption = document.createElement('figcaption');
            figcaption.className = 'diagram-figure__caption';
            figcaption.textContent = caption.text;
            figure.appendChild(figcaption);
          }

          preBlock.dataset.mermaidReplaced = 'true';
          preBlock.replaceWith(figure);

          if (caption?.isVisualHeading && caption.heading.isConnected) {
            caption.heading.remove();
          }
        } catch {
          // Keep original code block visible when a diagram definition is invalid.
        }
      });

      await Promise.all(tasks);
    };

    // Mermaid blocks the main thread for hundreds of milliseconds, so load it
    // only once the first diagram comes within a few screens of the viewport.
    const firstDiagram = contentRef.current?.querySelector(
      'pre > code.language-mermaid',
    );
    if (!firstDiagram) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        renderMermaid().catch(() => {});
      },
      { rootMargin: '1000px 0px' },
    );
    observer.observe(firstDiagram.parentElement);

    return () => {
      isCanceled = true;
      observer.disconnect();
    };
  }, [postData.id]);

  const metaDescription = getMetaDescription(postData);

  return (
    <Layout
      title={`${postData.title} | MONAD SYSTEMS`}
      description={metaDescription}
      ogType="article"
      ogImage={getPostOgImage(postData)}
      jsonLd={getBlogPostingJsonLd(postData, metaDescription)}
      isTranslated={!postData.isFallbackLocale}
    >
      <article className="site-container blog-post">
        <div className="blog-post__meta">
          <Link
            href={locale === 'en' ? '/posts' : `/${locale}/posts`}
            className="blog-post__back-link"
          >
            {t('posts.detail.allPosts', 'All posts')}
          </Link>

          <span>
            {getAuthorName(locale)}
            {postData.date ? (
              <>
                {' · '}
                <time dateTime={postData.date}>
                  {formatDate(postData.date, locale)}
                </time>
              </>
            ) : null}
          </span>
        </div>

        {postData.isFallbackLocale ? (
          <p className="section-lead" role="status">
            {t(
              'posts.detail.fallbackNotice',
              'This article is not yet available in this language. Showing English version.',
            )}
          </p>
        ) : null}

        <h1 className="blog-post__title">{postData.title}</h1>

        {postData.lead ? (
          <p className="blog-post__lead">{postData.lead}</p>
        ) : null}

        {postTags.length ? (
          <ul
            className="blog-post__tags"
            aria-label={t('posts.detail.postTopics', 'Post topics')}
          >
            {postTags.map((tag) => (
              <li key={tag} className="blog-post__tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        {postData.image ? (
          // The cover repeats the title, so screen readers skip it.
          <picture>
            {postData.imageWebp ? (
              <source
                srcSet={postData.imageWebpSrcSet || postData.imageWebp}
                // The cover spans the article, which is the viewport minus
                // its 24px side padding.
                sizes="calc(100vw - 48px)"
                type="image/webp"
              />
            ) : null}
            <img
              className="blog-post__cover"
              src={postData.image}
              alt=""
              width={1200}
              height={630}
              fetchPriority="high"
            />
          </picture>
        ) : null}

        <div
          ref={contentRef}
          className="blog-post__content"
          dangerouslySetInnerHTML={{ __html: postData.contentHtml }}
        />
      </article>
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: getAllPostIds(),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const locale = normalizeLocale(params?.locale);
  const postData = await getPostData(locale, params.id);
  return {
    props: {
      postData,
    },
  };
}
