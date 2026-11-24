import React, { useState } from 'react';
import { 
  Play, 
  ArrowLeft, 
  Sparkles,
  Tv,
  X,
  RotateCcw,
  Info
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { VideoTutorialModal } from './VideoTutorialModal';

type Screen = 'auth' | 'splash' | 'manager' | 'dashboard' | 'add' | 'detail' | 'settings' | 'tools' | 'stats' | 'contacts' | 'design' | 'add-milestone' | 'view-milestone' | 'add-tenant' | 'add-task' | 'add-bill' | 'language-settings' | 'account-settings' | 'add-contact' | 'add-expense' | 'suppliers-services' | 'integrations' | 'notifications' | 'general' | 'advanced' | 'support' | 'about' | 'billing' | 'guides';
type TransitionDirection = 'push' | 'push_back' | 'slide_up' | 'none';

interface GuidesScreenProps {
  onNavigate: (s: Screen, d: TransitionDirection) => void;
}

interface TutorialItem {
  id: string;
  title: string;
  subtitle: string;
  bgImage: string;
  videoUrl: string;
  tag?: string;
}

export default function GuidesScreen({ onNavigate }: GuidesScreenProps) {
  const { language, theme } = useLanguage();
  const isRTL = language === 'he';
  const isLight = theme === 'light';

  const [activeVideo, setActiveVideo] = useState<{
    title: string;
    subtitle: string;
    videoUrl: string;
  } | null>(null);

  // Feature Video Tutorials
  const tutorials: TutorialItem[] = [
    {
      id: 'add-property',
      title: isRTL ? 'הוספת נכס' : 'Add Property',
      subtitle: isRTL ? 'למד כיצד להוסיף ולנהל נכסים חדשים במערכת' : 'Learn how to add and manage new property listings',
      bgImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'מדריך ראשי' : 'Core Feature'
    },
    {
      id: 'property-lifecycle',
      title: isRTL ? 'מחזור חיי נכס' : 'Property Life-cycle',
      subtitle: isRTL ? 'ניהול מחזור חיי הנכס ומעבר בין שלבי תכנון, ביצוע ומוכן' : 'Manage your property’s lifecycle by switching between Plan, Work, and Ready phases.',
      bgImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/jV3n5yQchWJh5gpDZF3EUa?mode=videoOnly',
      tag: isRTL ? 'שלבי מחזור חיים' : 'Lifecycle'
    },
    {
      id: 'milestones',
      title: isRTL ? 'אבני דרך ומשימות' : 'Milestones',
      subtitle: isRTL ? 'ניהול אבני דרך ומשימות לאורך שלבי התכנון והביצוע' : 'Manage milestones across the Plan and Work phases',
      bgImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/4nTUXQPKqEnr5VEWaGQ7hm?mode=videoOnly',
      tag: isRTL ? 'תכנון וביצוע' : 'Project Management'
    },
    {
      id: 'tenants',
      title: isRTL ? 'ניהול דיירים ואורחים' : 'Tenants/Guests Management',
      subtitle: isRTL ? 'ניהול מקיף של דיירים לטווח קצר ולטווח ארוך' : 'Comprehensive short- and long-term tenant management',
      bgImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'שכירות ואירוח' : 'Operations'
    },
    {
      id: 'statistics',
      title: isRTL ? 'פיננסים ודוחות' : 'Financials',
      subtitle: isRTL ? 'ניתוח ביצועים פיננסיים ותשואות של הנכסים שלך' : 'Analyze your properties performance',
      bgImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'ניתוח פיננסי' : 'Analytics'
    },
    {
      id: 'contacts',
      title: isRTL ? 'אנשי קשר וספקים' : 'Contacts',
      subtitle: isRTL ? 'ניהול פנקס כתובות של ספקים, אנשי מקצוע ודיירים' : 'Manage your roadmap contacts',
      bgImage: 'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'ספר כתובות' : 'Directory'
    },
    {
      id: 'tools-ai',
      title: isRTL ? 'כלים ואינטליגנציה מלאכותית' : 'Tools & AI',
      subtitle: isRTL ? 'חיסכון בזמן באמצעות כלי AI חכמים בתוך המערכת' : 'Save time with efficient in-app tools',
      bgImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/abkWYQVh53xWNubkboBGJY?mode=videoOnly',
      tag: 'AI Tools'
    },
    {
      id: 'design-tips',
      title: isRTL ? 'עיצוב והשראה' : 'Design Tips',
      subtitle: isRTL ? 'יצירת עיצובים מרהיבים מבוססי AI לנכסים העתידיים שלך' : 'Create inspiring AI-powered designs for your future properties',
      bgImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'עיצוב פנים' : 'Studio'
    },
    {
      id: 'integrations',
      title: isRTL ? 'אינטגרציות וסנכרון' : 'Integrations',
      subtitle: isRTL ? 'סנכרון הזמנות אורחים ופלטפורמות חיצוניות' : 'Sync guest stays with external platforms',
      bgImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'הגדרות וסנכרון' : 'Settings'
    },
    {
      id: 'notifications',
      title: isRTL ? 'התראות ותזכורות' : 'Notifications & Alerts',
      subtitle: isRTL ? 'קבלת התראות בזמן אמת על חשבונות, תשלומים והגעת אורחים' : 'Never miss a bill payment or guest arrival with timely alerts',
      bgImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000&auto=format&fit=crop',
      videoUrl: 'https://embed.app.guidde.com/playbooks/xpMWBe9j88WWFjT32z4hwM?mode=videoOnly',
      tag: isRTL ? 'תזכורות' : 'Alerts'
    }
  ];

  const handleBack = () => {
    onNavigate('support', 'push_back');
  };

  return (
    <div 
      id="guides-screen-viewport" 
      className={`h-full w-full overflow-y-auto pb-32 font-sans transition-colors duration-200 ${
        isLight ? 'bg-[#f8fafc] text-[#0f1811]' : 'bg-[#0e1410] text-[#dce5da]'
      }`}
    >
      {/* Top Header Banner */}
      <header className={`px-6 py-6 md:px-12 border-b sticky top-0 z-40 backdrop-blur-md transition-colors ${
        isLight ? 'bg-white/90 border-[#e2e8f0]' : 'bg-[#0b100c]/90 border-[#1a231c]'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={handleBack}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                isLight 
                  ? 'bg-[#f1f5f9] border-[#cbd5e1] text-[#0f1811] hover:bg-[#e2e8f0]' 
                  : 'bg-[#121a14] border-[#2ecc71]/20 text-[#2ecc71] hover:border-[#2ecc71]/50'
              }`}
              title={isRTL ? 'חזרה לתמיכה' : 'Back to Support'}
            >
              <ArrowLeft size={18} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full border ${
                  isLight ? 'bg-[#129c47]/10 text-[#129c47] border-[#129c47]/20' : 'bg-[#2ece72]/10 text-[#2ece72] border-[#2ece72]/30'
                }`}>
                  {isRTL ? 'מרכז הדרכות וידאו' : 'Video Guides & Tutorials'}
                </span>
              </div>
              <h1 className={`text-xl md:text-2xl font-black tracking-tight mt-1 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {isRTL ? 'מדריכי וידאו ושימוש במערכת' : 'Video Guides & Tutorials'}
              </h1>
              <p className={`text-xs font-semibold mt-0.5 ${isLight ? 'text-[#64748b]' : 'text-[#869486]'}`}>
                {isRTL ? 'צפה בסרטוני הדרכה מקיפים ולמד כיצד להפיק את המירב מכל תכונה ב-Property Genius' : 'Watch step-by-step feature walk-throughs and learn how to maximize Property Genius'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-12 space-y-8">
        
        {/* Intro Hero Box */}
        <div className={`p-6 sm:p-8 rounded-[2rem] border relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 ${
          isLight ? 'bg-white border-[#e2e8f0] shadow-sm' : 'bg-[#121a14] border-[#1e2720]'
        }`}>
          <div className="space-y-2 text-left z-10 max-w-2xl">
            <div className="flex items-center gap-2">
              <Tv size={20} className={isLight ? 'text-[#129c47]' : 'text-[#2ece72]'} />
              <h2 className={`text-lg font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {isRTL ? 'למד במהירות, שלט במערכת' : 'Interactive Feature Guides'}
              </h2>
            </div>
            <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-[#64748b]' : 'text-[#869486]'}`}>
              {isRTL 
                ? 'לחץ על כל אחד מהמדריכים שלמטה לצפייה בסרטון מודרך הכולל הסבר שלב אחר שלב.' 
                : 'Click on any guide below to instantly launch an interactive step-by-step video tutorial demonstrating the feature in action.'}
            </p>
          </div>

          <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-extrabold z-10 shrink-0 ${
            isLight ? 'bg-[#f8fafc] border-[#e2e8f0] text-[#129c47]' : 'bg-[#0b100c] border-[#2ece72]/20 text-[#2ece72]'
          }`}>
            <Sparkles size={16} />
            <span>{tutorials.length} {isRTL ? 'סרטוני הדרכה זמינים' : 'Tutorials Available'}</span>
          </div>
        </div>

        {/* Video Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutorials.map((item, idx) => (
            <div
              key={`guide-item-${item.id}-${idx}`}
              onClick={() => setActiveVideo({
                title: item.title,
                subtitle: item.subtitle,
                videoUrl: item.videoUrl
              })}
              className={`group relative rounded-[2rem] border overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-between h-72 ${
                isLight ? 'bg-white border-[#e2e8f0] shadow-md hover:border-[#129c47]' : 'bg-[#121a14] border-[#1e2720] hover:border-[#2ece72]/60'
              }`}
            >
              {/* Background Feature Image */}
              <div className="absolute inset-0 z-0 overflow-hidden bg-[#18261a]">
                <img 
                  src={item.bgImage} 
                  alt={item.title} 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // Fallback to high-res property architecture image if load fails
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop';
                  }}
                />
                {/* Gradient Dark Overlay for legibility in both light & dark themes */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/25 group-hover:via-black/55 transition-colors" />
              </div>

              {/* Card Top Pill Badge */}
              <div className="relative z-10 p-5 flex items-center justify-between">
                {item.tag && (
                  <span className="px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider bg-black/60 backdrop-blur-md rounded-full border border-white/35 shadow-md select-none keep-white-ink">
                    {item.tag}
                  </span>
                )}
                
                {/* Play Badge */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${
                  isLight ? 'bg-[#129c47] keep-white-ink' : 'bg-[#2ece72] text-[#0e1410]'
                }`}>
                  <Play size={18} fill={isLight ? '#ffffff' : '#0e1410'} className="ml-0.5" />
                </div>
              </div>

              {/* Card Bottom Text & Details */}
              <div className="relative z-10 p-6 space-y-1.5 text-left rtl:text-right">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-[#4ade80] uppercase tracking-wider drop-shadow-sm">
                  <Tv size={13} />
                  <span>{isRTL ? 'מדריך וידאו' : 'Video Tutorial'}</span>
                </div>
                <h3 className="text-xl font-black tracking-tight leading-snug keep-white-ink drop-shadow-sm transition-opacity group-hover:opacity-95">
                  {item.title}
                </h3>
                <p className="text-xs font-semibold leading-relaxed line-clamp-2 keep-white-ink opacity-90 drop-shadow-sm">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Embedded Video Modal */}
      {activeVideo && (
        <VideoTutorialModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          language={language}
          title={activeVideo.title}
          subtitle={activeVideo.subtitle}
          videoUrl={activeVideo.videoUrl}
        />
      )}
    </div>
  );
}
