import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Shield, Trash2, RefreshCw, AlertTriangle, CheckCircle2, 
  Database, HardDrive, Cpu, Terminal, Sparkles, FileText, ChevronRight, Lock,
  ShieldCheck, Activity, CloudLightning
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem, safeLocalStorageRemoveItem } from '../lib/storage';
import { runFirestoreDiagnostics, saveProperty, saveTenant, saveContact } from '../lib/firestoreService';
import { Screen, TransitionDirection } from '../types';
import { Navigation } from './LegacyHelpers';

const ADVANCED_TRANSLATIONS: Record<string, Record<string, string>> = {
  advanced: {
    en: 'Advanced',
    ru: 'Дополнительно',
    fr: 'Avancé',
    zh: '高级设置',
    he: 'מתקדם'
  },
  advancedSubtitle: {
    en: 'Advanced App settings',
    ru: 'Дополнительные настройки приложения',
    fr: "Paramètres avancés de l'application",
    zh: '高级应用设置',
    he: 'הגדרות מתקדמות לאפליקציה'
  },
  dataStorage: {
    en: 'Data & Storage',
    ru: 'Данные и память',
    fr: 'Données & Stockage',
    zh: '数据和存储',
    he: 'נתונים ואחסון'
  },
  clearCacheDesc: {
    en: 'Clear application cache data',
    ru: 'Очистить кэш-данные приложения',
    fr: "Effacer les données en cache de l'application",
    zh: '清除应用缓存数据',
    he: 'ניקוי נתוני זיכרון מטמון'
  },
  cacheWarningText: {
    en: 'All your App data will be deleted (e.g. properties, tasks, reports, financials, and custom preferences) permanently.',
    ru: 'Все данные вашего приложения будут удалены безвозвратно (например, объекты, задачи, отчеты, финансы и пользовательские настройки).',
    fr: 'Toutes les données de votre application seront supprimées définitivement (ex. propriétés, tâches, rapports, finances et préférences).',
    zh: '您的所有应用数据将被永久删除（例如：资产、任务、报告、财务数据和自定义首选项）。',
    he: 'כל נתוני האפליקציה שלך יימחקו לצמיתות (לדוגמה נכסים, משימות, דוחות, נתונים פיננסיים והגדרות אישיות).'
  },
  clearingCache: {
    en: 'Clearing cache...',
    ru: 'Очистка кэша...',
    fr: 'Effacement du cache...',
    zh: '正在清除缓存...',
    he: 'מנקה...'
  },
  clearCacheBtn: {
    en: 'Clear Entire Cache',
    ru: 'Очистить весь кэш',
    fr: 'Effacer tout le cache',
    zh: '清除全部缓存',
    he: 'נקה את כל המטמון'
  },
  warning: {
    en: 'Warning',
    ru: 'Предупреждение',
    fr: 'Avertissement',
    zh: '警告',
    he: 'אזהרה'
  },
  areYouSure: {
    en: 'Are you sure you want to delete all App data? This action is irreversible!',
    ru: 'Вы уверены, что хотите удалить все данные приложения? Это действие необратимо!',
    fr: "Êtes-vous sûr de vouloir supprimer toutes les données de l'application? Cette action est irréversible!",
    zh: '您确定要删除所有应用数据吗？此操作无法撤销！',
    he: 'האם אתה בטוח שברצונך למחוק את כל נתוני האפליקציה? פעולה זו אינה הפיכה!'
  },
  cancel: {
    en: 'Cancel',
    ru: 'Отмена',
    fr: 'Annuler',
    zh: '取消',
    he: 'ביטול'
  },
  confirm: {
    en: 'Confirm',
    ru: 'Подтвердить',
    fr: 'Confirmer',
    zh: '确认',
    he: 'אישור'
  }
};

import { crashlytics } from '../lib/crashlytics';

export function AdvancedScreen({
  onNavigate,
  onClearCache
}: {
  onNavigate: (s: Screen, d?: TransitionDirection) => void;
  onClearCache?: () => void;
}) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isRTL = language === 'he';

  const t = (key: string) => {
    return ADVANCED_TRANSLATIONS[key]?.[language] || ADVANCED_TRANSLATIONS[key]?.['en'] || key;
  };

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearedSuccess, setClearedSuccess] = useState(false);
  const [crashTested, setCrashTested] = useState(false);

  const handleTestCrash = async () => {
    await crashlytics.testCrash();
    setCrashTested(true);
    setTimeout(() => setCrashTested(false), 4000);
  };

  const handleClear = () => {
    setClearing(true);
    setTimeout(() => {
      try {
        if (onClearCache) {
          onClearCache();
        } else {
          localStorage.clear();
        }
      } catch (e) {
        console.error("Failed to clear cache:", e);
      }
      setClearing(false);
      setShowConfirmModal(false);
      setClearedSuccess(true);
      setTimeout(() => setClearedSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className={`min-h-screen ${isLight ? 'bg-[#f4f7f4] text-[#0f1811]' : 'bg-[#0a0f0b] text-[#dce5da]'} pb-24`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Top Header */}
      <div className={`sticky top-0 z-30 ${isLight ? 'bg-white/80 border-[#d1dbd2]' : 'bg-[#0f1811]/80 border-[#1a211b]'} backdrop-blur-md border-b px-4 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('settings', 'push_back')}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight ? 'hover:bg-[#e4ede4] text-[#0f1811]' : 'hover:bg-[#1a211b] text-white'
            }`}
          >
            <ArrowLeft size={20} className={isRTL ? 'rotate-180' : ''} />
          </button>
          <div>
            <h1 className="text-lg font-bold">{t('advanced')}</h1>
            <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{t('advancedSubtitle')}</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {/* Cache & Data Section */}
        <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#1a211b]'} space-y-4`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLight ? 'bg-red-100 text-red-600' : 'bg-red-950/40 text-red-400'}`}>
              <Trash2 size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold">{t('dataStorage')}</h2>
              <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>{t('clearCacheDesc')}</p>
            </div>
          </div>

          <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            {t('cacheWarningText')}
          </p>

          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isLight ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-red-600/90 text-white hover:bg-red-600'
            }`}
          >
            <Trash2 size={16} />
            <span>{t('clearAllCache')}</span>
          </button>

          {clearedSuccess && (
            <div className={`p-3 rounded-xl flex items-center gap-2 text-xs font-bold ${
              isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
            }`}>
              <CheckCircle2 size={16} />
              <span>Data cleared successfully.</span>
            </div>
          )}
        </div>

        {/* Firebase Crashlytics Monitoring Section */}
        <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#111812] border-[#1a211b]'} space-y-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLight ? 'bg-emerald-100 text-emerald-600' : 'bg-emerald-950/40 text-emerald-400'}`}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <span>Firebase Crashlytics</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-pulse"></span>
                    Active
                  </span>
                </h2>
                <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>Real-time runtime exception & crash diagnostic pipeline</p>
              </div>
            </div>
          </div>

          <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
            All fatal crashes, uncaught window errors, unhandled promise rejections, and React boundary exceptions are automatically captured and streamed directly to Firebase Crashlytics (KeyCollect), Firebase Analytics, and Firestore <code className="px-1.5 py-0.5 rounded bg-black/20 text-[#2ecc71]">app_crashes</code>.
          </p>

          <button
            type="button"
            onClick={handleTestCrash}
            className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isLight 
                ? 'bg-[#129c47] text-white hover:bg-[#0f823a]' 
                : 'bg-[#2ecc71] text-[#0a110b] hover:bg-[#27ae60]'
            }`}
          >
            <Activity size={16} />
            <span>Test Crashlytics Monitoring</span>
          </button>

          {crashTested && (
            <div className={`p-3 rounded-xl flex items-center gap-2 text-xs font-bold ${
              isLight ? 'bg-[#129c47]/10 text-[#129c47]' : 'bg-[#2ecc71]/10 text-[#2ecc71]'
            }`}>
              <CheckCircle2 size={16} />
              <span>Test crash exception logged and transmitted to Firebase Crashlytics!</span>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div key="advancedscreen-div-l195" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md p-6 rounded-2xl border ${
                isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#111812] border-[#1a211b] text-[#dce5da]'
              } space-y-4 shadow-2xl`}
            >
              <div className="flex items-center gap-3 text-red-500">
                <AlertTriangle size={24} />
                <h3 className="text-base font-bold">{t('warning')}</h3>
              </div>

              <p className="text-xs leading-relaxed">
                {t('areYouSure')}
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    isLight ? 'border-[#d1dbd2] hover:bg-[#f4f7f4]' : 'border-[#1a211b] hover:bg-[#1a211b]'
                  }`}
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={clearing}
                  className="flex-1 py-3 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {clearing ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  <span>{t('confirm')}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="settings" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}
