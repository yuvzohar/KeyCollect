import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, ArrowRight, MessageSquare, Send, CheckCircle2, AlertCircle, HelpCircle, 
  ExternalLink, Mail, Phone, Clock, ChevronDown, ChevronUp, Sparkles, BookOpen,
  FileText, Shield, LifeBuoy, ThumbsUp, Compass, Check, X, Database, ChevronRight, 
  Star, MessagesSquare, Video, AtSign, Search, Copy, CheckCheck, User
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { safeLocalStorageGetItem, safeLocalStorageSetItem } from '../lib/storage';
import { Screen, TransitionDirection, UserProfile } from '../types';
import { Navigation } from './LegacyHelpers';
import { CustomDropdown } from './CustomDropdown';
import { VideoTutorialModal } from './VideoTutorialModal';
import { CrossPromotionCard } from './CrossPromotionCard';

const SUPPORT_KEYS: Record<string, Record<string, string>> = {
  backToSuite: {
    en: 'BACK TO SUITE',
    he: 'חזרה לניהול',
    ru: 'ВЕРНУТЬСЯ',
    fr: 'RETOUR AU SUITE',
    zh: '返回套件',
    ar: 'العودة إلى الإدارة'
  },
  supportCenter: {
    en: 'Support Center',
    he: 'מרכז תמיכה',
    ru: 'Центр поддержки',
    fr: "Centre d'assistance",
    zh: '支持中心',
    ar: 'مركز الدعم الفني'
  },
  supportCenterDesc: {
    en: 'Submit your support requests, share feedback, and explore our knowledge resources to maximize your efficiency.',
    he: 'שלח בקשות תמיכה, שתף משוב וחקור את משאבי הידע שלנו כדי למקסם את היעילות.',
    ru: 'Отправляйте запросы на поддержку, оставляйте отзывы и изучайте ресурсы знаний для повышения эффективности.',
    fr: "Envoyez vos demandes d'assistance, partagez vos commentaires et explorez nos ressources pour maximiser votre efficacité.",
    zh: '提交您的支持请求，分享反馈并探索我们的知识资源，以最大限度地提效。',
    ar: 'أرسل طلبات الدعم، وشارك ملاحظاتك واقتراحاتك، واستكشف مصادر المعرفة لتحقيق أقصى استفادة.'
  },
  liveSupport: {
    en: 'LIVE SUPPORT',
    he: 'תמיכה חיה',
    ru: 'ЖИВАЯ ПОДДЕРЖКА',
    fr: 'ASSISTANCE EN DIRECT',
    zh: '实时在线支持',
    ar: 'الدعم المباشر'
  },
  agentOnline: {
    en: 'Agent Online',
    he: 'נציג מחובר',
    ru: 'Агент в сети',
    fr: 'Agent en ligne',
    zh: '客服在线',
    ar: 'الممثل متصل الآن'
  },
  feedback: {
    en: 'Feedback',
    he: 'משוב',
    ru: 'Обратная связь',
    fr: 'Commentaires',
    zh: '意见反馈',
    ar: 'إرسال ملاحظات أو بلاغ'
  },
  feedbackDesc: {
    en: "We'd like to know what you think! Please share your feedback (feature requests, issues, etc..)",
    he: "נשמח לדעת מה דעתך! אנא שתף אותנו במשוב שלך (בקשת תכונות, בעיות וכו')",
    ru: 'Нам важно ваше мнение! Поделитесь отзывом (пожелания к функциям, проблемы и т.д.)',
    fr: 'Votre avis nous intéresse ! Partagez vos commentaires (demandes de fonctionnalités, bogues, etc.)',
    zh: '我们想知道您的想法！请分享您的反馈（功能请求、问题等）',
    ar: 'يسعدنا دائماً معرفة رأيك! شاركنا أفكارك (طلب ميزة جديدة، مشكلة فنية، إلخ)'
  },
  subject: {
    en: 'Subject',
    he: 'נושא',
    ru: 'Тема',
    fr: 'Sujet',
    zh: '主题',
    ar: 'الموضوع'
  },
  subjectPlaceholder: {
    en: 'Brief summary of your request',
    he: 'תקציר הפנייה שלך',
    ru: 'Краткое описание вашего запроса',
    fr: 'Bref résumé de votre demande',
    zh: '您请求的简短摘要',
    ar: 'ملخص موجز لطلبك'
  },
  category: {
    en: 'Category',
    he: 'קטגוריה',
    ru: 'Категория',
    fr: 'Catégorie',
    zh: '类别',
    ar: 'التصنيف'
  },
  featureRequest: {
    en: 'Feature request',
    he: 'בקשת תכונה חדשה',
    ru: 'Пожелание к функциям',
    fr: 'Demande de fonctionnalité',
    zh: '功能请求',
    ar: 'طلب ميزة جديدة'
  },
  bugReport: {
    en: 'Issue / Bug',
    he: 'דיווח על תקלה',
    ru: 'Ошибка / Баг',
    fr: 'Problème / Bogue',
    zh: '问题/缺陷',
    ar: 'إبلاغ عن عطل / مشكلة'
  },
  billingQuestion: {
    en: 'Billing & Subscription',
    he: 'חיובים ומנוי',
    ru: 'Биллинг и подписка',
    fr: 'Facturation et abonnement',
    zh: '账单与订阅',
    ar: 'الفواتير والاشتراكات'
  },
  generalFeedback: {
    en: 'General feedback',
    he: 'משוב כללי',
    ru: 'Общий отзыв',
    fr: 'Commentaire général',
    zh: '通用反馈',
    ar: 'ملاحظات عامة'
  },
  other: {
    en: 'Other',
    he: 'אחר',
    ru: 'Другое',
    fr: 'Autre',
    zh: '其他',
    ar: 'أخرى'
  },
  detailedDescription: {
    en: 'Detailed Description',
    he: 'תיאור מפורט',
    ru: 'Подробное описание',
    fr: 'Description détaillée',
    zh: '详细描述',
    ar: 'الوصف التفصيلي'
  },
  descriptionPlaceholder: {
    en: 'Describe your thoughts or the issue in detail...',
    he: 'תאר את הפנייה או הרעיון שלך לפרטים...',
    ru: 'Опишите свои мысли или проблему подробно...',
    fr: 'Décrivez vos pensées ou le problème en détail...',
    zh: '详细描述您的想法或遇到的问题...',
    ar: 'صف فكرتك أو المشكلة بالتفصيل...'
  },
  sendFeedback: {
    en: 'SEND FEEDBACK',
    he: 'שלח משוב',
    ru: 'ОТПРАВИТЬ ОТЗЫВ',
    fr: 'ENVOYER LE COMMENTAIRE',
    zh: '发送反馈',
    ar: 'إرسال الملاحظات'
  },
  sending: {
    en: 'SENDING...',
    he: 'שולח...',
    ru: 'ОТПРАВКА...',
    fr: 'ENVOI...',
    zh: '正在发送...',
    ar: 'جارٍ الإرسال...'
  },
  feedbackSuccess: {
    en: 'Feedback Sent Successfully!',
    he: 'המשוב נשלח בהצלחה!',
    ru: 'Отзыв успешно отправлен!',
    fr: 'Commentaire envoyé avec succès !',
    zh: '反馈发送成功！',
    ar: 'تم إرسال الملاحظات بنجاح!'
  },
  feedbackSuccessDesc: {
    en: 'Thank you for helping us improve Property Genius. We review every submission.',
    he: 'תודה על תרומתך לשיפור האפליקציה. אנו קוראים כל פנייה בעיון.',
    ru: 'Спасибо за помощь в улучшении Property Genius. Мы просматриваем каждую заявку.',
    fr: 'Merci de nous aider à améliorer Property Genius. Nous examinons chaque message.',
    zh: '感谢您帮助我们改进 Property Genius。我们会认真审阅每条反馈。',
    ar: 'شكراً لمساعدتنا في تحسين Property Genius. نحن نراجع كل طلب باهتمام.'
  },
  submitAnother: {
    en: 'Submit Another Feedback',
    he: 'שלח משוב נוסף',
    ru: 'Отправить еще один отзыв',
    fr: 'Envoyer un autre commentaire',
    zh: '提交另一个反馈',
    ar: 'إرسال ملاحظة أخرى'
  },
  onboardingTitle: {
    en: 'Interactive Onboarding Tour',
    he: 'סיור מודרך אינטראקטיבי',
    ru: 'Интерактивный тур',
    fr: 'Visite guidée interactive',
    zh: '交互式引导流程',
    ar: 'جولة تعريفية تفاعلية'
  },
  onboardingDesc: {
    en: 'Take a quick guided walkthrough of the main features and workflow of Property Genius.',
    he: 'קבלו סיור קצר על התכונות והאפשרויות המובילות ב-Property Genius.',
    ru: 'Пройдите быстрый иллюстрированный тур по основным функциям Property Genius.',
    fr: 'Suivez une visite rapide des fonctionnalités clés et du fonctionnement de Property Genius.',
    zh: '快速浏览 Property Genius 的核心功能与操作流程。',
    ar: 'استكشف جولة إرشادية سريعة حول أبرز ميزات وإمكانيات Property Genius.'
  },
  startTourBtn: {
    en: 'START GUIDED TOUR',
    he: 'התחל סיור מודרך',
    ru: 'НАЧАТЬ ТУР',
    fr: 'LANCER LA VISITE',
    zh: '开始引导流程',
    ar: 'بدء الجولة الإرشادية'
  },
  resources: {
    en: 'Resources',
    he: 'משאבים',
    ru: 'Ресурсы',
    fr: 'Ressources',
    zh: '资源库',
    ar: 'مصادر المعرفة'
  },
  videoTutorials: {
    en: 'Video Tutorials',
    he: 'מדריכי וידאו',
    ru: 'Видеоуроки',
    fr: 'Tutoriels vidéo',
    zh: '视频教程',
    ar: 'دروس الفيديو الإرشادية'
  },
  videoTutorialsDesc: {
    en: 'Step-by-step video guides & feature tutorials',
    he: 'מדריכי וידאו צעד אחר צעד על כל התכונות',
    ru: 'Пошаговые видеоруководства и уроки',
    fr: 'Guides vidéo étape par étape et tutoriels',
    zh: '逐步视频指南与功能教程',
    ar: 'أدلة فيديو خطوة بخطوة لجميع الميزات'
  },
  knowledgeBase: {
    en: 'Knowledge Base',
    he: 'מרכז ידע',
    ru: 'База знаний',
    fr: 'Base de connaissances',
    zh: '知识库',
    ar: 'قاعدة المعرفة'
  },
  knowledgeBaseDesc: {
    en: 'Deep dive into all features and modules.',
    he: 'העמקה בכל התכונות והמודולים.',
    ru: 'Глубокое погружение во все функции и модули.',
    fr: 'Plongez dans toutes les fonctionnalités et modules.',
    zh: '深入了解所有功能和模块。',
    ar: 'شرح معمق لكافة الوحدات والميزات.'
  },
  documentation: {
    en: 'Documentation',
    he: 'תיעוד והדרכה',
    ru: 'Документация',
    fr: 'Documentation',
    zh: '文档',
    ar: 'التوثيق والدليل التقني'
  },
  documentationDesc: {
    en: 'Features and Technical guides and integrations refs.',
    he: 'מדריכים טכניים והסברים על אינטגרציות.',
    ru: 'Технические руководства и интеграция API.',
    fr: "Guides techniques et intégration d'API.",
    zh: '技术指南和接口集成。',
    ar: 'أدلة الميزات والإرشادات التقنية والربط.'
  },
  rateExperience: {
    en: 'Rate your experience',
    he: 'דרג את החוויה שלך',
    ru: 'Оцените ваши впечатления',
    fr: 'Évaluez votre expérience',
    zh: '评估您的体验',
    ar: 'تقييم تجربتك'
  },
  rateSatisfaction: {
    en: 'How satisfied are you with PropertyGenius today?',
    he: 'עד כמה אתה מרוצה מ-PropertyGenius היום?',
    ru: 'Насколько вы довольны PropertyGenius сегодня?',
    fr: "Êtes-vous satisfait de PropertyGenius aujourd'hui ?",
    zh: '您今天对 PropertyGenius 的满意度如何？',
    ar: 'ما مدى رضاك عن Property Genius اليوم؟'
  },
  submitRating: {
    en: 'SUBMIT RATING',
    he: 'שלח דירוג',
    ru: 'ОТПРАВИТЬ ОЦЕНКУ',
    fr: 'SOUMETTRE LA NOTE',
    zh: '提交评分',
    ar: 'إرسال التقييم'
  },
  submittingRating: {
    en: 'SUBMITTING...',
    he: 'מגיש...',
    ru: 'ОТПРАВКА...',
    fr: 'ENVOI...',
    zh: '正在提交...',
    ar: 'جارٍ الإرسال...'
  },
  ratingThankYou: {
    en: 'Thank you for your rating!',
    he: 'תודה רבה על הדירוג!',
    ru: 'Спасибо за вашу оценку!',
    fr: 'Merci pour votre évaluation !',
    zh: '非常感谢您的评分！',
    ar: 'شكراً جزيلاً على تقييمك!'
  },
  ratingThankYouDesc: {
    en: 'Your rating helps us keep innovating and improving PropertyGenius.',
    he: 'הדירוג שלך עוזר לנו להמשיך לפתח ולשפר את המערכת.',
    ru: 'Ваша оценка помогает нам продолжать развивать PropertyGenius.',
    fr: 'Votre avis nous aide à continuer d’innover et d’améliorer PropertyGenius.',
    zh: '您的评价有助于我们不断创新并改进 PropertyGenius。',
    ar: 'تقييمك يساعدنا في مواصلة التطوير والابتكار في Property Genius.'
  },
  getInTouch: {
    en: 'Get in Touch',
    he: 'יצירת קשר',
    ru: 'Связаться с нами',
    fr: 'Contactez-nous',
    zh: '取得联系',
    ar: 'تواصل معنا'
  },
  teamReplies: {
    en: 'Our team replies within 2 hours',
    he: 'הצוות שלנו עונה תוך שעתיים',
    ru: 'Отвечаем в течение 2 часов',
    fr: 'Notre équipe répond sous 2 heures',
    zh: '我们的团队会在 2 小时内回复',
    ar: 'فريقنا يجيب خلال ساعتين'
  },
  emailCopied: {
    en: 'Email copied to clipboard!',
    he: 'האימייל הועתק ללוח!',
    ru: 'Адрес скопирован в буфер!',
    fr: 'E-mail copié dans le presse-papier !',
    zh: '邮箱地址已复制到剪贴板！',
    ar: 'تم نسخ البريد الإلكتروني إلى الحافظة!'
  },
  close: {
    en: 'Close',
    he: 'סגור',
    ru: 'Закрыть',
    fr: 'Fermer',
    zh: '关闭',
    ar: 'إغلاق'
  },
  searchPlaceholder: {
    en: 'Search articles & guides...',
    he: 'חיפוש מדריכים ותשובות...',
    ru: 'Поиск статей и руководств...',
    fr: 'Rechercher des articles et guides...',
    zh: '搜索文章与指南...',
    ar: 'ابحث في المقالات والأدلة...'
  }
};

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    category: 'Portfolio & Properties',
    q: {
      en: 'How do I add and organize multiple properties in Property Genius?',
      he: 'כיצד מוסיפים ומנהלים מספר נכסים באפליקציה?',
      ru: 'Как добавлять и упорядочивать объекты недвижимости?',
      fr: 'Comment ajouter et organiser plusieurs biens immobiliers ?',
      zh: '如何在 Property Genius 中添加和管理多个房产？',
      ar: 'كيف يمكنني إضافة وتنظيم عدة عقارات في Property Genius؟'
    },
    a: {
      en: 'Navigate to Properties and tap the "+ Add Property" button. You can define property types (residential, commercial, land), upload high-res images, set precise geo-coordinates, and map lease ledgers.',
      he: 'עבור לעמוד נכסים ולחץ על כפתור "הוסף נכס". ניתן להגדיר סוג נכס, להעלות תמונות, להגדיר מיקום מפה ולשייך חוזי שכירות.',
      ru: 'Перейдите в раздел «Объекты» и нажмите «+ Добавить объект». Вы можете выбрать тип недвижимости, загрузить фото и настроить координаты.',
      fr: 'Accédez à « Propriétés » et cliquez sur « + Ajouter un bien ». Vous pouvez définir le type de bien, ajouter des photos et configurer les coordonnées géographiques.',
      zh: '前往“房产”页面并点击“+ 添加房产”按钮。您可以指定房产类型、上传高清照片、设置地理位置并关联租金台账。',
      ar: 'انتقل إلى شاشة العقارات واضغط على زر "+ إضافة عقار". يمكنك تحديد نوع العقار (سكني، تجاري، أرض)، ورفع صور عالية الجودة، وتحديد الموقع الجغرافي بدقة، وإدارة سجلات الإيجار.'
    }
  },
  {
    id: 'faq-2',
    category: 'Finances & P&L',
    q: {
      en: 'How are Profit & Loss (P&L) and cashflow calculated?',
      he: 'כיצד מחושבים דוח רווח והפסד (P&L) ותזרים המזומנים?',
      ru: 'Как рассчитываются отчет о прибылях/убытках и денежный поток?',
      fr: 'Comment sont calculés le compte de résultat et le flux de trésorerie ?',
      zh: '损益表 (P&L) 与现金流是如何计算的？',
      ar: 'كيف يتم احتساب تقرير الأرباح والخسائر (P&L) والتدفق النقدي؟'
    },
    a: {
      en: 'Property Genius automatically aggregates contract rent revenue against operating expenses (OPEX), maintenance bills, and capital expenditures (CapEx). You can generate and export complete PDF P&L audits anytime.',
      he: 'המערכת משקללת אוטומטית את הכנסות השכירות מול הוצאות שוטפות, חשבונות תחזוקה והשקעות הון (CapEx). ניתן להפיק דוח PDF מקיף בלחיצת כפתור.',
      ru: 'Property Genius автоматически сопоставляет доходы от аренды с операционными расходами (OPEX) и капитальными затратами (CapEx).',
      fr: 'Property Genius agrège automatiquement les revenus locatifs et les dépenses d’exploitation (OPEX) et d’investissement (CapEx).',
      zh: 'Property Genius 自动将合同租金收入与运营支出 (OPEX)、维护账单和资本支出 (CapEx) 进行汇总，可随时导出完整 PDF 审计报告。',
      ar: 'يقوم Property Genius بتجميع إيرادات عقود الإيجار تلقائياً مقابل المصاريف التشغيلية (OPEX)، وفواتير الصيانة، والإنفاق الرأسمالي (CapEx). يمكنك تصدير تقرير PDF شامل في أي وقت.'
    }
  },
  {
    id: 'faq-3',
    category: 'Tenants & Leases',
    q: {
      en: 'How do tenant lease agreements and rent reminders work?',
      he: 'איך עובדים חוזי שוכרים ותזכורות תשלום שכירות?',
      ru: 'Как работают договоры аренды и напоминания об оплате?',
      fr: 'Comment fonctionnent les contrats de location et les rappels ?',
      zh: '租户租赁合同与租金提醒是如何工作的？',
      ar: 'كيف تعمل عقود المستأجرين وتذكيرات دفع الإيجار؟'
    },
    a: {
      en: 'Within any property, open the Tenants tab to add active lease contracts, deposit amounts, and contract terms. The calendar and push notifications alert you to upcoming renewals and overdue collections.',
      he: 'בתוך כרטיסיית הנכס, כנס ללשונית שוכרים להוספת חוזה שכירות פעיל, פיקדון ותנאי תשלום. לוח השנה וההתראות יזכירו לך על חידושים ותשלומים.',
      ru: 'В карточке объекта перейдите во вкладку «Арендаторы» для добавления договоров. Календарь и уведомления предупредят о платежах.',
      fr: 'Dans la fiche du bien, ouvrez l’onglet Locataires pour renseigner le bail. Le calendrier et les alertes vous avertissent des échéances.',
      zh: '在任何房产卡片中，打开“租户”选项卡以添加有效租赁合同、押金和付款周期。系统日历与推送提醒会提前通知您续租与欠费情况。',
      ar: 'من داخل أي عقار، افتح تبويب المستأجرين لإضافة عقود الإيجار النشطة ومبالغ التأمين والشروط. ينبهك التقويم والإشعارات بتجديدات العقود القادمة ومواعيد التحصيل.'
    }
  },
  {
    id: 'faq-4',
    category: 'Data & Security',
    q: {
      en: 'Where is my property and financial data stored?',
      he: 'היכן נשמרים נתוני הנכסים והמידע הפיננסי שלי?',
      ru: 'Где хранятся мои данные по недвижимости и финансам?',
      fr: 'Où sont stockées mes données immobilières et financières ?',
      zh: '我的房产与财务数据保存在哪里？',
      ar: 'أين يتم حفظ بيانات عقاراتي ومعلوماتي المالية؟'
    },
    a: {
      en: 'Your data is secured with multi-layer encryption. In offline mode, data is cached locally in your secure sandbox; when authenticated, it synchronizes securely with Google Firebase Cloud Firestore.',
      he: 'הנתונים שלך מוגנים בהצפנה מתקדמת. במצב לא מחובר המידע שמור מקומית במכשיר, ובעת התחברות הוא מסתנכרן בענן המאובטח של Firebase.',
      ru: 'Ваши данные защищены современным шифрованием. В автономном режиме они сохраняются локально, а при входе синхронизируются с Google Firebase.',
      fr: 'Vos données sont protégées par un chiffrement sécurisé. En mode hors ligne, elles restent locales, et connectées, elles se synchronisent avec Google Firebase.',
      zh: '您的数据受到多层加密保护。离线时数据保存在本地安全沙盒中；登录后会自动安全同步至 Google Firebase 云端数据库。',
      ar: 'بياناتك محمية بتشفير متقدم متعدد الطبقات. في وضع عدم الاتصال، يتم حفظ البيانات محلياً في جهازك بأمان؛ وعند الاتصال بالإنترنت، تتم مزامنتها بأمان مع سحابة Google Firebase.'
    }
  }
];

const DOC_GUIDES = [
  {
    id: 'guide-1',
    title: {
      en: '1. Registering Landlord & Real-Estate Assets',
      he: '1. רישום נכסי מקרקעין ופורטפוליו',
      ru: '1. Регистрация объектов недвижимости',
      fr: '1. Enregistrement des biens immobiliers',
      zh: '1. 登记房产与土地资产',
      ar: '1. تسجيل أصول وممتلكات المحفظة العقارية'
    },
    desc: {
      en: 'Navigate to Properties and press "Add Property". Upload gallery images, specify square meters, assign tags (e.g. Airbnb, Long-Term, Commercial), and locate the exact coordinates via the interactive Google Map pin.',
      he: 'נווט אל עמוד נכסים ולחץ על "הוסף נכס". העלה תמונות, הגדר שטח במ"ר, בחר תגיות ייעוד (כגון Airbnb, שכירות ארוכה, מסחרי), וקבע מיקום במפה.',
      ru: 'Перейдите в раздел «Объекты» и нажмите «Добавить объект». Загрузите фото, укажите площадь, теги и точные координаты на карте.',
      fr: 'Accédez à « Propriétés » et cliquez sur « Ajouter un bien ». Ajoutez des photos, la superficie, des tags et les coordonnées géographiques.',
      zh: '前往“房产”并点击“添加房产”。上传图库照片、填写面积、分配标签（如民宿、长租、商业），并通过交互地图精确选点。',
      ar: 'انتقل إلى العقارات واضغط على "إضافة عقار". ارفع صور المعرض، وحدد المساحة بالمتر المربع، وأضف تصنيفات الاستخدام، وعيّن الموقع الدقيق عبر خريطة Google التفاعلية.'
    }
  },
  {
    id: 'guide-2',
    title: {
      en: '2. Setting Up Tenant Ledgers & Rent Books',
      he: '2. הגדרת פנקסי שוכרים וחוזי שכירות',
      ru: '2. Настройка реестра арендаторов',
      fr: '2. Configuration des baux et des locataires',
      zh: '2. 配置租户台账与租金记录',
      ar: '2. إعداد سجلات المستأجرين ودفاتر الإيجار'
    },
    desc: {
      en: 'Open any active property to access its modular tabs. Select "Add Tenant" to record lease agreements, payment frequency (Monthly, Bi-weekly, Annual), security deposits, and contract documents with built-in PDF viewer.',
      he: 'פתח נכס פעיל כדי לגשת ללשוניות שלו. בחר "הוסף שוכר" לתיעוד חוזה שכירות, תדירות תשלום, פיקדונות וצפייה במסמכי חוזה סרוקים.',
      ru: 'Откройте объект и перейдите во вкладку «Арендаторы». Укажите условия аренды, периодичность выплат, залоги и прикрепите файлы PDF.',
      fr: 'Ouvrez un bien actif et sélectionnez « Ajouter un locataire » pour enregistrer le bail, la fréquence de paiement et les dépôts de garantie.',
      zh: '打开任意房产卡片进入模块。选择“添加租户”记录租约、付款周期（按月/按季/按年）、押金，并通过内置查看器关联合同 PDF。',
      ar: 'افتح أي عقار نشط للوصول إلى أقسامه. اختر "إضافة مستأجر" لتوثيق عقد الإيجار ودورية الدفع ومبالغ الضمان وعرض مستندات العقد الممسوحة ضوئياً.'
    }
  },
  {
    id: 'guide-3',
    title: {
      en: '3. Managing Expenses, Invoices & Maintenance',
      he: '3. ניהול הוצאות, חשבוניות ועבודות תחזוקה',
      ru: '3. Учет расходов, счетов и обслуживания',
      fr: '3. Gestion des dépenses et de la maintenance',
      zh: '3. 支出、发票与维护管理',
      ar: '3. إدارة النفقات والفواتير وأعمال الصيانة'
    },
    desc: {
      en: 'Track recurring utility bills, repair expenses, property taxes, and vendor services. Attach receipt snapshots with OCR parsing and categorize expenses under OPEX or CapEx for clear accounting.',
      he: 'עקוב אחר חשבונות שוטפים (ארנונה, חשמל, מים), הוצאות תיקונים ושירותי ספקים. צרף צילומי קבלות וסווג כהוצאה שוטפת או השקעת הון.',
      ru: 'Отслеживайте коммунальные платежи, ремонт и налоги. Прикрепляйте фото квитанций и разделяйте траты на OPEX и CapEx.',
      fr: 'Suivez les factures d’énergie, les réparations et les taxes. Joignez des photos de reçus et catégorisez vos dépenses en OPEX ou CapEx.',
      zh: '跟踪周期性水电账单、维修费用、税金及供应商服务。上传收据凭证并将其划分为 OPEX 或 CapEx 以保证财务条理清晰。',
      ar: 'تتبع فواتير الخدمات الدورية وتكاليف الإصلاح وضرائب العقارات وخدمات الموردين. أرفق صور الإيصالات وصنف المصاريف تحت بند تشغيلي أو رأسمالي لتنظيم حساباتك.'
    }
  },
  {
    id: 'guide-4',
    title: {
      en: '4. Project Milestones & Contractor Checklists',
      he: '4. שלבי פרויקט ורשימות משימות לקבלנים',
      ru: '4. Этапы проектов и списки задач',
      fr: '4. Jalons de projet et listes de contrôle',
      zh: '4. 项目关键节点与承包商清单',
      ar: '4. مراحل المشاريع وقوائم مهام المقاولين'
    },
    desc: {
      en: 'Organize renovation phases, purchasing milestones, and construction schedules. Assign contractors, track milestone deadlines, and attach line-item budgets to stay on schedule and under budget.',
      he: 'ארגן שלבי שיפוץ, רכישה ובנייה. שייך בעלי מקצוע וקבלנים, עקוב אחר מועדי יעד ונהל תקציב לכל שלב כדי למנוע חריגות.',
      ru: 'Планируйте этапы ремонта и покупки. Назначайте подрядчиков, контролируйте сроки и бюджеты каждого этапа.',
      fr: 'Organisez les phases de rénovation et d’achat. Assignez des entrepreneurs, suivez les échéances et maîtrisez vos budgets.',
      zh: '组织翻新阶段、采购节点与施工计划。指派承包商、跟踪节点截止日期并附加预算明细，确保按时且不超支。',
      ar: 'نظّم مراحل التجديد والترميم ومشتريات المواد وجداول البناء. عيّن المقاولين وتتبع المواعيد النهائية وأرفق بنود الميزانية لتفادي تجاوز التكاليف.'
    }
  }
];

export function SupportScreen({
  onNavigate,
  userProfile,
  onShowUpgrade,
  onStartOnboarding
}: {
  onNavigate: (s: Screen, d?: TransitionDirection) => void;
  userProfile?: UserProfile | null;
  onShowUpgrade?: () => void;
  onStartOnboarding?: () => void;
}) {
  const { language, theme } = useLanguage();
  const isLight = theme === 'light';
  const isRTL = language === 'he' || language === 'ar';

  const t = (key: string) => {
    return SUPPORT_KEYS[key]?.[language] || SUPPORT_KEYS[key]?.['en'] || key;
  };

  // Feedback Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Feature request');
  const [description, setDescription] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
  const [hubspotTicketUrl, setHubspotTicketUrl] = useState<string | null>(null);

  // Rating State
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Toast / Copy notification
  const [copiedToast, setCopiedToast] = useState(false);

  // Modals
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isKbModalOpen, setIsKbModalOpen] = useState(false);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false);

  // Search filter for Knowledge base & Docs
  const [kbSearch, setKbSearch] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<string | null>('faq-1');

  // Load existing rating if submitted previously
  useEffect(() => {
    const savedRating = safeLocalStorageGetItem('property_genius_rating');
    if (savedRating) {
      const num = parseInt(savedRating, 10);
      if (!isNaN(num) && num > 0) {
        setSelectedRating(num);
      }
    }
  }, []);

  const categoryOptions = [
    { value: 'Feature request', label: t('featureRequest') },
    { value: 'Issue / Bug', label: t('bugReport') },
    { value: 'Billing & Subscription', label: t('billingQuestion') },
    { value: 'General feedback', label: t('generalFeedback') },
    { value: 'Other', label: t('other') }
  ];

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmittingFeedback(true);

    const user = auth.currentUser;
    const email = user?.email || userProfile?.email || '';
    const fullName = userProfile?.fullName || userProfile?.name || user?.displayName || '';
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    const phone = userProfile?.phone || '';
    const company = userProfile?.company || '';
    const subscription = userProfile?.subscriptionTier === 'premium' ? 'Paid' : 'Free';
    const cleanSubject = subject.trim() || 'General Feedback';
    const cleanCategory = category || 'Feature request';
    const cleanDesc = description.trim();

    const screenRes = typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : '';
    const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
    const userAgentStr = typeof navigator !== 'undefined' ? navigator.userAgent : '';

    const feedbackPayload = {
      subject: cleanSubject,
      category: cleanCategory,
      description: cleanDesc,
      email,
      userEmail: email || 'anonymous',
      userId: user?.uid || 'guest',
      firstName,
      lastName,
      fullName,
      phoneNumber: phone,
      companyName: company,
      subscription,
      versionNumber: '43.0.0',
      os: typeof navigator !== 'undefined' ? (navigator.platform || 'Web/Browser') : 'Web/Browser',
      screenResolution: screenRes,
      language,
      timezone: tz,
      userAgent: userAgentStr,
      createdAt: new Date().toISOString(),
      platform: 'web'
    };

    let ticketId: string | null = null;
    let hubspotLink: string | null = null;
    let isHubspotSynced = false;

    try {
      // 1. Send directly to HubSpot Tickets API on server
      const res = await fetch('/api/hubspot/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackPayload)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.ticketId) {
          ticketId = data.ticketId;
          hubspotLink = data.hubspotUrl || null;
          isHubspotSynced = data.hubspotSynced === true;
          setCreatedTicketId(data.ticketId);
          setHubspotTicketUrl(data.hubspotUrl || null);
          console.log('[Support Center] Successfully created HubSpot Ticket #', data.ticketId, data);
        }
      } else {
        const errText = await res.text().catch(() => '');
        console.warn('[Support Center] HubSpot tickets API responded with status:', res.status, errText);
      }
    } catch (apiErr) {
      console.warn('[Support Center] HubSpot tickets network request notice:', apiErr);
    }

    try {
      // 2. Save to local storage cache for offline resilience
      const existingHistoryStr = safeLocalStorageGetItem('property_genius_feedback_history');
      const history = existingHistoryStr ? JSON.parse(existingHistoryStr) : [];
      history.unshift({
        ...feedbackPayload,
        ticketId,
        hubspotUrl: hubspotLink,
        hubspotSynced: isHubspotSynced
      });
      safeLocalStorageSetItem('property_genius_feedback_history', JSON.stringify(history.slice(0, 30)));

      // 3. Save to Firestore if available
      if (db) {
        try {
          await addDoc(collection(db, 'feedback'), {
            ...feedbackPayload,
            ticketId,
            hubspotUrl: hubspotLink,
            hubspotSynced: isHubspotSynced,
            serverTimestamp: serverTimestamp()
          });
        } catch (dbErr) {
          console.warn('Firestore feedback submission fallback:', dbErr);
        }
      }
    } catch (err) {
      console.warn('Feedback save error:', err);
    } finally {
      setIsSubmittingFeedback(false);
      setFeedbackSuccess(true);
      setSubject('');
      setDescription('');
    }
  };

  const handleRatingSubmit = async () => {
    if (selectedRating <= 0) return;
    setIsSubmittingRating(true);

    try {
      safeLocalStorageSetItem('property_genius_rating', selectedRating.toString());

      if (db) {
        try {
          await addDoc(collection(db, 'ratings'), {
            rating: selectedRating,
            userEmail: auth.currentUser?.email || userProfile?.email || 'anonymous',
            userId: auth.currentUser?.uid || 'guest',
            createdAt: new Date().toISOString(),
            serverTimestamp: serverTimestamp()
          });
        } catch (dbErr) {
          console.warn('Firestore rating save fallback:', dbErr);
        }
      }
    } catch (err) {
      console.warn('Rating submission error:', err);
    } finally {
      setIsSubmittingRating(false);
      setRatingSubmitted(true);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('support@property-genius.co');
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const filteredFaqs = FAQ_ITEMS.filter(item => {
    if (!kbSearch.trim()) return true;
    const term = kbSearch.toLowerCase();
    const qText = (item.q[language as keyof typeof item.q] || item.q.en).toLowerCase();
    const aText = (item.a[language as keyof typeof item.a] || item.a.en).toLowerCase();
    return qText.includes(term) || aText.includes(term);
  });

  const filteredDocs = DOC_GUIDES.filter(item => {
    if (!kbSearch.trim()) return true;
    const term = kbSearch.toLowerCase();
    const tText = (item.title[language as keyof typeof item.title] || item.title.en).toLowerCase();
    const dText = (item.desc[language as keyof typeof item.desc] || item.desc.en).toLowerCase();
    return tText.includes(term) || dText.includes(term);
  });

  return (
    <div 
      id="support-screen-viewport" 
      className={`h-full w-full overflow-y-auto ${isLight ? 'bg-[#f4f7f4] text-[#0f1811]' : 'bg-[#0a0f0b] text-[#dce5da]'} pb-36 font-sans transition-colors duration-200`} 
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {copiedToast && (
          <motion.div
            key="copied-email-toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#129c47] text-white px-5 py-2.5 rounded-full shadow-2xl font-bold text-xs flex items-center gap-2 border border-white/20"
          >
            <CheckCheck size={16} />
            <span>{t('emailCopied')}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* Top Navigation & Header Row */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8">
          <div>
            {/* Back Button */}
            <button
              onClick={() => onNavigate('dashboard', 'push_back')}
              className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider mb-2.5 transition-colors cursor-pointer ${
                isLight ? 'text-[#4a5a4c] hover:text-[#0f1811]' : 'text-[#869486] hover:text-white'
              }`}
            >
              {isRTL ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
              <span>{t('backToSuite')}</span>
            </button>

            <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
              {t('supportCenter')}
            </h1>
            <p className={`text-xs sm:text-sm max-w-2xl mt-1.5 leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
              {t('supportCenterDesc')}
            </p>
          </div>
        </div>

        {/* 2-Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ======================================================== */}
          {/* LEFT COLUMN: Feedback Form Card & Cross Promotion (7 Cols) */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 space-y-6">
            <div className={`p-6 sm:p-8 rounded-3xl border shadow-sm ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
            }`}>
              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageSquare size={22} />
                </div>
                <div>
                  <h2 className={`text-xl font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {t('feedback')}
                  </h2>
                  <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {t('feedbackDesc')}
                  </p>
                </div>
              </div>

              {/* Success Screen */}
              {feedbackSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className={`text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {t('feedbackSuccess')}
                  </h3>
                  <p className={`text-xs max-w-md mx-auto leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                    {t('feedbackSuccessDesc')}
                  </p>
                  {createdTicketId && (
                    <div className="pt-2 flex flex-col items-center justify-center gap-1.5">
                      <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium border ${
                        isLight 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                      }`}>
                        <span className="font-bold uppercase tracking-wider text-[10px] font-sans">
                          {language === 'ar' ? 'تذكرة HubSpot #:' : isRTL ? 'פנייה ב-HubSpot:' : 'HubSpot Ticket #:'}
                        </span>
                        <span>{createdTicketId}</span>
                        {hubspotTicketUrl && (
                          <a 
                            href={hubspotTicketUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="opacity-70 hover:opacity-100 transition-opacity ml-1"
                            title="Open ticket in HubSpot"
                          >
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackSuccess(false);
                      setCreatedTicketId(null);
                      setHubspotTicketUrl(null);
                    }}
                    className={`mt-4 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
                      isLight 
                        ? 'bg-[#129c47] hover:bg-[#0e823a] text-white' 
                        : 'bg-[#2ecc71] hover:bg-[#27ae60] text-[#0a0f0b]'
                    }`}
                  >
                    {t('submitAnother')}
                  </button>
                </motion.div>
              ) : (
                /* Form Fields */
                <form onSubmit={handleSendFeedback} className="space-y-5">
                  {/* Subject Field */}
                  <div>
                    <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t('subject')}
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t('subjectPlaceholder')}
                      className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold outline-none transition-all ${
                        isLight
                          ? 'bg-white border-[#d1dbd2] text-[#0f1811] focus:border-[#129c47] focus:ring-2 focus:ring-[#129c47]/10'
                          : 'bg-[#151e16] border-[#2ece72]/30 text-white focus:border-[#2ecc71] focus:ring-2 focus:ring-[#2ecc71]/10'
                      }`}
                    />
                  </div>

                  {/* Category Field */}
                  <div>
                    <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t('category')}
                    </label>
                    <CustomDropdown
                      value={category}
                      onChange={setCategory}
                      options={categoryOptions}
                      placeholder={t('category')}
                    />
                  </div>

                  {/* Detailed Description Field */}
                  <div>
                    <label className={`block text-xs font-bold mb-2 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t('detailedDescription')} <span className="text-emerald-500">*</span>
                    </label>
                    <textarea
                      rows={6}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={t('descriptionPlaceholder')}
                      required
                      className={`w-full p-4 rounded-xl border text-sm font-medium outline-none transition-all resize-none leading-relaxed ${
                        isLight
                          ? 'bg-white border-[#d1dbd2] text-[#0f1811] focus:border-[#129c47] focus:ring-2 focus:ring-[#129c47]/10'
                          : 'bg-[#151e16] border-[#2ece72]/30 text-white focus:border-[#2ecc71] focus:ring-2 focus:ring-[#2ecc71]/10'
                      }`}
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback || !description.trim()}
                    className={`w-full py-3.5 px-6 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm ${
                      isSubmittingFeedback || !description.trim()
                        ? 'opacity-50 cursor-not-allowed bg-[#e4ece4] text-[#869486] dark:bg-[#1a241b] dark:text-[#4d5c4e]'
                        : isLight
                          ? 'bg-[#f0f4f0] hover:bg-[#e4ece4] text-[#1b2b1d] border border-[#d1dbd2] active:scale-[0.99]'
                          : 'bg-[#182319] hover:bg-[#203022] text-[#dce5da] border border-[#2ece72]/30 hover:border-[#2ece72]/60 active:scale-[0.99]'
                    }`}
                  >
                    <Send size={15} className={isRTL ? 'rotate-180' : ''} />
                    <span>{isSubmittingFeedback ? t('sending') : t('sendFeedback')}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Desktop only: Cross Promotion below Feedback */}
            <div className="hidden lg:block">
              <CrossPromotionCard />
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: Stack of 4 Helper & Resource Cards (5 Cols)  */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Card 1: Interactive Onboarding Tour */}
            <div className={`p-6 sm:p-7 rounded-3xl border shadow-sm flex flex-col gap-4 ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Compass size={18} />
                </div>
                <h3 className={`text-base font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {t('onboardingTitle')}
                </h3>
              </div>

              <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {t('onboardingDesc')}
              </p>

              <button
                type="button"
                onClick={() => {
                  if (onStartOnboarding) {
                    onStartOnboarding();
                  } else {
                    onNavigate('dashboard');
                  }
                }}
                className={`w-full py-3 px-4 rounded-xl text-white font-black text-xs tracking-wider uppercase flex items-center justify-center transition-all shadow-md cursor-pointer active:scale-[0.99] ${
                  isLight ? 'bg-[#129c47] hover:bg-[#0e823a]' : 'bg-[#1faa53] hover:bg-[#198f45]'
                }`}
              >
                {t('startTourBtn')}
              </button>
            </div>

            {/* Card 2: Resources List */}
            <div className={`p-6 sm:p-7 rounded-3xl border shadow-sm flex flex-col gap-4 ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <BookOpen size={18} />
                </div>
                <h3 className={`text-base font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                  {t('resources')}
                </h3>
              </div>

              <div className="space-y-3">
                {/* 1. Video Tutorials */}
                <div
                  onClick={() => onNavigate('guides', 'push')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isLight
                      ? 'bg-[#fcfdfc] border-[#e2eae3] hover:border-[#129c47]/50 hover:bg-white hover:shadow-sm'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Video size={18} />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {t('videoTutorials')}
                      </h4>
                      <p className={`text-[11px] mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {t('videoTutorialsDesc')}
                      </p>
                    </div>
                  </div>
                  {isRTL ? (
                    <ArrowLeft size={16} className="text-slate-400 group-hover:-translate-x-1 transition-transform" />
                  ) : (
                    <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
                  )}
                </div>

                {/* 2. Knowledge Base */}
                <div
                  onClick={() => setIsKbModalOpen(true)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isLight
                      ? 'bg-[#fcfdfc] border-[#e2eae3] hover:border-[#129c47]/50 hover:bg-white hover:shadow-sm'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Database size={18} />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {t('knowledgeBase')}
                      </h4>
                      <p className={`text-[11px] mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {t('knowledgeBaseDesc')}
                      </p>
                    </div>
                  </div>
                  {isRTL ? (
                    <ArrowLeft size={16} className="text-slate-400 group-hover:-translate-x-1 transition-transform" />
                  ) : (
                    <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
                  )}
                </div>

                {/* 3. Documentation */}
                <div
                  onClick={() => window.open('https://docs.property-genius.co/', '_blank', 'noopener,noreferrer')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isLight
                      ? 'bg-[#fcfdfc] border-[#e2eae3] hover:border-[#129c47]/50 hover:bg-white hover:shadow-sm'
                      : 'bg-[#111812] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#152317]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {t('documentation')}
                      </h4>
                      <p className={`text-[11px] mt-0.5 ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {t('documentationDesc')}
                      </p>
                    </div>
                  </div>
                  {isRTL ? (
                    <ArrowLeft size={16} className="text-slate-400 group-hover:-translate-x-1 transition-transform" />
                  ) : (
                    <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 transition-transform" />
                  )}
                </div>
              </div>
            </div>

            {/* Card 3: Rate your experience */}
            <div className={`p-6 sm:p-7 rounded-3xl border shadow-sm flex flex-col items-center text-center gap-3 ${
              isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#121a14] border-[#2ece72]/30'
            }`}>
              <h3 className={`text-base font-black tracking-tight ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                {t('rateExperience')}
              </h3>
              <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                {t('rateSatisfaction')}
              </p>

              {ratingSubmitted ? (
                <div className="py-2 space-y-1.5">
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s, sIdx) => (
                      <Star key={`rated-star-${s}-${sIdx}`} size={20} className={selectedRating >= s ? 'fill-amber-400' : ''} />
                    ))}
                  </div>
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                    {t('ratingThankYou')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Star Selector */}
                  <div className="flex items-center justify-center gap-2 py-1">
                    {[1, 2, 3, 4, 5].map((star, sIdx) => {
                      const isActive = (hoverRating || selectedRating) >= star;
                      return (
                        <button
                          key={`star-btn-${star}-${sIdx}`}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setSelectedRating(star)}
                          className="p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                        >
                          <Star
                            size={26}
                            className={`transition-colors ${
                              isActive 
                                ? 'text-amber-400 fill-amber-400' 
                                : isLight ? 'text-slate-300' : 'text-[#2a372c]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Submit Rating Button */}
                  <button
                    type="button"
                    onClick={handleRatingSubmit}
                    disabled={isSubmittingRating || selectedRating <= 0}
                    className={`w-full py-3 px-4 rounded-xl font-black text-xs tracking-wider uppercase transition-all shadow-sm cursor-pointer ${
                      selectedRating <= 0 || isSubmittingRating
                        ? 'opacity-50 cursor-not-allowed bg-[#e4ece4] text-[#869486] dark:bg-[#1a241b] dark:text-[#4d5c4e]'
                        : isLight
                          ? 'bg-[#f0f4f0] hover:bg-[#e4ece4] text-[#1b2b1d] border border-[#d1dbd2] active:scale-[0.99]'
                          : 'bg-[#182319] hover:bg-[#203022] text-[#dce5da] border border-[#2ece72]/30 hover:border-[#2ece72]/60 active:scale-[0.99]'
                    }`}
                  >
                    {isSubmittingRating ? t('submittingRating') : t('submitRating')}
                  </button>
                </>
              )}
            </div>

            {/* Card 4: Get in Touch */}
            <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm flex items-center gap-4 ${
              isLight ? 'bg-[#fffcf0] border-[#f2e6bf]' : 'bg-[#1c180e] border-[#2ece72]/30'
            }`}>
              <div className="w-12 h-12 rounded-2xl bg-[#ff9800] text-white flex items-center justify-center shadow-md shrink-0">
                <AtSign size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-black ${isLight ? 'text-[#1b2b1d]' : 'text-white'}`}>
                  {t('getInTouch')}
                </h4>
                <p className="text-[11px] font-bold text-[#e67e22] dark:text-[#f39c12] mt-0.5">
                  {t('teamReplies')}
                </p>
                <div 
                  onClick={handleCopyEmail}
                  className="mt-1 text-xs sm:text-sm font-black text-[#0f1811] dark:text-[#dce5da] truncate cursor-pointer hover:underline flex items-center gap-1.5 group"
                  title="Click to copy email"
                >
                  <span>support@property-genius.co</span>
                  <Copy size={13} className="text-slate-400 group-hover:text-amber-600 transition-colors shrink-0" />
                </div>
              </div>
            </div>

            {/* Mobile only: Cross Promotion below Get in Touch card */}
            <div className="block lg:hidden">
              <CrossPromotionCard />
            </div>

          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODALS & DRAWERS                                          */}
      {/* ======================================================== */}

      {/* 1. Video Tutorial Modal */}
      <VideoTutorialModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        language={language}
        title={t('videoTutorials')}
        subtitle={t('videoTutorialsDesc')}
      />

      {/* 2. Knowledge Base FAQ Modal */}
      <AnimatePresence>
        {isKbModalOpen && (
          <div key="kb-modal-portal" className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-10">
            <motion.div
              key="kb-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsKbModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              key="kb-modal-dialog"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-3xl max-h-[85vh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col z-10 ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0f1811] border-[#2ece72]/30'
              }`}
            >
              {/* Modal Header */}
              <div className={`p-6 border-b flex items-center justify-between ${
                isLight ? 'border-[#e2eae3] bg-[#f8faf8]' : 'border-[#2ece72]/20 bg-[#121c13]'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Database size={20} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t('knowledgeBase')}
                    </h3>
                    <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                      {t('knowledgeBaseDesc')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsKbModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Search input */}
              <div className={`p-4 border-b ${isLight ? 'border-[#e2eae3]' : 'border-[#2ece72]/20'}`}>
                <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border ${
                  isLight ? 'bg-[#f4f7f4] border-[#d1dbd2]' : 'bg-[#151f16] border-[#2ece72]/30'
                }`}>
                  <Search size={16} className="text-slate-400" />
                  <input
                    type="text"
                    value={kbSearch}
                    onChange={(e) => setKbSearch(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full bg-transparent text-xs font-semibold outline-none"
                  />
                  {kbSearch && (
                    <button type="button" onClick={() => setKbSearch('')} className="text-slate-400 hover:text-slate-600">
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* FAQ Accordion List */}
              <div className="p-6 overflow-y-auto space-y-3 flex-1">
                {filteredFaqs.map((faq, fIdx) => {
                  const isExpanded = expandedFaq === faq.id;
                  const qText = faq.q[language as keyof typeof faq.q] || faq.q.en;
                  const aText = faq.a[language as keyof typeof faq.a] || faq.a.en;
                  return (
                    <div
                      key={`faq-acc-${faq.id}-${fIdx}`}
                      className={`border rounded-2xl transition-all overflow-hidden ${
                        isLight
                          ? isExpanded ? 'bg-[#f4f9f4] border-[#129c47]/40' : 'bg-white border-[#e2eae3] hover:border-slate-300'
                          : isExpanded ? 'bg-[#142216] border-[#2ece72]/50' : 'bg-[#121a14] border-[#2ece72]/20 hover:border-[#2ece72]/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedFaq(isExpanded ? null : faq.id)}
                        className="w-full p-4 flex items-center justify-between text-left rtl:text-right gap-3 cursor-pointer"
                      >
                        <span className={`text-xs font-bold leading-snug ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                          {qText}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-emerald-500' : ''}`}
                        />
                      </button>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            key={`faq-expand-${faq.id}-${fIdx}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className={`p-4 pt-0 text-xs leading-relaxed border-t ${
                              isLight ? 'text-[#4a5a4c] border-[#e2eae3]/60' : 'text-[#869486] border-[#2ece72]/20'
                            }`}>
                              {aText}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className={`p-4 border-t flex justify-end ${
                isLight ? 'border-[#e2eae3] bg-[#f8faf8]' : 'border-[#2ece72]/20 bg-[#121c13]'
              }`}>
                <button
                  type="button"
                  onClick={() => setIsKbModalOpen(false)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isLight ? 'bg-[#129c47] text-white' : 'bg-[#2ecc71] text-[#0a0f0b]'
                  }`}
                >
                  {t('close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Documentation Guides Modal */}
      <AnimatePresence>
        {isDocsModalOpen && (
          <div key="docs-modal-portal" className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-10">
            <motion.div
              key="docs-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDocsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              key="docs-modal-dialog"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-3xl max-h-[85vh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col z-10 ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0f1811] border-[#2ece72]/30'
              }`}
            >
              {/* Modal Header */}
              <div className={`p-6 border-b flex items-center justify-between ${
                isLight ? 'border-[#e2eae3] bg-[#f8faf8]' : 'border-[#2ece72]/20 bg-[#121c13]'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      {t('documentation')}
                    </h3>
                    <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                      {t('documentationDesc')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDocsModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Guides List */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {filteredDocs.map((doc, dIdx) => {
                  const titleText = doc.title[language as keyof typeof doc.title] || doc.title.en;
                  const descText = doc.desc[language as keyof typeof doc.desc] || doc.desc.en;
                  return (
                    <div
                      key={`doc-card-${doc.id}-${dIdx}`}
                      className={`p-5 rounded-2xl border ${
                        isLight ? 'bg-[#fcfdfc] border-[#e2eae3]' : 'bg-[#131d14] border-[#2ece72]/30'
                      }`}
                    >
                      <h4 className={`text-sm font-black mb-1.5 ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                        {titleText}
                      </h4>
                      <p className={`text-xs leading-relaxed ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'}`}>
                        {descText}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className={`p-4 border-t flex justify-end ${
                isLight ? 'border-[#e2eae3] bg-[#f8faf8]' : 'border-[#2ece72]/20 bg-[#121c13]'
              }`}>
                <button
                  type="button"
                  onClick={() => setIsDocsModalOpen(false)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isLight ? 'bg-[#129c47] text-white' : 'bg-[#2ecc71] text-[#0a0f0b]'
                  }`}
                >
                  {t('close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Live Chat / Quick Help Drawer */}
      <AnimatePresence>
        {isLiveChatOpen && (
          <div key="livechat-drawer-portal" className="fixed inset-0 z-[200] flex justify-end">
            <motion.div
              key="livechat-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLiveChatOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              key="livechat-drawer-panel"
              initial={{ x: isRTL ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`relative w-full max-w-md h-full border-l shadow-2xl flex flex-col z-10 ${
                isLight ? 'bg-white border-[#d1dbd2]' : 'bg-[#0f1811] border-[#2ece72]/30'
              }`}
            >
              {/* Chat Header */}
              <div className={`p-5 border-b flex items-center justify-between ${
                isLight ? 'bg-[#f8faf8] border-[#e2eae3]' : 'bg-[#121c13] border-[#2ece72]/20'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80"
                      alt="Agent"
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#121c13]" />
                  </div>
                  <div>
                    <h3 className={`text-sm font-black ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                      Property Genius Support
                    </h3>
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      ● {t('agentOnline')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLiveChatOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Chat Body */}
              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                <div className="flex items-start gap-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80"
                    alt="Agent"
                    className="w-8 h-8 rounded-lg object-cover shrink-0 mt-0.5"
                  />
                  <div className={`p-3.5 rounded-2xl rounded-tl-none text-xs leading-relaxed ${
                    isLight ? 'bg-[#f0f4f0] text-[#0f1811]' : 'bg-[#152016] text-[#dce5da]'
                  }`}>
                    {language === 'he' 
                      ? 'שלום! שמי שרה ממרכז התמיכה של Property Genius. כיצד אוכל לעזור לך היום בניהול התיק, השוכרים או הדוחות הפיננסיים?'
                      : 'Hello! I am Sarah from Property Genius Support. How can I help you today with your properties, leases, or financial reports?'}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-[#556456]' : 'text-[#869486]'}`}>
                    {language === 'he' ? 'שאלות מהירות נפוצות:' : 'Suggested Quick Topics:'}
                  </div>
                  {[
                    language === 'he' ? 'איך מפיקים דוח רווח והפסד (P&L)?' : 'How to export a P&L financial report?',
                    language === 'he' ? 'איך מוסיפים חוזה שוכר חדש?' : 'How to add a new tenant lease?',
                    language === 'he' ? 'חיבור לסנכרון ענן של Firebase' : 'Connecting to Firebase Cloud sync'
                  ].map((topic, idx) => (
                    <button
                      key={`topic-btn-${idx}`}
                      type="button"
                      onClick={() => {
                        setSubject(topic);
                        setIsLiveChatOpen(false);
                      }}
                      className={`w-full p-2.5 rounded-xl border text-xs font-semibold text-left rtl:text-right transition-all cursor-pointer ${
                        isLight 
                          ? 'bg-[#fcfdfc] border-[#e2eae3] hover:border-[#129c47] hover:bg-white' 
                          : 'bg-[#131d14] border-[#2ece72]/30 hover:border-[#2ece72]/60 hover:bg-[#18241a]'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Input Footer */}
              <div className={`p-4 border-t ${isLight ? 'bg-[#f8faf8] border-[#e2eae3]' : 'bg-[#121c13] border-[#2ece72]/20'}`}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIsLiveChatOpen(false);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder={language === 'he' ? 'הקלד הודעה לצוות התמיכה...' : 'Type a message to support...'}
                    className={`flex-1 px-4 py-2.5 rounded-xl border text-xs font-semibold outline-none ${
                      isLight ? 'bg-white border-[#d1dbd2] text-[#0f1811]' : 'bg-[#151e16] border-[#2ece72]/30 text-white'
                    }`}
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-[#129c47] hover:bg-[#0e823a] text-white transition-all cursor-pointer"
                  >
                    <Send size={16} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation for mobile view */}
      <div className="fixed bottom-0 left-0 w-full z-50 lg:hidden">
        <Navigation active="settings" onNavigate={(s) => onNavigate(s, 'none')} />
      </div>
    </div>
  );
}
