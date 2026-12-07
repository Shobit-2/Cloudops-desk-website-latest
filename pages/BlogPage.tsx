import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import SEOHead from '../components/SEOHead';
import { blogPosts, formatDate } from '../data/blogPosts';


const categoryColors: Record<string, string> = {
  'Career Guide': 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
  'Interview Prep': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  Technical: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  Tutorial: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  'AI & DevOps': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
};

const BlogPage: React.FC = () => {
  const featuredPost = blogPosts.find((p) => p.featured);
  const regularPosts = blogPosts.filter((p) => !p.featured);

  return (
    <>
      <SEOHead
        title="Blog | IT Career Tips & Insights | CloudOpsDesk"
        description="Expert IT career tips, DevOps insights, interview strategies & job market trends from CloudOpsDesk. Stay ahead in your tech career."
        canonical="/blog"
      />
      <div className="pt-20 sm:pt-24 md:pt-32 pb-10 sm:pb-20">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16 md:mb-20 text-center space-y-4 sm:space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 text-xs font-bold tracking-[0.2em] uppercase">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
          Blog
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
          Insights & <br />
          <span className="text-gradient">Knowledge Hub</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed">
          DevOps tips, freelancing strategies, career advice, and technical deep-dives from our team of industry practitioners.
        </p>
      </div>

      {/* Featured Post */}
      {featuredPost && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 sm:mb-16">
          <Link to={`/blog/${featuredPost.slug}`}>
            <GlassCard className="p-5 sm:p-6 md:p-10 group cursor-pointer" hoverEffect>
              <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 items-center">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full border text-[10px] font-black tracking-widest uppercase ${categoryColors[featuredPost.category]}`}>
                      {featuredPost.category}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-black tracking-widest uppercase">
                      Featured
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight group-hover:text-primary-500 transition-colors">
                    {featuredPost.title}
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    {featuredPost.description}
                  </p>
                  <div className="flex items-center gap-6 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatDate(featuredPost.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {featuredPost.readTime}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-primary-500 font-bold group-hover:gap-3 transition-all">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
                <div className="relative h-64 lg:h-full min-h-[250px] rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5">
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    loading="lazy"
                    width="600"
                    height="400"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              </div>
            </GlassCard>
          </Link>
        </div>
      )}

      {/* Blog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {regularPosts.map((post) => (
            <Link key={post.slug} to={`/blog/${post.slug}`}>
              <GlassCard className="p-6 sm:p-8 flex flex-col group cursor-pointer h-full" hoverEffect>
                {/* Real Image */}
                <div className="relative h-44 rounded-xl overflow-hidden border border-slate-200 dark:border-white/5 mb-6">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    width="400"
                    height="176"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full border text-[10px] font-black tracking-widest uppercase ${categoryColors[post.category] || 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    {post.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-primary-500 transition-colors flex-grow">
                  {post.title}
                </h3>

                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6">
                  {post.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {post.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/5 mt-auto">
                  <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(post.date)}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}</span>
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {/* Coming Soon Note */}
        <div className="mt-16 text-center">
          <p className="text-slate-400 dark:text-slate-500 font-medium text-lg">
            New articles every month on DevOps, cloud, data and IT careers.
          </p>
        </div>
      </div>
    </div>
    </>
  );
};

export default BlogPage;
