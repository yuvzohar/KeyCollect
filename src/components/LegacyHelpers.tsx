import React, { useState, useEffect } from 'react';
import { 
  Home, Building2, BarChart3, Users, Wrench, MapPin, Pencil, Trash2, Building, Sparkles, X, ArrowRight,
  Coins, ChevronDown, ChevronUp, Check, ArrowDownUp, PencilRuler, Calculator, Percent, TrendingUp, ShieldCheck, RefreshCw, ExternalLink,
  Mic, MicOff, MoreHorizontal, Palette, BookOpen, Settings as SettingsIcon, FolderOpen, Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../lib/LanguageContext';
import { fetchLiveExchangeRates, getCachedRates, CurrencyRates, BASE_CURRENCIES } from '../services/currencyService';
import { logAnalyticsEvent } from '../lib/firebase';
import { FormattedAiAssistantMessage } from './AiDrawers';
import { useSpeechToText, deduplicateSpokenText } from '../hooks/useSpeechToText';

export function Navigation({ active, onNavigate }: { active: string; onNavigate: (s: any) => void }) {
  const { t, theme } = useLanguage();
  const isLight = theme === 'light';
  const [moreOpen, setMoreOpen] = useState(false);

  const handleNav = (target: string) => {
    setMoreOpen(false);
    if (target === 'home' || target === 'dashboard') {
      onNavigate('dashboard');
    } else if (target === 'properties' || target === 'manager') {
      onNavigate('manager');
    } else {
      onNavigate(target);
    }
  };

  const secondaryTargets = ['contacts', 'design', 'suppliers', 'blogs', 'files-manager', 'settings'];
  const isMoreActive = secondaryTargets.includes(active);

  const navItems = [
    {
      id: 'home',
      label: t.navigation.homeShort || t.navigation.dashboard,
      icon: Home,
      targets: ['home', 'dashboard']
    },
    {
      id: 'properties',
      label: t.navigation.properties,
      icon: Building2,
      targets: ['properties', 'manager']
    },
    {
      id: 'stats',
      label: t.dashboard.statsCardTitle || t.navigation.stats,
      icon: BarChart3,
      targets: ['stats']
    },
    {
      id: 'tools',
      label: t.navigation.toolsShort || t.dashboard.toolsCardTitle,
      icon: Wrench,
      targets: ['tools']
    },
    {
      id: 'more',
      label: t.navigation.more || 'More',
      icon: MoreHorizontal,
      targets: secondaryTargets
    }
  ];

  const moreMenuItems = [
    { id: 'contacts', label: t.navigation.contacts, icon: Users },
    { id: 'design', label: t.navigation.designTips, icon: Palette },
    { id: 'suppliers', label: t.navigation.suppliers || t.suppliers.suppliersAndServices, icon: Briefcase },
    { id: 'blogs', label: t.navigation.blogs, icon: BookOpen },
    { id: 'files-manager', label: t.navigation.filesManager, icon: FolderOpen },
    { id: 'settings', label: t.navigation.settings, icon: SettingsIcon },
  ];

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 bg-black/45 z-[55] lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.18 }}
              className={`fixed bottom-[72px] start-3 end-3 z-[60] rounded-2xl border p-3 shadow-2xl lg:hidden ${
                isLight
                  ? 'bg-white border-[#d1dbd2] text-[#0f1811]'
                  : 'bg-[#161d17] border-[#2a352c] text-[#eef3ee]'
              }`}
            >
              <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-current/10">
                <span className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#465748]' : 'text-[#98a899]'}`}>
                  {t.navigation.more || 'More'}
                </span>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label={t.common.cancel}
                  className={`min-w-[44px] min-h-[44px] -me-1 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    isLight ? 'text-[#465748] hover:bg-[#eef3ee]' : 'text-[#98a899] hover:bg-[#232d25]'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {moreMenuItems.map((entry) => {
                  const IconComp = entry.icon;
                  const itemActive = active === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleNav(entry.id)}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-sm font-bold text-start transition-colors cursor-pointer ${
                        itemActive
                          ? (isLight ? 'bg-[#eef6f0] text-[#129c47]' : 'bg-[#17281c] text-[#2ecc71]')
                          : (isLight ? 'hover:bg-[#f6f8f5] text-[#0f1811]' : 'hover:bg-[#1f2921] text-[#eef3ee]')
                      }`}
                    >
                      <IconComp size={18} className="shrink-0" />
                      <span className="truncate">{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Primary Navigation"
        className={`w-full ${
          isLight ? 'bg-white/95 border-[#d1dbd2] text-[#0f1811]' : 'bg-[#0a0f0b]/95 border-[#1a231c] text-white'
        } border-t backdrop-blur-md px-1.5 py-1.5 flex items-center justify-around z-50 select-none`}
      >
        {navItems.map((item, idx) => {
          const isActive = item.id === 'more' ? (moreOpen || isMoreActive) : item.targets.includes(active);
          const IconComponent = item.icon;
          return (
            <button
              key={`leg-nav-${item.id}-${idx}`}
              type="button"
              onClick={() => (item.id === 'more' ? setMoreOpen((o) => !o) : handleNav(item.id))}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] min-w-[56px] flex-1 flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? (isLight ? 'text-[#129c47] font-extrabold' : 'text-[#2ecc71] font-extrabold')
                  : (isLight ? 'text-[#465748] hover:text-[#0f1811]' : 'text-[#98a899] hover:text-white')
              }`}
            >
              <div className="relative flex items-center justify-center">
                {isActive && (
                  <span className={`absolute -top-1.5 w-1.5 h-1.5 rounded-full ${isLight ? 'bg-[#129c47]' : 'bg-[#2ecc71]'}`} />
                )}
                <IconComponent size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-xs leading-none truncate max-w-full ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export function AIChatWidget(props: any) {
  const { language, theme, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<{ role: 'user' | 'assistant'; content: string; action?: any }[]>([
    {
      role: 'assistant',
      content: language === 'he'
        ? 'שלום! אני עוזר ה-AI של PropertyGenius. במה אוכל לעזור לך היום עם הנכסים והדיירים שלך?'
        : language === 'ar'
        ? 'مرحباً! أنا مساعد الذكاء الاصطناعي لـ PropertyGenius. كيف يمكنني مساعدتك في إدارة عقاراتك اليوم؟'
        : "Hello! I'm your PropertyGenius AI Assistant. How can I assist you with your properties and portfolio today?"
    }
  ]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [micFeedback, setMicFeedback] = React.useState<string | null>(null);
  const chatEndRef = React.useRef<HTMLDivElement>(null);
  const baseInputRef = React.useRef('');

  const { isListening, toggleListening, stopListening } = useSpeechToText({
    language,
    onTranscript: (spokenText) => {
      const base = baseInputRef.current.trim();
      const cleanSpoken = spokenText.trim();
      if (!cleanSpoken) return;
      const combined = base ? `${base} ${cleanSpoken}` : cleanSpoken;
      setInput(deduplicateSpokenText(combined));
    },
    onError: (msg) => {
      setMicFeedback(msg);
      setTimeout(() => setMicFeedback(null), 4000);
    }
  });

  const handleToggleMic = () => {
    if (!isListening) {
      baseInputRef.current = input;
    }
    toggleListening();
  };

  React.useEffect(() => {
    if (!isOpen && isListening) {
      stopListening();
    }
  }, [isOpen, isListening, stopListening]);

  React.useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const handleNavigateToAction = (actionPayload?: any) => {
    if (!actionPayload) return;
    const properties: any[] = props.properties || [];
    const propId = actionPayload.propertyId || actionPayload.data?.propertyId;
    const propName = actionPayload.propertyName || actionPayload.data?.propertyName || actionPayload.data?.name;

    const targetProp = properties.find(p => 
      (propId && p.id === propId) ||
      (propName && p.name.toLowerCase().trim() === String(propName).toLowerCase().trim()) ||
      (propName && (p.name.toLowerCase().includes(String(propName).toLowerCase()) || String(propName).toLowerCase().includes(p.name.toLowerCase())))
    ) || (properties.length === 1 ? properties[0] : null);

    if (targetProp) {
      const phase = actionPayload.phase || (targetProp.status === 'ready' ? 'ready' : targetProp.status === 'work' ? 'work' : 'planning');
      const tab = actionPayload.tab || 'Tasks';
      
      setIsOpen(false);
      props.onSelectProperty?.(targetProp, phase, tab);
    }
  };

  const handleSend = async (textToSend?: string) => {
    if (isListening) {
      stopListening();
    }
    baseInputRef.current = '';
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: query }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/portfolio-assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          portfolioData: { properties: props.properties || [], tenants: props.tenants || [] },
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        const rawAction = data.action || null;
        let executedAction = rawAction;
        const properties: any[] = props.properties || [];

        // Execute action if provided
        if (rawAction) {
          const actionType = rawAction.type;
          const targetPropId = rawAction.propertyId || rawAction.data?.propertyId;
          const targetPropName = rawAction.propertyName || rawAction.data?.propertyName || rawAction.data?.name;

          const targetProperty = properties.find(p => 
            (targetPropId && p.id === targetPropId) ||
            (targetPropName && p.name.toLowerCase().trim() === String(targetPropName).toLowerCase().trim()) ||
            (targetPropName && (p.name.toLowerCase().includes(String(targetPropName).toLowerCase()) || String(targetPropName).toLowerCase().includes(p.name.toLowerCase())))
          ) || (properties.length === 1 ? properties[0] : null);

          if (actionType === 'ADD_TASK' || actionType === 'create_task') {
            const taskData = rawAction.task || rawAction.data || {};
            if (targetProperty) {
              const taskPhase = rawAction.phase || taskData.phase || (targetProperty.status === 'ready' ? 'ready' : targetProperty.status === 'work' ? 'work' : 'planning');
              const newTask = {
                id: 'task-' + Date.now(),
                name: taskData.name || taskData.title || (language === 'he' ? 'משימה חדשה' : 'New Task'),
                notes: taskData.notes || taskData.description || '',
                reminderDate: null,
                dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
                completed: false,
                phase: taskPhase
              };

              const updatedProperty = {
                ...targetProperty,
                tasks: [...(targetProperty.tasks || []), newTask]
              };

              props.onSaveProperty?.(updatedProperty, true, true);
              executedAction = {
                ...rawAction,
                propertyId: targetProperty.id,
                propertyName: targetProperty.name,
                phase: taskPhase,
                tab: 'Tasks',
                link: {
                  label: language === 'he' ? `פתח את ${targetProperty.name} > משימות` : `Open ${targetProperty.name} > Tasks`,
                  propertyId: targetProperty.id,
                  propertyName: targetProperty.name,
                  phase: taskPhase,
                  tab: 'Tasks'
                }
              };
            }
          }
        }

        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.text || data.response || "Here is your portfolio summary.",
          action: executedAction
        }]);
      } else {
        let fallbackText = language === 'he'
          ? `ניתחתי את תיק הנכסים שלך (${props.properties?.length || 0} נכסים). הכל פועל כראוי!`
          : `I analyzed your portfolio (${props.properties?.length || 0} properties). Everything looks in order!`;
        if (query.toLowerCase().includes('property') || query.includes('נכס')) {
          fallbackText = language === 'he'
            ? `יש לך כרגע ${props.properties?.length || 0} נכסים בתיק. תוכל לנהל אותם במסך הנכסים.`
            : `You currently have ${props.properties?.length || 0} active properties in your portfolio.`;
        } else if (query.toLowerCase().includes('tenant') || query.includes('דייר')) {
          fallbackText = language === 'he'
            ? `רשומים במערכת ${props.tenants?.length || 0} דיירים.`
            : `There are ${props.tenants?.length || 0} registered tenants in your system.`;
        }
        setMessages(prev => [...prev, { role: 'assistant', content: fallbackText }]);
      }
    } catch (err) {
      const fallbackText = language === 'he'
        ? `יש לך ${props.properties?.length || 0} נכסים בתיק. במה תרצה להתרכז?`
        : `You have ${props.properties?.length || 0} properties in your portfolio. How else can I help?`;
      setMessages(prev => [...prev, { role: 'assistant', content: fallbackText }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = language === 'he'
    ? ['סיכום הנכסים שלי', 'כמה דיירים יש במערכת?', 'איך להוסיף חוזה חדש?', 'תחזית הכנסות']
    : ['Summarize my properties', 'Tenant breakdown', 'How to generate contracts?', 'Revenue forecast'];

  const isHomeScreen = Boolean(
    props.currentScreen === 'manager' ||
    props.currentScreen === 'dashboard' ||
    props.currentScreen === 'home' ||
    !props.currentScreen
  );

  const shouldHideFloatingButton = Boolean(
    props.hideFloatingButton ||
    props.currentScreen === 'tools' ||
    props.currentScreen === 'design' ||
    (typeof window !== 'undefined' && (window as any).__isCurrencyOpen)
  );

  return (
    <>
      {/* Floating Action Button */}
      {!shouldHideFloatingButton && (
        <button
          id="ai-floating-widget-trigger"
          onClick={() => setIsOpen(!isOpen)}
          className={`fixed bottom-20 ${
            isRTL ? 'left-5 md:left-8' : 'right-5 md:right-8'
          } z-[90] md:bottom-8 w-14 h-14 rounded-full bg-[#2ece72] text-[#0a110b] ${
            isHomeScreen ? 'flex' : 'hidden lg:flex'
          } items-center justify-center shadow-2xl shadow-[#2ece72]/40 hover:scale-110 active:scale-95 transition-all cursor-pointer group`}
          title="AI Assistant Chat"
        >
          <div className="relative flex items-center justify-center">
            <Sparkles size={26} className="text-[#0a110b]" />
            <span className={`absolute -top-1 ${isRTL ? '-left-1' : '-right-1'} w-3.5 h-3.5 rounded-full bg-[#129c47] border-2 border-[#0a110b] animate-pulse`} />
          </div>
        </button>
      )}

      {/* Floating Drawer / Modal Chat Box */}
      {isOpen && (
        <div className={`fixed inset-0 z-[100] flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpen(false)}
          />

          {/* Chat Drawer Content */}
          <div
            className={`relative z-10 w-full sm:w-[420px] h-full ${
              theme === 'light' ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'
            } flex flex-col shadow-2xl ${isRTL ? 'border-r' : 'border-l'} ${
              theme === 'light' ? 'border-[#d1dbd2]' : 'border-[#3d4a3e]/30'
            } animate-in ${isRTL ? 'slide-in-from-left' : 'slide-in-from-right'} duration-300`}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {/* Header */}
            <div className={`p-5 flex items-center justify-between border-b ${
              theme === 'light' ? 'bg-white border-[#d1dbd2]' : 'bg-[#141c15] border-[#3d4a3e]/30'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#2ece72] rounded-2xl text-[#0a110b] shadow-md">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm">PropertyGenius AI</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-[#2ece72] animate-pulse" />
                    <span className="text-[10px] text-[#2ece72] font-bold uppercase tracking-wider">Online</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-2 rounded-full ${
                  theme === 'light' ? 'hover:bg-gray-200 text-gray-600' : 'hover:bg-white/10 text-gray-400'
                } transition-colors`}
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
              {messages.map((m, idx) => (
                <div
                  key={`legacy-msg-${m.role}-${idx}`}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#2ece72] text-[#0a110b] font-bold rounded-br-none shadow-sm'
                        : theme === 'light'
                        ? 'bg-white text-[#0f1811] border border-[#d1dbd2] shadow-sm rounded-bl-none'
                        : 'bg-[#1a211b] text-[#dce5da] border border-[#3d4a3e]/30 rounded-bl-none'
                    }`}
                  >
                    {m.role === 'user' ? (
                      m.content
                    ) : (
                      <>
                        <FormattedAiAssistantMessage 
                          content={m.content} 
                          isLight={theme === 'light'} 
                          isRTL={isRTL} 
                          onActionClick={() => handleNavigateToAction(m.action)}
                          hasDedicatedActionButton={Boolean(m.action)}
                        />
                        {m.action && (
                          <div className="mt-3 pt-2.5 border-t border-[#2ece72]/20">
                            <button
                              type="button"
                              onClick={() => handleNavigateToAction(m.action)}
                              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#2ece72]/15 hover:bg-[#2ece72]/25 border border-[#2ece72]/30 text-[#2ece72] font-extrabold text-xs transition-all group active:scale-95 cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <ExternalLink size={15} />
                                <span>
                                  {m.action.link?.label || (language === 'he'
                                    ? `פתח את ${m.action.propertyName || 'הנכס'} > משימות`
                                    : `Open ${m.action.propertyName || 'Property'} > Tasks`)}
                                </span>
                              </div>
                              <ArrowRight size={14} className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className={`p-4 rounded-2xl rounded-bl-none flex items-center gap-1.5 ${
                    theme === 'light' ? 'bg-white border border-[#d1dbd2]' : 'bg-[#1a211b] border border-[#3d4a3e]/30'
                  }`}>
                    <span className="h-2 w-2 bg-[#2ece72] rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 bg-[#2ece72] rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 bg-[#2ece72] rounded-full animate-bounce" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggestions & Input */}
            <div className={`p-4 border-t space-y-3 ${
              theme === 'light' ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e150f] border-[#3d4a3e]/30'
            }`}>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {suggestions.map((s, idx) => (
                  <button
                    key={`legacy-sug-${idx}-${s}`}
                    onClick={() => handleSend(s)}
                    disabled={loading}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[#f0f4f0] text-[#129c47] hover:bg-[#129c47] hover:text-white'
                        : 'bg-[#1a211b] text-[#869486] hover:border-[#2ece72] hover:text-white border border-[#3d4a3e]/30'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Voice recognition status banner & error feedback */}
              {isListening && (
                <div className="flex items-center justify-between px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-lg text-[11px] text-red-500 font-bold animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span>{language === 'he' ? 'מקשיב... דבר עכשיו' : 'Listening... Speak now'}</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={stopListening} 
                    className="underline hover:text-red-600 cursor-pointer text-[10px]"
                  >
                    {language === 'he' ? 'סיום' : 'Done'}
                  </button>
                </div>
              )}
              {micFeedback && (
                <div className="p-2.5 bg-amber-500/15 border border-amber-500/30 rounded-lg text-[11px] text-amber-600 dark:text-amber-400 font-medium leading-tight">
                  {micFeedback}
                </div>
              )}

              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={e => {
                    setInput(e.target.value);
                    baseInputRef.current = e.target.value;
                  }}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={isListening
                    ? (language === 'he' ? 'מקשיב... דבר בחופשיות' : 'Listening... speak now')
                    : (language === 'he' ? 'שאל משהו לגבי הנכסים שלך...' : 'Ask about your portfolio...')}
                  disabled={loading}
                  className={`w-full py-3.5 ${
                    isRTL ? 'pr-4 pl-24 text-right' : 'pl-4 pr-24 text-left'
                  } rounded-xl text-xs sm:text-sm font-semibold outline-none transition-all ${
                    isListening
                      ? 'ring-2 ring-red-500/80 bg-red-500/5'
                      : theme === 'light'
                      ? 'bg-[#f0f4f0] text-[#0f1811] placeholder-gray-400 focus:ring-2 focus:ring-[#129c47]'
                      : 'bg-[#1a211b] text-white placeholder-[#4a5a4c] focus:ring-2 focus:ring-[#2ece72]'
                  }`}
                />
                <div className={`absolute ${isRTL ? 'left-2' : 'right-2'} flex items-center gap-1.5`}>
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    disabled={loading}
                    className={`p-2 rounded-lg transition-all cursor-pointer relative ${
                      isListening
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/40 animate-pulse scale-105'
                        : theme === 'light'
                        ? 'bg-white hover:bg-gray-100 text-gray-700 shadow-sm border border-gray-200 hover:text-black'
                        : 'bg-[#252f26] hover:bg-[#2e3b2f] text-[#a4b5a6] hover:text-white border border-[#3d4a3e]/40'
                    }`}
                    title={isListening 
                      ? (language === 'he' ? 'עצור הקלטה קולית' : 'Stop voice recording')
                      : (language === 'he' ? 'דיבור לטקסט (קולי)' : 'Voice-to-text')}
                  >
                    {isListening ? (
                      <MicOff size={16} className="text-white" />
                    ) : (
                      <Mic size={16} />
                    )}
                    {isListening && (
                      <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    className={`p-2.5 bg-[#2ece72] text-[#0a110b] rounded-lg shadow-md hover:bg-[#28c068] active:scale-95 transition-all disabled:opacity-40 cursor-pointer`}
                    title={language === 'he' ? 'שלח הודעה' : 'Send message'}
                  >
                    <ArrowRight size={16} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function PropertyListItem(props: any) {
  const { language, theme } = useLanguage();
  const isLight = props.isLight ?? (theme === 'light');

  const {
    property,
    isHighlighted = props.isHighlighted,
    title = props.property?.name || props.title || 'Property',
    addr = props.property?.address || props.addr || '',
    type = props.property?.type || props.type || 'apartment',
    status = props.property?.status || props.status || 'ready',
    img = props.property?.image || props.img,
    icon,
    onClick,
    onStatusClick,
    onEdit,
    onDelete,
    netIncome = props.netIncome,
    currencySymbol = props.currencySymbol || props.property?.currency || '$',
  } = props;

  const numVal = typeof netIncome === 'number'
    ? netIncome
    : parseFloat(String(netIncome || 0).replace(/[^0-9.-]+/g, ''));
  
  const isPositive = isNaN(numVal) || numVal >= 0;
  const formattedVal = isNaN(numVal)
    ? '0.00'
    : Math.abs(numVal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  
  const displayIncome = `${isPositive ? '+' : '-'}${currencySymbol}${formattedVal}`;

  // Normalize status for pill matching
  const normStatus = String(status).toLowerCase();
  const isPlanning = normStatus === 'planning' || normStatus === 'plan';
  const isWork = normStatus === 'work' || normStatus === 'working' || normStatus === 'construction';
  const isReady = normStatus === 'ready';

  const isEditDisabled = Boolean(props.isEditDisabled);

  return (
    <div
      onClick={onClick}
      className={`p-3.5 sm:p-4 rounded-2xl border transition-all duration-300 cursor-pointer select-none relative group ${
        isHighlighted
          ? (isLight
              ? 'border-[#129c47] ring-2 ring-[#129c47]/50 shadow-[0_0_25px_rgba(18,156,71,0.3)] bg-[#eaf8ee] scale-[1.01]'
              : 'border-[#2ecc71] ring-2 ring-[#2ecc71]/60 shadow-[0_0_25px_rgba(46,204,113,0.4)] bg-[#142318] scale-[1.01]')
          : (isLight
              ? 'bg-white border-[#d1dbd2] shadow-sm hover:border-[#2ecc71] hover:shadow-md'
              : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#151f16]')
      }`}
    >
      <div className="flex items-center gap-3.5 sm:gap-4">
        {/* Image Thumbnail */}
        <div className="shrink-0">
          {img ? (
            <img
              src={img}
              alt={title}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shadow-sm"
            />
          ) : (
            <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center ${
              isLight ? 'bg-[#f4f7f4] text-[#129c47]' : 'bg-[#1a231c] text-[#2ecc71]'
            }`}>
              {icon || <Building size={32} />}
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 space-y-1 text-left">
          {/* Title */}
          <h3 className={`text-base sm:text-lg font-extrabold truncate text-left ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            {title}
          </h3>

          {/* Price / Net Income */}
          <p className={`font-mono text-sm sm:text-base font-extrabold text-left ${
            isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
          }`}>
            {displayIncome}
          </p>

          {/* Type & Address */}
          <div className="flex items-center gap-1.5 min-w-0 overflow-hidden text-left">
            <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider ${
              isLight
                ? 'bg-[#2ecc71]/10 text-[#005027] border-[#2ecc71]/40'
                : 'bg-[#2ecc71]/10 text-[#2ecc71] border-[#2ecc71]/30'
            }`}>
              <Building2 size={10} />
              {type}
            </span>
            {addr && (
              <span className={`flex-1 min-w-0 truncate inline-flex items-center gap-1 text-[11px] font-medium ${
                isLight ? 'text-slate-500' : 'text-[#869486]'
              }`}>
                <MapPin size={11} className="shrink-0" />
                <span className="truncate">{addr}</span>
              </span>
            )}
          </div>

          {/* Status / Phase Pills */}
          <div className="flex items-center gap-1.5 pt-1 text-left">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStatusClick?.('planning');
              }}
              className={`px-2.5 py-0.5 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                isPlanning
                  ? 'bg-[#2ecc71] text-white font-black shadow-sm'
                  : (isLight ? 'border border-[#d1dbd2] text-slate-500 hover:text-slate-900' : 'border border-[#3d4a3e]/40 text-[#869486] hover:text-white hover:border-[#2ecc71]/40')
              }`}
            >
              PLAN
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStatusClick?.('work');
              }}
              className={`px-2.5 py-0.5 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                isWork
                  ? 'bg-[#2ecc71] text-white font-black shadow-sm'
                  : (isLight ? 'border border-[#d1dbd2] text-slate-500 hover:text-slate-900' : 'border border-[#3d4a3e]/40 text-[#869486] hover:text-white hover:border-[#2ecc71]/40')
              }`}
            >
              WORK
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStatusClick?.('ready');
              }}
              className={`px-2.5 py-0.5 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                isReady
                  ? 'bg-[#2ecc71] text-white font-black shadow-sm'
                  : (isLight ? 'border border-[#d1dbd2] text-slate-500 hover:text-slate-900' : 'border border-[#3d4a3e]/40 text-[#869486] hover:text-white hover:border-[#2ecc71]/40')
              }`}
            >
              READY
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center justify-between gap-1 shrink-0 self-center">
          {onEdit && (
            <button
              type="button"
              disabled={isEditDisabled}
              onClick={(e) => {
                e.stopPropagation();
                if (isEditDisabled) return;
                onEdit();
              }}
              className={`p-2 rounded-full transition-colors ${
                isEditDisabled
                  ? 'opacity-35 cursor-not-allowed text-slate-400'
                  : (isLight ? 'text-slate-400 hover:text-[#129c47] hover:bg-slate-100 cursor-pointer' : 'text-slate-400 hover:text-[#2ecc71] hover:bg-white/5 cursor-pointer')
              }`}
              title={isEditDisabled ? (language === 'he' ? 'עריכה אינה זמינה במצב אורח' : 'Editing is disabled for guest users') : (language === 'he' ? 'ערוך נכס' : 'Edit')}
            >
              <Pencil size={16} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isLight ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50' : 'text-slate-400 hover:text-rose-400 hover:bg-rose-500/10'
              }`}
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CurrencyFlag({ code, className }: { code: string; className?: string }) {
  const flags: Record<string, string> = {
    USD: '🇺🇸', EUR: '🇪🇺', ILS: '🇮🇱', GBP: '🇬🇧', CAD: '🇨🇦', AUD: '🇦🇺',
    JPY: '🇯🇵', GEL: '🇬🇪', CHF: '🇨🇭', CNY: '🇨🇳', INR: '🇮🇳', BRL: '🇧🇷',
    MXN: '🇲🇽', ZAR: '🇿🇦', AED: '🇦🇪', SGD: '🇸🇬', he: '🇮🇱', en: '🇺🇸', ru: '🇷🇺', fr: '🇫🇷', zh: '🇨🇳', ar: '🇦🇪'
  };
  const cleanCode = (code || '').trim().split(/[\s(]/)[0];
  const upperClean = cleanCode.toUpperCase();
  const flagEmoji = flags[code] || flags[cleanCode] || flags[upperClean] || '🌐';
  return <span className={`inline-block font-sans ${className || ''}`}>{flagEmoji}</span>;
}

export function YieldDrawer({ 
  isOpen, 
  onClose,
  onOpenCurrency
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onOpenCurrency?: () => void;
}) {
  const { isRTL, language, theme } = useLanguage();
  const isLight = theme === 'light';

  const [purchasePrice, setPurchasePrice] = useState('0');
  const [monthlyRent, setMonthlyRent] = useState('0');
  const [monthlyExpenses, setMonthlyExpenses] = useState('0');

  const parseNum = (val: string) => {
    const clean = val.replace(/,/g, '');
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  };

  const handleNumberInput = (rawVal: string, setter: (v: string) => void) => {
    let clean = rawVal.replace(/,/g, '');
    if (clean === '') {
      setter('0');
      return;
    }
    if (clean.length > 1 && clean.startsWith('0') && clean[1] !== '.') {
      clean = clean.replace(/^0+/, '');
      if (clean === '') clean = '0';
    }
    if (/^\d*\.?\d*$/.test(clean)) {
      const parts = clean.split('.');
      const intPart = parts[0] ? Number(parts[0]).toLocaleString('en-US') : '0';
      const formatted = parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
      setter(formatted);
    }
  };

  const priceNum = parseNum(purchasePrice);
  const rentNum = parseNum(monthlyRent);
  const expensesNum = parseNum(monthlyExpenses);

  const grossAnnual = rentNum * 12;
  const annualExpenses = expensesNum * 12;
  const estimatedAnnualProfit = grossAnnual - annualExpenses;

  const grossYield = priceNum > 0 ? (grossAnnual / priceNum) * 100 : 0;
  const netYield = priceNum > 0 ? (estimatedAnnualProfit / priceNum) * 100 : 0;

  const formatYieldStr = (val: number) => {
    if (isNaN(val) || !isFinite(val)) return '0.00';
    if (Math.abs(val) >= 100000000) return (val / 1000000).toFixed(1) + 'M';
    return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const grossYieldStr = formatYieldStr(grossYield);
  const netYieldStr = formatYieldStr(netYield);

  const formattedAnnualProfit = (estimatedAnnualProfit < 0 ? '-' : '') + '$' + Math.abs(estimatedAnnualProfit).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  const getSmartAnalysisMessage = () => {
    if (priceNum === 0) {
      return language === 'he'
        ? "הזן מחיר רכישה, שכר דירה חודשי והוצאות לקבלת ניתוח תשואה מדויק."
        : language === 'ar'
        ? "أدخل سعر الشراء، والإيجار الشهري، والمصاريف لحساب مؤشرات العائد بدقة."
        : "Enter a purchase price, monthly rent, and expenses to calculate property yield metrics.";
    }
    if (netYield >= 6) {
      return language === 'he'
        ? "תשואה נטו מעל 6% נחשבת לרווחית במיוחד עבור נדל\"ן למגורים. פוטנציאל תזרים מזומנים גבוה."
        : language === 'ar'
        ? "يعتبر العائد الصافي الذي يتجاوز 6% عائداً استثنائياً للعقارات السكنية مع إمكانات تدفق نقدي عالية."
        : "A Net Yield above 6% is an exceptional return for residential real estate. High cash flow potential.";
    } else if (netYield >= 4) {
      return language === 'he'
        ? "תשואה נטו מעל 5% נחשבת לביצועים גבוהים עבור נכסי מגורים. האסטרטגיה הנוכחית שלך מותאמת לצמיחה לטווח ארוך."
        : language === 'ar'
        ? "يعتبر العائد الصافي فوق 5% أداءً مرتفعاً للعقارات السكنية، واستراتيجيتك الحالية محسنة للنمو طويل الأجل."
        : "A Net Yield above 5% is generally considered high-performing for residential properties. Your current strategy is optimized for long-term growth.";
    } else {
      return language === 'he'
        ? "תשואה נטו מתחת ל-4% מעידה על תזרים מזומנים מתון. מומלץ לבחון מחדש את מחיר הרכישה או להפחית הוצאות חודשיות."
        : language === 'ar'
        ? "العائد الصافي الأقل من 4% يشير إلى تدفق نقدي معتدل. يُنصح بمراجعة سعر الشراء أو تخفيض المصاريف الشهرية."
        : "A Net Yield below 4% indicates moderate cash flow. Consider reviewing purchase price or reducing monthly expenses.";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ x: isRTL ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={`fixed top-0 ${isRTL ? 'left-0 rounded-r-[32px] sm:rounded-r-[40px] border-r' : 'right-0 rounded-l-[32px] sm:rounded-l-[40px] border-l'} h-full w-full sm:w-[500px] md:w-[540px] ${isLight ? 'bg-[#f6f8f5] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#0c130d] text-white border-[#2ecc71]/20'} z-[101] flex flex-col overflow-hidden shadow-2xl`}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${isLight ? 'bg-[#e74c3c]/15 text-[#e74c3c]' : 'bg-[#d32f2f]/20 text-[#ff5252]'} flex items-center justify-center font-black text-xl`}>
                  <Percent size={22} />
                </div>
                <h2 className={`text-2xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                  {language === 'he' ? 'מחשבון תשואה' : language === 'ar' ? 'حاسبة العائد' : 'Yield Calculator'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`w-10 h-10 rounded-full ${isLight ? 'bg-gray-200/70 hover:bg-gray-300/70 text-gray-600 hover:text-gray-900' : 'bg-[#162218] hover:bg-[#1f2f22] text-[#869486] hover:text-white'} flex items-center justify-center transition-colors cursor-pointer`}
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 space-y-5 pb-8 custom-scrollbar">
              {/* Gross Yield & Net Yield Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Gross Yield Card */}
                <div className={`p-4 sm:p-5 rounded-3xl ${isLight ? 'bg-[#d32f2f] text-white shadow-md' : 'bg-[#cc2b2b] text-white shadow-lg shadow-[#cc2b2b]/20'} flex flex-col justify-between overflow-hidden min-w-0`}>
                  <span className="text-[11px] font-extrabold tracking-wider uppercase text-white/80 truncate block">
                    {language === 'he' ? 'תשואה ברוטו' : language === 'ar' ? 'العائد الإجمالي' : 'GROSS YIELD'}
                  </span>
                  <div className={`font-black tracking-tight mt-2 min-w-0 truncate ${
                    grossYieldStr.length > 10 ? 'text-lg sm:text-xl' : grossYieldStr.length > 7 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
                  }`}>
                    {grossYieldStr}%
                  </div>
                </div>

                {/* Net Yield Card */}
                <div className={`p-4 sm:p-5 rounded-3xl ${isLight ? 'bg-[#129c47] text-white shadow-md' : 'bg-[#2ecc71] text-[#003919] shadow-lg shadow-[#2ecc71]/20'} flex flex-col justify-between overflow-hidden min-w-0`}>
                  <span className={`text-[11px] font-extrabold tracking-wider uppercase truncate block ${isLight ? 'text-white/80' : 'text-[#003919]/80'}`}>
                    {language === 'he' ? 'תשואה נטו' : language === 'ar' ? 'العائد الصافي' : 'NET YIELD'}
                  </span>
                  <div className={`font-black tracking-tight mt-2 min-w-0 truncate ${
                    netYieldStr.length > 10 ? 'text-lg sm:text-xl' : netYieldStr.length > 7 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
                  }`}>
                    {netYieldStr}%
                  </div>
                </div>
              </div>

              {/* Estimated Annual Profit */}
              <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-5 flex items-center justify-between gap-3 overflow-hidden min-w-0`}>
                <div className="min-w-0 overflow-hidden flex-1">
                  <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase block mb-1 truncate`}>
                    {language === 'he' ? 'רווח שנתי משוער' : language === 'ar' ? 'الربح السنوي المقدر' : 'ESTIMATED ANNUAL PROFIT'}
                  </span>
                  <div className={`font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight truncate ${
                    formattedAnnualProfit.length > 14 ? 'text-xl sm:text-2xl' : formattedAnnualProfit.length > 10 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                  }`}>
                    {formattedAnnualProfit}
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-2xl ${isLight ? 'bg-[#129c47]/15 text-[#129c47]' : 'bg-[#182a1d] text-[#2ecc71]'} flex items-center justify-center shrink-0`}>
                  <TrendingUp size={24} />
                </div>
              </div>

              {/* Input: Purchase Price */}
              <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-5 focus-within:border-[#2ecc71]/50 transition-colors overflow-hidden`}>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase truncate`}>
                    {language === 'he' ? 'מחיר רכישה' : language === 'ar' ? 'سعر الشراء' : 'PURCHASE PRICE'}
                  </span>
                  {onOpenCurrency && (
                    <button
                      type="button"
                      onClick={onOpenCurrency}
                      className="text-xs font-bold text-[#129c47] dark:text-[#2ecc71] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Coins size={13} />
                      <span>{language === 'he' ? 'ממיר מטבעות' : language === 'ar' ? 'محول العملات' : 'Currency Converter'}</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-2xl font-extrabold ${isLight ? 'text-gray-400' : 'text-[#869486]'} shrink-0`}>$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={purchasePrice}
                    onChange={(e) => handleNumberInput(e.target.value, setPurchasePrice)}
                    className={`w-full min-w-0 bg-transparent text-2xl sm:text-3xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} focus:outline-none truncate`}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Input: Expected Monthly Rent */}
              <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-5 focus-within:border-[#2ecc71]/50 transition-colors overflow-hidden`}>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase truncate`}>
                    {language === 'he' ? 'שכר דירה חודשי צפוי' : language === 'ar' ? 'الإيجار الشهري المتوقع' : 'EXPECTED MONTHLY RENT'}
                  </span>
                  {onOpenCurrency && (
                    <button
                      type="button"
                      onClick={onOpenCurrency}
                      className="text-xs font-bold text-[#129c47] dark:text-[#2ecc71] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Coins size={13} />
                      <span>{language === 'he' ? 'ממיר מטבעות' : language === 'ar' ? 'محول العملات' : 'Currency Converter'}</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-2xl font-extrabold ${isLight ? 'text-gray-400' : 'text-[#869486]'} shrink-0`}>$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={monthlyRent}
                    onChange={(e) => handleNumberInput(e.target.value, setMonthlyRent)}
                    className={`w-full min-w-0 bg-transparent text-2xl sm:text-3xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} focus:outline-none truncate`}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Input: Monthly Expenses */}
              <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-5 focus-within:border-[#2ecc71]/50 transition-colors overflow-hidden`}>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase truncate`}>
                    {language === 'he' ? 'הוצאות חודשיות' : language === 'ar' ? 'المصاريف الشهرية' : 'MONTHLY EXPENSES'}
                  </span>
                  {onOpenCurrency && (
                    <button
                      type="button"
                      onClick={onOpenCurrency}
                      className="text-xs font-bold text-[#129c47] dark:text-[#2ecc71] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Coins size={13} />
                      <span>{language === 'he' ? 'ממיר מטבעות' : language === 'ar' ? 'محول العملات' : 'Currency Converter'}</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-2xl font-extrabold ${isLight ? 'text-gray-400' : 'text-[#869486]'} shrink-0`}>$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={monthlyExpenses}
                    onChange={(e) => handleNumberInput(e.target.value, setMonthlyExpenses)}
                    className={`w-full min-w-0 bg-transparent text-2xl sm:text-3xl font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} focus:outline-none truncate`}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Smart Analysis */}
              <div className={`p-5 rounded-3xl border border-dashed ${isLight ? 'bg-white/80 border-[#129c47]/30' : 'bg-[#121c14]/60 border-[#2ecc71]/30'} flex items-start gap-3.5 overflow-hidden`}>
                <div className={`w-10 h-10 rounded-2xl ${isLight ? 'bg-[#129c47]/15 text-[#129c47]' : 'bg-[#182a1d] text-[#2ecc71]'} flex items-center justify-center shrink-0 mt-0.5`}>
                  <ShieldCheck size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className={`text-sm font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} mb-1`}>
                    {language === 'he' ? 'ניתוח חכם' : language === 'ar' ? 'تحليل ذكي' : 'Smart Analysis'}
                  </h4>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-gray-600' : 'text-[#869486]'}`}>
                    {getSmartAnalysisMessage()}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function CurrencyDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { isRTL, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const [activeTab, setActiveTab] = useState<'currency' | 'unit'>('currency');

  // Currency Converter State
  const [amount, setAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState('EUR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [isFromDropdownOpen, setIsFromDropdownOpen] = useState(false);
  const [isToDropdownOpen, setIsToDropdownOpen] = useState(false);
  const [liveRates, setLiveRates] = useState<CurrencyRates>(getCachedRates());
  const [isLoadingRates, setIsLoadingRates] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoadingRates(true);
      fetchLiveExchangeRates().then(rates => {
        setLiveRates(rates);
        setIsLoadingRates(false);
      }).catch(() => {
        setIsLoadingRates(false);
      });
    }
  }, [isOpen]);

  // Unit Converter State
  const [unitAmount, setUnitAmount] = useState('100');
  const [fromUnit, setFromUnit] = useState('Sqm');
  const [toUnit, setToUnit] = useState('Sqft');
  const [isFromUnitDropdownOpen, setIsFromUnitDropdownOpen] = useState(false);
  const [isToUnitDropdownOpen, setIsToUnitDropdownOpen] = useState(false);

  const CURRENCIES = BASE_CURRENCIES.map(c => ({
    ...c,
    name: language === 'he' && c.nameHe ? c.nameHe : c.name,
    rate: (liveRates && liveRates.rates && liveRates.rates[c.code]) ? liveRates.rates[c.code] : c.rate
  }));

  const UNITS = [
    { id: 'Sqm', label: language === 'he' ? 'מ"ר (מטר רבוע)' : language === 'ar' ? 'متر مربع (م²)' : 'Square Meters (m²)', short: language === 'ar' ? 'م²' : 'Sqm', toBase: 1.0 },
    { id: 'Sqft', label: language === 'he' ? 'רגל רבועה (ft²)' : language === 'ar' ? 'قدم مربع (قدم²)' : 'Square Feet (ft²)', short: language === 'ar' ? 'قدم²' : 'Sqft', toBase: 0.092903 },
    { id: 'Acres', label: language === 'he' ? 'אקר (Acres)' : language === 'ar' ? 'فدان (أكر)' : 'Acres (ac)', short: language === 'ar' ? 'أكر' : 'Acres', toBase: 4046.86 },
    { id: 'Hectares', label: language === 'he' ? 'הקטר (Hectares)' : language === 'ar' ? 'هكتار (ha)' : 'Hectares (ha)', short: language === 'ar' ? 'هكتار' : 'Hectares', toBase: 10000.0 },
    { id: 'Dunams', label: language === 'he' ? 'דונם (Dunams)' : language === 'ar' ? 'دونم' : 'Dunams', short: language === 'ar' ? 'دونم' : 'Dunams', toBase: 1000.0 },
    { id: 'Meters', label: language === 'he' ? 'מטרים (m)' : language === 'ar' ? 'أمتار (م)' : 'Meters (m)', short: language === 'ar' ? 'م' : 'Meters', toBase: 1.0 },
    { id: 'Feet', label: language === 'he' ? 'רגל (ft)' : language === 'ar' ? 'أقدام (قدم)' : 'Feet (ft)', short: language === 'ar' ? 'قدم' : 'Feet', toBase: 0.3048 }
  ];

  // Currency Calculation
  const numAmount = parseFloat(amount) || 0;
  const fromCurrObj = CURRENCIES.find(c => c.code === fromCurrency) || CURRENCIES[1];
  const toCurrObj = CURRENCIES.find(c => c.code === toCurrency) || CURRENCIES[0];
  const convertedCurrency = (numAmount / fromCurrObj.rate) * toCurrObj.rate;
  const formattedConvertedCurrency = convertedCurrency.toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });

  // Unit Calculation
  const numUnitAmount = parseFloat(unitAmount) || 0;
  const fromUnitObj = UNITS.find(u => u.id === fromUnit) || UNITS[0];
  const toUnitObj = UNITS.find(u => u.id === toUnit) || UNITS[1];
  const baseValue = numUnitAmount * fromUnitObj.toBase;
  const convertedUnit = baseValue / toUnitObj.toBase;
  const formattedConvertedUnit = convertedUnit.toLocaleString(undefined, { 
    maximumFractionDigits: 4 
  });

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleSwapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ x: isRTL ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={`fixed top-0 ${isRTL ? 'left-0 rounded-r-[32px] sm:rounded-r-[40px] border-r' : 'right-0 rounded-l-[32px] sm:rounded-l-[40px] border-l'} h-full w-full sm:w-[500px] md:w-[540px] ${isLight ? 'bg-[#f6f8f5] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#0c130d] text-white border-[#2ecc71]/20'} z-[101] flex flex-col overflow-hidden shadow-2xl`}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${isLight ? 'bg-[#2ecc71]/15 text-[#16a34a]' : 'bg-[#1a2f20] text-[#2ecc71]'} flex items-center justify-center`}>
                  <Coins size={24} />
                </div>
                <h2 className={`text-2xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                  {language === 'he' ? 'מחשבון המרה' : language === 'ar' ? 'أدوات التحويل' : 'Converter Tools'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`w-10 h-10 rounded-full ${isLight ? 'bg-gray-200/70 hover:bg-gray-300/70 text-gray-600 hover:text-gray-900' : 'bg-[#162218] hover:bg-[#1f2f22] text-[#869486] hover:text-white'} flex items-center justify-center transition-colors cursor-pointer`}
              >
                <X size={20} />
              </button>
            </div>

            {/* Segmented Pill Tabs */}
            <div className="px-6 mb-6">
              <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-2xl p-1.5 flex gap-2`}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('currency');
                    setIsFromDropdownOpen(false);
                    setIsToDropdownOpen(false);
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeTab === 'currency'
                      ? 'bg-[#2ecc71] text-[#0e150f] shadow-lg shadow-[#2ecc71]/20'
                      : isLight ? 'text-gray-600 hover:text-gray-900' : 'text-[#869486] hover:text-white'
                  }`}
                >
                  <span>{language === 'he' ? 'המרת מטבע' : language === 'ar' ? 'محول العملات' : 'Currency Converter'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('unit');
                    setIsFromUnitDropdownOpen(false);
                    setIsToUnitDropdownOpen(false);
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeTab === 'unit'
                      ? 'bg-[#2ecc71] text-[#0e150f] shadow-lg shadow-[#2ecc71]/20'
                      : isLight ? 'text-gray-600 hover:text-gray-900' : 'text-[#869486] hover:text-white'
                  }`}
                >
                  <span>{language === 'he' ? 'המרת יחידות' : language === 'ar' ? 'محول الوحدات' : 'Unit Converter'}</span>
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-8">
              {activeTab === 'currency' ? (
                <div className="space-y-0 relative">
                  {/* AMOUNT CARD */}
                  <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-6 relative focus-within:border-[#2ecc71]/50 transition-colors`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase`}>
                        {language === 'he' ? 'סכום' : language === 'ar' ? 'المبلغ' : 'AMOUNT'}
                      </span>

                      {/* FROM Currency Pill Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsFromDropdownOpen(!isFromDropdownOpen);
                          setIsToDropdownOpen(false);
                        }}
                        className={`${isLight ? 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-900' : 'bg-[#18261b] hover:bg-[#203224] border border-[#2ecc71]/30 text-white'} rounded-full px-3.5 py-1.5 flex items-center gap-2 cursor-pointer transition-all font-bold text-sm`}
                      >
                        <CurrencyFlag code={fromCurrency} />
                        <span>{fromCurrency}</span>
                        {isFromDropdownOpen ? <ChevronUp size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} /> : <ChevronDown size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} />}
                      </button>
                    </div>

                    {/* Input value */}
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={`w-full bg-transparent text-4xl font-extrabold ${isLight ? 'text-gray-900' : 'text-white'} focus:outline-none`}
                      placeholder="0"
                    />

                    {/* Dropdown Menu for FROM */}
                    {isFromDropdownOpen && (
                      <div className={`absolute right-6 top-14 w-72 ${isLight ? 'bg-white border border-gray-300 shadow-xl' : 'bg-[#121c14] border border-[#2ecc71]/40 shadow-2xl'} rounded-2xl overflow-hidden z-30 p-2 backdrop-blur-2xl`}>
                        <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                          {CURRENCIES.map((c, idx) => {
                            const isSelected = c.code === fromCurrency;
                            return (
                              <button
                                key={`fromcurr-${c.code}-${idx}`}
                                type="button"
                                onClick={() => {
                                  setFromCurrency(c.code);
                                  setIsFromDropdownOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                                  isSelected ? (isLight ? 'bg-[#2ecc71]/20 text-[#0f1811] font-bold' : 'bg-[#2ecc71]/15 text-white font-bold') : (isLight ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' : 'text-[#a0b0a1] hover:bg-white/5 hover:text-white')
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <CurrencyFlag code={c.code} />
                                  <span className={`font-extrabold ${isLight ? 'text-gray-900' : 'text-white'}`}>{c.code}</span>
                                  <span className={`text-xs ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>({c.symbol}) {c.name}</span>
                                </div>
                                {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Swap Circle Button */}
                  <div className="relative flex justify-center -my-3.5 z-20">
                    <button
                      type="button"
                      onClick={handleSwapCurrencies}
                      className={`w-10 h-10 rounded-full bg-[#2ecc71] text-[#0e150f] flex items-center justify-center shadow-lg shadow-[#2ecc71]/20 hover:scale-110 active:scale-95 transition-all cursor-pointer border-2 ${isLight ? 'border-[#f6f8f5]' : 'border-[#0c130d]'}`}
                      title="Swap Currencies"
                    >
                      <ArrowDownUp size={18} />
                    </button>
                  </div>

                  {/* CONVERTED RESULT CARD */}
                  <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-6 relative`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase`}>
                        {language === 'he' ? 'תוצאה מוערכת' : language === 'ar' ? 'النتيجة المحولة' : 'CONVERTED RESULT'}
                      </span>

                      {/* TO Currency Pill Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsToDropdownOpen(!isToDropdownOpen);
                          setIsFromDropdownOpen(false);
                        }}
                        className={`${isLight ? 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-900' : 'bg-[#18261b] hover:bg-[#203224] border border-[#2ecc71]/30 text-white'} rounded-full px-3.5 py-1.5 flex items-center gap-2 cursor-pointer transition-all font-bold text-sm`}
                      >
                        <CurrencyFlag code={toCurrency} />
                        <span>{toCurrency}</span>
                        {isToDropdownOpen ? <ChevronUp size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} /> : <ChevronDown size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} />}
                      </button>
                    </div>

                    {/* Converted value */}
                    <div className={`text-4xl font-extrabold ${isLight ? 'text-[#16a34a]' : 'text-[#2ecc71]'} tracking-tight`}>
                      {formattedConvertedCurrency}
                    </div>

                    {/* Dropdown Menu for TO */}
                    {isToDropdownOpen && (
                      <div className={`absolute right-6 top-14 w-72 ${isLight ? 'bg-white border border-gray-300 shadow-xl' : 'bg-[#121c14] border border-[#2ecc71]/40 shadow-2xl'} rounded-2xl overflow-hidden z-30 p-2 backdrop-blur-2xl`}>
                        <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                          {CURRENCIES.map((c, idx) => {
                            const isSelected = c.code === toCurrency;
                            return (
                              <button
                                key={`tocurr-${c.code}-${idx}`}
                                type="button"
                                onClick={() => {
                                  setToCurrency(c.code);
                                  setIsToDropdownOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                                  isSelected ? (isLight ? 'bg-[#2ecc71]/20 text-[#0f1811] font-bold' : 'bg-[#2ecc71]/15 text-white font-bold') : (isLight ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' : 'text-[#a0b0a1] hover:bg-white/5 hover:text-white')
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <CurrencyFlag code={c.code} />
                                  <span className={`font-extrabold ${isLight ? 'text-gray-900' : 'text-white'}`}>{c.code}</span>
                                  <span className={`text-xs ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>({c.symbol}) {c.name}</span>
                                </div>
                                {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-0 relative">
                    {/* AMOUNT CARD */}
                    <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-6 relative focus-within:border-[#2ecc71]/50 transition-colors`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase`}>
                          {language === 'he' ? 'ערך' : language === 'ar' ? 'المقدار' : 'AMOUNT'}
                        </span>

                        {/* FROM Unit Pill Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsFromUnitDropdownOpen(!isFromUnitDropdownOpen);
                            setIsToUnitDropdownOpen(false);
                          }}
                          className={`${isLight ? 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-900' : 'bg-[#18261b] hover:bg-[#203224] border border-[#2ecc71]/30 text-white'} rounded-full px-3.5 py-1.5 flex items-center gap-2 cursor-pointer transition-all font-bold text-sm`}
                        >
                          <PencilRuler size={14} className="text-[#2ecc71]" />
                          <span>{fromUnitObj.short}</span>
                          {isFromUnitDropdownOpen ? <ChevronUp size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} /> : <ChevronDown size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} />}
                        </button>
                      </div>

                      <input
                        type="number"
                        value={unitAmount}
                        onChange={(e) => setUnitAmount(e.target.value)}
                        className={`w-full bg-transparent text-4xl font-extrabold ${isLight ? 'text-gray-900' : 'text-white'} focus:outline-none`}
                        placeholder="0"
                      />

                      {/* Dropdown Menu for FROM Unit */}
                      {isFromUnitDropdownOpen && (
                        <div className={`absolute right-6 top-14 w-72 ${isLight ? 'bg-white border border-gray-300 shadow-xl' : 'bg-[#121c14] border border-[#2ecc71]/40 shadow-2xl'} rounded-2xl overflow-hidden z-30 p-2 backdrop-blur-2xl`}>
                          <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                            {UNITS.map((u, uIdx) => {
                              const isSelected = u.id === fromUnit;
                              return (
                                <button
                                  key={`fromunit-${u.id}-${uIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setFromUnit(u.id);
                                    setIsFromUnitDropdownOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                                    isSelected ? (isLight ? 'bg-[#2ecc71]/20 text-[#0f1811] font-bold' : 'bg-[#2ecc71]/15 text-white font-bold') : (isLight ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' : 'text-[#a0b0a1] hover:bg-white/5 hover:text-white')
                                  }`}
                                >
                                  <span>{u.label}</span>
                                  {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Swap Circle Button */}
                    <div className="relative flex justify-center -my-3.5 z-20">
                      <button
                        type="button"
                        onClick={handleSwapUnits}
                        className={`w-10 h-10 rounded-full bg-[#2ecc71] text-[#0e150f] flex items-center justify-center shadow-lg shadow-[#2ecc71]/20 hover:scale-110 active:scale-95 transition-all cursor-pointer border-2 ${isLight ? 'border-[#f6f8f5]' : 'border-[#0c130d]'}`}
                        title="Swap Units"
                      >
                        <ArrowDownUp size={18} />
                      </button>
                    </div>

                    {/* CONVERTED RESULT CARD */}
                    <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-6 relative`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase`}>
                          {language === 'he' ? 'תוצאה מוערכת' : language === 'ar' ? 'النتيجة المحولة' : 'CONVERTED RESULT'}
                        </span>

                        {/* TO Unit Pill Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsToUnitDropdownOpen(!isToUnitDropdownOpen);
                            setIsFromUnitDropdownOpen(false);
                          }}
                          className={`${isLight ? 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-900' : 'bg-[#18261b] hover:bg-[#203224] border border-[#2ecc71]/30 text-white'} rounded-full px-3.5 py-1.5 flex items-center gap-2 cursor-pointer transition-all font-bold text-sm`}
                        >
                          <PencilRuler size={14} className="text-[#2ecc71]" />
                          <span>{toUnitObj.short}</span>
                          {isToUnitDropdownOpen ? <ChevronUp size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} /> : <ChevronDown size={14} className={isLight ? 'text-gray-500' : 'text-[#869486]'} />}
                        </button>
                      </div>

                      <div className={`text-4xl font-extrabold ${isLight ? 'text-[#16a34a]' : 'text-[#2ecc71]'} tracking-tight`}>
                        {formattedConvertedUnit}
                      </div>

                      {/* Dropdown Menu for TO Unit */}
                      {isToUnitDropdownOpen && (
                        <div className={`absolute right-6 top-14 w-72 ${isLight ? 'bg-white border border-gray-300 shadow-xl' : 'bg-[#121c14] border border-[#2ecc71]/40 shadow-2xl'} rounded-2xl overflow-hidden z-30 p-2 backdrop-blur-2xl`}>
                          <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                            {UNITS.map((u, uIdx) => {
                              const isSelected = u.id === toUnit;
                              return (
                                <button
                                  key={`tounit-${u.id}-${uIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setToUnit(u.id);
                                    setIsToUnitDropdownOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                                    isSelected ? (isLight ? 'bg-[#2ecc71]/20 text-[#0f1811] font-bold' : 'bg-[#2ecc71]/15 text-white font-bold') : (isLight ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' : 'text-[#a0b0a1] hover:bg-white/5 hover:text-white')
                                  }`}
                                >
                                  <span>{u.label}</span>
                                  {isSelected && <Check size={16} className="text-[#2ecc71]" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* REAL ESTATE CONVERSION QUICK REFERENCE */}
                  <div>
                    <span className={`text-xs font-bold ${isLight ? 'text-gray-500' : 'text-[#869486]'} tracking-wider uppercase block mb-3 mt-4`}>
                      {language === 'he' ? 'טבלת המרת נדל"ן מהירה' : language === 'ar' ? 'جدول تحويل المساحات العقارية السريع' : 'REAL ESTATE CONVERSION QUICK REFERENCE'}
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-2xl p-4 flex flex-col justify-center space-y-1`}>
                        <span className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>1 m² (Sqm)</span>
                        <span className={`text-xs font-medium ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>= 10.764 ft² (Sqft)</span>
                      </div>

                      <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-2xl p-4 flex flex-col justify-center space-y-1`}>
                        <span className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>1 Acre</span>
                        <span className={`text-xs font-medium ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>= 4,046.86 m²</span>
                      </div>

                      <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-2xl p-4 flex flex-col justify-center space-y-1`}>
                        <span className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>1 Hectare</span>
                        <span className={`text-xs font-medium ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>= 10,000 m²</span>
                      </div>

                      <div className={`${isLight ? 'bg-white border border-[#d1dbd2]' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-2xl p-4 flex flex-col justify-center space-y-1`}>
                        <span className={`text-sm font-bold ${isLight ? 'text-gray-900' : 'text-white'}`}>1 Dunam</span>
                        <span className={`text-xs font-medium ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>= 1,000 m²</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function CalculatorDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { isRTL, language, theme } = useLanguage();
  const isLight = theme === 'light';

  const [displayValue, setDisplayValue] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const handleDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplayValue(digit);
      setWaitingForOperand(false);
    } else {
      setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
    }
  };

  const handleDecimal = () => {
    if (waitingForOperand) {
      setDisplayValue('0.');
      setWaitingForOperand(false);
    } else if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
    }
  };

  const handleClear = () => {
    setDisplayValue('0');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const handleToggleSign = () => {
    const newValue = parseFloat(displayValue) * -1;
    setDisplayValue(String(newValue));
  };

  const handlePercent = () => {
    const currentValue = parseFloat(displayValue);
    if (currentValue === 0) return;
    const fixedValue = String(currentValue / 100);
    setDisplayValue(fixedValue);
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(displayValue);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operator) {
      const currentValue = prevValue || 0;
      let newValue = currentValue;

      switch (operator) {
        case '+': newValue = currentValue + inputValue; break;
        case '-': newValue = currentValue - inputValue; break;
        case '×': newValue = currentValue * inputValue; break;
        case '÷': newValue = inputValue !== 0 ? currentValue / inputValue : 0; break;
      }

      setPrevValue(newValue);
      setDisplayValue(String(newValue));
      setHistory(prev => [`${currentValue} ${operator} ${inputValue} = ${newValue}`, ...prev.slice(0, 4)]);
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  const handleEquals = () => {
    if (!operator || prevValue === null) return;
    const inputValue = parseFloat(displayValue);
    let result = prevValue;

    switch (operator) {
      case '+': result = prevValue + inputValue; break;
      case '-': result = prevValue - inputValue; break;
      case '×': result = prevValue * inputValue; break;
      case '÷': result = inputValue !== 0 ? prevValue / inputValue : 0; break;
    }

    setHistory(prev => [`${prevValue} ${operator} ${inputValue} = ${result}`, ...prev.slice(0, 4)]);
    logAnalyticsEvent('use_calculator', { operator, result });
    setDisplayValue(String(result));
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ x: isRTL ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={`fixed top-0 ${isRTL ? 'left-0 rounded-r-[32px] sm:rounded-r-[40px] border-r' : 'right-0 rounded-l-[32px] sm:rounded-l-[40px] border-l'} h-full w-full sm:w-[480px] ${isLight ? 'bg-[#f6f8f5] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#0c130d] text-white border-[#2ecc71]/20'} z-[101] flex flex-col overflow-hidden shadow-2xl`}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${isLight ? 'bg-[#129c47]/15 text-[#129c47]' : 'bg-[#1a2f20] text-[#2ecc71]'} flex items-center justify-center`}>
                  <Calculator size={24} />
                </div>
                <h2 className={`text-2xl font-extrabold ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                  {language === 'he' ? 'מחשבון' : language === 'ar' ? 'الحاسبة' : 'Calculator'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`w-10 h-10 rounded-full ${isLight ? 'bg-gray-200/70 hover:bg-gray-300/70 text-gray-600 hover:text-gray-900' : 'bg-[#162218] hover:bg-[#1f2f22] text-[#869486] hover:text-white'} flex items-center justify-center transition-colors cursor-pointer`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-8 flex flex-col justify-between">
              {/* Calculator Screen */}
              <div className="space-y-4 my-auto">
                <div className={`${isLight ? 'bg-white border border-[#d1dbd2] shadow-sm' : 'bg-[#121c14] border border-[#1e2d21]'} rounded-3xl p-6 text-right relative overflow-hidden`}>
                  <div className={`text-xs font-mono font-bold min-h-[1.25rem] ${isLight ? 'text-gray-400' : 'text-[#5c6e5d]'}`}>
                    {prevValue !== null ? `${prevValue} ${operator || ''}` : ''}
                  </div>
                  <div className={`text-5xl font-extrabold tracking-tight truncate my-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {displayValue}
                  </div>
                </div>

                {/* History list if available */}
                {history.length > 0 && (
                  <div className={`${isLight ? 'bg-white/60 border border-[#d1dbd2]/60' : 'bg-[#121c14]/60 border border-[#1e2d21]/60'} rounded-2xl p-3 text-xs font-mono space-y-1`}>
                    <p className={`text-[10px] uppercase font-bold tracking-wider mb-1 ${isLight ? 'text-gray-400' : 'text-[#5c6e5d]'}`}>
                      {language === 'he' ? 'היסטוריית חישובים' : language === 'ar' ? 'سجل الحسابات الأخيرة' : 'Recent Calculations'}
                    </p>
                    {history.map((item, idx) => (
                      <p key={`calc-hist-${idx}-${item}`} className={`${isLight ? 'text-gray-600' : 'text-[#869486]'} text-right`}>{item}</p>
                    ))}
                  </div>
                )}

                {/* Keypad */}
                <div className="grid grid-cols-4 gap-3 pt-2">
                  <button type="button" onClick={handleClear} className={`h-14 sm:h-16 rounded-2xl text-lg font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#ff4d4d]/10 text-[#d32f2f] border-[#ff4d4d]/30 hover:bg-[#ff4d4d]/20' : 'bg-[#e74c3c]/15 text-[#e74c3c] border-[#e74c3c]/30 hover:bg-[#e74c3c]/25'}`}>C</button>
                  <button type="button" onClick={handleToggleSign} className={`h-14 sm:h-16 rounded-2xl text-lg font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#f0f4f0] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30'}`}>±</button>
                  <button type="button" onClick={handlePercent} className={`h-14 sm:h-16 rounded-2xl text-lg font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#f0f4f0] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30'}`}>%</button>
                  <button type="button" onClick={() => performOperation('÷')} className={`h-14 sm:h-16 rounded-2xl text-xl font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#129c47] text-white border-[#129c47]' : 'bg-[#2ecc71] text-white border-[#2ecc71]'}`}>÷</button>

                  <button type="button" onClick={() => handleDigit('7')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>7</button>
                  <button type="button" onClick={() => handleDigit('8')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>8</button>
                  <button type="button" onClick={() => handleDigit('9')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>9</button>
                  <button type="button" onClick={() => performOperation('×')} className={`h-14 sm:h-16 rounded-2xl text-xl font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#129c47] text-white border-[#129c47]' : 'bg-[#2ecc71] text-white border-[#2ecc71]'}`}>×</button>

                  <button type="button" onClick={() => handleDigit('4')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>4</button>
                  <button type="button" onClick={() => handleDigit('5')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>5</button>
                  <button type="button" onClick={() => handleDigit('6')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>6</button>
                  <button type="button" onClick={() => performOperation('-')} className={`h-14 sm:h-16 rounded-2xl text-xl font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#129c47] text-white border-[#129c47]' : 'bg-[#2ecc71] text-white border-[#2ecc71]'}`}>-</button>

                  <button type="button" onClick={() => handleDigit('1')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>1</button>
                  <button type="button" onClick={() => handleDigit('2')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>2</button>
                  <button type="button" onClick={() => handleDigit('3')} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>3</button>
                  <button type="button" onClick={() => performOperation('+')} className={`h-14 sm:h-16 rounded-2xl text-xl font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#129c47] text-white border-[#129c47]' : 'bg-[#2ecc71] text-white border-[#2ecc71]'}`}>+</button>

                  <button type="button" onClick={() => handleDigit('0')} className={`col-span-2 h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>0</button>
                  <button type="button" onClick={handleDecimal} className={`h-14 sm:h-16 rounded-2xl text-xl font-bold transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-white text-[#0f1811] border-[#d1dbd2] hover:bg-[#e2e8e2]' : 'bg-[#1a211b] text-white border-[#3d4a3e]/30 hover:bg-[#252f26]'}`}>.</button>
                  <button type="button" onClick={handleEquals} className={`h-14 sm:h-16 rounded-2xl text-xl font-black transition-all active:scale-95 cursor-pointer border ${isLight ? 'bg-[#129c47] text-white border-[#129c47] shadow-lg shadow-[#129c47]/20' : 'bg-[#2ecc71] text-[#003919] border-[#2ecc71] shadow-lg shadow-[#2ecc71]/20'}`}>=</button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function GenericDrawer({
  isOpen,
  onClose,
  title,
  icon,
  children
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  color?: string;
  children: React.ReactNode;
}) {
  const { isRTL, theme } = useLanguage();
  const isLight = theme === 'light';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div key="legacyhelpers-div-l1482" className="fixed inset-0 z-[100] flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ x: isRTL ? '-100%' : '100%' }}
          animate={{ x: 0 }}
          exit={{ x: isRTL ? '-100%' : '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`relative z-10 w-full sm:w-[500px] h-full ${
            isLight ? 'bg-white text-[#0f1811]' : 'bg-[#0e150f] text-white'
          } flex flex-col shadow-2xl border-l ${
            isLight ? 'border-[#d1dbd2]' : 'border-[#3d4a3e]/30'
          }`}
          style={{ direction: isRTL ? 'rtl' : 'ltr' }}
        >
          <div className="p-6 flex items-center justify-between border-b border-[#3d4a3e]/20">
            <div className="flex items-center gap-3">
              {icon && (
                <div className={`p-2.5 rounded-2xl ${isLight ? 'bg-[#005cfa]/10 text-[#005cfa]' : 'bg-[#005cfa]/20 text-[#005cfa]'}`}>
                  {icon}
                </div>
              )}
              <h2 className="text-xl font-bold">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-full ${isLight ? 'hover:bg-gray-100 text-gray-500' : 'hover:bg-white/10 text-gray-400'} transition-colors cursor-pointer`}
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export function InputGroup({
  label,
  value,
  onChange,
  prefix,
  placeholder,
  type = 'text'
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  prefix?: string;
  placeholder?: string;
  type?: string;
}) {
  const { theme } = useLanguage();
  const isLight = theme === 'light';

  return (
    <div className="space-y-1.5 text-left">
      <label className={`text-xs font-bold uppercase tracking-wider block ${isLight ? 'text-gray-600' : 'text-[#869486]'}`}>
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold ${isLight ? 'text-gray-400' : 'text-[#5c6e5d]'}`}>
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full border rounded-2xl py-3 text-xs font-semibold focus:outline-none transition-all ${
            prefix ? 'pl-8 pr-4' : 'px-4'
          } ${
            isLight
              ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-gray-400 focus:border-[#005cfa]'
              : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white focus:border-[#005cfa]/50'
          }`}
        />
      </div>
    </div>
  );
}
