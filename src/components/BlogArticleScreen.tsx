import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Clock, 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  BookOpen, 
  Check, 
  Copy, 
  ExternalLink,
  ChevronRight,
  MessageSquare,
  Sparkles,
  User,
  Heart,
  Send,
  Tag
} from 'lucide-react';
import { BlogArticle, INITIAL_BLOG_ARTICLES, getLocalizedBlogArticle, getLocalizedBlogCategory } from '../data/blogData';
import { AdNative } from './AdNative';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';

interface BlogArticleScreenProps {
  article: BlogArticle;
  onBack: () => void;
  onSelectArticle: (article: BlogArticle) => void;
  isLight?: boolean;
  language?: string;
}

export function BlogArticleScreen({
  article,
  onBack,
  onSelectArticle,
  isLight = false,
  language = 'en'
}: BlogArticleScreenProps) {
  const isRTL = language === 'he' || language === 'ar';
  const [currentArticle, setCurrentArticle] = useState<BlogArticle>(article);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(null);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  // Localized comments
  const defaultComments = language === 'ar' ? [
    {
      id: 'c1',
      author: 'طارق المنصوري',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      date: 'منذ ساعتين',
      text: 'تحليل دقيق ومميز للغاية! تفصيل صافي الدخل التشغيلي ومعدلات الرسملة يتطابق تماماً مع ما نراه في العقارات السكنية المتعددة حالياً.',
      likes: 12
    },
    {
      id: 'c2',
      author: 'نور الهاشمي',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      date: 'أمس',
      text: 'النصائح المتعلقة بالإضاءة الطبيعية والنباتات الداخلية ممتازة جداً. قمنا بتطبيقها في عدة شقق استوديو الشهر الماضي وكانت ردود فعل المستأجرين رائعة.',
      likes: 8
    }
  ] : (language === 'he' ? [
    {
      id: 'c1',
      author: 'דוד מילר',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      date: 'לפני שעתיים',
      text: 'מדדים מנוסחים בצורה מעולה! הניתוח של NOI ושיעורי התשואה תואם בדיוק את מה שאנו רואים בנכסי מולטי-פמילי עירוניים כעת.',
      likes: 12
    },
    {
      id: 'c2',
      author: 'סופיה צ\'ן',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      date: 'אתמול',
      text: 'הטיפים לגבי תאורה ביופילית וצמחים מעולים. יישמנו זאת ב-4 דירות סטודיו בחודש שעבר והמשוב מהדיירים היה מדהים.',
      likes: 8
    }
  ] : [
    {
      id: 'c1',
      author: 'David Miller',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      date: '2 hours ago',
      text: 'Extremely well articulated metrics! The breakdown on net operating income and cap rates matches what we are seeing in urban multi-family assets right now.',
      likes: 12
    },
    {
      id: 'c2',
      author: 'Sophia Chen',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      date: '1 day ago',
      text: 'The advice on biophilic lighting and indoor plants is spot on. We implemented these in 4 studio units last month and tenant feedback was fantastic.',
      likes: 8
    }
  ]);

  const [comments, setComments] = useState<Array<{ id: string; author: string; avatar: string; date: string; text: string; likes: number }>>(defaultComments);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentArticle(article);
    setUserReaction(null);
    setUserRating(null);
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [article]);

  useEffect(() => {
    setComments(defaultComments);
  }, [language]);

  // Localized current article
  const localizedArticle = getLocalizedBlogArticle(currentArticle, language);

  // Handle Like/Dislike reaction
  const handleReaction = async (type: 'like' | 'dislike') => {
    if (userReaction === type) return;

    let newLikes = currentArticle.likes;
    let newDislikes = currentArticle.dislikes;

    if (type === 'like') {
      newLikes += 1;
      if (userReaction === 'dislike') newDislikes = Math.max(0, newDislikes - 1);
    } else {
      newDislikes += 1;
      if (userReaction === 'like') newLikes = Math.max(0, newLikes - 1);
    }

    setUserReaction(type);
    setCurrentArticle(prev => ({
      ...prev,
      likes: newLikes,
      dislikes: newDislikes
    }));

    // Firestore sync
    if (db) {
      try {
        const blogRef = doc(db, 'blogs', article.id);
        await updateDoc(blogRef, {
          likes: newLikes,
          dislikes: newDislikes
        });
      } catch (err) {
        console.warn("Error updating reaction in Firestore:", err);
      }
    }
  };

  // Handle Star Rating submission
  const handleRating = async (ratingVal: number) => {
    if (userRating) return; // Prevent double rating

    const newCount = currentArticle.ratingCount + 1;
    const newSum = currentArticle.ratingSum + ratingVal;

    setUserRating(ratingVal);
    setCurrentArticle(prev => ({
      ...prev,
      ratingCount: newCount,
      ratingSum: newSum
    }));

    // Firestore sync
    if (db) {
      try {
        const blogRef = doc(db, 'blogs', article.id);
        await updateDoc(blogRef, {
          ratingCount: newCount,
          ratingSum: newSum
        });
      } catch (err) {
        console.warn("Error updating rating in Firestore:", err);
      }
    }
  };

  // Copy article link to clipboard
  const handleCopyLink = () => {
    const url = window.location.origin + '/blogs#' + currentArticle.id;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Handle new comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment = {
      id: 'comment-' + Date.now(),
      author: isRTL ? 'אתה (משקיע)' : 'You (Investor)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      date: isRTL ? 'הרגע' : 'Just now',
      text: commentText.trim(),
      likes: 0
    };

    setComments([newComment, ...comments]);
    setCommentText('');
  };

  // Calculate average rating score
  const avgScore = currentArticle.ratingCount > 0 
    ? (currentArticle.ratingSum / currentArticle.ratingCount).toFixed(1) 
    : '5.0';

  // Related articles (excluding current)
  const relatedArticles = INITIAL_BLOG_ARTICLES
    .filter(a => a.id !== currentArticle.id)
    .slice(0, 3);

  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case 'Real Estate Investments':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'Interior Design Tips':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'Market Economics & Finance':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      default:
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div 
      ref={containerRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`h-full w-full overflow-y-auto pb-32 transition-colors duration-200 ${
        isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-[#dce5da]'
      }`}
    >
      {/* Top Sticky Navigation Bar */}
      <div className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        isLight ? 'bg-white/90 border-[#e1e8e2]' : 'bg-[#0e150f]/90 border-[#1c291e]'
      }`}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isLight 
                ? 'bg-[#eef3ef] text-[#0f1811] hover:bg-[#2ece72] hover:text-[#0e1410]' 
                : 'bg-[#18251a] text-white hover:bg-[#2ece72] hover:text-[#0e1410]'
            }`}
          >
            <ArrowLeft size={16} className={isRTL ? 'rotate-180' : ''} />
            <span>{language === 'ar' ? 'رجوع' : isRTL ? 'חזרה' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowShareModal(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isLight 
                  ? 'border-[#d1dbd2] bg-white text-[#0f1811] hover:bg-[#f0f4f1]' 
                  : 'border-[#28392a] bg-[#162118] text-white hover:border-[#2ece72]/50'
              }`}
            >
              <Share2 size={14} className="text-[#2ece72]" />
              <span>{language === 'ar' ? 'مشاركة' : isRTL ? 'שיתוף' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Article Container */}
      <article className="max-w-4xl mx-auto px-6 pt-8 space-y-8">
        
        {/* Article Metadata Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getCategoryBadgeColor(currentArticle.category)}`}>
              {getLocalizedBlogCategory(currentArticle.category, language)}
            </span>
            {currentArticle.phases?.map(p => (
              <span
                key={`art-phase-${p}`}
                className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${
                  p === 'PLAN' ? 'bg-[#C65B6D]/20 text-[#C65B6D] border-[#C65B6D]/40' :
                  p === 'WORK' ? 'bg-[#ffb961]/20 text-[#ffb961] border-[#ffb961]/40' :
                  'bg-[#2ecc71]/20 text-[#2ecc71] border-[#2ecc71]/40'
                }`}
              >
                {p === 'PLAN' ? (language === 'ar' ? 'مرحلة التخطيط' : isRTL ? 'שלב תכנון' : 'PLAN') :
                 p === 'WORK' ? (language === 'ar' ? 'مرحلة التنفيذ' : isRTL ? 'שלב עבודה' : 'WORK') :
                 (language === 'ar' ? 'جاهز للاستخدام' : isRTL ? 'שלב מוכן' : 'READY')}
              </span>
            ))}
            <span className="text-xs text-[#869486] flex items-center gap-1">
              <Clock size={13} />
              {localizedArticle.readTime}
            </span>
            <span className="text-[#869486]">•</span>
            <span className="text-xs text-[#869486]">{localizedArticle.publishedAt}</span>
          </div>

          <h1 className={`text-2xl md:text-4xl font-black tracking-tight leading-tight ${
            isLight ? 'text-[#0f1811]' : 'text-white'
          }`}>
            {localizedArticle.title}
          </h1>

          <p className="text-base md:text-lg text-[#869486] font-medium leading-relaxed">
            {localizedArticle.subtitle}
          </p>

          {/* Author Bio Banner */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${
            isLight ? 'bg-white border-[#e1e8e2]' : 'bg-[#141f16] border-[#223324]'
          }`}>
            <div className="flex items-center gap-3.5">
              <img 
                src={localizedArticle.authorImage} 
                alt={localizedArticle.author} 
                className="w-12 h-12 rounded-full object-cover border-2 border-[#2ece72]/40"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {localizedArticle.author}
                </p>
                <p className="text-xs text-[#869486]">
                  {localizedArticle.authorRole}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-400">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span>{avgScore}</span>
                <span className="text-[#869486] text-[10px]">({currentArticle.ratingCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Cover Image */}
        <div className="rounded-3xl overflow-hidden border border-[#223324] shadow-2xl relative max-h-[420px]">
          <img 
            src={localizedArticle.coverImage} 
            alt={localizedArticle.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Article Body Text / Prose Section */}
        <div className={`p-6 md:p-10 rounded-3xl border space-y-6 text-sm md:text-base leading-relaxed ${
          isLight ? 'bg-white border-[#e1e8e2] text-[#1c291e]' : 'bg-[#121c14] border-[#1e2e20] text-[#d6e2d8]'
        }`}>
          {localizedArticle.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={`art-h3-${idx}`} className={`text-xl font-bold tracking-tight pt-4 ${
                  isLight ? 'text-[#0f1811]' : 'text-white'
                }`}>
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('#### ')) {
              return (
                <h4 key={`art-h4-${idx}`} className={`text-lg font-bold tracking-tight pt-2 ${
                  isLight ? 'text-[#0f1811]' : 'text-white'
                }`}>
                  {paragraph.replace('#### ', '')}
                </h4>
              );
            }
            if (paragraph.startsWith('---')) {
              return <hr key={`art-hr-${idx}`} className={`my-6 border-t ${isLight ? 'border-[#e1e8e2]' : 'border-[#233525]'}`} />;
            }
            if (paragraph.includes('|')) {
              // Simple markdown table rendering
              const lines = paragraph.split('\n').filter(l => l.trim() && !l.includes(':---'));
              return (
                <div key={`art-tbl-${idx}`} className="overflow-x-auto my-4 rounded-xl border border-[#263828]">
                  <table className="w-full text-left rtl:text-right text-xs border-collapse">
                    <thead>
                      <tr className={isLight ? 'bg-[#f0f4f1]' : 'bg-[#18261a]'}>
                        {lines[0]?.split('|').filter(Boolean).map((h, i) => (
                          <th key={`art-th-${idx}-${i}`} className="p-3 font-bold border-b border-[#263828]">{h.trim()}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {lines.slice(1).map((row, rIdx) => (
                        <tr key={`art-tr-${idx}-${rIdx}`} className={`border-b ${isLight ? 'border-[#e8efe9]' : 'border-[#1d2d1f]'}`}>
                          {row.split('|').filter(Boolean).map((cell, cIdx) => (
                            <td key={`art-td-${idx}-${rIdx}-${cIdx}`} className="p-3">{cell.trim()}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }
            return (
              <p key={`art-p-${idx}`} className="whitespace-pre-line leading-relaxed">
                {paragraph}
              </p>
            );
          })}

          {/* Tags List */}
          <div className="pt-6 border-t border-[#233525]/40 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#869486] flex items-center gap-1">
              <Tag size={13} /> {language === 'ar' ? 'الوسوم:' : isRTL ? 'תגיות:' : 'Tags:'}
            </span>
            {localizedArticle.tags.map((tag, tagIdx) => (
              <span key={`art-tag-${tag}-${tagIdx}`} className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                isLight ? 'bg-[#f0f4f1] text-[#334435]' : 'bg-[#18261b] text-[#93a695]'
              }`}>
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Engagement Hub: Rate, Like/Dislike, Share */}
        <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${
          isLight ? 'bg-white border-[#e1e8e2]' : 'bg-[#131d15] border-[#202f22]'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            {/* Reaction Buttons */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#869486]">
                {language === 'ar' ? 'هل كان هذا المقال مفيداً لك؟' : isRTL ? 'האם מאמר זה עזר לך?' : 'Was this article helpful?'}
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleReaction('like')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    userReaction === 'like'
                      ? 'bg-[#2ece72] text-[#0e1410] border-[#2ece72] shadow-lg shadow-[#2ece72]/20 font-black'
                      : isLight
                        ? 'bg-[#f0f4f1] text-[#0f1811] border-[#d1dbd2] hover:bg-[#e4ede5]'
                        : 'bg-[#1b281d] text-white border-[#27392a] hover:border-[#2ece72]/50'
                  }`}
                >
                  <ThumbsUp size={16} />
                  <span>{language === 'ar' ? 'أعجبني' : isRTL ? 'אהבתי' : 'Like'}</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
                    {currentArticle.likes}
                  </span>
                </button>

                <button
                  onClick={() => handleReaction('dislike')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    userReaction === 'dislike'
                      ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-500/20 font-black'
                      : isLight
                        ? 'bg-[#f0f4f1] text-[#0f1811] border-[#d1dbd2] hover:bg-[#e4ede5]'
                        : 'bg-[#1b281d] text-white border-[#27392a] hover:border-rose-500/50'
                  }`}
                >
                  <ThumbsDown size={16} />
                  <span>{language === 'ar' ? 'لم يعجبني' : isRTL ? 'לא אהבתי' : 'Dislike'}</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
                    {currentArticle.dislikes}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive 5-Star Rating Widget */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#869486]">
                {language === 'ar' ? 'قيم هذا المقال' : isRTL ? 'דרג מאמר זה' : 'Rate this article'}
              </p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal, sIdx) => {
                  const isFilled = (hoverRating || userRating || Math.round(Number(avgScore))) >= starVal;
                  return (
                    <button
                      key={`star-rate-${starVal}-${sIdx}`}
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => handleRating(starVal)}
                      disabled={!!userRating}
                      className="p-1 transition-transform hover:scale-125 cursor-pointer disabled:cursor-default"
                      title={`Rate ${starVal} Star${starVal > 1 ? 's' : ''}`}
                    >
                      <Star 
                        size={22} 
                        className={`transition-colors ${
                          isFilled ? 'fill-amber-400 text-amber-400' : 'text-[#3d523f]'
                        }`} 
                      />
                    </button>
                  );
                })}
                {userRating && (
                  <span className={`text-xs font-bold text-[#2ece72] ${isRTL ? 'mr-2' : 'ml-2'}`}>
                    {language === 'ar' ? 'شكراً لتقييمك!' : isRTL ? 'תודה על הדירוג!' : 'Thanks for rating!'}
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Comments Section */}
        <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${
          isLight ? 'bg-white border-[#e1e8e2]' : 'bg-[#131d15] border-[#202f22]'
        }`}>
          <div className="flex items-center justify-between border-b border-[#233525]/40 pb-4">
            <h3 className={`text-lg font-bold flex items-center gap-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              <MessageSquare size={18} className="text-[#2ece72]" />
              {language === 'ar' ? `نقاشات المستثمرين (${comments.length})` : isRTL ? `דיוני משקיעים (${comments.length})` : `Investor Discussions (${comments.length})`}
            </h3>
          </div>

          {/* New Comment Input */}
          <form onSubmit={handleAddComment} className="flex gap-3">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={language === 'ar' ? 'انضم إلى النقاش أو شارك وجهة نظرك...' : isRTL ? 'הצטרף לדיון או שתף את נקודת מבטך...' : 'Join the discussion or share your perspective...'}
              className={`flex-1 px-4 py-2.5 rounded-xl text-xs border outline-none transition-all ${
                isLight 
                  ? 'bg-[#f0f4f1] border-[#d1dbd2] text-[#0f1811] placeholder-[#869486] focus:border-[#2ece72]' 
                  : 'bg-[#18251b] border-[#263728] text-white placeholder-[#687b6a] focus:border-[#2ece72]'
              }`}
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-4 py-2.5 bg-[#2ece72] text-[#0e1410] font-bold text-xs rounded-xl flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send size={14} className={isRTL ? 'rotate-180' : ''} />
              <span>{language === 'ar' ? 'نشر' : isRTL ? 'פרסם' : 'Post'}</span>
            </button>
          </form>

          {/* Comments List */}
          <div className="space-y-4 pt-2">
            {comments.map((comment, cIdx) => (
              <div key={`art-cmt-${comment.id}-${cIdx}`} className={`p-4 rounded-2xl border space-y-2 ${
                isLight ? 'bg-[#f6f8f5] border-[#e1e8e2]' : 'bg-[#18231a] border-[#223224]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={comment.avatar} 
                      alt={comment.author} 
                      className="w-7 h-7 rounded-full object-cover border border-[#2ece72]/30"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className={`text-xs font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {comment.author}
                      </p>
                      <p className="text-[10px] text-[#869486]">{comment.date}</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#a3b8a5]">
                  {comment.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Reference to Other Articles / Recommended Reads */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <h3 className={`text-xl font-bold tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {language === 'ar' ? 'مقالات موصى بها' : isRTL ? 'מאמרים מומלצים' : 'Recommended Articles'}
            </h3>
            <button 
              onClick={onBack}
              className="text-xs text-[#2ece72] font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{language === 'ar' ? 'عرض الكل' : isRTL ? 'הצג הכל' : 'View All'}</span>
              <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel, rIdx) => {
              const locRel = getLocalizedBlogArticle(rel, language);
              return (
                <div
                  key={`art-rel-${rel.id}-${rIdx}`}
                  onClick={() => onSelectArticle(rel)}
                  className={`rounded-2xl border overflow-hidden cursor-pointer transition-all hover:-translate-y-1 group flex flex-col justify-between ${
                    isLight 
                      ? 'bg-white border-[#e1e8e2] hover:border-[#2ece72]' 
                      : 'bg-[#131e15] border-[#223124] hover:border-[#2ece72]/60'
                  }`}
                >
                  <div>
                    <div className="relative h-36 overflow-hidden">
                      <img 
                        src={locRel.coverImage} 
                        alt={locRel.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute top-2 ${isRTL ? 'right-2' : 'left-2'} px-2 py-0.5 rounded-full text-[9px] font-bold border backdrop-blur-md ${getCategoryBadgeColor(rel.category)}`}>
                        {getLocalizedBlogCategory(rel.category, language)}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-[10px] text-[#869486]">{locRel.publishedAt} • {locRel.readTime}</p>
                      <h4 className={`text-xs font-bold line-clamp-2 group-hover:text-[#2ece72] transition-colors ${
                        isLight ? 'text-[#0f1811]' : 'text-white'
                      }`}>
                        {locRel.title}
                      </h4>
                    </div>
                  </div>
                  <div className="p-4 pt-0 text-[11px] text-[#2ece72] font-bold flex items-center gap-1">
                    <span>{language === 'ar' ? 'قراءة المقال' : isRTL ? 'קרא מאמר' : 'Read Article'}</span>
                    <ChevronRight size={12} className={isRTL ? 'rotate-180' : ''} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Native Ad Banner for FREE Plan Users */}
        <div className="pt-8">
          <AdNative variant="property" />
        </div>

      </article>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div key="blogarticlescreen-div-l623" className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              dir={isRTL ? 'rtl' : 'ltr'}
              className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-6 ${
                isLight ? 'bg-white border-[#e1e8e2]' : 'bg-[#141f16] border-[#233525]'
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#233525]/40 pb-4">
                <h3 className={`text-lg font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {language === 'ar' ? 'مشاركة المقال' : isRTL ? 'שתף מאמר' : 'Share Article'}
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-xs text-[#869486] hover:text-white px-2 py-1 cursor-pointer"
                >
                  {language === 'ar' ? 'إغلاق' : isRTL ? 'סגור' : 'Close'}
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-[#869486]">
                  {language === 'ar'
                    ? 'شارك هذا الدليل العقاري الاستراتيجي مع شبكتك:'
                    : isRTL 
                      ? 'שתף מדריך אסטרטגי זה עם הרשת שלך:'
                      : 'Share this real estate strategy guide with your network:'}
                </p>

                {/* Direct Link Copy Bar */}
                <div className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                  isLight ? 'bg-[#f0f4f1] border-[#d1dbd2]' : 'bg-[#1a271c] border-[#283b2a]'
                }`}>
                  <span className="text-xs truncate font-mono text-[#869486] flex-1 text-left" dir="ltr">
                    {window.location.origin + '/blogs#' + currentArticle.id}
                  </span>
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-1.5 bg-[#2ece72] text-[#0e1410] font-bold text-xs rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{language === 'ar' ? (copied ? 'تم النسخ!' : 'نسخ') : isRTL ? (copied ? 'הועתק!' : 'העתק') : (copied ? 'Copied!' : 'Copy')}</span>
                  </button>
                </div>

                {/* Quick Share Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(localizedArticle.title + ' ' + window.location.origin + '/blogs#' + currentArticle.id)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin + '/blogs#' + currentArticle.id)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

