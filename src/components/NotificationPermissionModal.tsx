import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

interface NotificationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGranted?: () => void;
}

const MODAL_TEXTS: Record<string, { title: string; subtitle: string; desc: string; enableBtn: string; cancelBtn: string; deniedNote: string }> = {
  en: {
    title: "Notification Permission Required",
    subtitle: "Enable push & desktop alerts to receive timely reminders",
    desc: "To ensure you receive live alerts for task reminders, rent payment deadlines, and milestone updates, you must confirm the notification permission request from your device or browser.",
    enableBtn: "Confirm & Enable Notifications",
    cancelBtn: "Continue Without Alerts",
    deniedNote: "If your browser blocked notifications, please tap the lock icon in your address bar to allow notifications for Property Genius."
  },
  he: {
    title: "אישור התראות נדרש",
    subtitle: "אפשר התראות בזמן אמת לקבלת תזכורות משימות ושכירות",
    desc: "כדי להבטיח שתקבל התראות בזמן אמת עבור תזכורות משימות, מועדי תשלום שכירות ועדכוני אבני דרך, יש לאשר את בקשת הרשאת ההתראות מהמכשיר או הדפדפן שלך.",
    enableBtn: "אשר והפעל התראות",
    cancelBtn: "המשך ללא התראות",
    deniedNote: "אם הדפדפן חסם התראות, לחץ על סמל המנעול בשורת הכתובת כדי לאשר התראות עבור Property Genius."
  },
  ru: {
    title: "Требуется разрешение на уведомления",
    subtitle: "Включите push-уведомления для своевременных напоминаний",
    desc: "Чтобы получать оперативные уведомления о задачах, сроках аренды и этапах, необходимо подтвердить разрешение на уведомления в вашем браузере или устройстве.",
    enableBtn: "Подтвердить и включить",
    cancelBtn: "Продолжить без уведомлений",
    deniedNote: "Если браузер заблокировал уведомления, нажмите на значок замка в адресной строке и разрешите отправку уведомлений."
  },
  fr: {
    title: "Autorisation de notification requise",
    subtitle: "Activez les alertes pour recevoir vos rappels à temps",
    desc: "Pour recevoir des alertes en direct pour vos tâches, loyers et jalons, vous devez confirmer la demande d'autorisation de notification sur votre appareil ou navigateur.",
    enableBtn: "Confirmer et activer",
    cancelBtn: "Continuer sans alertes",
    deniedNote: "Si votre navigateur bloque les notifications, cliquez sur l'icône de cadenas dans la barre d'adresse pour les autoriser."
  },
  zh: {
    title: "需要通知权限",
    subtitle: "启用推送提醒以实时接收任务和租金到期通知",
    desc: "为确保您能及时收到任务提醒、租金支付和里程碑更新通知，您必须在设备或浏览器中确认允许通知权限。",
    enableBtn: "确认并开启通知",
    cancelBtn: "不开启继续",
    deniedNote: "如果浏览器阻止了通知，请点击地址栏锁形图标允许 Property Genius 发送通知。"
  },
  ar: {
    title: "مطلوب إذن الإشعارات",
    subtitle: "فعّل التنبيهات الفورية لتلقي التذكيرات في موعدها المحدد",
    desc: "لضمان استلامك لتنبيهات المهام المباشرة ومواعيد استحقاق الإيجارات وتحديثات مراحل المشروع، يرجى تأكيد منح إذن الإشعارات من متصفحك أو جهازك.",
    enableBtn: "تأكيد وتفعيل الإشعارات",
    cancelBtn: "المتابعة بدون تنبيهات",
    deniedNote: "إذا قام متصفحك بحظر الإشعارات، يُرجى النقر على أيقونة القفل في شريط العنوان للسماح بالإشعارات لتطبيق Property Genius."
  }
};

export function NotificationPermissionModal({ isOpen, onClose, onGranted }: NotificationPermissionModalProps) {
  const { language } = useLanguage();
  const text = MODAL_TEXTS[language] || MODAL_TEXTS.en;

  if (!isOpen) return null;

  const handleEnablePermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          if (onGranted) onGranted();
          onClose();
        } else {
          alert(text.deniedNote);
          onClose();
        }
      } catch (e) {
        console.error("Error requesting notification permission:", e);
        onClose();
      }
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <div key="notificationpermissionmodal-div-l83" className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className="bg-[#121a14] border border-[#2ece72]/30 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative overflow-hidden font-sans text-left"
        >
          {/* Subtle Ambient Glow Background */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#2ecc71]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-[#869486] hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>

          {/* Icon Badge */}
          <div className="w-14 h-14 bg-[#2ecc71]/15 border border-[#2ecc71]/30 rounded-2xl flex items-center justify-center text-[#2ece72] mb-5 shadow-inner">
            <Bell size={28} className="animate-bounce" />
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
            {text.title}
          </h3>

          <p className="text-xs font-bold text-[#2ece72] uppercase tracking-wider mb-4">
            {text.subtitle}
          </p>

          <p className="text-sm text-[#bbcbbb] font-medium leading-relaxed mb-6 bg-[#0e1410] border border-[#1a211b] p-4 rounded-xl">
            {text.desc}
          </p>

          <div className="space-y-3">
            <button
              onClick={handleEnablePermission}
              className="w-full bg-[#2ecc71] hover:bg-[#27ae60] text-[#005027] font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-[#2ecc71]/20 active:scale-[0.98]"
            >
              <CheckCircle2 size={18} />
              <span>{text.enableBtn}</span>
            </button>

            <button
              onClick={onClose}
              className="w-full bg-[#1a211b] hover:bg-[#212722] text-[#869486] hover:text-white font-semibold py-3 px-5 rounded-xl transition-all border border-[#3d4a3e]/30 text-xs text-center"
            >
              {text.cancelBtn}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
