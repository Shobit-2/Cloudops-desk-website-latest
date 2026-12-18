import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import NotFoundPage from '../components/NotFoundPage';
import { blogPosts, getPostBySlug, formatDate } from '../data/blogPosts';

const BASE_URL = 'https://cloudopsdesk.in';

const BlogPostPage: React.FC = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  if (!post) return <NotFoundPage />;

  const path = `/blog/${post.slug}`;
  const Body = post.body;
  // Related reading: posts sharing the most tags, then same category, newest first.
  const tagSet = new Set(post.tags.map((t) => t.toLowerCase()));
  const more = blogPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score: p.tags.filter((t) => tagSet.has(t.toLowerCase())).length * 2 + (p.category === post.category ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, 3)
    .map(({ p }) => p);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: `${BASE_URL}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { '@type': 'Organization', name: 'CloudOpsDesk engineering team', url: `${BASE_URL}/about` },
    ...(post.sources?.length ? { citation: post.sources.map((s) => s.url) } : {}),
    publisher: {
      '@type': 'Organization',
      name: 'CloudOpsDesk',
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/og-image.png` },
    },
    mainEntityOfPage: `${BASE_URL}${path}`,
    keywords: post.tags.join(', '),
  };

  return (
    <>
      <SEOHead
        title={post.seoTitle ?? (post.title.length <= 45 ? `${post.title} | CloudOpsDesk` : post.title)}
        description={post.description}
        canonical={path}
        ogType="article"
        image={post.image}
        pageType="WebPage"
        schema={articleSchema}
        parents={[{ name: 'Blog', path: '/blog' }]}
      />
      <article className="pt-28 sm:pt-32 pb-12 px-4 sm:px-6 max-w-3xl mx-auto">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-primary-700 dark:text-primary-400 mb-8">
          <ArrowLeft className="w-4 h-4" /> All articles
        </Link>
        <p className="text-xs font-black tracking-widest uppercase text-primary-700 dark:text-primary-400 mb-3">{post.category}</p>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-6">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 mb-10">
          <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /><time dateTime={post.date}>{formatDate(post.date)}</time></span>
          {post.updated && post.updated !== post.date && (
            <span>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></span>
          )}
          <span className="flex items-center gap-2"><Clock className="w-4 h-4" />{post.readTime}</span>
          <span>By the <Link to="/about" className="underline underline-offset-2">CloudOpsDesk engineering team</Link></span>
        </div>
        {/* WebP (640 and 1200 wide) with the JPG as fallback; the JPG stays the og:image */}
        <picture>
          <source
            type="image/webp"
            srcSet={`${post.image.replace(/\.jpg$/, '-640.webp')} 640w, ${post.image.replace(/\.jpg$/, '.webp')} 1200w`}
            sizes="(max-width: 800px) 100vw, 768px"
          />
          <img
            src={post.image}
            alt={`${post.category} cover: ${post.title}`}
            fetchPriority="high"
            width="1200"
            height="630"
            className="w-full rounded-2xl border border-slate-200 dark:border-white/5 mb-10 object-cover aspect-[1200/630]"
          />
        </picture>
        <Body />

        {post.sources?.length ? (
          <section className="mt-12">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">References</h2>
            <ul className="list-disc pl-6 space-y-2 text-slate-600 dark:text-slate-300">
              {post.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">{s.label}</a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-primary-500/10 border border-primary-500/20">
          <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">Need an expert on your side?</p>
          <p className="text-slate-700 dark:text-slate-300 mb-4">
            Stuck on something like this at work? Our{' '}
            <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link>{' '}
            pairs you with an experienced engineer on your live task, over screen share, while you stay in control.
          </p>
          <Link
            to={post.related.path}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-700 text-white rounded-xl font-bold hover:bg-primary-800 transition-colors"
          >
            {post.related.label} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </article>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6">Related articles</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {more.map((p) => (
            <Link
              key={p.slug}
              to={`/blog/${p.slug}`}
              className="block p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors"
            >
              <p className="text-xs font-black tracking-widest uppercase text-slate-500 mb-2">{p.category}</p>
              <p className="font-bold text-slate-900 dark:text-white">{p.title}</p>
            </Link>
          ))}
        </div>
      </section>
      <QuoteForm />
    </>
  );
};

export default BlogPostPage;
