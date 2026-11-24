import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  BookOpen, 
  Clock, 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  ArrowLeft, 
  ChevronRight, 
  Sparkles, 
  Tag,
  TrendingUp,
  MessageSquare,
  Check,
  Copy,
  ExternalLink,
  SlidersHorizontal
} from 'lucide-react';
import { BlogArticle, INITIAL_BLOG_ARTICLES, getLocalizedBlogArticle, getLocalizedBlogCategory } from '../data/blogData';
import { AdNative } from './AdNative';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';

interface BlogsScreenProps {
  onNavigate: (screen: any, direction?: any) => void;
  onSelectArticle: (article: BlogArticle) => void;
  isLight?: boolean;
  language?: string;
}

export type BlogCategory = 'All' | 'Real Estate Investments' | 'Interior Design Tips' | 'Market Economics & Finance' | 'Other';

export function BlogsScreen({
  onNavigate,
  onSelectArticle,
  isLight = false,
  language = 'en'
}: BlogsScreenProps) {
  const [articles, setArticles] = useState<BlogArticle[]>(INITIAL_BLOG_ARTICLES);
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory>('All');
  const [selectedPhase, setSelectedPhase] = useState<'ALL' | 'PLAN' | 'WORK' | 'READY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const isRTL = language === 'he' || language === 'ar';

  // Load articles state or sync with Firestore
  useEffect(() => {
    let isMounted = true;
    async function loadArticlesFromFirestore() {
      if (!db) return;
      try {
        setLoading(true);
        const updatedArticles = [...INITIAL_BLOG_ARTICLES];
        
        for (let i = 0; i < updatedArticles.length; i++) {
          const art = updatedArticles[i];
          try {
            const blogRef = doc(db, 'blogs', art.id);
            const snap = await getDoc(blogRef);
            if (snap.exists()) {
              const data = snap.data();
              updatedArticles[i] = {
                ...art,
                likes: typeof data.likes === 'number' ? data.likes : art.likes,
                dislikes: typeof data.dislikes === 'number' ? data.dislikes : art.dislikes,
                ratingSum: typeof data.ratingSum === 'number' ? data.ratingSum : art.ratingSum,
                ratingCount: typeof data.ratingCount === 'number' ? data.ratingCount : art.ratingCount,
              };
            } else {
              // Save initial baseline doc to Firestore
              await setDoc(blogRef, {
                title: art.title,
                category: art.category,
                likes: art.likes,
                dislikes: art.dislikes,
                ratingSum: art.ratingSum,
                ratingCount: art.ratingCount
              }, { merge: true });
            }
          } catch (err) {
            console.warn(`Firestore read notice for ${art.id}:`, err);
          }
        }
        if (isMounted) {
          setArticles(updatedArticles);
        }
      } catch (e) {
        console.warn("Could not sync blogs with Firestore:", e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadArticlesFromFirestore();
    return () => { isMounted = false; };
  }, []);

  const categories: BlogCategory[] = [
    'All',
    'Real Estate Investments',
    'Interior Design Tips',
    'Market Economics & Finance',
    'Other'
  ];

  const localizedArticles = articles.map(art => getLocalizedBlogArticle(art, language));

  const filteredArticles = localizedArticles.filter(art => {
    const originalArticle = articles.find(a => a.id === art.id);
    const matchesCategory = selectedCategory === 'All' || 
      art.category === selectedCategory || 
      (originalArticle && originalArticle.category === selectedCategory);
    
    const matchesPhase = selectedPhase === 'ALL' || (art.phases && art.phases.includes(selectedPhase as any));

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      art.title.toLowerCase().includes(query) ||
      art.subtitle.toLowerCase().includes(query) ||
      art.tags.some(t => t.toLowerCase().includes(query)) ||
      art.author.toLowerCase().includes(query);
    return matchesCategory && matchesPhase && matchesSearch;
  });

  const featuredArticle = localizedArticles[0]; // First article as hero highlighted post

  const getCategoryBadgeColor = (cat: string) => {
    if (cat.includes('Invest') || cat.includes('השקעות')) {
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    }
    if (cat.includes('Design') || cat.includes('עיצוב')) {
      return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
    }
    if (cat.includes('Economics') || cat.includes('כלכלת') || cat.includes('Finance')) {
      return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    }
    return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  };

  const getCategoryCount = (cat: BlogCategory) => {
    if (cat === 'All') return articles.length;
    return articles.filter(a => a.category === cat).length;
  };

  return (
    <div className={`h-full w-full overflow-y-auto pb-32 transition-colors duration-200 ${
      isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#dce5da]'
    }`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header Banner */}
      <div className={`border-b ${isLight ? 'border-[#e1e8e2] bg-white' : 'border-[#1b261d] bg-[#111912]'}`}>
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-[#2ece72]/15 text-[#2ece72] border border-[#2ece72]/30 flex items-center gap-1.5">
                  <BookOpen size={13} />
                  {language === 'he' ? 'מרכז הידע והתובנות' : language === 'ar' ? 'مركز المعرفة والرؤى العقارية' : 'KNOWLEDGE HUB'}
                </span>
                <span className="text-xs text-[#869486] font-mono">
                  {language === 'he' ? `${articles.length} מאמרים זמינים` : language === 'ar' ? `${articles.length} مقال متاح` : `${articles.length} Articles Available`}
                </span>
              </div>
              <h1 className={`text-3xl lg:text-4xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {language === 'he' ? 'בלוגים ומאמרי נדל״ן מקצועיים' : language === 'ar' ? 'مقالات ومدونات Property Genius العقارية' : 'Property Genius Blogs'}
              </h1>
              <p className="text-sm md:text-base text-[#869486] max-w-2xl">
                {language === 'he' 
                  ? 'אסטרטגיות השקעה בנדל״ן מפי מומחים, השראה לעיצוב פנים, ניתוחי שוק מאקרו-כלכליים וטיפים מעשיים לניהול שוכרים.'
                  : language === 'ar'
                  ? 'استراتيجيات استثمار عقاري من خبراء، إلهام التصميم الداخلي، تحليلات الاقتصاد الكلي، ونصائح عملية لإدارة المستأجرين.'
                  : 'Expert real estate investment strategies, interior design inspiration, market economics, and practical landlord management tips.'}
              </p>
            </div>

            {/* Search Input Bar */}
            <div className="relative min-w-[280px] md:w-80">
              <Search size={18} className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-[#869486]`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'he' ? 'חיפוש מאמרים, תגיות, כותבים...' : language === 'ar' ? 'بحث في المقالات، الوسوم، الكُتّاب...' : 'Search articles, tags, authors...'}
                className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 rounded-xl text-sm border outline-none transition-all ${
                  isLight 
                    ? 'bg-[#f0f4f1] border-[#d1dbd2] text-[#0f1811] placeholder-[#869486] focus:border-[#2ece72]' 
                    : 'bg-[#18231a] border-[#27362a] text-white placeholder-[#687a6a] focus:border-[#2ece72]'
                }`}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-xs text-[#869486] hover:text-white`}
                >
                  {language === 'he' ? 'נקה' : language === 'ar' ? 'مسح' : 'Clear'}
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 mt-8 overflow-x-auto no-scrollbar pb-2 pt-1">
            <SlidersHorizontal size={16} className={`text-[#869486] shrink-0 ${isRTL ? 'ml-1' : 'mr-1'}`} />
            {categories.map((category, idx) => {
              const isActive = selectedCategory === category;
              const count = getCategoryCount(category);
              return (
                <button
                  key={`blog-cat-${category}-${idx}`}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 border ${
                    isActive
                      ? 'bg-[#2ece72] text-[#0e1410] border-[#2ece72] shadow-md shadow-[#2ece72]/20 font-black'
                      : isLight
                        ? 'bg-white text-[#4a584c] border-[#d1dbd2] hover:bg-[#f0f4f1] hover:border-[#2ece72]/50'
                        : 'bg-[#162018] text-[#91a393] border-[#233125] hover:bg-[#1f2d22] hover:text-white hover:border-[#2ece72]/40'
                  }`}
                >
                  <span>{getLocalizedBlogCategory(category, language)}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive 
                      ? 'bg-[#0e1410]/15 text-[#0e1410] font-black' 
                      : isLight 
                        ? 'bg-[#e4ede5] text-[#556657]' 
                        : 'bg-[#243326] text-[#7a8c7c]'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Phase Filter Quick Buttons */}
          <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            <span className="text-[11px] font-bold text-[#869486] shrink-0 uppercase tracking-wider">
              {language === 'he' ? 'סינון לפי שלב נכס:' : language === 'ar' ? 'تصفية حسب مرحلة العقار:' : 'Property Phase:'}
            </span>
            {(['ALL', 'PLAN', 'WORK', 'READY'] as const).map(p => {
              const isAct = selectedPhase === p;
              return (
                <button
                  key={`phase-filter-${p}`}
                  onClick={() => setSelectedPhase(p)}
                  className={`px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                    isAct
                      ? p === 'PLAN' ? 'bg-[#C65B6D] text-white border-[#C65B6D] shadow-sm' :
                        p === 'WORK' ? 'bg-[#ffb961] text-[#0e1410] border-[#ffb961] shadow-sm' :
                        p === 'READY' ? 'bg-[#2ece72] text-[#0e1410] border-[#2ece72] shadow-sm' :
                        'bg-[#2ece72] text-[#0e1410] border-[#2ece72] shadow-sm'
                      : isLight
                        ? 'bg-white text-[#556657] border-[#d1dbd2] hover:bg-[#e4ede5]'
                        : 'bg-[#152017] text-[#869486] border-[#223124] hover:text-white'
                  }`}
                >
                  {p === 'ALL' ? (language === 'he' ? 'הכל' : language === 'ar' ? 'الكل' : 'ALL') : p}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-10">

        {/* Featured Hero Article (Only shown when "All" category selected and no active search query) */}
        {selectedCategory === 'All' && !searchQuery && featuredArticle && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => onSelectArticle(featuredArticle)}
            className={`rounded-3xl border overflow-hidden cursor-pointer transition-all duration-300 group shadow-lg ${
              isLight 
                ? 'bg-white border-[#e1e8e2] hover:border-[#2ece72]/60 hover:shadow-xl' 
                : 'bg-[#131d15] border-[#212e23] hover:border-[#2ece72]/50 hover:shadow-2xl'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              <div className="lg:col-span-7 relative h-64 lg:h-auto overflow-hidden">
                <img 
                  src={featuredArticle.coverImage} 
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent lg:hidden" />
                <span className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#2ece72] text-[#0e1410] shadow-md flex items-center gap-1.5`}>
                  <TrendingUp size={13} />
                  {language === 'he' ? 'מאמר מומלץ' : language === 'ar' ? 'مقال مميز' : 'FEATURED ARTICLE'}
                </span>

                {/* Phase Pills on Featured Article */}
                <div className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} flex items-center gap-1.5 z-10`}>
                  {featuredArticle.phases?.map(p => (
                    <span
                      key={`feat-phase-${p}`}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase backdrop-blur-md border ${
                        p === 'PLAN' ? 'bg-[#C65B6D]/90 text-white border-[#C65B6D]' :
                        p === 'WORK' ? 'bg-[#ffb961]/90 text-[#0e1410] border-[#ffb961]' :
                        'bg-[#2ece72]/90 text-[#0e1410] border-[#2ece72]'
                      }`}
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-[#869486]">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getCategoryBadgeColor(featuredArticle.category)}`}>
                      {getLocalizedBlogCategory(featuredArticle.category, language)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={13} />
                      {featuredArticle.readTime}
                    </span>
                    <span>•</span>
                    <span>{featuredArticle.publishedAt}</span>
                  </div>

                  <h2 className={`text-xl lg:text-2xl font-bold tracking-tight group-hover:text-[#2ece72] transition-colors ${
                    isLight ? 'text-[#0f1811]' : 'text-white'
                  }`}>
                    {featuredArticle.title}
                  </h2>

                  <p className="text-sm text-[#869486] line-clamp-3 leading-relaxed">
                    {featuredArticle.subtitle}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#233125]/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={featuredArticle.authorImage} 
                      alt={featuredArticle.author} 
                      className="w-10 h-10 rounded-full object-cover border border-[#2ece72]/40"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {featuredArticle.author}
                      </p>
                      <p className="text-[11px] text-[#869486]">
                        {featuredArticle.authorRole}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[#2ece72] text-xs font-bold group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                    <span>{language === 'he' ? 'קרא מאמר מלא' : language === 'ar' ? 'قراءة المقال بالكامل' : 'Read Article'}</span>
                    <ChevronRight size={16} className="rtl:rotate-180" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Section Title */}
        <div className="flex items-center justify-between">
          <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
            {selectedCategory === 'All' 
              ? (language === 'he' ? 'כל המאמרים' : language === 'ar' ? 'جميع المقالات' : 'All Articles') 
              : getLocalizedBlogCategory(selectedCategory, language)}
          </h2>
          <span className="text-xs text-[#869486]">
            {language === 'he' 
              ? `מציג ${filteredArticles.length} מאמרים` 
              : language === 'ar'
              ? `عرض ${filteredArticles.length} مقالات`
              : `Showing ${filteredArticles.length} article${filteredArticles.length !== 1 ? 's' : ''}`}
          </span>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className={`p-12 text-center rounded-3xl border ${
            isLight ? 'bg-white border-[#e1e8e2]' : 'bg-[#131d15] border-[#212e23]'
          }`}>
            <BookOpen size={40} className="mx-auto text-[#869486] mb-3" />
            <h3 className={`text-lg font-bold mb-1 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {language === 'he' ? 'לא נמצאו מאמרים' : language === 'ar' ? 'لم يتم العثور على مقالات' : 'No articles found'}
            </h3>
            <p className="text-sm text-[#869486] mb-4">
              {language === 'he' 
                ? 'נסה לבחור קטגוריה אחרת או לעדכן את מילות החיפוש.' 
                : language === 'ar'
                ? 'يرجى تجربة تصنيف آخر أو تغيير كلمات البحث.'
                : 'Try adjusting your category filter or search query.'}
            </p>
            <button 
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="px-4 py-2 bg-[#2ece72] text-[#0e1410] font-bold text-xs rounded-xl cursor-pointer"
            >
              {language === 'he' ? 'איפוס סינונים' : language === 'ar' ? 'إعادة ضبط التصفيات' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article, idx) => {
              const avgRating = article.ratingCount > 0 
                ? (article.ratingSum / article.ratingCount).toFixed(1) 
                : '5.0';

              return (
                <motion.div
                  key={`blog-art-${article.id}-${idx}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  onClick={() => onSelectArticle(article)}
                  className={`rounded-2xl border overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between ${
                    isLight 
                      ? 'bg-white border-[#e1e8e2] hover:border-[#2ece72]/60 hover:shadow-lg' 
                      : 'bg-[#131e15] border-[#223124] hover:border-[#2ece72]/50 hover:shadow-xl'
                  }`}
                >
                  {/* Card Header Cover Image */}
                  <div>
                    <div className="relative h-48 overflow-hidden bg-[#18231a]">
                      <img 
                        src={article.coverImage} 
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className={`absolute top-3 ${isRTL ? 'right-3' : 'left-3'} flex items-center gap-1.5`}>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md shadow-sm ${getCategoryBadgeColor(article.category)}`}>
                          {getLocalizedBlogCategory(article.category, language)}
                        </span>
                      </div>

                      {/* Phase pills on card cover */}
                      <div className={`absolute top-3 ${isRTL ? 'left-3' : 'right-3'} flex items-center gap-1 z-10`}>
                        {article.phases?.map(p => (
                          <span
                            key={`grid-phase-${article.id}-${p}`}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase backdrop-blur-md border ${
                              p === 'PLAN' ? 'bg-[#C65B6D]/85 text-white border-[#C65B6D]' :
                              p === 'WORK' ? 'bg-[#ffb961]/85 text-[#0e1410] border-[#ffb961]' :
                              'bg-[#2ecc71]/85 text-[#0e1410] border-[#2ecc71]'
                            }`}
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                      <div className={`absolute bottom-3 ${isRTL ? 'left-3' : 'right-3'} px-2 py-0.5 rounded-md text-[10px] font-medium bg-black/60 text-white backdrop-blur-md flex items-center gap-1`}>
                        <Clock size={11} />
                        {article.readTime}
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-[#869486]">
                        <span>{article.publishedAt}</span>
                        <div className="flex items-center gap-1 text-amber-400 font-bold">
                          <Star size={12} className="fill-amber-400" />
                          <span>{avgRating}</span>
                          <span className="text-[#869486] font-normal">({article.ratingCount})</span>
                        </div>
                      </div>

                      <h3 className={`text-base font-bold line-clamp-2 leading-snug group-hover:text-[#2ece72] transition-colors ${
                        isLight ? 'text-[#0f1811]' : 'text-white'
                      }`}>
                        {article.title}
                      </h3>

                      <p className="text-xs text-[#869486] line-clamp-2 leading-relaxed">
                        {article.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Author & Footer Reactions */}
                  <div className="px-5 pb-5 pt-3 border-t border-[#1f2c21]/40 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={article.authorImage} 
                        alt={article.author} 
                        className="w-7 h-7 rounded-full object-cover border border-[#2ece72]/30"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className={`text-[11px] font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {article.author}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#869486]">
                      <span className="flex items-center gap-1">
                        <ThumbsUp size={12} className="text-[#2ece72]" />
                        {article.likes}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Native Ad Banner for FREE Plan Users */}
        <div className="pt-8">
          <AdNative variant="property" />
        </div>
      </div>
    </div>
  );
}
