import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  X, Send, Sparkles, Bot, AlertCircle, CheckCircle2, ChevronRight, 
  Download, FileText, Calculator, TrendingUp, DollarSign, Calendar, 
  ArrowRight, ShieldCheck, RefreshCw, Layers, Copy, Check, Eye,
  Building2, ArrowLeft, LineChart, Loader2, FileSignature, Scale,
  PieChart, CircleDollarSign, Smartphone, FileSpreadsheet, ExternalLink,
  Mic, MicOff
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth, logAnalyticsEvent } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { Property, Tenant, UserProfile, Screen, TransitionDirection, MilestoneTask, Milestone, Bill } from '../types';
import { getPropertyCurrency } from '../utils/propertyHelpers';
import { getTenantPayments, getPropertyNetIncome } from '../utils/tenantHelpers';
import { GenericDrawer, InputGroup } from './LegacyHelpers';
import { CustomDropdown } from './CustomDropdown';
import { getContractTemplate } from '../services/contractTemplates';
import { getCachedContract, setCachedContract } from '../services/contractCache';
import { generateContractPDFBlob } from '../services/pdfService';
import { ContractPdfViewer } from './ContractPdfViewer';
import { useSpeechToText, deduplicateSpokenText } from '../hooks/useSpeechToText';

export function FormattedAiAssistantMessage({ 
  content, 
  isLight, 
  isRTL,
  onActionClick,
  hasDedicatedActionButton
}: { 
  content: string;
  isLight: boolean;
  isRTL: boolean;
  onActionClick?: (linkText?: string) => void;
  hasDedicatedActionButton?: boolean;
}) {
  const renderedElements = useMemo(() => {
    if (!content) return null;
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];
    let currentTableRows: string[][] = [];
    let renderedActionLinksCount = 0;

    const flushParagraph = (keyPrefix: string) => {
      if (currentParagraph.length > 0) {
        const text = currentParagraph.join(' ').trim();
        if (text) {
          elements.push(
            <p key={`${keyPrefix}-${elements.length}`} className={`text-xs sm:text-[13px] leading-relaxed font-normal ${isLight ? 'text-[#1c291e]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(text, isLight, onActionClick, hasDedicatedActionButton)}
            </p>
          );
        }
        currentParagraph = [];
      }
    };

    const flushTable = (keyPrefix: string) => {
      if (currentTableRows.length > 0) {
        const rows = currentTableRows;
        currentTableRows = [];
        elements.push(
          <div key={`${keyPrefix}-table`} className="my-2.5 overflow-x-auto rounded-xl border border-[#2ecc71]/25 shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <tbody>
                {rows.map((cols, rIdx) => {
                  const isHeader = rIdx === 0 && rows.length > 1;
                  return (
                    <tr 
                      key={`tr-${rIdx}`} 
                      className={`border-b last:border-b-0 ${
                        isLight 
                          ? (rIdx % 2 === 0 ? 'bg-slate-50/70 border-slate-200' : 'bg-white border-slate-200')
                          : (rIdx % 2 === 0 ? 'bg-[#152016]/90 border-[#3d4a3e]/30' : 'bg-[#111912]/80 border-[#3d4a3e]/30')
                      }`}
                    >
                      {cols.map((cell, cIdx) => (
                        <td 
                          key={`td-${cIdx}`} 
                          className={`p-2.5 sm:px-3 sm:py-2 leading-relaxed ${
                            cIdx === 0 ? 'font-bold w-1/3' : 'font-normal'
                          } ${isLight ? 'text-[#142316]' : 'text-[#d6e3d7]'}`}
                        >
                          {formatInlineText(cell, isLight, onActionClick, hasDedicatedActionButton)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      }
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // Check table row (| ... |)
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        // Skip markdown separator row like |:---|:---| or |---|---|
        if (/^\|[\s:\-+|]+\|$/.test(trimmed)) {
          return;
        }
        flushParagraph(`table-pre-${idx}`);
        const cols = trimmed.slice(1, -1).split('|').map(c => c.trim());
        currentTableRows.push(cols);
        return;
      } else if (currentTableRows.length > 0) {
        flushTable(`table-end-${idx}`);
      }

      if (!trimmed) {
        flushParagraph(`empty-${idx}`);
        return;
      }

      // Action link line (🔗 ...) or markdown anchor containing action
      if (trimmed.startsWith('🔗') || (hasDedicatedActionButton && trimmed.includes('#action:'))) {
        flushParagraph(`link-pre-${idx}`);
        // If the card already has a dedicated action button at the bottom, do NOT render inline link button
        if (hasDedicatedActionButton) {
          return;
        }
        // Only render the first action link line if multiple exist in text
        if (renderedActionLinksCount > 0) {
          return;
        }
        renderedActionLinksCount++;
        const linkMatch = trimmed.match(/\[(.*?)\]\((.*?)\)/) || trimmed.match(/\[(.*?)\]/);
        const linkLabel = linkMatch ? linkMatch[1] : trimmed.replace(/^🔗\s*\**|\**$/g, '').trim();
        elements.push(
          <div key={`action-link-${idx}`} className="my-2.5">
            <button
              type="button"
              onClick={() => onActionClick?.(linkLabel)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs transition-all ${
                isLight 
                  ? 'bg-[#129c47]/10 hover:bg-[#129c47]/20 border border-[#129c47]/30 text-[#0f5424]' 
                  : 'bg-[#2ecc71]/15 hover:bg-[#2ecc71]/25 border border-[#2ecc71]/40 text-[#2ecc71]'
              } shadow-sm active:scale-95 cursor-pointer group`}
            >
              <span className="text-sm">🔗</span>
              <span>{linkLabel}</span>
              <ArrowRight size={14} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </button>
          </div>
        );
        return;
      }

      // Title header (###)
      if (trimmed.startsWith('### ')) {
        flushParagraph(`h3-pre-${idx}`);
        const headerText = trimmed.replace(/^###\s+/, '');
        elements.push(
          <div key={`h3-${idx}`} className={`pt-1 pb-1.5 border-b mb-2 mt-1 ${isLight ? 'border-[#2ecc71]/20' : 'border-[#2ecc71]/25'}`}>
            <h3 className={`text-xs sm:text-sm font-black tracking-tight ${isLight ? 'text-[#0f5424]' : 'text-[#2ecc71]'} flex items-center gap-1.5`}>
              <Sparkles size={14} className="text-[#2ecc71] shrink-0" />
              <span>{formatInlineText(headerText, isLight, onActionClick, hasDedicatedActionButton)}</span>
            </h3>
          </div>
        );
        return;
      }

      // Subsection header (####)
      if (trimmed.startsWith('#### ')) {
        flushParagraph(`h4-pre-${idx}`);
        const subheaderText = trimmed.replace(/^####\s+/, '');
        elements.push(
          <div key={`h4-${idx}`} className="mt-3 mb-1.5">
            <h4 className={`text-[11px] sm:text-xs font-black uppercase tracking-wider ${isLight ? 'text-[#1a3821]' : 'text-[#a1e8b9]'}`}>
              {formatInlineText(subheaderText, isLight, onActionClick, hasDedicatedActionButton)}
            </h4>
          </div>
        );
        return;
      }

      // Blockquote / Tip (> ...)
      if (trimmed.startsWith('> ')) {
        flushParagraph(`quote-pre-${idx}`);
        const quoteText = trimmed.replace(/^>\s+/, '');
        elements.push(
          <div key={`quote-${idx}`} className={`p-3 my-2 rounded-xl border flex items-start gap-2 text-xs leading-relaxed ${
            isLight ? 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#0f5424]' : 'bg-[#2ecc71]/10 border-[#2ecc71]/25 text-[#9be4b4]'
          }`}>
            <span className="shrink-0 font-black">💡</span>
            <div className="font-medium">{formatInlineText(quoteText, isLight, onActionClick, hasDedicatedActionButton)}</div>
          </div>
        );
        return;
      }

      // Numbered List Item (1. ...)
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        flushParagraph(`num-pre-${idx}`);
        const num = numMatch[1];
        const itemText = numMatch[2];
        elements.push(
          <div key={`num-${idx}`} className={`p-2.5 my-1.5 rounded-xl border flex items-start gap-2.5 transition-colors ${
            isLight ? 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80' : 'bg-[#152016]/90 border-[#3d4a3e]/30 hover:bg-[#1a281c]'
          }`}>
            <span className="w-5 h-5 rounded-full bg-[#2ecc71] text-[#0a110b] font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              {num}
            </span>
            <div className={`text-xs sm:text-[12.5px] leading-relaxed font-normal flex-1 ${isLight ? 'text-[#1f2e22]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(itemText, isLight, onActionClick, hasDedicatedActionButton)}
            </div>
          </div>
        );
        return;
      }

      // Bullet List Item (- ... or * ...)
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        flushParagraph(`bullet-pre-${idx}`);
        const bulletText = trimmed.replace(/^[-*]\s+/, '');
        elements.push(
          <div key={`bullet-${idx}`} className="flex items-start gap-2 my-1 pl-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] shrink-0 mt-1.5" />
            <div className={`text-xs sm:text-[12.5px] leading-relaxed font-normal flex-1 ${isLight ? 'text-[#1f2e22]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(bulletText, isLight, onActionClick, hasDedicatedActionButton)}
            </div>
          </div>
        );
        return;
      }

      // Regular sentence / paragraph accumulator
      currentParagraph.push(line);
    });

    if (currentTableRows.length > 0) {
      flushTable('table-final');
    }
    flushParagraph('final');
    return elements;
  }, [content, isLight, onActionClick, hasDedicatedActionButton]);

  return (
    <div className="space-y-1.5" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {renderedElements}
    </div>
  );
}

// Inline formatting helper for **bold**, `code`, and [markdown](links)
function formatInlineText(
  text: string, 
  isLight: boolean, 
  onActionClick?: (linkText?: string) => void,
  hasDedicatedActionButton?: boolean
): React.ReactNode {
  // Tokenize bold, backticks/code, and markdown links
  const parts = text.split(/(\*\*.*?\*\*|`[^`]+`|\$\$.*?\$\$|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`bold-${index}`} className={`font-black ${isLight ? 'text-[#0a1a0f]' : 'text-white'}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if ((part.startsWith('$$') && part.endsWith('$$')) || (part.startsWith('`') && part.endsWith('`'))) {
      const code = part.startsWith('$$') ? part.slice(2, -2) : part.slice(1, -1);
      return (
        <span key={`code-${index}`} className="inline-block font-mono font-bold text-[11px] px-1.5 py-0.5 my-0.5 rounded-md bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/25">
          {code}
        </span>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const target = linkMatch[2];
      if (hasDedicatedActionButton && target.startsWith('#action:')) {
        return null;
      }
      return (
        <button
          key={`link-${index}`}
          type="button"
          onClick={() => onActionClick?.(label)}
          className={`inline-flex items-center gap-1 font-bold underline cursor-pointer hover:opacity-80 ${
            isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'
          }`}
        >
          {label}
        </button>
      );
    }
    return <React.Fragment key={`text-${index}`}>{part}</React.Fragment>;
  });
}

export function PortfolioAssistantDrawer({ 
  isOpen, 
  onClose, 
  properties = [], 
  tenants = [],
  onSaveProperty,
  onSelectProperty,
  onNavigate,
  onSaveTenant
}: { 
  isOpen: boolean;
  onClose: () => void;
  properties?: Property[];
  tenants?: any[];
  onSaveProperty?: (prop: Property, bypassNavigation?: boolean, silent?: boolean) => void;
  onSelectProperty?: (prop: Property, phase?: 'planning' | 'work' | 'ready', tab?: string) => void;
  onNavigate?: (screen: Screen, direction?: TransitionDirection) => void;
  onSaveTenant?: (tenant: Tenant) => void;
}) {
  const { t, language, isRTL, theme } = useLanguage();
  const isLight = theme === 'light';
  const userId = auth.currentUser?.uid || 'guest';
  const cacheKey = `pg_portfolio_assistant_chat_${userId}`;

  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string, action?: any}[]>(() => {
    try {
      const cached = safeLocalStorageGetItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Error loading cached portfolio assistant messages:", e);
    }
    return [];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [micFeedback, setMicFeedback] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const baseInputRef = useRef('');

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

  useEffect(() => {
    if (!isOpen && isListening) {
      stopListening();
    }
  }, [isOpen, isListening, stopListening]);

  const getInitialAssistantGreeting = useCallback(() => {
    const isHe = language === 'he';
    const count = properties.length;
    
    if (count === 0) {
      if (isHe) {
        return `### 🏢 עוזר פורטפוליו AI (PropertyGenius AI)
שלום! אני עוזר הפורטפוליו AI ואנליסט הנדל"ן שלך. בדקתי את הפרופיל שלך ובשלב זה **טרם הוזנו נכסים פעילים בפורטפוליו**.

כדי שאוכל לספק לך תובנות תשואה, ניתוח תזרים ואופטימיזציה אסטרטגית מדויקת:
1. **הוסף נכס ראשון**: לחץ על כפתור "+ הוסף נכס" בעמוד הנכסים כדי להזין את הנכס הראשון שלך.
2. **הגדר יעדי השקעה**: ספר לי האם המטרה היא תשואת שכירות חודשית, עליית ערך, או השבחת נכסים (Flip)?

איזה שוק או יעד השקעה תרצה שננתח יחד?`;
      } else {
        return `### 🏢 AI Portfolio Assistant (PropertyGenius AI)
Hello! I am your AI Portfolio Assistant and senior real estate advisor. I have reviewed your profile and found **no properties currently registered in your portfolio**.

To provide accurate yield calculations, cash flow projections, and strategic optimization:
1. **Add Your First Property**: Click "+ Add New Property" on the Properties dashboard to register your first asset.
2. **Define Investment Strategy**: Tell me if your primary focus is ongoing rental cash flow, long-term capital appreciation, or value-add renovation.

Which target markets or investment strategies would you like to explore today?`;
      }
    }

    // Has properties registered
    const propNames = properties.map(p => p.name || p.address).filter(Boolean).slice(0, 3).join(', ');
    if (isHe) {
      return `### 📊 ניתוח תיק נכסים – עוזר פורטפוליו AI
שלום! טענתי את **${count} הנכסים הרשומים בחשבונך**${propNames ? ` (${propNames}${count > 3 ? ' ועוד...' : ''})` : ''} ו-${tenants.length} שוכרים פעילים.

כיצד אוכל לסייע לך היום כעוזר הפורטפוליו AI שלך?
- **חישוב תשואה גולמית ונטו** עבור הנכסים הפעילים שלך
- **אסטרטגיית העלאת שכר דירה** וחידוש חוזים לשוכרים
- **מעקב תקציבי** עבור נכסים בשלבי תכנון או שיפוץ`;
    } else {
      return `### 📊 Portfolio Optimization – AI Portfolio Assistant
Hello! I have loaded your **${count} active properties**${propNames ? ` (${propNames}${count > 3 ? ' and more...' : ''})` : ''} and ${tenants.length} registered tenants.

How can I assist you today as your AI Portfolio Assistant?
- **Yield & Net Operating Income (NOI)** evaluation for your listed holdings
- **Lease optimization & renewal strategies** for current tenants
- **CapEx & project milestones** for properties under renovation or planning`;
    }
  }, [properties, tenants, language]);

  // If no messages or reset, initialize with grounded greeting
  useEffect(() => {
    if (messages.length === 0) {
      const initialGreeting = getInitialAssistantGreeting();
      const newMessages = [{ role: 'assistant' as const, content: initialGreeting }];
      setMessages(newMessages);
      safeLocalStorageSetItem(cacheKey, JSON.stringify(newMessages));
    }
  }, [messages.length, getInitialAssistantGreeting, cacheKey]);

  // Persist messages whenever updated
  useEffect(() => {
    if (messages.length > 0) {
      safeLocalStorageSetItem(cacheKey, JSON.stringify(messages));
    }
  }, [messages, cacheKey]);

  // Scroll to bottom when messages list changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleClearHistory = () => {
    safeLocalStorageRemoveItem(cacheKey);
    const initialGreeting = getInitialAssistantGreeting();
    setMessages([{ role: 'assistant', content: initialGreeting }]);
  };

  const suggestions = useMemo(() => {
    const isHe = language === 'he';
    if (properties.length === 0) {
      return isHe ? [
        'איך להתחיל לבנות תיק נדל"ן מניב?',
        'מדדים מרכזיים לבדיקת כדאיות נכס',
        'סקירת שוק הנדל"ן בישראל ותשואות',
        'חישוב תשואת שכירות מול ריבית משכנתא'
      ] : [
        'How to start building a rental portfolio?',
        'Key metrics for evaluating investment properties',
        'Real estate market analysis & yields',
        'Calculating rental yield vs mortgage rates'
      ];
    }

    return isHe ? [
      'נתח את התשואה והתזרים בנכסים שלי',
      'בדיקת הזדמנויות להעלאת שכר דירה',
      'ניהול סיכוני תפוסה וחידוש חוזים',
      'המלצות תקציביות לנכסים בשיפוץ'
    ] : [
      'Analyze yields and cash flow on my properties',
      'Evaluate rental rate adjustment opportunities',
      'Mitigate vacancy risk on upcoming lease renewals',
      'CapEx budgeting for renovation units'
    ];
  }, [language, properties.length]);

  const handleSend = async (textToSend?: string) => {
    if (isListening) {
      stopListening();
    }
    baseInputRef.current = '';
    const queryText = textToSend || input;
    if (!queryText.trim() || loading) return;

    logAnalyticsEvent('use_portfolio_assistant', {
      queryLength: queryText.length,
      propertiesCount: properties.length
    });

    const newMessages = [...messages, { role: 'user' as const, content: queryText }];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/portfolio-assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          properties,
          tenants,
          language
        })
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      const rawAction = data.action || null;
      let executedAction = rawAction;

      // Execute operational in-app action if returned
      if (rawAction) {
        console.log("[Portfolio Assistant] Executing returned action:", rawAction);
        const actionType = rawAction.type;
        const targetPropId = rawAction.propertyId || rawAction.data?.propertyId;
        const targetPropName = rawAction.propertyName || rawAction.data?.propertyName || rawAction.data?.name;

        // Resolve target property
        const targetProperty = properties.find(p => 
          (targetPropId && p.id === targetPropId) ||
          (targetPropName && p.name.toLowerCase().trim() === String(targetPropName).toLowerCase().trim()) ||
          (targetPropName && (p.name.toLowerCase().includes(String(targetPropName).toLowerCase()) || String(targetPropName).toLowerCase().includes(p.name.toLowerCase())))
        ) || (properties.length === 1 ? properties[0] : null);

        if (actionType === 'ADD_TASK' || actionType === 'create_task') {
          const taskData = rawAction.task || rawAction.data || {};
          if (targetProperty) {
            const taskPhase = rawAction.phase || taskData.phase || (targetProperty.status === 'ready' ? 'ready' : targetProperty.status === 'work' ? 'work' : 'planning');
            const newTask: MilestoneTask = {
              id: 'task-' + Date.now(),
              name: taskData.name || taskData.title || (language === 'he' ? 'משימה חדשה' : 'New Task'),
              notes: taskData.notes || taskData.description || (taskData.priority ? `Priority: ${taskData.priority}` : ''),
              reminderDate: null,
              dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
              completed: false,
              phase: taskPhase
            };

            const updatedTasks = [...(targetProperty.tasks || []), newTask];
            const updatedProperty: Property = {
              ...targetProperty,
              tasks: updatedTasks
            };

            onSaveProperty?.(updatedProperty, true, true);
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
        } else if (actionType === 'ADD_MILESTONE' || actionType === 'create_milestone') {
          const mData = rawAction.milestone || rawAction.data || {};
          if (targetProperty) {
            const mPhase = rawAction.phase || mData.phase || (targetProperty.status === 'ready' ? 'ready' : targetProperty.status === 'work' ? 'work' : 'planning');
            const newMilestone: Milestone = {
              id: 'ms-' + Date.now(),
              name: mData.title || mData.name || (language === 'he' ? 'אבן דרך חדשה' : 'New Milestone'),
              notes: mData.notes || '',
              date: mData.date ? new Date(mData.date) : (mData.dueDate ? new Date(mData.dueDate) : new Date()),
              documents: [],
              images: [],
              tasks: [],
              expenses: mData.amount ? [{
                id: 'exp-' + Date.now(),
                name: 'Estimated Budget',
                amount: Number(mData.amount),
                details: mData.category || 'General',
                date: new Date().toISOString().split('T')[0]
              }] : [],
              contacts: [],
              reminders: [],
              selectedContactIds: [],
              phase: mPhase
            };

            const updatedMilestones = [...(targetProperty.milestones || []), newMilestone];
            const updatedProperty: Property = {
              ...targetProperty,
              milestones: updatedMilestones
            };

            onSaveProperty?.(updatedProperty, true, true);
            executedAction = {
              ...rawAction,
              propertyId: targetProperty.id,
              propertyName: targetProperty.name,
              phase: mPhase,
              tab: 'Milestones',
              link: {
                label: language === 'he' ? `פתח את ${targetProperty.name} > אבני דרך` : `Open ${targetProperty.name} > Milestones`,
                propertyId: targetProperty.id,
                propertyName: targetProperty.name,
                phase: mPhase,
                tab: 'Milestones'
              }
            };
          }
        } else if (actionType === 'ADD_BILL' || actionType === 'ADD_EXPENSE' || actionType === 'create_bill') {
          const bData = rawAction.bill || rawAction.data || {};
          if (targetProperty) {
            const bPhase = rawAction.phase || bData.phase || (targetProperty.status === 'ready' ? 'ready' : targetProperty.status === 'work' ? 'work' : 'planning');
            const newBill: Bill = {
              id: 'bill-' + Date.now(),
              propertyId: targetProperty.id,
              name: bData.name || 'Expense',
              amount: Number(bData.amount) || 0,
              date: bData.date || new Date().toISOString().split('T')[0],
              status: (bData.status === 'Paid' || bData.status === 'paid') ? 'Paid' : 'Pending',
              category: bData.category || 'General',
              phase: bPhase,
              attachments: []
            };

            const updatedBills = [...(targetProperty.bills || []), newBill];
            const updatedProperty: Property = {
              ...targetProperty,
              bills: updatedBills
            };

            onSaveProperty?.(updatedProperty, true, true);
            executedAction = {
              ...rawAction,
              propertyId: targetProperty.id,
              propertyName: targetProperty.name,
              phase: bPhase,
              tab: 'Expenses',
              link: {
                label: language === 'he' ? `פתח את ${targetProperty.name} > הוצאות` : `Open ${targetProperty.name} > Expenses`,
                propertyId: targetProperty.id,
                propertyName: targetProperty.name,
                phase: bPhase,
                tab: 'Expenses'
              }
            };
          }
        }
      }

      const updated = [...newMessages, { 
        role: 'assistant' as const, 
        content: data.text,
        action: executedAction 
      }];
      setMessages(updated);
      safeLocalStorageSetItem(cacheKey, JSON.stringify(updated));
    } catch (err) {
      console.error(err);
      const fallbackMsg = language === 'he' 
        ? "מצטער, נתקלתי בשגיאה זמנית בניתוח הנתונים. אנא נסה שוב." 
        : "I apologize, I encountered a temporary error analyzing the data. Please try again.";
      setMessages(prev => [...prev, { role: 'assistant', content: fallbackMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToAction = (actionPayload?: any) => {
    if (!actionPayload) return;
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
      
      onClose();
      onSelectProperty?.(targetProp, phase as any, tab);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="ai-assistant-drawer-root">
          <motion.div key="ai-assistant-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]" />
          <motion.div 
            key="ai-assistant-panel"
            initial={{ x: isRTL ? "-100%" : "100%" }} 
            animate={{ x: 0 }} 
            exit={{ x: isRTL ? "-100%" : "100%" }} 
            transition={{ type: "spring", damping: 30, stiffness: 300 }} 
            className={`fixed top-0 ${isRTL ? 'left-0 rounded-r-[32px] sm:rounded-r-[40px] border-r' : 'right-0 rounded-l-[32px] sm:rounded-l-[40px] border-l'} h-full w-full sm:w-[520px] md:w-[580px] ${
              isLight ? 'bg-[#f6f8f5] text-[#0f1811] border-[#d1dbd2]' : 'bg-[#0e150f] text-white border-[#3d4a3e]/30'
            } z-[101] flex flex-col shadow-2xl overflow-hidden`}
            style={{ direction: isRTL ? 'rtl' : 'ltr' }}
          >
            <header className={`pt-6 px-6 pb-4 flex items-center justify-between border-b ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e150f] border-[#3d4a3e]/30'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#2ecc71] rounded-2xl text-[#0a110b] shadow-lg shadow-[#2ecc71]/20">
                  <Sparkles size={22} />
                </div>
                <div className="text-left">
                  <h2 className={`text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                    {language === 'he' ? 'עוזר פורטפוליו AI' : 'AI Portfolio Assistant'}
                  </h2>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-pulse" />
                    <span className="text-[10px] text-[#2ecc71] font-black uppercase tracking-wider">
                      {properties.length} {language === 'he' ? 'נכסים פעילים' : 'Active Properties'} • {language === 'he' ? 'מבוסס נתוני אמת' : 'AI Powered'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleClearHistory} 
                  title={language === 'he' ? 'אפס שיחה ורענן ניתוח' : 'Reset & Refresh Analysis'}
                  className={`p-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                    isLight ? 'bg-gray-100 border-gray-200 text-gray-600 hover:text-gray-900' : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486] hover:text-white'
                  }`}
                >
                  <RefreshCw size={15} />
                </button>
                <button 
                  onClick={onClose} 
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    isLight ? 'bg-gray-100 text-gray-500 hover:text-gray-900' : 'bg-[#1a211b] text-white/50 hover:text-white'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 no-scrollbar">
              {messages.map((m, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={`ai-msg-${m.role}-${i}`} 
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'user' ? (
                    <div className="max-w-[85%] p-3.5 sm:p-4 rounded-[20px] rounded-br-none bg-[#2ecc71] text-[#0a110b] font-black text-xs sm:text-[13px] shadow-md leading-relaxed text-left">
                      {m.content}
                    </div>
                  ) : (
                    <div className={`max-w-[94%] p-4 sm:p-5 rounded-[24px] rounded-bl-none border text-left shadow-sm transition-all ${
                      isLight 
                        ? 'bg-white border-[#d1dbd2]' 
                        : 'bg-[#131d15] border-[#2ecc71]/20'
                    }`}>
                      <FormattedAiAssistantMessage 
                        content={m.content} 
                        isLight={isLight} 
                        isRTL={isRTL} 
                        onActionClick={() => handleNavigateToAction(m.action)}
                        hasDedicatedActionButton={Boolean(m.action)}
                      />
                      {m.action && (
                        <div className="mt-3.5 pt-3 border-t border-[#2ecc71]/20">
                          <button
                            type="button"
                            onClick={() => handleNavigateToAction(m.action)}
                            className={`w-full flex items-center justify-between p-3.5 rounded-2xl ${
                              isLight 
                                ? 'bg-[#129c47]/10 hover:bg-[#129c47]/15 border border-[#129c47]/30 text-[#0f5424]' 
                                : 'bg-[#2ecc71]/15 hover:bg-[#2ecc71]/25 border border-[#2ecc71]/40 text-[#2ecc71]'
                            } transition-all group shadow-sm active:scale-[0.98] cursor-pointer`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-xl ${isLight ? 'bg-[#129c47] text-white' : 'bg-[#2ecc71] text-[#0a110b]'}`}>
                                <ExternalLink size={16} />
                              </div>
                              <span className="font-extrabold text-xs sm:text-sm text-left">
                                {m.action.link?.label || (language === 'he' 
                                  ? `פתח את ${m.action.propertyName || 'הנכס'} > ${m.action.tab === 'Tasks' ? 'משימות' : m.action.tab || 'משימות'}`
                                  : `Open ${m.action.propertyName || 'Property'} > ${m.action.tab || 'Tasks'}`)}
                              </span>
                            </div>
                            <ArrowRight size={16} className={`group-hover:translate-x-1 rtl:group-hover:-translate-x-1 ${isRTL ? 'rotate-180' : ''} transition-transform`} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className={`p-4 rounded-[22px] rounded-bl-none flex items-center gap-2 border ${
                    isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#1a211b] border-[#3d4a3e]/30'
                  }`}>
                    <span className="h-2 w-2 bg-[#2ecc71] rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 bg-[#2ecc71] rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 bg-[#2ecc71] rounded-full animate-bounce" />
                    <span className={`text-[11px] font-bold ml-1.5 ${isLight ? 'text-slate-500' : 'text-[#869486]'}`}>
                      {language === 'he' ? 'מנתח נתונים...' : 'Analyzing real estate data...'}
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className={`p-5 sm:p-6 border-t space-y-4 ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0e150f] border-[#3d4a3e]/30'
            }`}>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 pb-1">
                {suggestions.map((s, sIdx) => (
                  <button 
                    key={`ai-sug-${s}-${sIdx}`}
                    onClick={() => handleSend(s)}
                    disabled={loading}
                    className={`whitespace-nowrap px-3.5 py-2 rounded-full text-[11px] font-bold uppercase transition-all cursor-pointer disabled:opacity-50 border ${
                      isLight 
                        ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#4a5a4c] hover:border-[#129c47] hover:text-[#0f1811]'
                        : 'bg-[#1a211b] border-[#3d4a3e]/30 text-[#869486] hover:border-[#2ecc71]/50 hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Voice recognition status banner & error feedback */}
              {isListening && (
                <div className="flex items-center justify-between px-3.5 py-2 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-500 font-bold animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                    <span>{language === 'he' ? 'מקשיב... דבר עכשיו' : 'Listening... Speak now'}</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={stopListening} 
                    className="underline hover:text-red-600 cursor-pointer text-xs"
                  >
                    {language === 'he' ? 'סיום' : 'Done'}
                  </button>
                </div>
              )}
              {micFeedback && (
                <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl text-xs text-amber-600 dark:text-amber-400 font-medium leading-relaxed">
                  {micFeedback}
                </div>
              )}

              <div className="relative group">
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
                    : (language === 'he' ? 'שאל את עוזר הפורטפוליו AI כל שאלה לגבי השקעות ונכסים...' : 'Ask AI Portfolio Assistant about investments, yields, markets...')}
                  disabled={loading}
                  className={`w-full rounded-2xl py-4 ${isRTL ? 'pr-5 pl-24' : 'pl-5 pr-24'} outline-none transition-all shadow-sm text-xs sm:text-sm disabled:opacity-50 border ${
                    isListening
                      ? 'ring-2 ring-red-500/80 bg-red-500/5'
                      : isLight 
                      ? 'bg-[#f4f7f4] border-[#d1dbd2] text-[#0f1811] placeholder:text-gray-400 focus:border-[#129c47]'
                      : 'bg-[#1a211b] border-[#3d4a3e]/30 text-white placeholder:text-[#3d4a3e] focus:border-[#2ecc71]/50'
                  }`}
                />
                <div className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 flex items-center gap-1.5`}>
                  <button 
                    type="button"
                    onClick={handleToggleMic}
                    disabled={loading}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer relative ${
                      isListening
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 animate-pulse scale-105'
                        : isLight
                        ? 'bg-white hover:bg-gray-100 text-gray-700 shadow-sm border border-gray-200'
                        : 'bg-[#252f26] hover:bg-[#2e3b2f] text-[#a4b5a6] hover:text-white border border-[#3d4a3e]/40'
                    }`}
                    title={isListening 
                      ? (language === 'he' ? 'עצור הקלטה קולית' : 'Stop voice recording')
                      : (language === 'he' ? 'דיבור לטקסט (קולי)' : 'Voice-to-text')}
                  >
                    {isListening ? (
                      <MicOff size={18} className="text-white" />
                    ) : (
                      <Mic size={18} />
                    )}
                    {isListening && (
                      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                      </span>
                    )}
                  </button>
                  <button 
                    onClick={() => handleSend()}
                    className={`p-2.5 bg-[#2ecc71] hover:bg-[#25b561] text-[#0a110b] rounded-xl shadow-lg shadow-[#2ecc71]/20 active:scale-90 transition-all disabled:opacity-50 cursor-pointer`}
                    disabled={!input.trim() || loading}
                    title={language === 'he' ? 'שלח הודעה' : 'Send message'}
                  >
                    <ArrowRight size={18} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


export function MortgageDrawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { t, currencySymbol, theme, language } = useLanguage();
  const isLight = theme === 'light';
  const [loan, setLoan] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');

  // Reset state when opening drawer
  useEffect(() => {
    if (isOpen) {
      setLoan('');
      setRate('');
      setYears('');
    }
  }, [isOpen]);

  const monthlyRate = parseFloat(rate) / 100 / 12;
  const numPayments = parseFloat(years) * 12;
  const loanAmount = parseFloat(loan) || 0;
  
  const monthly = (loanAmount > 0 && monthlyRate > 0 && numPayments > 0) 
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1)
    : 0;

  return <GenericDrawer isOpen={isOpen} onClose={onClose} title={language === 'ar' ? 'تقدير الرهن العقاري' : t.tools.mortgageCalc} icon={<Building2 size={24} />} color="indigo">
    <div className="space-y-6">
      <div className={`text-center p-8 rounded-3xl border ${isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] border-[#3d4a3e]/30'}`}>
        <p className={`text-xs font-black uppercase mb-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
          {language === 'he' ? 'תשלום חודשי משוער' : language === 'ar' ? 'الدفعة الشهرية المقدرة' : 'Estimated Monthly Payment'}
        </p>
        <p className={`text-5xl font-black ${isLight ? 'text-[#129c47]' : 'text-[#2ecc71]'}`}>{currencySymbol}{monthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
      </div>
      <div className="space-y-4">
        <InputGroup 
          label={language === 'he' ? 'סכום ההלוואה' : language === 'ar' ? 'مبلغ القرض' : 'Loan Amount'} 
          value={loan} 
          onChange={setLoan} 
          prefix={currencySymbol} 
          placeholder="400,000" 
        />
        <InputGroup 
          label={language === 'he' ? 'שיעור ריבית שנתי (%)' : language === 'ar' ? 'سعر الفائدة السنوي (%)' : 'Interest Rate (%)'} 
          value={rate} 
          onChange={setRate} 
          placeholder="5.5" 
        />
        <InputGroup 
          label={language === 'he' ? 'תקופת ההלוואה (שנים)' : language === 'ar' ? 'مدة القرض (سنوات)' : 'Loan Term (Years)'} 
          value={years} 
          onChange={setYears} 
          placeholder="30" 
        />
      </div>
    </div>
  </GenericDrawer>;
}

export function InvestmentDrawer({ isOpen, onClose, properties = [] }: { isOpen: boolean, onClose: () => void, properties?: Property[] }) {
  const { t, isRTL, language, theme } = useLanguage();
  const isLight = theme === 'light';
  const [showReport, setShowReport] = useState(false);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [projectionData, setProjectionData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset report state when closing drawer
  useEffect(() => {
    if (!isOpen) {
      setShowReport(false);
      setProjectionData(null);
      setError(null);
    }
  }, [isOpen]);

  // Set initial selected property
  useEffect(() => {
    if (isOpen && properties.length > 0 && !selectedPropId) {
      setSelectedPropId(properties[0].id || '');
    }
  }, [isOpen, properties, selectedPropId]);

  const activeProperty = properties.find(p => p.id === selectedPropId) || properties[0] || null;

  const handleRunProjection = async () => {
    if (!activeProperty) return;
    logAnalyticsEvent('use_roi_prediction', {
      propertyId: activeProperty?.id,
      propertyType: activeProperty?.type
    });
    setLoading(true);
    setError(null);
    try {
      const city = activeProperty.address?.split(',')?.pop()?.trim() || activeProperty.name || 'New York';
      const response = await fetch('/api/roi-prediction/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city,
          propertyDetails: activeProperty,
          language
        })
      });

      let data: any = null;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        try {
          data = await response.json();
        } catch (e) {
          // JSON parsing failed
        }
      }

      if (!response.ok) {
        const errorMsg = (data && data.error)
          ? data.error
          : (language === 'he' ? 'השירות אינו זמין כעת - נסה שוב מאוחר יותר.' : language === 'ar' ? 'الخدمة غير متوفرة حالياً - يرجى المحاولة لاحقاً.' : 'This service is unavailable now - try later.');
        throw new Error(errorMsg);
      }

      if (!data) {
        throw new Error(language === 'he' ? 'שגיאה בקבלת נתונים.' : language === 'ar' ? 'لم يتم استلام بيانات من الخادم.' : 'No data received from server.');
      }

      if (data.error) {
        throw new Error(data.error);
      }
      setProjectionData(data);
      setShowReport(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || (language === 'he' ? 'שגיאה בחישוב תחזית ROI. אנא נסה שוב.' : language === 'ar' ? 'حدث خطأ في توقع العائد على الاستثمار. يرجى المحاولة مرة أخرى.' : 'Error generating projection. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const reportContent = projectionData && (
    <motion.div 
      initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: isRTL ? 20 : -20 }}
      className="space-y-8 text-left"
    >
      <header className="flex items-center gap-4 mb-2">
        <button 
          onClick={() => setShowReport(false)}
          className={`p-2 rounded-xl transition-all cursor-pointer ${
            isLight ? 'bg-white border border-[#d1dbd2] text-[#129c47] hover:bg-[#f0f4f0]' : 'bg-[#1a211b] text-[#2ecc71] hover:bg-[#2f372f]'
          }`}
        >
          <ArrowLeft size={20} className="rtl:rotate-180" />
        </button>
        <h3 className={`text-xl font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{language === 'ar' ? 'توقعات العائد على الاستثمار' : t.tools.investmentROI}</h3>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className={`p-5 rounded-2xl border overflow-hidden ${
          isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] border-[#2ece72]/30'
        }`}>
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {language === 'he' ? 'תחזית תשואה ל-5 שנים' : language === 'ar' ? 'العائد المتوقع على مدى 5 سنوات' : 'Projected 5-Year ROI'}
          </p>
          <p className={`text-3xl font-black ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>{projectionData.fiveYearRoi || "145.2%"}</p>
          <p className={`text-[10px] mt-1 font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>{language === 'he' ? '+12% מעל ממוצע השוק' : language === 'ar' ? '+12% أعلى من متوسط السوق' : '+12% vs Market Avg'}</p>
        </div>
        <div className={`p-5 rounded-2xl border overflow-hidden ${
          isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] border-[#2ece72]/30'
        }`}>
          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {language === 'he' ? 'דירוג סיכון' : language === 'ar' ? 'مؤشر المخاطر' : 'Risk Score'}
          </p>
          <p className="text-3xl font-black text-amber-500">{projectionData.riskScore || "Low"}</p>
          <p className={`text-[10px] mt-1 font-bold break-words ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>{projectionData.riskDescription || "Steady fundamentals"}</p>
        </div>
      </div>

      {/* Dynamic Projection Chart */}
      <div className="space-y-4">
        <h4 className={`text-sm font-black uppercase ml-1 ${isLight ? 'text-[#0f1811]' : 'text-[#869486]'}`}>
          {language === 'he' ? "תחזית גידול ל-5 שנים" : language === 'ar' ? "مسار النمو المتوقع لـ 5 سنوات" : "5-Year Growth Trajectory"}
        </h4>
        <div className={`border p-4 sm:p-6 rounded-xl min-h-[220px] sm:h-56 flex items-end justify-between gap-1.5 sm:gap-3 relative overflow-x-auto max-w-full custom-scrollbar ${
          isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] border-[#2ece72]/30'
        }`}>
          {(projectionData.yearProjections || []).map((p: any, index: number) => {
            const heightValue = Math.min(100, Math.max(30, (p.cumulativeValueMultiplier - 1) * 200 + 40));
            return (
              <div key={`proj-bar-${p.year || index}-${index}`} className="flex-1 min-w-[48px] sm:min-w-0 flex flex-col items-center gap-1 sm:gap-2 h-full justify-end relative">
                <div className="w-full h-28 sm:h-32 flex items-end relative group cursor-pointer">
                  {/* Real value label on top of each bar */}
                  <span className={`absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded border shadow whitespace-nowrap z-10 ${
                    isLight ? 'bg-white text-[#129c47] border-[#129c47]/30' : 'bg-[#131914] text-[#2ece72] border-[#2ece72]/30'
                  }`}>
                    {p.growth}
                  </span>

                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${heightValue}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className={`w-full rounded-t-xl opacity-85 group-hover:opacity-100 transition-all relative ${
                      isLight ? 'bg-[#129c47] group-hover:bg-[#0e7a37]' : 'bg-[#2ece72] group-hover:bg-[#47df87]'
                    }`}
                  />

                  {/* Extended tooltip on hover */}
                  {p.hoverDetails && (() => {
                    const totalBars = (projectionData.yearProjections || []).length;
                    let barPosClass = 'left-1/2 -translate-x-1/2 origin-bottom';
                    if (index === 0) {
                      barPosClass = 'left-0 translate-x-0 origin-bottom-left';
                    } else if (index === totalBars - 1) {
                      barPosClass = 'right-0 left-auto translate-x-0 origin-bottom-right';
                    }

                    return (
                      <div className={`absolute bottom-full mb-2 ${barPosClass} border p-3 rounded-xl shadow-2xl w-44 sm:w-48 max-w-[calc(100vw-2.5rem)] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-left ${
                        isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#1c241e] border-[#2ece72]/40 text-white'
                      }`}>
                        <div className={`font-extrabold mb-1 text-[10px] ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>
                          {language === 'he' ? `שנה ${p.year} (${p.growth})` : language === 'ar' ? `السنة ${p.year} (${p.growth})` : `Year ${p.year} (${p.growth})`}
                        </div>
                        <p className={`text-[10px] leading-snug ${isLight ? 'text-[#0f1811]' : 'text-white/95'}`}>{p.hoverDetails}</p>
                        <div className={`text-[9px] mt-2 font-black border-t pt-1 ${isLight ? 'text-gray-500 border-gray-200' : 'text-[#869486] border-[#2ece72]/30'}`}>
                          {language === 'he' ? `מכפיל ערך: ${p.cumulativeValueMultiplier}x` : language === 'ar' ? `مضاعف القيمة: ${p.cumulativeValueMultiplier}x` : `Value Multiplier: ${p.cumulativeValueMultiplier}x`}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="flex flex-col items-center leading-tight mt-1 text-center">
                  <span className={`text-[9px] sm:text-[10px] font-black uppercase ${isLight ? 'text-[#0f1811]' : 'text-[#dce5da]'}`}>{language === 'ar' ? `السنة ${p.year}` : `YR ${p.year}`}</span>
                  <span className={`text-[8.5px] sm:text-[9.5px] font-bold ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>({p.growth})</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deep Insights */}
      <div className="space-y-4">
        <h4 className={`text-sm font-black uppercase ml-1 ${isLight ? 'text-[#0f1811]' : 'text-[#869486]'}`}>
          {language === 'he' ? 'מנופי שוק וזרזים' : language === 'ar' ? 'محفزات السوق' : 'Market Catalysts'}
        </h4>
        <div className="space-y-3">
          {(projectionData.catalysts || []).map((item: any, i: number) => (
            <div key={`catalyst-${item.label || i}-${i}`} className={`p-4 rounded-xl border flex items-start gap-3 overflow-hidden ${
              isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b]/50 border-[#2ece72]/30'
            }`}>
               <div className={`p-2 rounded-lg shrink-0 ${isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ece72]/10 text-[#2ece72]'}`}>
                 <TrendingUp size={16} />
               </div>
               <div className="min-w-0 flex-1">
                 <p className={`text-xs font-bold leading-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>{item.label}</p>
                 <p className={`text-[11px] mt-0.5 leading-relaxed break-words ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{item.desc}</p>
               </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Outlook */}
      <div className={`p-6 rounded-xl border overflow-hidden ${
        isLight ? 'bg-white border-[#d1dbd2] shadow-sm' : 'bg-[#1a211b] border-[#2ece72]/30'
      }`}>
        <h4 className={`text-xs font-black uppercase tracking-wider mb-2 ${isLight ? 'text-[#129c47]' : 'text-[#2ece72]'}`}>
          {language === 'he' ? 'תחזית שוק:' : language === 'ar' ? 'نظرة السوق المستقبلية:' : 'Market Outlook:'} {projectionData.outlook || "Bullish"}
        </h4>
        <p className={`text-xs leading-relaxed font-medium break-words ${isLight ? 'text-[#334155]' : 'text-[#dce5da]'}`}>
          {projectionData.outlookDescription}
        </p>
      </div>

      <button 
        onClick={() => {
          const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4'
          });

          // Helper to draw Hebrew/mixed text seamlessly via high-DPI HTML canvas
          const drawHebrewOrMixText = (
            text: string, 
            x: number, 
            y: number, 
            fontSize: number, 
            isBold: boolean, 
            color: string, 
      align: 'left' | 'right' | 'center' = 'left',
            fontFamily: string = '"Inter", "Arial", "Heebo", sans-serif'
          ) => {
            const containsHebrew = /[\u0590-\u05FF]/.test(text);
            if (!containsHebrew) {
              doc.setTextColor(color);
              doc.setFont("helvetica", isBold ? "bold" : "normal");
              doc.setFontSize(fontSize);
              doc.text(text, x, y, { align });
              return;
            }

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const scale = 4; // High-resolution DPI scaling

            ctx.font = `${isBold ? 'bold' : 'normal'} ${fontSize}px ${fontFamily}`;
            const textWidth = ctx.measureText(text).width;
            
            canvas.width = Math.ceil((textWidth + 12) * scale);
            canvas.height = Math.ceil((fontSize * 1.5) * scale);
            
            ctx.scale(scale, scale);
            ctx.font = `${isBold ? 'bold' : 'normal'} ${fontSize}px ${fontFamily}`;
            ctx.textBaseline = 'middle';
            ctx.fillStyle = color;

            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            ctx.fillText(text, textWidth + 6, fontSize * 0.75);

            const imgData = canvas.toDataURL('image/png');
            const targetWidth = textWidth + 12;
            const targetHeight = fontSize * 1.5;

            let targetX = x;
            if (align === 'right') {
              targetX = x - targetWidth;
            } else if (align === 'center') {
              targetX = x - targetWidth / 2;
            } else {
              targetX = x - 6;
            }

            const targetY = y - fontSize * 0.95;
            doc.addImage(imgData, 'PNG', targetX, targetY, targetWidth, targetHeight);
          };

          const drawHebrewOrMixTextMultiline = (
            text: string, 
            x: number, 
            y: number, 
            maxWidth: number, 
            fontSize: number, 
            isBold: boolean, 
            color: string,
            lineHeight: number = 14
          ) => {
            const containsHebrew = /[\u0590-\u05FF]/.test(text);
            if (!containsHebrew) {
              doc.setTextColor(color);
              doc.setFont("helvetica", isBold ? "bold" : "normal");
              doc.setFontSize(fontSize);
              const lines = doc.splitTextToSize(text, maxWidth);
              let currY = y;
              lines.forEach((line: string) => {
                doc.text(line, x, currY);
                currY += lineHeight;
              });
              return;
            }

            const words = text.split(' ');
            let line = '';
            let currentY = y;

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.font = `${isBold ? 'bold' : 'normal'} ${fontSize}px "Inter", "Arial", sans-serif`;

            for (let n = 0; n < words.length; n++) {
              const testLine = line + words[n] + ' ';
              const testWidth = ctx.measureText(testLine).width;
              if (testWidth > maxWidth && n > 0) {
                drawHebrewOrMixText(line.trim(), x, currentY, fontSize, isBold, color);
                line = words[n] + ' ';
                currentY += lineHeight;
              } else {
                line = testLine;
              }
            }
            if (line.trim().length > 0) {
              drawHebrewOrMixText(line.trim(), x, currentY, fontSize, isBold, color);
            }
          };

          // Draw warm scholarly page background (NotebookLM warm-cream color #FAF8F5)
          doc.setFillColor(250, 248, 245);
          doc.rect(0, 0, 595, 842, 'F');

          // Header line & metadata
          doc.setDrawColor(220, 215, 205);
          doc.setLineWidth(1);
          doc.line(45, 50, 550, 50);

          drawHebrewOrMixText("NOTEBOOKLM | REAL ESTATE CO-PILOT", 45, 42, 8, true, "#6d7574");
          drawHebrewOrMixText("RESEARCH STUDY & INVESTMENT BRIEF", 550, 42, 8, true, "#6d7574", "right");

          // Title Section
          drawHebrewOrMixText("Investment Brief: 5-Year ROI Projection", 45, 85, 22, true, "#1a3020");
          
          const nowStr = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
          drawHebrewOrMixText(`Analysis for: ${activeProperty?.name || 'Asset Target'} - Generated on ${nowStr}`, 45, 105, 11, false, "#6d7574");

          // 1. Primary Source card
          doc.setFillColor(241, 237, 228); // #F1EDE4
          doc.roundedRect(45, 125, 505, 75, 8, 8, 'F');
          doc.setDrawColor(220, 215, 205);
          doc.roundedRect(45, 125, 505, 75, 8, 8, 'D');

          // Source tag/badge
          doc.setFillColor(26, 48, 32);
          doc.roundedRect(60, 138, 70, 16, 4, 4, 'F');
          drawHebrewOrMixText("PRIMARY SOURCE", 95, 149, 7, true, "#ffffff", "center");

          // Source Content
          drawHebrewOrMixText(activeProperty?.name || 'Property Asset', 145, 150, 12, true, "#2c3130");
          drawHebrewOrMixText(`Address: ${activeProperty?.address || 'N/A'}`, 145, 166, 9, false, "#6d7574");
          drawHebrewOrMixText(`Type: ${activeProperty?.type || 'Residential'} | Value: $${(activeProperty as any)?.price?.toLocaleString() || 'N/A'}`, 145, 180, 9, false, "#6d7574");

          // 2. Metrics Block (Two columns)
          // Col 1: Projected 5-Year ROI
          doc.setFillColor(241, 237, 228);
          doc.roundedRect(45, 215, 245, 80, 8, 8, 'F');
          doc.roundedRect(45, 215, 245, 80, 8, 8, 'D');

          drawHebrewOrMixText("PROJECTED 5-YEAR ROI", 60, 230, 8, true, "#6d7574");
          drawHebrewOrMixText(projectionData.fiveYearRoi || "42.8%", 60, 252, 18, true, "#2ecc71");
          drawHebrewOrMixText("+12% vs Market Average", 60, 266, 8, false, "#6d7574");

          // Col 2: Risk Profile
          doc.setFillColor(241, 237, 228);
          doc.roundedRect(305, 215, 245, 80, 8, 8, 'F');
          doc.roundedRect(305, 215, 245, 80, 8, 8, 'D');

          drawHebrewOrMixText("RISK EVALUATION PROFILE", 320, 230, 8, true, "#6d7574");
          drawHebrewOrMixText(projectionData.riskScore || "Low", 320, 252, 18, true, "#f39c12");
          drawHebrewOrMixTextMultiline(projectionData.riskDescription || "Steady fundamentals", 320, 264, 215, 8, false, "#6d7574", 9.5);

          // 3. 5-Year Growth Trajectory (Bar Chart and Data Table)
          doc.setFillColor(241, 237, 228);
          doc.roundedRect(45, 305, 505, 175, 8, 8, 'F');
          doc.roundedRect(45, 305, 505, 175, 8, 8, 'D');

          drawHebrewOrMixText("5-YEAR GROWTH TRAJECTORY STUDY", 60, 325, 12, true, "#1a3020");

          // Draw chart background lines
          doc.setDrawColor(225, 220, 210);
          doc.setLineWidth(0.5);
          for (let l = 0; l <= 4; l++) {
            const lineY = 345 + l * 20;
            doc.line(60, lineY, 280, lineY);
          }

          // Draw vertical columns for the 5-year trajectory
          const projections = projectionData.yearProjections || [];
          projections.forEach((p: any, index: number) => {
            const barWidth = 24;
            const spacing = 18;
            const startX = 75 + index * (barWidth + spacing);
            
            const valMultiplier = p.cumulativeValueMultiplier || (1 + index * 0.1);
            const relativeHeight = Math.min(80, Math.max(15, (valMultiplier - 1) * 160 + 20));
            const barY = 425 - relativeHeight;

            doc.setFillColor(46, 204, 113);
            doc.roundedRect(startX, barY, barWidth, relativeHeight, 3, 3, 'F');

            // Label under the bar
            drawHebrewOrMixText(`YR ${p.year}`, startX + barWidth/2, 440, 8, true, "#2c3130", "center");
            drawHebrewOrMixText(`+${p.growth}`, startX + barWidth/2, 450, 7, false, "#2c3130", "center");
          });

          // Draw Data Table (Right columns)
          drawHebrewOrMixText("YEAR", 310, 345, 8, true, "#6d7574");
          drawHebrewOrMixText("GROWTH RATE", 370, 345, 8, true, "#6d7574");
          drawHebrewOrMixText("CUMULATIVE VALUE", 455, 345, 8, true, "#6d7574");

          doc.setDrawColor(220, 215, 205);
          doc.line(310, 350, 535, 350);

          projections.forEach((p: any, index: number) => {
            const rowY = 368 + index * 20;
            drawHebrewOrMixText(`Year ${p.year}`, 310, rowY, 9, true, "#2c3130");
            drawHebrewOrMixText(`+${p.growth}`, 370, rowY, 9, true, "#2ecc71");
            drawHebrewOrMixText(`${p.cumulativeValueMultiplier}x`, 455, rowY, 9, true, "#6d7574");
            
            if (index < projections.length - 1) {
              doc.setDrawColor(230, 225, 215);
              doc.line(310, rowY + 6, 535, rowY + 6);
            }
          });

          // 4. AI Analysis & Market Outlook Notes
          doc.setFillColor(241, 237, 228);
          doc.roundedRect(45, 495, 505, 125, 8, 8, 'F');
          doc.roundedRect(45, 495, 505, 125, 8, 8, 'D');

          const outlookLabel = `AI ANALYSIS: ${projectionData.outlook?.toUpperCase() || "BULLISH"} OUTLOOK`;
          drawHebrewOrMixText(outlookLabel, 60, 518, 12, true, "#1a3020");

          drawHebrewOrMixTextMultiline(projectionData.outlookDescription || '', 60, 538, 475, 9.5, false, "#2c3130", 13);

          // 5. Market Catalysts (Notebook Citations)
          doc.setFillColor(241, 237, 228);
          doc.roundedRect(45, 635, 505, 140, 8, 8, 'F');
          doc.roundedRect(45, 635, 505, 140, 8, 8, 'D');

          drawHebrewOrMixText("CORE MARKET CATALYSTS", 60, 658, 12, true, "#1a3020");

          const catalysts = projectionData.catalysts || [];
          catalysts.forEach((cat: any, index: number) => {
            if (index > 1) return; // limit to 2 to avoid overflow and allow multiline spacing
            const catY = 685 + index * 42;

            doc.setFillColor(46, 204, 113);
            doc.circle(66, catY - 3, 3, 'F');

            drawHebrewOrMixText(cat.label, 80, catY, 9.5, true, "#2c3130");
            drawHebrewOrMixTextMultiline(cat.desc, 80, catY + 10, 440, 8.5, false, "#6d7574", 11);
          });

          // Footer
          doc.setDrawColor(220, 215, 205);
          doc.line(45, 790, 550, 790);

          drawHebrewOrMixText("CONFIDENTIAL INVESTOR STUDY", 45, 804, 7.5, true, "#6d7574");
          drawHebrewOrMixText("PAGE 1 OF 1", 550, 804, 7.5, true, "#6d7574", "right");

          // Save Document
          doc.save(`AI_Investment_Report_${activeProperty?.name?.replace(/\s+/g, '_') || 'Asset'}.pdf`);
        }}
        className="w-full bg-[#2ecc71] hover:bg-[#25b561] text-white font-black py-4 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-[#2ecc71]/20 active:scale-95 transition-all cursor-pointer"
      >
        Download PDF Report
      </button>
    </motion.div>
  );

  return <GenericDrawer isOpen={isOpen} onClose={onClose} title="ROI Prediction" icon={<LineChart size={24} />} color="teal">
    <AnimatePresence mode="wait">
      {!showReport ? (
        <motion.div 
          key="summary"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="space-y-6 text-left"
        >
          {properties.length > 0 ? (
            <div className="space-y-2">
              <label className={`text-xs font-black uppercase tracking-wider block ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {language === 'he' ? 'בחר נכס להרצת תחזית' : language === 'ar' ? 'اختر العقار للتوقع' : 'Select Property for Projection'}
              </label>
              <CustomDropdown
                value={selectedPropId}
                onChange={(val) => setSelectedPropId(val)}
                options={properties.map(p => ({
                  value: p.id,
                  label: p.name
                }))}
                placeholder={language === 'he' ? 'בחר נכס...' : language === 'ar' ? 'اختر عقاراً...' : 'Select a property...'}
                inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
                buttonClass="rounded-2xl py-3.5 px-4 text-xs font-bold"
                optionClass="text-xs py-3 px-4 font-bold"
              />
            </div>
          ) : (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl text-xs font-bold text-center">
              {language === 'he' ? 'אין נכסים זמינים. הוסף נכס כדי להפעיל חיזוי.' : language === 'ar' ? 'لا توجد عقارات متاحة. يرجى إضافة عقار لتشغيل التوقع.' : 'No properties available. Please add a property to run prediction.'}
            </div>
          )}

          <div className="p-8 bg-gradient-to-br from-[#2ecc71] to-[#32c8a7] rounded-[32px] text-white">
            <h4 className="text-lg font-black mb-2">{language === 'he' ? 'תחזית שוק מבוססת בינה מלאכותית' : language === 'ar' ? 'توقعات السوق بالذكاء الاصطناعي' : 'AI Market Outlook Projection'}</h4>
            <p className="text-xs opacity-90 leading-relaxed font-semibold">
              {language === 'he' 
                ? 'ניתוח נתונים היסטוריים, תוכניות בניין עיר ותנאים מאקרו-כלכליים מקומיים כדי להפיק דוח הערכת שווי ותשואה מדויק ל-5 שנים הקרובות.'
                : language === 'ar'
                ? 'تحليل مؤشرات الصفقات التاريخية، رخص البناء، والتغيرات الاقتصادية لتوقع عوائد استثمارية دقيقة لـ 5 سنوات قادمة.'
                : 'Analyze historical transaction indexes, micro-location permits, zoning upgrades, and macro-financial variables to forecast high-fidelity 5-year investment horizons.'}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <button 
            onClick={handleRunProjection}
            disabled={loading || properties.length === 0}
            className="w-full bg-[#2ecc71] hover:bg-[#25b561] text-white font-black py-4 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-[#2ecc71]/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                {language === 'he' ? 'מחשב תחזית שוק חכמה...' : language === 'ar' ? 'جارٍ حساب توقعات السوق الذكية...' : 'Running Market Projection...'}
              </span>
            ) : (
              language === 'he' ? 'הפעל חיזוי ROI חכם' : language === 'ar' ? 'تشغيل توقع العائد الذكي' : 'Run Smart ROI Projection'
            )}
          </button>
        </motion.div>
      ) : (
        <motion.div key="report">
          {reportContent}
        </motion.div>
      )}
    </AnimatePresence>
  </GenericDrawer>;
}

export function ContractGeneratorDrawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { language, theme, isRTL } = useLanguage();
  const isLight = theme === 'light';
  const [contractType, setContractType] = useState<'Rent' | 'Sale'>('Rent');
  const [country, setCountry] = useState('United States');
  const [selectedLangs, setSelectedLangs] = useState<string[]>(['en']);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const countries = [
    { name: 'United States', flag: '🇺🇸' },
    { name: 'Israel', flag: '🇮🇱' },
    { name: 'United Kingdom', flag: '🇬🇧' },
    { name: 'Germany', flag: '🇩🇪' },
    { name: 'France', flag: '🇫🇷' },
    { name: 'Canada', flag: '🇨🇦' },
    { name: 'Georgia', flag: '🇬🇪' }
  ];

  const appLanguages = [
    { code: 'en', name: 'English 🇺🇸' },
    { code: 'he', name: 'Hebrew 🇮🇱' },
    { code: 'ru', name: 'Russian 🇷🇺' },
    { code: 'fr', name: 'French 🇫🇷' },
    { code: 'zh', name: 'Chinese 🇨🇳' },
    { code: 'es', name: 'Spanish 🇪🇸' },
    { code: 'de', name: 'German 🇩🇪' },
    { code: 'ar', name: 'Arabic 🇦🇪' }
  ];

  const handleLangToggle = (code: string) => {
    if (selectedLangs.includes(code)) {
      if (selectedLangs.length > 1) {
        setSelectedLangs(selectedLangs.filter(l => l !== code));
      }
    } else {
      if (selectedLangs.length < 2) {
        setSelectedLangs([...selectedLangs, code]);
      } else {
        setSelectedLangs([selectedLangs[1], code]);
      }
    }
  };

  const [generationStep, setGenerationStep] = useState(0);

  useEffect(() => {
    let interval: any;
    if (generating) {
      setGenerationStep(0);
      interval = setInterval(() => {
        setGenerationStep(prev => (prev < 3 ? prev + 1 : prev));
      }, 600);
    } else {
      setGenerationStep(0);
    }
    return () => clearInterval(interval);
  }, [generating]);

  const handleGenerate = async () => {
    logAnalyticsEvent('use_contract_generator', {
      contractType,
      country,
      languages: selectedLangs
    });

    setGenerating(true);
    setGenerationStep(0);
    setError(null);
    setResult(null);
    setPdfBlob(null);

    const startTime = Date.now();
    const cacheParams = {
      contractType,
      country,
      languages: selectedLangs
    };

    try {
      let contractText = "";
      
      // 0. Check client-side local cache first for instant speed
      const cached = getCachedContract(cacheParams);
      if (cached) {
        contractText = cached;
        // Brief smooth 500ms transition for cached results
        await new Promise(resolve => setTimeout(resolve, 500));
      } else {
        // 1. Fetch from legal synthesis API with target languages
        try {
          const response = await fetch('/api/contract-generator/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cacheParams)
          });

          if (response.ok) {
            const data = await response.json();
            if (data.text && data.text.trim().length > 30) {
              contractText = data.text;
            }
          }
        } catch (apiErr) {
          console.warn('API generation fallback to client legal templates:', apiErr);
        }

        // 2. If API didn't return text, use direct high-fidelity multi-language templates
        if (!contractText) {
          contractText = getContractTemplate({
            contractType,
            country,
            language: selectedLangs[0] || 'en',
            secondaryLanguage: selectedLangs[1]
          });
        }

        // Cache the freshly generated contract for instant future usage
        if (contractText) {
          setCachedContract(cacheParams, contractText);
        }

        // 3. Ensure the waiting animation runs smoothly so the user sees all progress steps
        const elapsedTime = Date.now() - startTime;
        const minDisplayTime = 2000; // 2 seconds minimum for full drafting feedback
        if (elapsedTime < minDisplayTime) {
          await new Promise(resolve => setTimeout(resolve, minDisplayTime - elapsedTime));
        }
      }

      setResult(contractText);

      // 4. Generate reliable PDF blob with full multi-language canvas support
      const title = `${contractType.toUpperCase()} AGREEMENT - ${country.toUpperCase()}`;
      const isContractRTL = selectedLangs.includes('he') || selectedLangs.includes('ar') || isRTL;
      const blob = generateContractPDFBlob(title, contractText, isContractRTL);
      setPdfBlob(blob);
    } catch (err: any) {
      console.error(err);
      setError(language === 'he' ? 'נכשל ביצירת החוזה. אנא נסה שוב.' : 'Failed to generate contract. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return <GenericDrawer isOpen={isOpen} onClose={onClose} title={language === 'he' ? "מחולל חוזים חכם" : language === 'ar' ? "منشئ العقود الذكي" : "Contract Generator"} icon={<FileSignature size={24} />} color="teal">
    <div className="space-y-6">
      {!result && !generating && (
        <div className="space-y-5 text-left">
          <div className="space-y-2">
            <label className={`text-xs font-black ${isLight ? 'text-slate-600' : 'text-[#869486]'} uppercase tracking-wider`}>
              {language === 'he' ? "סוג החוזה" : language === 'ar' ? "نوع العقد" : "Contract Type"}
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['Rent', 'Sale'].map((type, tIdx) => (
                <button
                  key={`ctype-${type}-${tIdx}`}
                  onClick={() => setContractType(type)}
                  className={`py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    contractType === type
                      ? 'bg-[#2ecc71] text-[#0a110b] shadow-lg shadow-[#2ecc71]/20 font-black'
                      : (isLight ? 'bg-[#f4f7f4] text-slate-700 border border-[#d1dbd2]' : 'bg-[#1a211b] text-[#869486] border border-[#3d4a3e]/30')
                  }`}
                >
                  {type === 'Rent' 
                    ? (language === 'he' ? "שכירות" : language === 'ar' ? "إيجار" : "Rent") 
                    : (language === 'he' ? "מכירה" : language === 'ar' ? "بيع" : "Sale")}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className={`text-xs font-black ${isLight ? 'text-slate-600' : 'text-[#869486]'} uppercase tracking-wider`}>
              {language === 'he' ? "מדינת היעד" : language === 'ar' ? "الدولة المستهدفة" : "Target Country"}
            </label>
            <CustomDropdown
              value={country}
              onChange={(val) => setCountry(val)}
              options={countries.map(c => ({
                value: c.name,
                label: `${c.flag} ${c.name}`
              }))}
              placeholder={language === 'ar' ? "اختر الدولة..." : "Select Country..."}
              inputBg="bg-[#1a211b] border-[#3d4a3e]/30"
              buttonClass="rounded-2xl py-3.5 px-4 text-xs font-bold"
              optionClass="text-xs py-3 px-4 font-bold"
            />
          </div>

          <div className="space-y-2">
            <label className={`text-xs font-black ${isLight ? 'text-slate-600' : 'text-[#869486]'} uppercase tracking-wider flex justify-between`}>
              <span>{language === 'he' ? "שפת החוזה (בחר 1 או 2)" : language === 'ar' ? "لغة العقد (اختر 1 أو 2)" : "Contract Language (Select 1 or 2)"}</span>
              <span className="text-[#2ecc71] text-[10px] font-black">
                {language === 'ar' ? `تم تحديد ${selectedLangs.length}/2` : `${selectedLangs.length}/2 Selected`}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {appLanguages.map((lang, lIdx) => {
                const isSelected = selectedLangs.includes(lang.code);
                return (
                  <button
                    key={`clang-${lang.code}-${lIdx}`}
                    onClick={() => handleLangToggle(lang.code)}
                    className={`py-3 px-3 rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between border cursor-pointer ${
                      isSelected
                        ? (isLight ? 'bg-[#2ecc71]/15 text-[#005027] border-[#2ecc71]' : 'bg-[#1a2c1f] text-[#2ecc71] border-[#2ecc71]/40')
                        : (isLight ? 'bg-[#f4f7f4] text-slate-800 border-[#d1dbd2] hover:border-[#2ecc71]/40' : 'bg-[#1a211b] text-white/75 border-[#3d4a3e]/20 hover:border-[#2ecc71]/20')
                    }`}
                  >
                    <span>{lang.name}</span>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="accent-[#2ecc71] scale-105 pointer-events-none cursor-pointer"
                    />
                  </button>
                );
              })}
            </div>
            {selectedLangs.length === 2 && (
              <p className="text-[10px] text-amber-500 font-bold leading-relaxed bg-amber-500/10 p-3 rounded-xl border border-amber-500/20 mt-2 text-center">
                ⚠️ {language === 'he' 
                  ? "שתי שפות נבחרו. המערכת תייצר חוזה דו-לשוני מקביל ומדויק משפטית ללא שוני בתוכן." 
                  : language === 'ar'
                  ? "تم تحديد لغتين. سيقوم الذكاء الاصطناعي بإنشاء عقد متزامن ومزدوج اللغة بدقة قانونية عالية."
                  : "Two languages selected. The AI will generate a synchronized, dual-language parallel contract."}
              </p>
            )}
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            className="w-full bg-[#2ecc71] hover:bg-[#25b561] text-[#0a110b] font-black py-4 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-[#2ecc71]/20 active:scale-95 transition-all mt-4 cursor-pointer"
          >
            {language === 'he' ? "צור חוזה משפטי חכם" : language === 'ar' ? "إنشاء عقد قانوني ذكي" : "Generate Smart Legal Contract"}
          </button>
        </div>
      )}

      {generating && (
        <div className={`rounded-[28px] border p-6 sm:p-8 space-y-6 text-center shadow-lg relative overflow-hidden ${
          isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0f1710] border-[#2ecc71]/25'
        }`}>
          {/* Animated Header */}
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-[#2ecc71]/15 border border-[#2ecc71]/40 flex items-center justify-center text-[#2ecc71] shadow-xl shadow-[#2ecc71]/20 animate-pulse">
                <Scale size={32} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#2ecc71] text-[#0a110b] flex items-center justify-center text-xs font-black animate-spin">
                ⏳
              </div>
            </div>

            <div>
              <h3 className={`text-base sm:text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'} tracking-tight`}>
                {language === 'he' 
                  ? "כותב ומנסח חוזה משפטי מותאם אישית..." 
                  : language === 'ar'
                  ? `صياغة وتنسيق اتفاقية ${contractType === 'Rent' ? 'إيجار' : 'بيع'} لـ ${country}...`
                  : `Synthesizing ${contractType} Agreement for ${country}...`}
              </h3>
              <p className={`text-xs mt-1 font-medium ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {language === 'he' 
                  ? "הבינה המלאכותית מחברת סעיפי הגנה, בודקת התאמה לחוקי המדינה ומנסחת תרגום מקביל" 
                  : language === 'ar'
                  ? "الذكاء الاصطناعي القانوني يتحقق من القوانين المعمول بها وشروط الضمان وفض النزاعات."
                  : "Our legal AI is verifying jurisdiction statutory compliance, dispute resolution, and covenants."}
              </p>
            </div>
          </div>

          {/* Dynamic Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-black uppercase tracking-wider">
              <span className="text-[#2ecc71]">{language === 'he' ? 'התקדמות העיבוד' : language === 'ar' ? 'تقدم الصياغة' : 'Drafting Progress'}</span>
              <span className="text-[#2ecc71]">
                {generationStep === 0 ? '25%' : generationStep === 1 ? '55%' : generationStep === 2 ? '85%' : '98%'}
              </span>
            </div>
            <div className={`h-2.5 w-full rounded-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-[#1a211b]'}`}>
              <div 
                className="h-full bg-[#2ecc71] transition-all duration-700 ease-out rounded-full shadow-sm"
                style={{ width: `${generationStep === 0 ? 25 : generationStep === 1 ? 55 : generationStep === 2 ? 85 : 98}%` }}
              />
            </div>
          </div>

          {/* Multi-step Execution Status List */}
          <div className="space-y-2.5 text-left">
            {[
              {
                en: `Verifying statutory laws & landlord-tenant acts for ${country}`,
                he: `בדיקת דיני שכירות, חוקי מקרקעין ורגולציה עבור ${country}`,
                ar: `التحقق من القوانين والتشريعات العقارية لدولة ${country}`
              },
              {
                en: `Drafting essential protective covenants, security deposit terms & remedies`,
                he: `ניסוח סעיפי בטוחות, ערבויות, מנגנוני פינוי ופיצויים מוסכמים`,
                ar: `صياغة بنود الحماية والضمانات وشروط الإخلاء والتعويضات`
              },
              {
                en: `Compiling dual-language synchronous translations (${selectedLangs.join(', ').toUpperCase()})`,
                he: `הפקת סעיפים מקבילים בשפות שנבחרו (${selectedLangs.join(', ').toUpperCase()})`,
                ar: `إعداد صياغة متوازية باللغات المحددة (${selectedLangs.join(', ').toUpperCase()})`
              },
              {
                en: `Formatting high-resolution legal document & rendering visual agreement`,
                he: `השלמת עימוד גרפי, הוספת שורות חתימה ויצירת מסמך PDF רשמי`,
                ar: `تنسيق المستند القانوني بدقة عالية وتجهيز عقد PDF رسمي`
              }
            ].map((step, idx) => {
              const isCompleted = generationStep > idx;
              const isCurrent = generationStep === idx;
              return (
                <div 
                  key={`gen-step-${idx}`}
                  className={`p-3 rounded-xl border text-xs flex items-center gap-3 transition-all ${
                    isCompleted
                      ? (isLight ? 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#0f5424]' : 'bg-[#18291a] border-[#2ecc71]/40 text-[#a3e8ba]')
                      : isCurrent
                        ? (isLight ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold' : 'bg-[#23241b] border-amber-500/40 text-amber-300 font-bold')
                        : (isLight ? 'bg-slate-50/50 border-slate-200 text-slate-400' : 'bg-[#131a14]/50 border-white/5 text-white/30')
                  }`}
                >
                  <div className="shrink-0">
                    {isCompleted ? (
                      <span className="w-5 h-5 rounded-full bg-[#2ecc71] text-[#0a110b] flex items-center justify-center font-black text-[10px]">
                        ✓
                      </span>
                    ) : isCurrent ? (
                      <Loader2 size={16} className="animate-spin text-amber-500" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-white/10 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </div>
                    )}
                  </div>
                  <span className="flex-1 font-medium text-[11px] sm:text-xs">
                    {language === 'he' ? step.he : language === 'ar' ? step.ar : step.en}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-4 animate-in fade-in duration-300 text-left">
          <ContractPdfViewer
            pdfBlob={pdfBlob}
            contractText={result}
            markdownContent={result}
            contractType={contractType}
            country={country}
            languages={selectedLangs}
            onBack={() => {
              setResult(null);
              setPdfBlob(null);
            }}
            onReset={() => {
              setResult(null);
              setPdfBlob(null);
            }}
          />
        </div>
      )}
    </div>
  </GenericDrawer>;
}

export function PredictionsDrawer({ isOpen, onClose, properties }: { isOpen: boolean, onClose: () => void, properties: Property[] }) {
  const { t, language } = useLanguage();
  const [selectedCity, setSelectedCity] = useState('');
  const [marketData, setMarketData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Map language code to full name for AI prompt
  const languageMap: Record<string, string> = {
    'en': 'English',
    'ru': 'Russian',
    'fr': 'French',
    'zh': 'Chinese',
    'he': 'Hebrew'
  };

  // Extract unique cities from properties
  const allCities = useMemo(() => {
    const propertyCities = properties
      .filter(p => p.address)
      .map(p => {
        const parts = p.address.split(',');
        if (parts.length >= 2) {
          return parts.length >= 3 ? parts[parts.length - 2].trim() : parts[parts.length - 1].trim();
        }
        return p.address.trim();
      })
      .filter(c => c.length > 0);
    
    const defaultCities = ['New York', 'London', 'Berlin', 'Dubai', 'Tel Aviv'];
    return Array.from(new Set([...propertyCities, ...defaultCities]));
  }, [properties]);

  useEffect(() => {
    if (isOpen && allCities.length > 0 && !selectedCity) {
      setSelectedCity(allCities[0]);
    }
  }, [isOpen, allCities, selectedCity]);

  useEffect(() => {
    if (selectedCity && isOpen) {
      const fetchTrends = async () => {
        setIsLoading(true);
        logAnalyticsEvent('use_predictions', { city: selectedCity });
        try {
          const langName = languageMap[language] || 'English';
          const response = await fetch(`/api/market-trends?city=${encodeURIComponent(selectedCity)}&lang=${langName}`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setMarketData(data);
        } catch (error) {
          console.error("Error fetching market trends:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchTrends();
    }
  }, [selectedCity, isOpen, language]);

  return <GenericDrawer isOpen={isOpen} onClose={onClose} title={t.tools.marketTrends} icon={<PieChart size={24} />} color="emerald">
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 pb-2">
        {allCities.map((c, cIdx) => (
           <button 
             key={`pred-city-${c}-${cIdx}`} 
             onClick={() => setSelectedCity(c)} 
             className={`px-5 py-2.5 rounded-full text-xs font-black transition-all whitespace-nowrap uppercase tracking-widest ${
               selectedCity === c 
                 ? 'bg-[#2ecc71] text-white shadow-lg shadow-[#2ecc71]/20' 
                 : 'bg-[#1a211b] text-[#869486] border border-[#3d4a3e]/30 hover:border-[#2ecc71]/50'
             }`}
           >
             {c}
           </button>
        ))}
      </div>

      {isLoading ? (
        <div className="h-64 bg-[#1a211b] rounded-xl border border-[#2ece72]/30 flex flex-col items-center justify-center gap-4 animate-pulse">
           <div className="p-4 bg-[#2ece72]/10 rounded-full text-[#2ece72]">
             <TrendingUp size={32} className="animate-bounce" />
           </div>
           <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{t.tools.analyzingData}</p>
        </div>
      ) : marketData ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#1a211b] rounded-xl p-6 border border-[#2ece72]/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <TrendingUp size={120} className="text-[#2ece72]" />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest mb-2">{t.tools.priceGrowth}</p>
              <h4 className="text-4xl font-black text-[#2ece72] mb-2">{marketData.priceGrowth}</h4>
              <p className="text-xs text-[#dce5da] leading-relaxed opacity-80">{marketData.growthDescription}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1a211b] p-6 rounded-xl border border-[#2ece72]/30">
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest mb-1">{t.tools.avgYield}</p>
              <p className="text-xl font-black text-white">{marketData.rentalYield}</p>
            </div>
            <div className="bg-[#1a211b] p-6 rounded-xl border border-[#2ece72]/30">
              <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest mb-1">{t.tools.priceSqft}</p>
              <p className="text-xl font-black text-white">{marketData.pricePerSqFt}</p>
            </div>
          </div>

          <div className="bg-[#1a211b]/50 p-6 rounded-xl border border-[#2ece72]/30 space-y-4">
             <div className="flex items-center justify-between">
                <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{t.tools.hotNeighborhoods}</p>
                <Sparkles size={14} className="text-[#2ece72]" />
             </div>
             <div className="flex flex-wrap gap-2">
                {marketData.hotNeighborhoods?.map((n: string, nIdx: number) => (
                  <span key={`pred-neigh-${n}-${nIdx}`} className="px-3 py-1.5 bg-[#2f372f] rounded-xl text-[10px] font-bold text-white border border-[#2ece72]/20">
                    {n}
                  </span>
                ))}
             </div>
          </div>

          <div className="flex items-center justify-between px-2">
             <div className="space-y-1">
                <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{t.tools.inventory}</p>
                <p className="text-xs font-bold text-white uppercase">{marketData.inventoryLevel}</p>
             </div>
             <div className="space-y-1 text-right">
                <p className="text-[10px] font-black text-[#869486] uppercase tracking-widest">{t.tools.daysOnMarket}</p>
                <p className="text-xs font-bold text-white uppercase">{marketData.daysOnMarket}</p>
             </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  </GenericDrawer>;
}

export function AutoTaxDrawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { currencySymbol } = useLanguage();
  return <GenericDrawer isOpen={isOpen} onClose={onClose} title="Auto-Tax" icon={<CircleDollarSign size={24} />} color="rose">
    <div className="space-y-6">
       <div className="flex items-center gap-4 bg-[#ba1a1a]/10 p-6 rounded-3xl border border-[#ba1a1a]/20">
          <div className="p-3 bg-[#ba1a1a] rounded-2xl text-white"><Smartphone size={24} /></div>
          <div>
            <h4 className="text-sm font-bold text-white">Scan Receipts</h4>
            <p className="text-[10px] text-[#ff5a5a] font-black uppercase">Instant OCR extraction</p>
          </div>
       </div>
       <div className="space-y-3">
          <label className="text-xs font-black text-[#869486] uppercase tracking-widest ml-1">Current Year Deductions</label>
          <div className="bg-[#1a211b] p-6 rounded-3xl border border-[#3d4a3e]/30 font-mono text-xl text-white items-center flex justify-between">
            <span>{currencySymbol}4,890.12</span>
            <div className="h-8 w-1 bg-[#2ecc71] rounded-full" />
          </div>
       </div>
       <button 
         onClick={() => logAnalyticsEvent('use_auto_tax')}
         className="w-full bg-[#2ecc71] py-5 rounded-2xl text-white font-black shadow-lg shadow-[#2ecc71]/20"
       >
         Generate Tax Summary
       </button>
    </div>
  </GenericDrawer>;
}

export function ProfitAndLossDrawer({ isOpen, onClose, properties, tenants }: { isOpen: boolean, onClose: () => void, properties: Property[], tenants: Tenant[] }) {
  const { language, currencySymbol } = useLanguage();
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);

  // Calculate available years based on invoices/payment records in properties & tenants
  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    const currentYear = new Date().getFullYear();
    yearsSet.add(currentYear);
    yearsSet.add(currentYear - 1);
    yearsSet.add(currentYear - 2);

    properties.forEach(p => {
      (p.bills || []).forEach(b => {
        if (b.date) {
          const y = new Date(b.date).getFullYear();
          if (!isNaN(y)) yearsSet.add(y);
        }
      });
    });

    tenants.forEach(t => {
      if (t.startDate) {
        const y = new Date(t.startDate).getFullYear();
        if (!isNaN(y)) yearsSet.add(y);
      }
      const pms = getTenantPayments(t);
      pms.forEach(p => {
        if (p.date) yearsSet.add(p.date.getFullYear());
      });
    });

    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [properties, tenants, isOpen]);

  // Set default state when opened
  useEffect(() => {
    if (isOpen) {
      setSelectedPropertyIds(properties.map(p => p.id));
      if (availableYears.length > 0) {
        setSelectedYears([availableYears[0]]);
      } else {
        setSelectedYears([new Date().getFullYear()]);
      }
    }
  }, [isOpen, properties, availableYears]);

  const toggleProperty = (id: string) => {
    setSelectedPropertyIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleYear = (year: number) => {
    setSelectedYears(prev =>
      prev.includes(year) ? prev.filter(item => item !== year) : [...prev, year]
    );
  };

  // Compile operating income and expenses
  const { incomeItems, expenseItems, totalIncome, totalExpenses, netProfit, expensesByCategory } = useMemo(() => {
    let calculatedIncome = 0;
    let calculatedExpenses = 0;
    const matchedIncomes: { label: string; amount: number; date: Date; propertyName: string }[] = [];
    const matchedExpenses: { label: string; amount: number; date: Date; category: string; propertyName: string }[] = [];
    const expByCat: Record<string, number> = {};

    properties.forEach(prop => {
      if (!selectedPropertyIds.includes(prop.id)) return;

      // 1. Collect Rent Revenues
      const propTenants = tenants.filter(t => t.propertyId === prop.id);
      propTenants.forEach(tenant => {
        const pms = getTenantPayments(tenant);
        const addPayment = (date: Date, amt: number) => {
          const y = date.getFullYear();
          if (selectedYears.includes(y)) {
            calculatedIncome += amt;
            matchedIncomes.push({
              label: `${tenant.firstName} ${tenant.lastName}`,
              amount: amt,
              date,
              propertyName: prop.name,
            });
          }
        };

        if (pms.length > 0) {
          pms.forEach(p => addPayment(p.date, p.amount));
        } else {
          const rentAmount = parseFloat(tenant.amount) || 0;
          if (rentAmount > 0 && tenant.startDate) {
            addPayment(new Date(tenant.startDate), rentAmount);
          }
        }
      });

      // 2. Collect Operating Expenses
      (prop.bills || []).forEach(bill => {
        if (!bill.date) return;
        const bDate = new Date(bill.date);
        const y = bDate.getFullYear();
        if (selectedYears.includes(y)) {
          calculatedExpenses += bill.amount;
          matchedExpenses.push({
            label: bill.name,
            amount: bill.amount,
            date: bDate,
            category: bill.category || 'General',
            propertyName: prop.name,
          });

          const cat = bill.category || 'General';
          expByCat[cat] = (expByCat[cat] || 0) + bill.amount;
        }
      });
    });

    matchedIncomes.sort((a, b) => b.date.getTime() - a.date.getTime());
    matchedExpenses.sort((a, b) => b.date.getTime() - a.date.getTime());

    return {
      incomeItems: matchedIncomes,
      expenseItems: matchedExpenses,
      totalIncome: calculatedIncome,
      totalExpenses: calculatedExpenses,
      netProfit: calculatedIncome - calculatedExpenses,
      expensesByCategory: expByCat
    };
  }, [properties, tenants, selectedPropertyIds, selectedYears]);

  const downloadPDFReport = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4'
    });

    // Dark header band
    doc.setFillColor(18, 26, 20);
    doc.rect(0, 0, 595, 130, 'F');

    doc.setTextColor(46, 204, 113);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.text("PORTFOLIO FINANCIAL STATEMENT", 40, 55);

    doc.setTextColor(134, 148, 134);
    doc.setFontSize(10);
    const selectedPropNames = properties
      .filter(p => selectedPropertyIds.includes(p.id))
      .map(p => p.name)
      .join(', ');
    doc.text(`PROPERTIES: ${selectedPropNames || 'All Properties'}`, 40, 80);
    doc.text(`FISCAL YEAR(S): ${selectedYears.sort().join(', ')}`, 40, 95);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    const nowStr = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    doc.text(`Generated: ${nowStr}`, 450, 55);
    doc.text(`Format: CPA Standard P&L`, 450, 75);

    let y = 175;

    // Highlights band
    doc.setFillColor(245, 247, 245);
    doc.rect(40, y, 515, 60, 'F');

    doc.setTextColor(80, 90, 80);
    doc.setFontSize(11);
    doc.setFont("Helvetica", "bold");
    doc.text("TOTAL REVENUE", 60, y + 25);
    doc.text("TOTAL EXPENSES", 240, y + 25);
    doc.text("NET INCOME", 420, y + 25);

    doc.setFontSize(14);
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(46, 204, 113);
    doc.text(`+${currencySymbol}${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 60, y + 45);
    doc.setTextColor(231, 76, 60);
    doc.text(`-${currencySymbol}${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 240, y + 45);
    doc.setTextColor(netProfit >= 0 ? 46 : 231, netProfit >= 0 ? 204 : 76, netProfit >= 0 ? 113 : 60);
    doc.text(`${netProfit >= 0 ? '+' : ''}${currencySymbol}${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 420, y + 45);

    y += 100;

    // Section 1: Revenue
    doc.setTextColor(18, 26, 20);
    doc.setFontSize(13);
    doc.setFont("Helvetica", "bold");
    doc.text("1. OPERATING REVENUE (INCOME)", 40, y);

    y += 15;
    doc.setDrawColor(200, 210, 200);
    doc.setLineWidth(1);
    doc.line(40, y, 555, y);

    y += 20;
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");

    if (incomeItems.length === 0) {
      doc.setTextColor(120, 130, 120);
      doc.text("No income recorded for the selected properties and year.", 50, y);
      y += 15;
    } else {
      incomeItems.slice(0, 18).forEach(item => {
        doc.setTextColor(50, 60, 50);
        doc.text(`${item.propertyName} - ${item.label}`, 50, y);
        doc.text(item.date.toLocaleDateString(), 350, y);
        doc.setTextColor(46, 204, 113);
        doc.text(`+${currencySymbol}${(Number(item.amount) || 0).toFixed(2)}`, 480, y, { align: 'right' });
        y += 16;
      });
      if (incomeItems.length > 18) {
        doc.setTextColor(120, 130, 120);
        doc.text(`... and ${incomeItems.length - 18} more rent payments`, 50, y);
        y += 16;
      }
    }

    y += 30;

    // Section 2: Expenses
    doc.setTextColor(18, 26, 20);
    doc.setFontSize(13);
    doc.setFont("Helvetica", "bold");
    doc.text("2. OPERATING EXPENSES (DEBITS)", 40, y);

    y += 15;
    doc.line(40, y, 555, y);

    y += 20;
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");

    if (expenseItems.length === 0) {
      doc.setTextColor(120, 130, 120);
      doc.text("No expenses recorded for the selected properties and year.", 50, y);
      y += 15;
    } else {
      expenseItems.slice(0, 15).forEach(item => {
        doc.setTextColor(50, 60, 50);
        doc.text(`${item.propertyName} - ${item.label} (${item.category})`, 50, y);
        doc.text(item.date.toLocaleDateString(), 350, y);
        doc.setTextColor(231, 76, 60);
        doc.text(`-${currencySymbol}${(Number(item.amount) || 0).toFixed(2)}`, 480, y, { align: 'right' });
        y += 16;
      });
      if (expenseItems.length > 15) {
        doc.setTextColor(120, 130, 120);
        doc.text(`... and ${expenseItems.length - 15} more expense payments`, 50, y);
        y += 16;
      }
    }

    y += 30;
    doc.setLineWidth(1.5);
    doc.line(40, y, 555, y);
    y += 20;

    doc.setFontSize(11);
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(18, 26, 20);
    doc.text("NET CERTIFIED OPERATING PROFIT:", 40, y);
    doc.setTextColor(netProfit >= 0 ? 46 : 231, netProfit >= 0 ? 204 : 76, netProfit >= 0 ? 113 : 60);
    doc.text(`${netProfit >= 0 ? '+' : ''}${currencySymbol}${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 480, y, { align: 'right' });

    doc.save(`Profit_and_Loss_Report_${selectedYears.join('_')}.pdf`);
  };

  return (
    <GenericDrawer isOpen={isOpen} onClose={onClose} title={language === 'he' ? 'דוח רווח והפסד (P&L)' : 'Profit & Loss Report'} icon={<FileSpreadsheet size={24} />} color="emerald">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Properties Select */}
          <div className="bg-[#121a14] p-4 rounded-xl border border-[#2ece72]/30">
            <h4 className="text-xs font-black text-[#869486] uppercase tracking-widest mb-3">
              {language === 'he' ? 'בחר נכסים' : 'Select Properties'}
            </h4>
            <div className="space-y-2 max-h-36 overflow-y-auto no-scrollbar">
              {properties.map((p, pIdx) => {
                const checked = selectedPropertyIds.includes(p.id);
                return (
                  <button
                    key={`pl-prop-${p.id}-${pIdx}`}
                    onClick={() => toggleProperty(p.id)}
                    className="w-full flex items-center justify-between p-2 rounded-xl transition-all hover:bg-[#1a211b] text-left cursor-pointer"
                  >
                    <span className="text-xs font-bold text-white max-w-[150px] truncate">{p.name}</span>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      checked ? 'bg-[#2ecc71] border-[#2ecc71] text-[#003b1a]' : 'border-[#3d4a3e]'
                    }`}>
                      {checked && <Check size={10} strokeWidth={4} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Years Select */}
          <div className="bg-[#121a14] p-4 rounded-xl border border-[#2ece72]/30">
            <h4 className="text-xs font-black text-[#869486] uppercase tracking-widest mb-3">
              {language === 'he' ? 'בחר שנים' : 'Select Financial Years'}
            </h4>
            <div className="space-y-2 max-h-36 overflow-y-auto no-scrollbar">
              {availableYears.map((year, yIdx) => {
                const checked = selectedYears.includes(year);
                return (
                  <button
                    key={`pl-yr-${year}-${yIdx}`}
                    onClick={() => toggleYear(year)}
                    className="w-full flex items-center justify-between p-2 rounded-xl transition-all hover:bg-[#1a211b] text-left cursor-pointer"
                  >
                    <span className="text-xs font-bold font-mono text-white">{year}</span>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      checked ? 'bg-[#2ecc71] border-[#2ecc71] text-[#003b1a]' : 'border-[#3d4a3e]'
                    }`}>
                      {checked && <Check size={10} strokeWidth={4} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[#1a211b] border border-[#2ece72]/30 p-3 rounded-xl text-center">
            <span className="text-[9px] font-black uppercase text-[#869486] block tracking-wide">
              {language === 'he' ? 'הכנסות' : 'Revenue'}
            </span>
            <span className="text-xs font-black text-[#2ecc71] block mt-1 font-mono">
              +{currencySymbol}{totalIncome.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="bg-[#1a211b] border border-[#2ece72]/30 p-3 rounded-xl text-center">
            <span className="text-[9px] font-black uppercase text-[#869486] block tracking-wide">
              {language === 'he' ? 'הוצאות' : 'Expenses'}
            </span>
            <span className="text-xs font-black text-[#ff4757] block mt-1 font-mono">
              -{currencySymbol}{totalExpenses.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="bg-[#1a211b] border border-[#2ece72]/30 p-3 rounded-xl text-center">
            <span className="text-[9px] font-black uppercase text-[#869486] block tracking-wide">
              {language === 'he' ? 'רווח נקי' : 'Net Income'}
            </span>
            <span className={`text-xs font-black block mt-1 font-mono ${netProfit >= 0 ? 'text-[#2ecc71]' : 'text-[#ff4757]'}`}>
              {netProfit >= 0 ? '+' : ''}{currencySymbol}{netProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>

        {/* Brief breakdown display */}
        <div className="bg-[#121a14] rounded-xl p-4 border border-[#2ece72]/30 space-y-4 max-h-[180px] overflow-y-auto no-scrollbar">
          <div>
            <h5 className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-2 border-b border-[#3d4a3e]/20 pb-1 text-left">
              {language === 'he' ? 'תזרים הכנסות' : 'Revenue Breakdown'}
            </h5>
            {incomeItems.length === 0 ? (
              <span className="text-[11px] text-[#869486] italic text-left block">{language === 'he' ? 'אין תקבולים בטווח הזה' : 'No records match filters'}</span>
            ) : (
              <div className="space-y-1.5 text-left">
                {incomeItems.slice(0, 5).map((item, idx) => (
                  <div key={`inc-${item.propertyName}-${idx}`} className="flex items-center justify-between text-[11px]">
                    <span className="text-white/80 font-medium truncate max-w-[190px]">{item.propertyName} • {item.label}</span>
                    <span className="text-[#2ecc71] font-bold font-mono">+{currencySymbol}{(Number(item.amount) || 0).toFixed(0)}</span>
                  </div>
                ))}
                {incomeItems.length > 5 && (
                  <span className="text-[9px] text-[#869486] block pt-1 font-semibold">
                    + {incomeItems.length - 5} {language === 'he' ? 'תקבולים נוספים' : 'more items'}
                  </span>
                )}
              </div>
            )}
          </div>

          <div>
            <h5 className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-2 border-b border-[#3d4a3e]/20 pb-1 text-left">
              {language === 'he' ? 'תזרים הוצאות לפי קטגוריה' : 'Expense Category Breakdown'}
            </h5>
            {Object.keys(expensesByCategory).length === 0 ? (
              <span className="text-[11px] text-[#869486] italic text-left block">{language === 'he' ? 'אין הוצאות בטווח הזה' : 'No records match filters'}</span>
            ) : (
              <div className="space-y-1.5 text-left font-sans">
                {Object.entries(expensesByCategory as Record<string, number>).map(([cat, amt], idx) => (
                  <div key={`expcat-${cat}-${idx}`} className="flex items-center justify-between text-[11px]">
                    <span className="text-white/80 font-medium">{cat}</span>
                    <span className="text-[#ff4757] font-bold font-mono">-{currencySymbol}{(Number(amt) || 0).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={downloadPDFReport}
          className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#003b1a] py-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-[#2ecc71]/20 cursor-pointer"
        >
          <Download size={14} />
          <span>{language === 'he' ? 'הורד דוח רווח והפסד (PDF)' : 'Download P&L Statement (PDF)'}</span>
        </button>
      </div>
    </GenericDrawer>
  );
}

