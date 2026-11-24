import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Bell, Calendar, Clock, Check, ChevronDown, ChevronRight, 
  Sparkles, AlertCircle, CheckCircle2, DollarSign, User, Building2, 
  Trash2, ShieldCheck, Mail, Send, X, Plus, Info, Smartphone, Volume2, VolumeX,
  HelpCircle, CheckCheck, FileText, MapPin
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth } from '../lib/firebase';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';
import { Screen, TransitionDirection, Property, Tenant, Bill, MilestoneTask, Milestone } from '../types';
import { Navigation } from './LegacyHelpers';
import { CustomDropdown } from './CustomDropdown';
import { getPropertyCurrency } from '../utils/propertyHelpers';
import { generatePerformanceReportPdf } from '../utils/performanceReportGenerator';

function PermissionTooltip({ 
  text, 
  isRTL 
}: { 
  text: string; 
  isRTL: boolean; 
}) {
  const [show, setShow] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        setShow(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-flex items-center ml-1.5 rtl:ml-0 rtl:mr-1.5" ref={tooltipRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShow(!show);
        }}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="text-[#869486] hover:text-[#2ece72] transition-colors p-0.5 rounded-full cursor-pointer focus:outline-none"
        aria-label="Permission details"
      >
        <Info size={14} className="opacity-70 hover:opacity-100" />
      </button>

      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className={`absolute bottom-full mb-2 ${
              isRTL ? 'right-0' : 'left-0'
            } w-64 max-w-xs z-50 bg-[#1a231b] border border-[#2ece72]/30 text-white rounded-xl p-3 shadow-2xl pointer-events-auto backdrop-blur-md`}
          >
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#2ece72] mt-1.5 shrink-0" />
              <p className="text-[11px] leading-relaxed text-[#dce5da] font-medium font-sans">
                {text}
              </p>
            </div>
            <div className={`absolute top-full ${isRTL ? 'right-3' : 'left-3'} -mt-1 border-4 border-transparent border-t-[#1a231b]`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomTimePicker({
  value,
  onChange,
  isRTL
}: {
  value: string;
  onChange: (newValue: string) => void;
  isRTL: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hour, min] = (value || '09:00').split(':');

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        const activeHourEl = document.getElementById(`tp-hour-${hour}`);
        const activeMinEl = document.getElementById(`tp-min-${min}`);
        if (activeHourEl) {
          activeHourEl.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
        if (activeMinEl) {
          activeMinEl.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      }, 50);
    }
  }, [isOpen, hour, min]);

  const hoursList = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutesList = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  const selectHour = (h: string) => {
    onChange(`${h}:${min}`);
  };

  const selectMin = (m: string) => {
    onChange(`${hour}:${m}`);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[#0e150f] border border-[#2ece72]/30 hover:border-[#2ece72]/60 px-4 py-3 rounded-xl text-sm font-bold text-white tracking-wider font-mono flex items-center justify-between focus:outline-none focus:border-[#2ecc71] transition-all cursor-pointer select-none"
      >
        <span>{value || '09:00'}</span>
        <Clock size={16} className="text-[#3d4a3e] group-hover:text-[#2ecc71] transition-all" />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 md:left-auto md:w-72 mt-2 z-50 bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-4 shadow-2xl space-y-3 font-sans">
          <div className="flex justify-between items-center border-b border-[#3d4a3e]/10 pb-2 select-none">
            <span className="text-[10px] font-black text-[#869486] uppercase tracking-widest font-mono">
              {isRTL ? 'בחר שעה (שעות/דקות)' : 'Select Time (HH:MM)'}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[#2ecc71] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {isRTL ? 'אישור' : 'Done'}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2">
            {/* Hours Column */}
            <div className="flex-1 text-center">
              <span className="text-[9px] font-black text-[#869486] uppercase tracking-wider block mb-1.5 font-mono">
                {isRTL ? 'שעה' : 'Hour'}
              </span>
              <div 
                className="h-36 overflow-y-auto border border-[#2ece72]/20 rounded-xl bg-[#0e150f] p-1 flex flex-col gap-1 scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {hoursList.map((h, hIdx) => {
                  const isSelected = h === hour;
                  return (
                    <button
                      id={`tp-hour-${h}`}
                      key={`tp-h-${h}-${hIdx}`}
                      type="button"
                      onClick={() => selectHour(h)}
                      className={`py-1.5 text-xs rounded-lg font-bold font-mono transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#2ecc71] text-[#0e1410] shadow-md shadow-[#2ecc71]/10'
                          : 'text-[#dce5da] hover:bg-[#1a211b]'
                      }`}
                    >
                      {h}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-[#869486] font-extrabold text-lg select-none pt-4">:</div>

            {/* Minutes Column */}
            <div className="flex-1 text-center">
              <span className="text-[9px] font-black text-[#869486] uppercase tracking-wider block mb-1.5 font-mono">
                {isRTL ? 'דקה' : 'Minute'}
              </span>
              <div 
                className="h-36 overflow-y-auto border border-[#2ece72]/20 rounded-xl bg-[#0e150f] p-1 flex flex-col gap-1 scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {minutesList.map((m, mIdx) => {
                  const isSelected = m === min;
                  return (
                    <button
                      id={`tp-min-${m}`}
                      key={`tp-m-${m}-${mIdx}`}
                      type="button"
                      onClick={() => selectMin(m)}
                      className={`py-1.5 text-xs rounded-lg font-bold font-mono transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#2ecc71] text-[#0e1410] shadow-md shadow-[#2ecc71]/10'
                          : 'text-[#dce5da] hover:bg-[#1a211b]'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Notifications Screen ---

export function NotificationsScreen({ 
  onNavigate,
  properties = [],
  tenants = [],
  userProfile
}: { 
  onNavigate: (s: Screen, d: TransitionDirection) => void;
  properties?: Property[];
  tenants?: Tenant[];
  userProfile?: any;
}) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const [isDesktopScreen, setIsDesktopScreen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktopScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [sendingReport, setSendingReport] = useState(false);
  
  const tr: Record<string, Record<string, string>> = {
    en: {
      title: 'Notifications',
      subtitle: 'Control the permissions & alerts used by the application to provide users the best experience',
      general: 'General',
      autopilot: 'Auto pilot',
      autopilotDesc: 'Set recurring time for alerts defined as auto-pilot',
      daily: 'Daily',
      weekly: 'Weekly',
      permissions: 'Permissions',
      localNotifications: 'Local notifications',
      localNotificationsDesc: 'Permission for Local notifications required for In-app alerts',
      location: 'Location',
      locationDesc: "Permission is needed to show your Property's location on map",
      emailAlerts: 'Email alerts',
      emailAlertsDesc: 'Receive newsletters with release updates to your Email',
      microphone: 'Microphone & Voice-to-Text',
      microphoneDesc: 'Permission to talk to PropertyGenius AI assistant using speech-to-text',
      permissionGranted: 'Browser Permission Granted!',
      permissionDenied: 'Browser Permission Denied or Blocked',
      enabled: 'Enabled',
      disabled: 'Disabled font-medium',
      toastSaved: 'Setting updated successfully!',
      reports: 'Reports',
      reportsSubtitle: 'Receive automated financial performance reports of your properties directly to your email inbox',
      reportsToggleLabel: 'Performance Reports',
      reportsToggleDesc: 'Deliver weekly or monthly financial reports of your property portfolio',
      frequencyLabel: 'Report Frequency',
      monthly: 'Monthly',
      dayOfWeekLabel: 'Day of week',
      timeOfDayLabel: 'Time of day',
      sendTestReport: 'Send Sample Report Now',
      generatingReport: 'Compiling & transmitting secure report...',
      reportSentSuccess: 'Success! Performance report sent to your email.'
    },
    he: {
      title: 'התראות ועדכונים',
      subtitle: 'שלוט בהרשאות ובהתראות של האפליקציה כדי לקבל את חוויית השימוש הטובה ביותר',
      general: 'כללי',
      autopilot: 'טייסים אוטומטיים',
      autopilotDesc: 'הגדר את תדירות ההתראות המוגדרות כטייס אוטומטי',
      daily: 'יומי',
      weekly: 'שבועי',
      permissions: 'הרשאות גישה',
      localNotifications: 'התראות מקומיות',
      localNotificationsDesc: 'הרשאה להתראות מקומיות נדרשת לצורך הצגת התראות של האפליקציה במכשיר',
      location: 'שירותי מיקום',
      locationDesc: 'הרשאה נדרשת לצורך הצגת מיקומי הנכסים שלך על גבי המפה',
      emailAlerts: 'עדכונים באימייל',
      emailAlertsDesc: 'קבל ניוזלטרים ועדכוני גרסה ישירות לכתובת האימייל שלך',
      microphone: 'מיקרופון ודיבור לטקסט',
      microphoneDesc: 'הרשאה לדיבור קולי עם עוזר ה-AI של PropertyGenius במקום הקלדה',
      permissionGranted: 'הרשאת דפדפן אושרה בהצלחה!',
      permissionDenied: 'הרשאת דפדפן נדחתה או נחסמה',
      enabled: 'פעיל',
      disabled: 'לא פעיל',
      toastSaved: 'ההגדרה עודכנה בהצלחה!',
      reports: 'דוחות ביצועים',
      reportsSubtitle: 'קבל דוחות פיננסיים תקופתיים על הנכסים שלך ישירות לתיבת המייל',
      reportsToggleLabel: 'דוחות ביצועים פיננסיים',
      reportsToggleDesc: 'קבלת דוחות פיננסיים שבועיים או חודשיים של כל הנכסים',
      frequencyLabel: 'תדירות הדוח',
      monthly: 'חודשי',
      dayOfWeekLabel: 'יום בשבוע',
      timeOfDayLabel: 'שעה ביום',
      sendTestReport: 'שלח דוח לדוגמה עכשיו',
      generatingReport: 'מפיק ושולח דוח מאובטח...',
      reportSentSuccess: 'הצלחה! דוח הביצועים נשלח לאימייל שלך.'
    },
    ru: {
      title: 'Уведомления',
      subtitle: 'Управляйте разрешениями и оповещениями, чтобы обеспечить наилучшую работу приложения',
      general: 'Общие',
      autopilot: 'Автопилот',
      autopilotDesc: 'Настроить регулярное время для оповещений на автопилоте',
      daily: 'Ежедневно',
      weekly: 'Еженедельно',
      permissions: 'Разрешения',
      localNotifications: 'Локальные уведомления',
      localNotificationsDesc: 'Разрешение на локальные уведомления для оповещений в приложении',
      location: 'Геопозиция',
      locationDesc: 'Требуется разрешение для показа местоположения вашей недвижимости на карте',
      emailAlerts: 'Email-оповещения',
      emailAlertsDesc: 'Получать новостную рассылку со свежими обновлениями на ваш Email',
      microphone: 'Микрофон и голосовой ввод',
      microphoneDesc: 'Разрешение для общения с PropertyGenius AI голосом',
      permissionGranted: 'Разрешение браузера получено!',
      permissionDenied: 'Разрешение браузера отклонено или заблокировано',
      enabled: 'Включено',
      disabled: 'Выключено',
      toastSaved: 'Настройки успешно обновлены!'
    },
    fr: {
      title: 'Notifications',
      subtitle: "Contrôlez les autorisations et les alertes de l'application pour offrir la meilleure expérience utilisateur",
      general: 'Général',
      autopilot: 'Pilote automatique',
      autopilotDesc: 'Définir une heure récurrente pour les alertes en pilote automatique',
      daily: 'Quotidien',
      weekly: 'Hebdomadaire',
      permissions: 'Autorisations',
      localNotifications: 'Notifications locales',
      localNotificationsDesc: 'Autorisation pour les notifications locales requise pour les alertes intégrées',
      location: 'Localisation',
      locationDesc: "L'autorisation est requise pour afficher l'emplacement de votre propriété sur la carte",
      emailAlerts: 'Alertes e-mail',
      emailAlertsDesc: 'Recevoir des newsletters avec les mises à jour sur votre e-mail',
      microphone: 'Microphone et saisie vocale',
      microphoneDesc: "Autorisation pour parler à l'assistant IA PropertyGenius",
      permissionGranted: 'Autorisation accordée par le navigateur !',
      permissionDenied: 'Autorisation refusée ou bloquée par le navigateur',
      enabled: 'Activé',
      disabled: 'Désactivé',
      toastSaved: 'Paramètre mis à jour avec succès !'
    },
    zh: {
      title: '通知设置',
      subtitle: '控制应用程序使用的权限和警报，以提供最佳的用户体验',
      general: '常规',
      autopilot: '自动驾驶',
      autopilotDesc: '为定义为自动驾驶的警报设置周期性时间',
      daily: '每日',
      weekly: '每周',
      permissions: '应用权限',
      localNotifications: '本地通知',
      localNotificationsDesc: '应用内警报所需的本地通知权限',
      location: '地理位置',
      locationDesc: '在地图上显示您的资产位置所需的权限',
      emailAlerts: '邮件警报',
      emailAlertsDesc: '在您的电子邮件中接收包含版本更新的信息邮件',
      microphone: '麦克风与语音转文字',
      microphoneDesc: '允许通过语音与 PropertyGenius AI 助手交流',
      permissionGranted: '已获得浏览器权限！',
      permissionDenied: '浏览器权限已被拒绝或阻止',
      enabled: '已启用',
      disabled: '已禁用',
      toastSaved: '设置更新成功！'
    },
    ar: {
      title: 'الإشعارات والتنبيهات',
      subtitle: 'تحكم في الأذونات والتنبيهات لتزويد المستخدمين بأفضل تجربة إدارة عقارية',
      general: 'عام',
      autopilot: 'الطيار الآلي',
      autopilotDesc: 'تعيين فترات التكرار للتنبيهات التلقائية المجدولة',
      daily: 'يومي',
      weekly: 'أسبوعي',
      permissions: 'أذونات الوصول',
      localNotifications: 'الإشعارات المحلية',
      localNotificationsDesc: 'إذن الإشعارات مطلوب لعرض التنبيهات داخل التطبيق',
      location: 'خدمات الموقع',
      locationDesc: 'الإذن مطلوب لعرض موقع عقاراتك على الخريطة التفاعلية',
      emailAlerts: 'تنبيهات البريد الإلكتروني',
      emailAlertsDesc: 'استلام النشرات البريدية وتحديثات الإصدارات على بريدك',
      microphone: 'الميكروفون وتحويل الصوت إلى نص',
      microphoneDesc: 'السماح بالتحدث مع مساعد PropertyGenius الذكي بالصوت',
      permissionGranted: 'تم منح إذن المتصفح بنجاح!',
      permissionDenied: 'تم رفض أو حظر إذن المتصفح',
      enabled: 'مُفعّل',
      disabled: 'معطّل',
      toastSaved: 'تم تحديث الإعدادات بنجاح!',
      reports: 'التقارير المالية',
      reportsSubtitle: 'استلم تقارير أداء دورية لممتلكاتك مباشرة في بريدك الإلكتروني',
      reportsToggleLabel: 'تقارير الأداء الدوري',
      reportsToggleDesc: 'إرسال تقارير مالية أسبوعية أو شهرية لمحفظتك العقارية',
      frequencyLabel: 'تكرار التقرير',
      monthly: 'شهري',
      dayOfWeekLabel: 'يوم الأسبوع',
      timeOfDayLabel: 'وقت التقرير',
      sendTestReport: 'إرسال تقرير تجريبي الآن',
      generatingReport: 'جارٍ إعداد وإرسال تقرير آمن...',
      reportSentSuccess: 'تم بنجاح! تم إرسال تقرير الأداء المالي إلى بريدك الإلكتروني.'
    }
  };

  const currentLang = (language === 'he' || language === 'en' || language === 'ru' || language === 'fr' || language === 'zh' || language === 'ar') ? language : 'en';
  const t = tr[currentLang] || tr.en;

  const [settings, setSettings] = useState(() => {
    try {
      const saved = safeLocalStorageGetItem('property_genius_notifications_settings');
      const loaded = saved ? JSON.parse(saved) : null;
      return {
        autoPilot: loaded?.autoPilot ?? 'daily',
        localNotifications: loaded?.localNotifications ?? true,
        location: loaded?.location ?? true,
        emailAlerts: loaded?.emailAlerts ?? true,
        microphone: loaded?.microphone ?? true,
        reportsEnabled: loaded?.reportsEnabled ?? true,
        reportType: loaded?.reportType ?? 'weekly',
        reportDay: loaded?.reportDay ?? 'Sunday',
        reportTime: loaded?.reportTime ?? '09:00'
      };
    } catch (e) {
      return {
        autoPilot: 'daily',
        localNotifications: true,
        location: true,
        emailAlerts: true,
        microphone: true,
        reportsEnabled: true,
        reportType: 'weekly',
        reportDay: 'Sunday',
        reportTime: '09:00'
      };
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    safeLocalStorageSetItem('property_genius_notifications_settings', JSON.stringify(settings));
  }, [settings]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleAutopilotChange = (val: 'daily' | 'weekly') => {
    setSettings((prev: any) => ({ ...prev, autoPilot: val }));
    triggerToast(`${t.toastSaved}`);
  };

  const handleReportSettingChange = (key: string, val: any) => {
    setSettings((prev: any) => ({ ...prev, [key]: val }));
    triggerToast(`${t.toastSaved}`);
  };

  const toggleLocalNotifications = async () => {
    const nextState = !settings.localNotifications;
    setSettings((prev: any) => ({ ...prev, localNotifications: nextState }));
    
    if (nextState) {
      if ('Notification' in window) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            triggerToast(t.permissionGranted);
          } else {
            triggerToast(t.permissionDenied);
          }
        } catch (err) {
          triggerToast(t.permissionGranted);
        }
      } else {
        triggerToast(t.permissionGranted);
      }
    } else {
      triggerToast(t.toastSaved);
    }
  };

  const toggleLocation = () => {
    const nextState = !settings.location;
    setSettings((prev: any) => ({ ...prev, location: nextState }));

    if (nextState) {
      if ('navigator' in window && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          () => {
            triggerToast(t.permissionGranted);
          },
          () => {
            triggerToast(t.permissionDenied);
          }
        );
      } else {
        triggerToast(t.permissionGranted);
      }
    } else {
      triggerToast(t.toastSaved);
    }
  };

  const toggleEmailAlerts = () => {
    const nextState = !settings.emailAlerts;
    setSettings((prev: any) => ({ ...prev, emailAlerts: nextState }));
    triggerToast(t.toastSaved);
  };

  const toggleMicrophone = async () => {
    const nextState = !settings.microphone;
    setSettings((prev: any) => ({ ...prev, microphone: nextState }));

    if (nextState) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach(track => track.stop());
          triggerToast(t.permissionGranted);
        } catch (e) {
          triggerToast(t.permissionDenied);
        }
      } else {
        triggerToast(t.permissionGranted);
      }
    } else {
      triggerToast(t.toastSaved);
    }
  };

  // Compile calculations for report delivery
  const runReportCompilation = async () => {
    setSendingReport(true);
    try {
      const targetUserEmail = userProfile?.email || auth.currentUser?.email || '';
      const currencySymbol = getPropertyCurrency(properties[0] || null, '$');

      // Generate PDF & compute metrics matching ROI Prediction Report styling
      const { pdfBase64, totalIncome, totalExpenses, netIncome } = generatePerformanceReportPdf({
        reportType: settings.reportType,
        properties,
        tenants,
        userEmail: targetUserEmail,
        currencySymbol
      });

      // Generate Canvas screenshot preview image for email body
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 950;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Warm scholarly canvas background #FAF8F5
        ctx.fillStyle = "#FAF8F5";
        ctx.fillRect(0, 0, 800, 950);

        // Top brand bar
        ctx.fillStyle = "#1a3020";
        ctx.fillRect(40, 40, 720, 90);

        ctx.fillStyle = "#2ecc71";
        ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
        ctx.fillText("PropertyGenius", 65, 82);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
        const repTitle = settings.reportType === 'monthly' ? "MONTHLY PROPERTY PERFORMANCE REPORT" : "WEEKLY PROPERTY PULSE";
        ctx.fillText(repTitle, 65, 108);

        // Stats card container
        ctx.fillStyle = "#F1EDE4";
        ctx.strokeStyle = "#DCD7CD";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const rRect = (ctx as any).roundRect || (ctx as any).roundedRect;
        if (typeof rRect === 'function') {
          rRect.call(ctx, 40, 150, 720, 130, 12);
        } else {
          ctx.rect(40, 150, 720, 130);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#6d7574";
        ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
        ctx.fillText("TOTAL REVENUE", 70, 185);
        ctx.fillText("TOTAL EXPENSES", 320, 185);
        ctx.fillText("NET PROFIT / INCOME", 560, 185);

        ctx.fillStyle = "#27ae60";
        ctx.font = "800 24px system-ui, -apple-system, sans-serif";
        ctx.fillText(`${currencySymbol}${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 70, 225);

        ctx.fillStyle = "#d86b77";
        ctx.fillText(`${currencySymbol}${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 320, 225);

        ctx.fillStyle = netIncome >= 0 ? "#27ae60" : "#d86b77";
        ctx.fillText(`${currencySymbol}${netIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, 560, 225);

        // Property phase overview
        let cy = 310;
        ctx.fillStyle = "#1a3020";
        ctx.font = "bold 18px system-ui, -apple-system, sans-serif";
        ctx.fillText("Portfolio Properties Overview", 40, cy);

        cy += 20;

        if (properties.length === 0) {
          ctx.fillStyle = "#F1EDE4";
          ctx.beginPath();
          if (typeof rRect === 'function') {
            rRect.call(ctx, 40, cy, 720, 100, 10);
          } else {
            ctx.rect(40, cy, 720, 100);
          }
          ctx.fill();
          ctx.fillStyle = "#6d7574";
          ctx.font = "italic 13px system-ui, -apple-system, sans-serif";
          ctx.fillText("No active properties registered yet. Create your first property in PropertyGenius.", 65, cy + 55);
        } else {
          properties.slice(0, 3).forEach((prop, idx) => {
            ctx.fillStyle = "#F1EDE4";
            ctx.strokeStyle = "#DCD7CD";
            ctx.lineWidth = 1;
            ctx.beginPath();
            if (typeof rRect === 'function') {
              rRect.call(ctx, 40, cy, 720, 140, 10);
            } else {
              ctx.rect(40, cy, 720, 140);
            }
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#1a3020";
            ctx.font = "bold 16px system-ui, -apple-system, sans-serif";
            ctx.fillText(`${idx + 1}. ${prop.name}`, 65, cy + 35);

            const phase = (prop.status || 'PLANNING').toUpperCase();
            ctx.fillStyle = phase.includes('WORK') ? "#f39c12" : phase.includes('READY') ? "#27ae60" : "#8e44ad";
            ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
            ctx.fillText(`PHASE: ${phase}`, 65, cy + 62);

            ctx.fillStyle = "#6d7574";
            ctx.font = "500 11px system-ui, -apple-system, sans-serif";
            ctx.fillText(`Address: ${prop.address || 'Address on file'}`, 240, cy + 62);

            const pending = (prop.tasks || []).filter(t => !t.completed);
            ctx.fillStyle = "#1a3020";
            ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
            ctx.fillText(`Active Tasks / Milestones: ${pending.length} items`, 65, cy + 98);

            cy += 160;
          });
        }

        ctx.fillStyle = "#869486";
        ctx.font = "bold 9px system-ui, -apple-system, sans-serif";
        ctx.fillText("CONFIDENTIAL PROPERTYGENIUS ASSET MANAGEMENT REPORT • DELIVERED VIA SECURE TLS", 40, 915);
      }

      const imageBase64 = canvas.toDataURL("image/png").split(",")[1];

      // Send to backend report dispatcher
      const response = await fetch('/api/send-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: targetUserEmail,
          reportType: settings.reportType,
          pdfBase64,
          imageBase64,
          totalIncome,
          totalExpenses,
          netIncome
        })
      });

      const result = await response.json();
      if (result.success) {
        triggerToast(t.reportSentSuccess);

        const repName = settings.reportType === 'monthly' ? (language === 'he' ? 'חודשי' : 'Monthly') : (language === 'he' ? 'שבועי' : 'Weekly');
        const alertTitle = language === 'he' ? 'דוח ביצועים מוכן' : 'Performance Report Ready';
        const alertMessage = language === 'he'
          ? `דוח הביצועים ה${repName} שלך הופק ונשלח בהצלחה לתיבת המייל שלך.`
          : `Your ${settings.reportType === 'monthly' ? 'Monthly' : 'Weekly'} Property Performance Report is ready in your inbox waiting for you.`;

        // Trigger in-app notification alert
        if (typeof (window as any).triggerGlobalAlert === 'function') {
          (window as any).triggerGlobalAlert({
            id: `report_${Date.now()}`,
            title: alertTitle,
            message: alertMessage,
            propertyName: "Performance Report",
            itemType: "report"
          });
        }

        // Trigger browser system notification
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(alertTitle, {
              body: alertMessage,
              icon: '/favicon.ico'
            });
          } catch (notifErr) {
            console.warn("Could not fire standard browser Notification:", notifErr);
          }
        }

        // Play alert voice & bip sound
        if (typeof (window as any).playReminderVoice === 'function') {
          (window as any).playReminderVoice('default', { title: alertTitle, message: alertMessage });
        }
        if (typeof (window as any).playBipSound === 'function') {
          (window as any).playBipSound();
        }
      } else {
        triggerToast("Failed to deliver report email.");
      }
    } catch (e: any) {
      console.error(e);
      triggerToast("Error: " + e.message);
    } finally {
      setSendingReport(false);
    }
  };

  const isRTL = language === 'he' || language === 'ar';
  
  if (isDesktopScreen) {
    return (
      <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar text-white pl-0 lg:pl-[2px]" `}style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
        {/* Custom Header Bar */}
        <header className={`fixed top-0 left-0 lg:left-80 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90 border-b border-[#3d4a3e]/10'} flex items-center justify-between px-8 z-50 border-b border-[#3d4a3e]/10`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate('settings', 'push_back')}
              className={`${isLight ? 'text-[#4a5a4c] hover:text-[#129c47] hover:bg-[#eaf3eb]' : 'text-[#869486] hover:text-[#2ece72] hover:bg-[#111813]'} p-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center"
`}              title="Back to Settings"
            >
              <ArrowLeft size={20} className={isRTL ? 'rotate-180' : ''} />
            </button>
            <div className="flex flex-col items-start">
              <h1 className="text-xl font-bold text-[#2ece72] tracking-tight">{t.title}</h1>
              <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">{t.subtitle}</span>
            </div>
          </div>
        </header>

        <main className="mt-28 px-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left side: Performance Reports */}
            <div className="lg:col-span-7 space-y-8">
              {/* Performance Reports */}
              <section className="bg-[#121a14] rounded-[2rem] p-8 border border-[#2ece72]/30 shadow-2xl space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-white tracking-tight">{t.reportsToggleLabel}</h2>
                    <p className="text-xs text-[#869486] mt-1 leading-relaxed">
                      {t.reportsSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReportSettingChange('reportsEnabled', !settings.reportsEnabled)}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center shrink-0 ${
                      settings.reportsEnabled ? 'bg-[#2ece72]' : 'bg-[#212722]'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                      settings.reportsEnabled ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {settings.reportsEnabled && (
                  <div className="space-y-6 pt-6 border-t border-[#3d4a3e]/10 animate-fade-in">
                    {/* Weekly vs Monthly selection */}
                    <div>
                      <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                        {t.frequencyLabel}
                      </label>
                      <div className="bg-[#0e150f] p-1.5 rounded-xl border border-[#2ece72]/20 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReportSettingChange('reportType', 'weekly')}
                          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            settings.reportType === 'weekly'
                              ? 'bg-[#2ece72] text-[#0e150f] shadow-md'
                              : 'text-[#dce5da] hover:bg-[#1a211b]'
                          }`}
                        >
                          {t.weekly}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportSettingChange('reportType', 'monthly')}
                          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            settings.reportType === 'monthly'
                              ? 'bg-[#2ece72] text-[#0e1410] shadow-md'
                              : 'text-[#dce5da] hover:bg-[#1a211b]'
                          }`}
                        >
                          {t.monthly}
                        </button>
                      </div>
                    </div>

                    {/* Day of week selection */}
                    {(settings.reportType === 'weekly' || settings.reportType === 'monthly') && (
                      <div>
                        <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                          {settings.reportType === 'monthly' ? (
                            language === 'he' ? 'יום בשבוע (המופע הראשון בחודש)' : 'Day of week (First occurrence of the month)'
                          ) : (
                            t.dayOfWeekLabel
                          )}
                        </label>
                        <CustomDropdown
                          value={settings.reportDay || 'Sunday'}
                          onChange={(val) => handleReportSettingChange('reportDay', val)}
                          placeholder={settings.reportDay || 'Sunday'}
                          inputBg="bg-[#0e150f] border-[#2ece72]/30"
                          options={[
                            { value: 'Sunday', label: language === 'he' ? 'יום ראשון' : 'Sunday' },
                            { value: 'Monday', label: language === 'he' ? 'יום שני' : 'Monday' },
                            { value: 'Tuesday', label: language === 'he' ? 'יום שלישי' : 'Tuesday' },
                            { value: 'Wednesday', label: language === 'he' ? 'יום רביעי' : 'Wednesday' },
                            { value: 'Thursday', label: language === 'he' ? 'יום חמישי' : 'Thursday' },
                            { value: 'Friday', label: language === 'he' ? 'יום שישי' : 'Friday' },
                            { value: 'Saturday', label: language === 'he' ? 'יום שבת' : 'Saturday' }
                          ]}
                          optionClass="text-left rtl:text-right"
                        />
                        {settings.reportType === 'monthly' && (
                          <span className="text-[10px] font-medium text-[#2ece72]/80 block mt-2 select-none font-mono">
                            {language === 'he' 
                              ? `* הדוח יישלח ביום ${
                                  {
                                    Sunday: 'ראשון',
                                    Monday: 'שני',
                                    Tuesday: 'שלישי',
                                    Wednesday: 'רביעי',
                                    Thursday: 'חמישי',
                                    Friday: 'שישי',
                                    Saturday: 'שבת'
                                  }[settings.reportDay || 'Sunday'] || 'ראשון'
                                } הראשון של כל חודש`
                              : `* Report triggers on the first ${settings.reportDay || 'Sunday'} of each month.`}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Time of the day pickers */}
                    <div>
                      <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                        {t.timeOfDayLabel}
                      </label>
                      <CustomTimePicker
                        value={settings.reportTime || '09:00'}
                        onChange={(val) => handleReportSettingChange('reportTime', val)}
                        isRTL={isRTL}
                      />
                    </div>

                    {/* Compile test report immediate */}
                    <button
                      type="button"
                      disabled={sendingReport}
                      onClick={runReportCompilation}
                      className="w-full bg-gradient-to-r from-[#2ece72] to-[#27ae60] hover:from-[#2ece72] hover:to-[#2ece72] text-[#0e1410] disabled:opacity-50 disabled:cursor-not-allowed font-extrabold text-xs py-4 rounded-xl transition-all shadow-lg shadow-[#2ece72]/15 active:scale-[0.98] mt-3 flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                    >
                      {sendingReport ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-[#0e1410] border-t-transparent rounded-full animate-spin"></div>
                          <span>{t.generatingReport}</span>
                        </>
                      ) : (
                        <span>{t.sendTestReport}</span>
                      )}
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* Right side: Permissions */}
            <div className="lg:col-span-5">
              <section className="bg-[#121a14] rounded-[2rem] p-8 border border-[#2ece72]/30 shadow-2xl space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white tracking-tight">{t.permissions}</h2>
                  <p className="text-xs text-[#869486] mt-1 leading-relaxed">
                    Allow Property Genius system features to operate safely
                  </p>
                </div>

                <div className="space-y-6 divide-y divide-[#3d4a3e]/15">
                  {/* Row 1: Local Notifications */}
                  <div className="pt-0 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <h4 className="font-bold text-white text-base leading-snug">{t.localNotifications}</h4>
                        <PermissionTooltip
                          isRTL={isRTL}
                          text={
                            isRTL
                              ? 'הרשאה זו מאפשרת לאפליקציה לשלוח התראות דחופות על תשלומים, משימות דחופות, מועדי אבני דרך והפקת דוחות ביצועים גם כשהכרטיסייה לא פתוחה.'
                              : 'Enables push alerts for milestone deadlines, scheduled tasks, rent payment dates, and performance report readiness even when working in other tabs.'
                          }
                        />
                      </div>
                      <p className="text-xs text-[#869486] leading-relaxed pr-2">{t.localNotificationsDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleLocalNotifications}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center shrink-0 ${
                        settings.localNotifications ? 'bg-[#2ece72]' : 'bg-[#212722]'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                        settings.localNotifications ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Row 2: Location */}
                  <div className="pt-6 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <h4 className="font-bold text-white text-base leading-snug">{t.location}</h4>
                        <PermissionTooltip
                          isRTL={isRTL}
                          text={
                            isRTL
                              ? 'מאפשר הצגת מיקום הנכסים שלך על גבי המפה האינטראקטיבית וחישוב נתונים שכונתיים מקומיים.'
                              : 'Allows PropertyGenius to display accurate property coordinates on the interactive dashboard map and pinpoint neighborhood data.'
                          }
                        />
                      </div>
                      <p className="text-xs text-[#869486] leading-relaxed pr-2">{t.locationDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleLocation}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center shrink-0 ${
                        settings.location ? 'bg-[#2ece72]' : 'bg-[#212722]'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                        settings.location ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Row 3: Email newsletter */}
                  <div className="pt-6 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <h4 className="font-bold text-white text-base leading-snug">{t.emailAlerts}</h4>
                        <PermissionTooltip
                          isRTL={isRTL}
                          text={
                            isRTL
                              ? 'מאפשר שליחת עדכונים קריטיים, תזכורות שכר דירה ודוחות ביצועים תקופתיים בפורמט PDF ישירות למייל שלך.'
                              : 'Authorizes PropertyGenius to deliver critical payment reminders, scheduled PDF performance reports, and portfolio updates directly to your mailbox.'
                          }
                        />
                      </div>
                      <p className="text-xs text-[#869486] leading-relaxed pr-2">{t.emailAlertsDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleEmailAlerts}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center shrink-0 ${
                        settings.emailAlerts ? 'bg-[#2ece72]' : 'bg-[#212722]'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                        settings.emailAlerts ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Row 4: Microphone / Voice-to-Text */}
                  <div className="pt-6 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <h4 className="font-bold text-white text-base leading-snug">{t.microphone}</h4>
                        <PermissionTooltip
                          isRTL={isRTL}
                          text={
                            isRTL
                              ? 'מאפשר שיחה קולית ודיבור ישיר עם עוזר ה-AI של PropertyGenius להזנת משימות, שאילת שאלות וניתוח נכסים.'
                              : 'Allows interactive voice commands and speech-to-text directly in the PropertyGenius AI assistant.'
                          }
                        />
                      </div>
                      <p className="text-xs text-[#869486] leading-relaxed pr-2">{t.microphoneDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleMicrophone}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 cursor-pointer focus:outline-none flex items-center shrink-0 ${
                        settings.microphone ? 'bg-[#2ece72]' : 'bg-[#212722]'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transition-transform duration-200 transform ${
                        settings.microphone ? (isRTL ? '-translate-x-[21px]' : 'translate-x-[21px]') : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>

        {/* Toast alerts */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="dt-notif-toast"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 flex justify-center pointer-events-none"
            >
              <div className="bg-[#1a211b] border border-[#2ece72]/40 text-[#2ece72] font-bold text-xs px-6 py-4 rounded-xl shadow-2xl flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2ece72] animate-ping" />
                <span>{toastMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto ${isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0e150f] text-white'} pb-32 no-scrollbar" `}style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      <header className={`fixed top-0 left-0 right-0 h-20 backdrop-blur-md ${isLight ? 'bg-white/90 border-b border-[#d1dbd2]' : 'bg-[#0e150f]/90'} flex items-center justify-center px-6 z-40`}>
        <button 
          onClick={() => onNavigate('settings', 'push_back')}
          className={`absolute ${isRTL ? 'right-6' : 'left-6'} p-2 text-[#2ECC71] hover:bg-[#1a211b] rounded-full transition-colors active:scale-95`}
        >
          <ArrowLeft size={28} className={isRTL ? 'rotate-180' : ''} />
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-xl font-bold text-white tracking-tight">{t.title}</h1>
          <span className="text-[#869486] text-[10px] font-semibold uppercase tracking-widest">ALERTS</span>
        </div>
      </header>

      <main className="mt-24 px-5 max-w-lg mx-auto space-y-6">
        {/* Subtitle Description */}
        <p className="text-center text-[#869486] text-sm leading-relaxed max-w-sm mx-auto">
          {t.subtitle}
        </p>

        {/* Section 1: Reports */}
        <div className="space-y-3">
          <h2 className="text-xs font-black text-[#2ecc71] uppercase tracking-widest ml-1 font-mono">
            {t.reports}
          </h2>

          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 space-y-5 shadow-xl">
            {/* Reports Toggle Button */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-white text-base leading-snug">
                  {t.reportsToggleLabel}
                </h3>
                <p className="text-xs text-[#869486] leading-relaxed pr-3 font-medium">
                  {t.reportsToggleDesc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleReportSettingChange('reportsEnabled', !settings.reportsEnabled)}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center shrink-0 ${
                  settings.reportsEnabled ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.reportsEnabled ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                }`} />
              </button>
            </div>

            {settings.reportsEnabled && (
              <div className="space-y-4 pt-3 border-t border-[#3d4a3e]/10">
                {/* Weekly vs Monthly selector pills */}
                <div>
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                    {t.frequencyLabel}
                  </label>
                  <div className="bg-[#0e150f] p-1 rounded-xl border border-[#2ece72]/20 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleReportSettingChange('reportType', 'weekly')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        settings.reportType === 'weekly'
                          ? 'bg-[#2ecc71] text-[#0e150f] shadow-md'
                          : 'text-[#dce5da] hover:bg-[#1a211b]'
                      }`}
                    >
                      {t.weekly}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportSettingChange('reportType', 'monthly')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        settings.reportType === 'monthly'
                          ? 'bg-[#2ecc71] text-[#0e1410] shadow-md'
                          : 'text-[#dce5da] hover:bg-[#1a211b]'
                      }`}
                    >
                      {t.monthly}
                    </button>
                  </div>
                </div>

                {/* Day of the Week (For Weekly or Monthly Selection) */}
                {(settings.reportType === 'weekly' || settings.reportType === 'monthly') && (
                  <div>
                    <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                      {settings.reportType === 'monthly' ? (
                        language === 'he' ? 'יום בשבוע (המופע הראשון בחודש)' : 'Day of week (First occurrence of the month)'
                      ) : (
                        t.dayOfWeekLabel
                      )}
                    </label>
                    <CustomDropdown
                      value={settings.reportDay || 'Sunday'}
                      onChange={(val) => handleReportSettingChange('reportDay', val)}
                      placeholder={settings.reportDay || 'Sunday'}
                      inputBg="bg-[#0e150f] border-[#2ece72]/30"
                      options={[
                        { value: 'Sunday', label: language === 'he' ? 'יום ראשון' : 'Sunday' },
                        { value: 'Monday', label: language === 'he' ? 'יום שני' : 'Monday' },
                        { value: 'Tuesday', label: language === 'he' ? 'יום שלישי' : 'Tuesday' },
                        { value: 'Wednesday', label: language === 'he' ? 'יום רביעי' : 'Wednesday' },
                        { value: 'Thursday', label: language === 'he' ? 'יום חמישי' : 'Thursday' },
                        { value: 'Friday', label: language === 'he' ? 'יום שישי' : 'Friday' },
                        { value: 'Saturday', label: language === 'he' ? 'יום שבת' : 'Saturday' }
                      ]}
                      optionClass="text-left rtl:text-right"
                    />
                    {/* Extra context description badge for monthly */}
                    {settings.reportType === 'monthly' && (
                      <span className="text-[10px] font-medium text-[#2ece72]/80 block mt-1.5 ml-1 select-none font-mono">
                        {language === 'he' 
                          ? `* הדוח יישלח ביום ${
                              {
                                Sunday: 'ראשון',
                                Monday: 'שני',
                                Tuesday: 'שלישי',
                                Wednesday: 'רביעי',
                                Thursday: 'חמישי',
                                Friday: 'שישי',
                                Saturday: 'שבת'
                              }[settings.reportDay || 'Sunday'] || 'ראשון'
                            } הראשון של כל חודש`
                          : `* Report triggers on the first ${settings.reportDay || 'Sunday'} of each month.`}
                      </span>
                    )}
                  </div>
                )}

                {/* Time of the Day picker (local time device is using) */}
                <div>
                  <label className="text-[10px] font-black text-[#869486] uppercase tracking-widest block mb-2 font-mono">
                    {t.timeOfDayLabel}
                  </label>
                  <CustomTimePicker
                    value={settings.reportTime || '09:00'}
                    onChange={(val) => handleReportSettingChange('reportTime', val)}
                    isRTL={isRTL}
                  />
                </div>

                {/* Submit Immediate Test Report Button */}
                <button
                  type="button"
                  disabled={sendingReport}
                  onClick={runReportCompilation}
                  className="w-full bg-gradient-to-r from-[#2ecc71] to-[#27ae60] hover:from-[#2ecc71] hover:to-[#2ecc71] text-[#0e1410] disabled:opacity-50 disabled:cursor-not-allowed font-extrabold text-xs py-3.5 rounded-xl transition-all shadow-lg shadow-[#2ece72]/15 active:scale-[0.98] mt-3 flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                >
                  {sendingReport ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-[#0e1410] border-t-transparent rounded-full animate-spin"></div>
                      <span>{t.generatingReport}</span>
                    </>
                  ) : (
                    <span>{t.sendTestReport}</span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Permissions */}
        <div className="space-y-3">
          <h2 className="text-xs font-black text-[#2ecc71] uppercase tracking-widest ml-1">
            {t.permissions}
          </h2>

          <div className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 shadow-xl divide-y divide-[#3d4a3e]/10">
            {/* Row 1: Local Notifications */}
            <div className="pb-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center">
                  <h4 className="font-bold text-white text-base leading-snug">{t.localNotifications}</h4>
                  <PermissionTooltip
                    isRTL={isRTL}
                    text={
                      isRTL
                        ? 'הרשאה זו מאפשרת לאפליקציה לשלוח התראות דחופות על תשלומים, משימות דחופות, מועדי אבני דרך והפקת דוחות ביצועים גם כשהכרטיסייה לא פתוחה.'
                        : 'Enables push alerts for milestone deadlines, scheduled tasks, rent payment dates, and performance report readiness even when working in other tabs.'
                    }
                  />
                </div>
                <p className="text-xs text-[#869486] leading-relaxed max-w-xs">{t.localNotificationsDesc}</p>
              </div>
              
              <button
                type="button"
                onClick={toggleLocalNotifications}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center shrink-0 ${
                  settings.localNotifications ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.localNotifications ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Row 2: Location */}
            <div className="py-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center">
                  <h4 className="font-bold text-white text-base leading-snug">{t.location}</h4>
                  <PermissionTooltip
                    isRTL={isRTL}
                    text={
                      isRTL
                        ? 'מאפשר הצגת מיקום הנכסים שלך על גבי המפה האינטראקטיבית וחישוב נתונים שכונתיים מקומיים.'
                        : 'Allows PropertyGenius to display accurate property coordinates on the interactive dashboard map and pinpoint neighborhood data.'
                    }
                  />
                </div>
                <p className="text-xs text-[#869486] leading-relaxed max-w-xs">{t.locationDesc}</p>
              </div>
              
              <button
                type="button"
                onClick={toggleLocation}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center shrink-0 ${
                  settings.location ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.location ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Row 3: Email Alerts */}
            <div className="pt-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center">
                  <h4 className="font-bold text-white text-base leading-snug">{t.emailAlerts}</h4>
                  <PermissionTooltip
                    isRTL={isRTL}
                    text={
                      isRTL
                        ? 'מאפשר שליחת עדכונים קריטיים, תזכורות שכר דירה ודוחות ביצועים תקופתיים בפורמט PDF ישירות למייל שלך.'
                        : 'Authorizes PropertyGenius to deliver critical payment reminders, scheduled PDF performance reports, and portfolio updates directly to your mailbox.'
                    }
                  />
                </div>
                <p className="text-xs text-[#869486] leading-relaxed max-w-xs">{t.emailAlertsDesc}</p>
              </div>
              
              <button
                type="button"
                onClick={toggleEmailAlerts}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center shrink-0 ${
                  settings.emailAlerts ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.emailAlerts ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Row 4: Microphone & Voice-to-Text */}
            <div className="pt-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center">
                  <h4 className="font-bold text-white text-base leading-snug">{t.microphone}</h4>
                  <PermissionTooltip
                    isRTL={isRTL}
                    text={
                      isRTL
                        ? 'מאפשר שיחה קולית ודיבור ישיר עם עוזר ה-AI של PropertyGenius להזנת משימות, שאילת שאלות וניתוח נכסים.'
                        : 'Allows interactive voice commands and speech-to-text directly in the PropertyGenius AI assistant.'
                    }
                  />
                </div>
                <p className="text-xs text-[#869486] leading-relaxed max-w-xs">{t.microphoneDesc}</p>
              </div>
              
              <button
                type="button"
                onClick={toggleMicrophone}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 outline-none flex items-center shrink-0 ${
                  settings.microphone ? 'bg-[#2ecc71]' : 'bg-[#3d4a3e]/40'
                }`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                  settings.microphone ? (isRTL ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Micro interaction Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="mob-notif-toast"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed bottom-28 left-6 right-6 z-50 flex justify-center pointer-events-none"
          >
            <div className="bg-[#1a211b] border border-[#2ecc71]/40 text-[#2ecc71] font-bold text-xs px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-ping" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 w-full z-30 lg:hidden">
        <Navigation active="none" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}

