import React from 'react';
import { BookOpen, Clock, ChevronRight, ChevronLeft, ArrowRight, ArrowLeft, Sparkles, ExternalLink, Tag } from 'lucide-react';
import { BlogArticle, PropertyPhaseTag, INITIAL_BLOG_ARTICLES, getLocalizedBlogArticle, getLocalizedBlogCategory } from '../data/blogData';
import { useShowBlogsInsidePages } from '../lib/remoteConfig';

interface PhaseBlogCardsSectionProps {
  phase: PropertyPhaseTag;
  language?: string;
  isLight?: boolean;
  onSelectArticle?: (article: BlogArticle) => void;
  onNavigate?: (screen: any, direction?: any) => void;
  showBlogsInsidePages?: boolean;
}

export function PhaseBlogCardsSection({
  phase,
  language = 'en',
  isLight = false,
  onSelectArticle,
  onNavigate,
  showBlogsInsidePages: showBlogsInsidePagesProp
}: PhaseBlogCardsSectionProps) {
  const isRTL = language === 'he';
  const remoteConfigShowBlogs = useShowBlogsInsidePages();
  const isVisible = showBlogsInsidePagesProp !== undefined ? showBlogsInsidePagesProp : remoteConfigShowBlogs;

  // Firebase Remote Config flag: 'show_blogs_inside_pages' (default = true).
  // If false, hide the blog items from the phases pages and show them only inside the blogs section.
  if (!isVisible) return null;

  // Filter articles tagged for this specific phase
  const relevantArticles = INITIAL_BLOG_ARTICLES
    .filter(art => art.phases && art.phases.includes(phase))
    .map(art => getLocalizedBlogArticle(art, language));

  if (relevantArticles.length === 0) return null;

  const handleArticleClick = (article: BlogArticle) => {
    // Dispatch global custom event for robust cross-component routing
    try {
      window.dispatchEvent(new CustomEvent('open-blog-article', { detail: article }));
    } catch (e) {
      console.warn('Could not dispatch open-blog-article event:', e);
    }

    if (onSelectArticle) {
      onSelectArticle(article);
    } else if (onNavigate) {
      onNavigate('blogs', 'push');
    }
  };

  const getPhaseColorConfig = (p: PropertyPhaseTag) => {
    switch (p) {
      case 'PLAN':
        return {
          bg: 'bg-[#C65B6D]/15',
          border: 'border-[#C65B6D]/40',
          text: 'text-[#C65B6D]',
          solidBg: 'bg-[#C65B6D]',
          name: language === 'he' ? 'שלב התכנון' : 'PLAN'
        };
      case 'WORK':
        return {
          bg: 'bg-[#ffb961]/15',
          border: 'border-[#ffb961]/40',
          text: 'text-[#ffb961]',
          solidBg: 'bg-[#ffb961]',
          name: language === 'he' ? 'שלב העבודה' : 'WORK'
        };
      case 'READY':
        return {
          bg: 'bg-[#2ecc71]/15',
          border: 'border-[#2ecc71]/40',
          text: 'text-[#2ecc71]',
          solidBg: 'bg-[#2ecc71]',
          name: language === 'he' ? 'שלב מוכן' : 'READY'
        };
    }
  };

  const currentPhaseConfig = getPhaseColorConfig(phase);

  const getSectionTitle = () => {
    if (language === 'he') {
      switch (phase) {
        case 'PLAN':
          return 'תובנות ומדריכים לשלב התכנון (PLAN)';
        case 'WORK':
          return 'מדריכים והמלצות לשלב העבודה והשיפוץ (WORK)';
        case 'READY':
          return 'מדריכים וניהול שוטף לשלב מוכן (READY)';
      }
    }
    switch (phase) {
      case 'PLAN':
        return 'Planning Stage Insights & Recommended Reading';
      case 'WORK':
        return 'Renovation & Work Stage Recommended Reading';
      case 'READY':
        return 'Property Management & Rental Guides (READY)';
    }
  };

  const getSectionSubtitle = () => {
    if (language === 'he') {
      switch (phase) {
        case 'PLAN':
          return 'אסטרטגיות תכנון, תשתיות בית חכם 2026 ואופטימיזציית השקעות המותאמות לשלב זה.';
        case 'WORK':
          return 'פתרונות חומרה מתקדמים, התקנת IoT וחיסכון בעלויות תפעול בזמן שיפוץ ועבודה.';
        case 'READY':
          return 'ניהול שוכרים, מקסום תשואה, תחזוקה מונעת וייעול הכנסות שוטפות.';
      }
    }
    switch (phase) {
      case 'PLAN':
        return 'Strategic planning, 2026 smart home pre-wiring, and yield optimization tagged for this stage.';
      case 'WORK':
        return 'Advanced hardware deployment, smart IoT installations, and OpEx reduction during renovation.';
      case 'READY':
        return 'Tenant retention, lease optimization, predictive maintenance, and cash flow strategies.';
    }
  };

  return (
    <section className="mt-10 pt-6 border-t border-[#2ece72]/20 space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${currentPhaseConfig.bg} ${currentPhaseConfig.border} ${currentPhaseConfig.text} shadow-sm`}>
            <BookOpen size={20} />
          </div>
          <div className="text-start min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {getSectionTitle()}
              </h3>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${currentPhaseConfig.bg} ${currentPhaseConfig.border} ${currentPhaseConfig.text}`}>
                {phase}
              </span>
            </div>
            <p className={`text-xs mt-0.5 font-medium ${isLight ? 'text-[#526354]' : 'text-[#869486]'}`}>
              {getSectionSubtitle()}
            </p>
          </div>
        </div>

        {/* Action button to view full library */}
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('blogs', 'push')}
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 border ${
              isLight
                ? 'bg-white hover:bg-[#eaf2eb] text-[#1e4d2b] border-[#d0dad1] shadow-xs hover:border-[#2ecc71]'
                : 'bg-[#152017] hover:bg-[#1d2d20] text-[#2ecc71] border-[#2ece72]/30 shadow-md hover:border-[#2ecc71]'
            }`}
          >
            <span>{language === 'he' ? 'לכל המאמרים בבלוג' : 'Browse All Blogs'}</span>
            {isRTL ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        )}
      </div>

      {/* Grid of Relevant Blog Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
        {relevantArticles.map((article) => {
          const original = INITIAL_BLOG_ARTICLES.find(a => a.id === article.id);
          const articlePhases = original?.phases || article.phases || [];

          return (
            <article
              key={`phase-blog-${phase}-${article.id}`}
              onClick={() => handleArticleClick(article)}
              className={`group rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between ${
                isLight
                  ? 'bg-white hover:bg-[#fbfdfb] border-[#d4ded5] hover:border-[#2ecc71] shadow-sm hover:shadow-md'
                  : 'bg-[#121a14]/90 hover:bg-[#152218] border-[#2ece72]/20 hover:border-[#2ece72]/60 shadow-xl hover:shadow-[#2ecc71]/5'
              }`}
            >
              {/* Cover Image & Phase Badges */}
              <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-[#0c120d]">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Category Pill Top Left */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg backdrop-blur-md bg-black/60 text-white border border-white/20">
                    {getLocalizedBlogCategory(article.category, language)}
                  </span>
                </div>

                {/* Phase Pills Top Right */}
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                  {articlePhases.map((p) => {
                    const isCurrent = p === phase;
                    const pConfig = getPhaseColorConfig(p);
                    return (
                      <span
                        key={`pill-${article.id}-${p}`}
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md backdrop-blur-md border ${
                          isCurrent 
                            ? `${pConfig.solidBg} text-[#0e1410] font-black shadow-sm border-white/40`
                            : `bg-black/60 ${pConfig.text} ${pConfig.border}`
                        }`}
                      >
                        {p}
                      </span>
                    );
                  })}
                </div>

                {/* Read time badge bottom right */}
                <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1 text-[11px] font-bold text-white/90 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">
                  <Clock size={12} className="text-[#2ecc71]" />
                  <span>{article.readTime}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between text-start">
                <div>
                  <h4 className={`text-sm sm:text-base font-black leading-snug line-clamp-2 transition-colors ${
                    isLight 
                      ? 'text-[#0f1811] group-hover:text-[#1e6b35]' 
                      : 'text-white group-hover:text-[#2ecc71]'
                  }`}>
                    {article.title}
                  </h4>
                  <p className={`text-xs leading-relaxed line-clamp-2 mt-1.5 font-normal ${
                    isLight ? 'text-[#4e5e50]' : 'text-[#869486]'
                  }`}>
                    {article.subtitle}
                  </p>
                </div>

                {/* Card Footer: Author + Read Link */}
                <div className="mt-4 pt-3 border-t border-dashed border-[#2ece72]/15 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={article.authorImage}
                      alt={article.author}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover border border-[#2ece72]/30 shrink-0"
                    />
                    <span className={`text-[11px] font-semibold truncate ${
                      isLight ? 'text-[#4a5a4c]' : 'text-[#a1b0a3]'
                    }`}>
                      {article.author}
                    </span>
                  </div>

                  <span className={`inline-flex items-center gap-1 text-xs font-black shrink-0 ${
                    isLight ? 'text-[#1e6b35]' : 'text-[#2ecc71]'
                  } group-hover:translate-x-0.5 transition-transform`}>
                    <span>{language === 'he' ? 'קרא מאמר' : 'Read'}</span>
                    {isRTL ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
