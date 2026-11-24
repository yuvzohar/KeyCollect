import React from 'react';
import {
  Zap,
  Droplet,
  Wifi,
  Flame,
  Tv,
  Building2,
  Home as HomeIcon,
  FileText,
  Globe,
  CircleDollarSign,
  ShieldCheck,
  Scale,
  PenTool,
  Briefcase,
  Building,
  PencilRuler,
  Wrench,
  Palette,
  Construction,
  Hammer,
  Tag,
  Plus,
  Users,
  User,
  Calculator,
  LineChart,
  TrendingUp,
  Coins,
  Sparkles,
  Compass,
  Laptop
} from 'lucide-react';

export function getPredefinedCategoryLabel(code: string, language: string): string {
  const norm = code.trim().toLowerCase();
  const map: Record<string, Record<string, string>> = {
    electricity: {
      en: 'Electricity',
      ru: 'Электричество',
      fr: 'Électricité',
      zh: '电力',
      he: 'חשמל',
      ar: 'كهرباء'
    },
    water: {
      en: 'Water',
      ru: 'Вода',
      fr: 'Eau',
      zh: '水',
      he: 'מים',
      ar: 'مياه'
    },
    internet: {
      en: 'Internet',
      ru: 'Интернет',
      fr: 'Internet',
      zh: '网络',
      he: 'אינטרנט',
      ar: 'إنترنت'
    },
    gas: {
      en: 'Gas',
      ru: 'Газ',
      fr: 'Gaz',
      zh: '天然气',
      he: 'גז',
      ar: 'غاز'
    },
    tv: {
      en: 'TV / Communications',
      ru: 'ТВ / Коммуникации',
      fr: 'Téléphone / TV',
      zh: '电视与通讯',
      he: 'טלוויזיה / תקשורת',
      ar: 'تلفزيون / اتصالات'
    },
    'property management': {
      en: 'Property Management',
      ru: 'Управление недвижимостью',
      fr: 'Gestion immobilière',
      zh: '物业管理',
      he: 'ניהול נכס',
      ar: 'إدارة عقارات'
    },
    'house committee': {
      en: 'House Committee',
      ru: 'Домовой комитет',
      fr: 'Comité de copropriété',
      zh: '业主委员会',
      he: 'ועד בית',
      ar: 'لجنة البناية'
    },
    'tax office': {
      en: 'Tax Office',
      ru: 'Налоговая инспекция',
      fr: 'Impôts',
      zh: '税务局',
      he: 'מס הכנסה / מע"מ',
      ar: 'مكتب الضرائب'
    },
    'municipality services': {
      en: 'Municipality Services',
      ru: 'Муниципалитет / Арнона',
      fr: 'Services municipaux',
      zh: '市政服务 / 物业税',
      he: 'עירייה / ארנונה',
      ar: 'خدمات البلدية'
    },
    banking: {
      en: 'Banking',
      ru: 'Банковские услуги',
      fr: 'Banque',
      zh: '银行服务',
      he: 'בנק / משכנתא',
      ar: 'خدمات بنكية'
    },
    insurance: {
      en: 'Insurance',
      ru: 'Страхование',
      fr: 'Assurance',
      zh: '保险',
      he: 'ביטוח',
      ar: 'تأمين'
    },
    lawyer: {
      en: 'Lawyer',
      ru: 'Юрист / Адвокат',
      fr: 'Avocat',
      zh: '律师',
      he: 'עורך דין',
      ar: 'محامٍ'
    },
    notary: {
      en: 'Notary',
      ru: 'Нотариус',
      fr: 'Notaire',
      zh: '公证人',
      he: 'נוטריון',
      ar: 'كاتب عدل'
    },
    accountant: {
      en: 'Accountant',
      ru: 'Бухгалтер',
      fr: 'Comptable',
      zh: '会计师',
      he: 'רואה חשבון',
      ar: 'محاسب'
    },
    'real estate office': {
      en: 'Real Estate Office',
      ru: 'Агентство недвижимости',
      fr: 'Agence immobilière',
      zh: '房地产经纪',
      he: 'משרד תיווך',
      ar: 'مكتب عقارات'
    },
    architecture: {
      en: 'Architecture',
      ru: 'Архитектура',
      fr: 'Architecture',
      zh: '建筑设计',
      he: 'אדריכלות',
      ar: 'هندسة معمارية'
    },
    engineering: {
      en: 'Engineering',
      ru: 'Инженерия',
      fr: 'Ingénierie',
      zh: '工程监理',
      he: 'הנדסה',
      ar: 'هندسة'
    },
    'interior design': {
      en: 'Interior Design',
      ru: 'Дизайн интерьера',
      fr: "Design d'intérieur",
      zh: '室内设计',
      he: 'עיצוב פנים',
      ar: 'تصميم داخلي'
    },
    'renovation & construction': {
      en: 'Renovation & Construction',
      ru: 'Ремонт и стройка',
      fr: 'Rénovation & Construction',
      zh: '装潢与建设',
      he: 'שיפוצים ובנייה',
      ar: 'ترميم وبناء'
    },
    painting: {
      en: 'Painting',
      ru: 'Малярные работы',
      fr: 'Peinture',
      zh: '油漆',
      he: 'צביעה',
      ar: 'دهان'
    },
    plumbing: {
      en: 'Plumbing',
      ru: 'Сантехника',
      fr: 'Plomberie',
      zh: '管道',
      he: 'אינסטלציה',
      ar: 'سباكة'
    },
    'electricity technician': {
      en: 'Electricity Technician',
      ru: 'Электрик',
      fr: 'Électricien',
      zh: '电工',
      he: 'טכנאי חשמל / חשמלאי',
      ar: 'فني كهرباء'
    },
    carpentry: {
      en: 'Carpentry',
      ru: 'Плотницкие работы',
      fr: 'Menuiserie',
      zh: '木工',
      he: 'נגרות',
      ar: 'نجارة'
    },
    software: {
      en: 'Software',
      ru: 'Программное обеспечение',
      fr: 'Logiciel',
      zh: '软件',
      he: 'תוכנה',
      ar: 'برمجيات'
    },
    other: {
      en: 'Other',
      ru: 'Другое',
      fr: 'Autre',
      zh: '其他',
      he: 'אחר',
      ar: 'أخرى'
    }
  };

  const category = map[norm];
  if (!category) return code;
  return category[language] || category['en'] || code;
}

export const PREDEFINED_PROFESSIONS_LIST = [
  'accountant',
  'financial',
  'investor',
  'mortgage advisor',
  'cleaning',
  'renovation',
  'interior design',
  'architect',
  'lawyer',
  'notary',
  'engineer',
  'partner',
  'guest',
  'other'
];

export function getPredefinedProfessionLabel(code: string, language: string): string {
  const norm = code.trim().toLowerCase();
  const map: Record<string, Record<string, string>> = {
    lawyer: { en: 'Lawyer', he: 'עורך דין', ru: 'Адвокат', fr: 'Avocat', zh: '律师', ar: 'محامٍ' },
    notary: { en: 'Notary', he: 'נוטריון', ru: 'Нотариус', fr: 'Notaire', zh: '公证人', ar: 'كاتب عدل' },
    engineer: { en: 'Engineer', he: 'מהנדס', ru: 'Инженер', fr: 'Ingénieur', zh: '工程师', ar: 'مهندس' },
    partner: { en: 'Partner', he: 'שותף', ru: 'Партнер', fr: 'Partenaire', zh: '合伙人', ar: 'شريك' },
    guest: { en: 'Guest', he: 'אורח / דייר', ru: 'Гость', fr: 'Invité', zh: '宾客', ar: 'نزيل / ضيف' },
    accountant: { en: 'Accountant', he: 'רואה חשבון', ru: 'Бухгалтер', fr: 'Comptable', zh: '会计师', ar: 'محاسب' },
    financial: { en: 'Financial', he: 'פיננסי / יועץ', ru: 'Финансовый', fr: 'Financier', zh: '财务', ar: 'مستشار مالي' },
    investor: { en: 'Investor', he: 'משקיע', ru: 'Инвестор', fr: 'Investisseur', zh: '投资者', ar: 'مستثمر' },
    'mortgage advisor': { en: 'Mortgage advisor', he: 'יועץ משכנתאות', ru: 'Консультант по ипотеке', fr: 'Conseiller en prêt', zh: '房贷顾问', ar: 'مستشار تمويل عقاري' },
    cleaning: { en: 'Cleaning', he: 'ניקיון', ru: 'Клининг / Уборка', fr: 'Nettoyage', zh: '清洁', ar: 'تنظيف' },
    renovation: { en: 'Renovation', he: 'שיפוץ / בנייה', ru: 'Ремонт / Стройка', fr: 'Rénovation', zh: '翻新', ar: 'ترميم وتجديد' },
    'interior design': { en: 'Interior Design', he: 'עיצוב פנים', ru: 'Дизайн интерьера', fr: "Design d'intérieur", zh: '室内设计', ar: 'تصميم داخلي' },
    architect: { en: 'Architect', he: 'אדריכל', ru: 'Архитектор', fr: 'Architecte', zh: '建筑师', ar: 'مهندس معماري' },
    other: { en: 'Other', he: 'אחר / מותאם אישית', ru: 'Другое', fr: 'Autre', zh: '其他', ar: 'آخر' }
  };

  const entry = map[norm];
  if (entry) {
    return entry[language] || entry['en'] || code;
  }
  return code.charAt(0).toUpperCase() + code.slice(1);
}

export function getProfessionIcon(code: string, size = 18): React.ReactNode {
  const norm = code.toLowerCase().trim();
  switch (norm) {
    case 'lawyer': return <Scale size={size} />;
    case 'notary': return <PenTool size={size} />;
    case 'engineer': return <Wrench size={size} />;
    case 'partner': return <Users size={size} />;
    case 'guest': return <User size={size} />;
    case 'accountant': return <Calculator size={size} />;
    case 'financial': return <LineChart size={size} />;
    case 'investor': return <TrendingUp size={size} />;
    case 'mortgage advisor': return <Coins size={size} />;
    case 'cleaning': return <Sparkles size={size} />;
    case 'renovation': return <Hammer size={size} />;
    case 'interior design': return <Palette size={size} />;
    case 'architect': return <Compass size={size} />;
    default: return <Plus size={size} />;
  }
}

export function getPredefinedCategories(language: string, size = 20, customList: any[] = []) {
  const base = [
    { code: 'Accountant', label: getPredefinedCategoryLabel('Accountant', language), color: '#2c3e50', icon: <Briefcase size={size} /> },
    { code: 'Architecture', label: getPredefinedCategoryLabel('Architecture', language), color: '#95a5a6', icon: <PencilRuler size={size} /> },
    { code: 'Banking', label: getPredefinedCategoryLabel('Banking', language), color: '#27ae60', icon: <CircleDollarSign size={size} /> },
    { code: 'Carpentry', label: getPredefinedCategoryLabel('Carpentry', language), color: '#cf6a87', icon: <Hammer size={size} /> },
    { code: 'Electricity', label: getPredefinedCategoryLabel('Electricity', language), color: '#ff4757', icon: <Zap size={size} /> },
    { code: 'Electricity Technician', label: getPredefinedCategoryLabel('Electricity Technician', language), color: '#f5cd79', icon: <Zap size={size} /> },
    { code: 'Engineering', label: getPredefinedCategoryLabel('Engineering', language), color: '#d35400', icon: <Wrench size={size} /> },
    { code: 'Gas', label: getPredefinedCategoryLabel('Gas', language), color: '#e67e22', icon: <Flame size={size} /> },
    { code: 'House committee', label: getPredefinedCategoryLabel('House committee', language), color: '#84817a', icon: <HomeIcon size={size} /> },
    { code: 'Insurance', label: getPredefinedCategoryLabel('Insurance', language), color: '#ff9f43', icon: <ShieldCheck size={size} /> },
    { code: 'Interior design', label: getPredefinedCategoryLabel('Interior design', language), color: '#ff5252', icon: <Palette size={size} /> },
    { code: 'Internet', label: getPredefinedCategoryLabel('Internet', language), color: '#2ecc71', icon: <Wifi size={size} /> },
    { code: 'Lawyer', label: getPredefinedCategoryLabel('Lawyer', language), color: '#7f8c8d', icon: <Scale size={size} /> },
    { code: 'Municipality services', label: getPredefinedCategoryLabel('Municipality services', language), color: '#34495e', icon: <Globe size={size} /> },
    { code: 'Notary', label: getPredefinedCategoryLabel('Notary', language), color: '#a5b1c2', icon: <PenTool size={size} /> },
    { code: 'Painting', label: getPredefinedCategoryLabel('Painting', language), color: '#3dc1d3', icon: <Palette size={size} /> },
    { code: 'Plumbing', label: getPredefinedCategoryLabel('Plumbing', language), color: '#546de5', icon: <Wrench size={size} /> },
    { code: 'Property management', label: getPredefinedCategoryLabel('Property management', language), color: '#1abc9c', icon: <Building2 size={size} /> },
    { code: 'Real Estate office', label: getPredefinedCategoryLabel('Real Estate office', language), color: '#e74c3c', icon: <Building size={size} /> },
    { code: 'Renovation & Construction', label: getPredefinedCategoryLabel('Renovation & Construction', language), color: '#e15f41', icon: <Construction size={size} /> },
    { code: 'Software', label: getPredefinedCategoryLabel('Software', language), color: '#3b82f6', icon: <Laptop size={size} /> },
    { code: 'Tax office', label: getPredefinedCategoryLabel('Tax office', language), color: '#f1c40f', icon: <FileText size={size} /> },
    { code: 'TV', label: getPredefinedCategoryLabel('TV', language), color: '#9b59b6', icon: <Tv size={size} /> },
    { code: 'Water', label: getPredefinedCategoryLabel('Water', language), color: '#3498db', icon: <Droplet size={size} /> },
    { code: 'Other', label: getPredefinedCategoryLabel('Other', language), color: '#16a085', icon: <Briefcase size={size} /> },
  ];

  // Alphabetical sort (A-Z) by label according to active language, keeping 'Other' at the end
  const sortedBase = [...base].sort((a, b) => {
    if (a.code === 'Other') return 1;
    if (b.code === 'Other') return -1;
    return a.label.localeCompare(b.label, (language === 'he' || language === 'ar') ? language : 'en', { sensitivity: 'base' });
  });

  if (!customList || customList.length === 0) {
    return sortedBase;
  }

  const mappedCustom = customList.map((c: any) => ({
    code: c.code || c.label || c,
    label: c.label || c.code || c,
    color: c.color || '#2ece72',
    icon: <Tag size={size} />,
    isCustom: true
  })).sort((a, b) => a.label.localeCompare(b.label, (language === 'he' || language === 'ar') ? language : 'en', { sensitivity: 'base' }));

  return [...sortedBase, ...mappedCustom];
}
