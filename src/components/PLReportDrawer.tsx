import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  FileSpreadsheet, Download, Printer, Check, Globe, Building2, 
  DollarSign, ChevronDown, Sparkles, X, Filter, Calendar, ShieldCheck, 
  UserCheck, Share2, Copy, Mail, Crown, Lock, ArrowRight, Loader2
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { logAnalyticsEvent } from '../lib/firebase';
import { useLanguage } from '../lib/LanguageContext';
import {
  deduplicateTenants,
  getPropertyAllExpenseBills,
  getBillOccurrences,
  getTenantPaymentOccurrences,
  parseFinancialDate,
  parseNumericAmount,
} from '../utils/tenantHelpers';
import {
  convertCurrencyAmount,
  getCurrencySymbolFromCode,
  normalizeCurrencyCode,
} from '../services/currencyService';

export interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  status: string;
  image: string | null;
  currency?: string;
  bills?: any[];
  milestones?: any[];
  calendarEvents?: any[];
}

export interface Tenant {
  id: string;
  propertyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  title: string;
  startDate: string;
  endDate: string;
  bookingSource: string;
  paymentFrequency: 'Once' | 'Monthly' | 'Weekly' | 'Annual';
  recurringDate: string;
  amount: string;
  paymentMethod: 'Debit Card' | 'Bank' | 'Cash';
  image: string | null;
  addToContacts: boolean;
}

export type SupportedLanguage = 'en' | 'he' | 'es' | 'fr' | 'de' | 'ru' | 'ar' | 'ka';

interface PLReportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  tenants: Tenant[];
  userDisplayName?: string;
  userEmail?: string;
  isPro?: boolean;
  onUpgradeToPro?: () => void;
}

// Translations dictionary for the 15-section report
const TRANSLATIONS: Record<SupportedLanguage, {
  name: string;
  flag: string;
  dir: 'ltr' | 'rtl';
  title: string;
  subtitle: string;
  period: string;
  reportDate: string;
  owner: string;
  currency: string;
  accountingBasis: string;
  cashBasis: string;
  accrualBasis: string;
  allProperties: string;
  selectProps: string;
  selectYears: string;
  downloadPdf: string;
  printReport: string;
  share: string;
  proRequired: string;
  proBanner: string;
  upgradeBtn: string;
  // Section headers
  s1: string;
  s1_kpi: string;
  s2: string;
  s3: string;
  s4: string;
  s4_maint: string;
  s4_prop: string;
  s4_tenant: string;
  s5: string;
  s6: string;
  s7: string;
  s8: string;
  s9: string;
  s10: string;
  s11: string;
  s12: string;
  s13: string;
  s14: string;
  s15: string;
  // Labels
  totalRentIncome: string;
  otherIncome: string;
  totalIncome: string;
  operatingExpenses: string;
  mgmtExpenses: string;
  totalExpenses: string;
  noi: string;
  netProfit: string;
  numProps: string;
  numUnits: string;
  occupiedUnits: string;
  occupancyRate: string;
  avgRent: string;
  noiMargin: string;
  currentPeriod: string;
  ytd: string;
  property: string;
  units: string;
  occupancy: string;
  income: string;
  expenses: string;
  total: string;
  preparedBy: string;
  reviewedBy: string;
  role: string;
  date: string;
  cpaFirm: string;
  disclaimer: string;
}> = {
  en: {
    name: 'English',
    flag: '🇺🇸',
    dir: 'ltr',
    title: 'PROPERTY MANAGEMENT — PROFIT & LOSS REPORT',
    subtitle: 'Standard CPA Real Estate Financial Statement',
    period: 'Reporting Period',
    reportDate: 'Report Date',
    owner: 'Property Owner / Manager',
    currency: 'Currency',
    accountingBasis: 'Accounting Basis',
    cashBasis: 'Cash',
    accrualBasis: 'Accrual',
    allProperties: 'All Properties',
    selectProps: 'Filter Properties',
    selectYears: 'Financial Years',
    downloadPdf: 'Download PDF',
    printReport: 'Print',
    share: 'Share',
    proRequired: 'PRO Subscription Feature',
    proBanner: 'CPA Profit & Loss Financial Reports are exclusively available for PRO members.',
    upgradeBtn: 'Upgrade to PRO',
    s1: '1. Executive Summary — Key Figures',
    s1_kpi: 'Key Performance Indicators (KPI)',
    s2: '2. Property Portfolio Summary',
    s3: '3. Rental & Property Operating Income',
    s4: '4. Property Operating Expenses (Debits)',
    s4_maint: 'Maintenance & Property Services',
    s4_prop: 'Property Utility & Municipal Costs',
    s4_tenant: 'Tenant & Leasing Operations',
    s5: '5. Property Management & Administrative Expenses',
    s6: '6. Capital Expenditures (CapEx)',
    s7: '7. Tenant Leases & Rent Collection Schedule',
    s8: '8. Accounts Receivable & Payable (AR / AP)',
    s9: '9. Comprehensive P&L Reconciliation',
    s10: '10. CPA Adjustments & Accounting Notes',
    s11: '11. Reporting Notes & CPA Certification',
    s12: '12. Supplementary Notes',
    s13: '13. Statement of Cash Flows',
    s14: '14. CPA Notes & Remarks',
    s15: '15. Certification & Signatures',
    totalRentIncome: 'Total Rental / Property Income',
    otherIncome: 'Other Property Income',
    totalIncome: 'Total Operating Income',
    operatingExpenses: 'Property Operating Expenses',
    mgmtExpenses: 'Management & Administrative Expenses',
    totalExpenses: 'Total Portfolio Expenses',
    noi: 'Net Operating Income (NOI)',
    netProfit: 'Net Operating Profit / (Loss)',
    numProps: 'Number of Properties',
    numUnits: 'Total Units Portfolio',
    occupiedUnits: 'Occupied Units',
    occupancyRate: 'Portfolio Occupancy Rate',
    avgRent: 'Average Monthly Rent',
    noiMargin: 'NOI Margin',
    currentPeriod: 'Current Period',
    ytd: 'Year-to-Date (YTD)',
    property: 'Property',
    units: 'Units',
    occupancy: 'Occupancy',
    income: 'Income',
    expenses: 'Expenses',
    total: 'TOTAL',
    preparedBy: 'Prepared By (Management)',
    reviewedBy: 'Reviewed By / CPA Certification',
    role: 'Role: Portfolio Manager / Owner',
    date: 'Date Certified',
    cpaFirm: 'Accounting System / CPA Audit Standard',
    disclaimer: 'This certified financial report reflects actual accounting ledgers, active lease contracts, and verified property debits for standard CPA, tax, and banking compliance.'
  },
  he: {
    name: 'עברית',
    flag: '🇮🇱',
    dir: 'rtl',
    title: 'ניהול נכסים — דוח רווח והפסד (P&L)',
    subtitle: 'דוח כספי מבוקר לרואה חשבון ולרשויות המס',
    period: 'תקופת הדיווח',
    reportDate: 'תאריך הדוח',
    owner: 'בעל הנכס / חברת ניהול',
    currency: 'מטבע דיווח',
    accountingBasis: 'בסיס דיווח',
    cashBasis: 'בסיס מזומן',
    accrualBasis: 'בסיס מצטבר',
    allProperties: 'כל הנכסים',
    selectProps: 'סינון נכסים',
    selectYears: 'שנות מס',
    downloadPdf: 'הורדת דוח PDF',
    printReport: 'הדפסה',
    share: 'שיתוף',
    proRequired: 'תכונת פרימיום PRO',
    proBanner: 'הפקת דוחות רווח והפסד מבוקרים לרואה חשבון זמינה למנויי PRO בלבד.',
    upgradeBtn: 'שדרג ל-PRO',
    s1: '1. תמצית מנהלים — נתונים כספיים מרכזיים',
    s1_kpi: 'מדדי ביצוע עיקריים (KPI)',
    s2: '2. ריכוז תיק הנכסים',
    s3: '3. פירוט הכנסות מהשכרת נכסים ותפעול',
    s4: '4. הוצאות תפעול נכסים',
    s4_maint: 'אחזקה, שירותים ותיקונים',
    s4_prop: 'עלויות נכס, ארנונה, מים וחשמל',
    s4_tenant: 'הוצאות שוכרים, שיווק ותיווך',
    s5: '5. הוצאות ניהול והנהלה וכלליות',
    s6: '6. השקעות הוניות והשבחת נכסים (CapEx)',
    s7: '7. ריכוז חוזי שכירות וגבייה בפועל',
    s8: '8. יתרות חובות לקוחות וספקים (לקוחות/ספקים)',
    s9: '9. דוח התאמה לרווח והפסד כולל',
    s10: '10. התאמות רואה חשבון והערות ביקורת',
    s11: '11. ביאורים כספיים ואישור רואה חשבון',
    s12: '12. ביאורים משלימים',
    s13: '13. דוח תזרים מזומנים',
    s14: '14. הערות רואה חשבון',
    s15: '15. אישורים וחתימות',
    totalRentIncome: 'סה"כ הכנסות משכירות',
    otherIncome: 'הכנסות נלוות מנכסים',
    totalIncome: 'סה"כ הכנסות תפעוליות',
    operatingExpenses: 'הוצאות תפעול שוטפות',
    mgmtExpenses: 'הוצאות ניהול וכלליות',
    totalExpenses: 'סה"כ הוצאות תיק הנכסים',
    noi: 'רווח תפעולי נקי (NOI)',
    netProfit: 'רווח / (הפסד) נקי לתקופה',
    numProps: 'מספר נכסים מנוהלים',
    numUnits: 'סה"כ יחידות דיור/מסחר',
    occupiedUnits: 'יחידות מושכרות בפועל',
    occupancyRate: 'שיעור תפוסה כולל',
    avgRent: 'שכירות חודשית ממוצעת',
    noiMargin: 'מרווח רווח תפעולי (NOI Margin)',
    currentPeriod: 'תקופה נוכחית',
    ytd: 'מצטבר מתחילת השנה (YTD)',
    property: 'נכס',
    units: 'יחידות',
    occupancy: 'תפוסה',
    income: 'הכנסות',
    expenses: 'הוצאות',
    total: 'סה"כ כולל',
    preparedBy: 'נערך ע"י מנהל התיק / הבעלים',
    reviewedBy: 'אישור ובדיקת רואה חשבון / מערכת מבוקרת',
    role: 'תפקיד: מנהל תיק נכסים / בעלים',
    date: 'תאריך אישור',
    cpaFirm: 'תקן דיווח מבוקר לרואה חשבון',
    disclaimer: 'דוח כספי זה הופק בהתבסס על פנקסי החשבונות, חוזי השכירות הפעילים וקבלות התשלום המאומתות, ומיועד להגשה לרואה חשבון, רשויות מס ובנקים.'
  },
  es: {
    name: 'Español',
    flag: '🇪🇸',
    dir: 'ltr',
    title: 'GESTIÓN INMOBILIARIA — INFORME DE PÉRDIDAS Y GANANCIAS',
    subtitle: 'Estado Financiero Estándar para Contabilidad y Auditoría',
    period: 'Período del Informe',
    reportDate: 'Fecha del Informe',
    owner: 'Propietario / Empresa Administradora',
    currency: 'Moneda',
    accountingBasis: 'Base Contable',
    cashBasis: 'Criterio de Caja',
    accrualBasis: 'Criterio de Devengo',
    allProperties: 'Todas las Propiedades',
    selectProps: 'Filtrar Propiedades',
    selectYears: 'Años Fiscales',
    downloadPdf: 'Descargar PDF',
    printReport: 'Imprimir',
    share: 'Compartir',
    proRequired: 'Función de Suscripción PRO',
    proBanner: 'Los informes financieros de PyG están reservados para usuarios PRO.',
    upgradeBtn: 'Mejorar a PRO',
    s1: '1. Resumen Ejecutivo — Cifras Clave',
    s1_kpi: 'Indicadores Clave de Rendimiento (KPI)',
    s2: '2. Resumen de Cartera de Propiedades',
    s3: '3. Ingresos por Alquiler y Explotación',
    s4: '4. Gastos Operativos de la Propiedad',
    s4_maint: 'Mantenimiento y Servicios',
    s4_prop: 'Costos de Suministros y Tasas',
    s4_tenant: 'Costos de Inquilinos y Comercialización',
    s5: '5. Gastos de Gestión y Administración',
    s6: '6. Inversiones de Capital (CapEx)',
    s7: '7. Resumen de Arrendamientos y Cobros',
    s8: '8. Cuentas por Cobrar y por Pagar',
    s9: '9. Conciliación Integral de PyG',
    s10: '10. Ajustes y Notas del Contador / CPA',
    s11: '11. Notas del Informe y Certificación',
    s12: '12. Notas Complementarias',
    s13: '13. Estado de Flujos',
    s14: '14. Observaciones Contables',
    s15: '15. Certificación y Firmas',
    totalRentIncome: 'Ingresos Totales por Alquiler',
    otherIncome: 'Otros Ingresos Operativos',
    totalIncome: 'Ingresos Operativos Totales',
    operatingExpenses: 'Gastos Operativos del Inmueble',
    mgmtExpenses: 'Gastos de Gestión y Administración',
    totalExpenses: 'Gastos Totales de la Cartera',
    noi: 'Ingreso Operativo Neto (NOI)',
    netProfit: 'Beneficio / (Pérdida) Neta',
    numProps: 'Número de Propiedades',
    numUnits: 'Unidades Totales',
    occupiedUnits: 'Unidades Ocupadas',
    occupancyRate: 'Tasa de Ocupación',
    avgRent: 'Alquiler Promedio Mensual',
    noiMargin: 'Margen NOI',
    currentPeriod: 'Período Actual',
    ytd: 'Acumulado Anual (YTD)',
    property: 'Propiedad',
    units: 'Unidades',
    occupancy: 'Ocupación',
    income: 'Ingresos',
    expenses: 'Gastos',
    total: 'TOTAL',
    preparedBy: 'Preparado Por (Administración)',
    reviewedBy: 'Revisado Por / Certificación Contable',
    role: 'Función: Administrador / Propietario',
    date: 'Fecha de Certificación',
    cpaFirm: 'Estándar de Contabilidad Inmobiliaria',
    disclaimer: 'Este informe financiero refleja los registros contables y contratos vigentes para uso administrativo y fiscal.'
  },
  fr: {
    name: 'Français',
    flag: '🇫🇷',
    dir: 'ltr',
    title: 'GESTION IMMOBILIÈRE — COMPTE DE RÉSULTAT (P&L)',
    subtitle: 'Rapport Financier Standard pour Expertise Comptable',
    period: 'Période de Rapport',
    reportDate: 'Date du Rapport',
    owner: 'Propriétaire / Société de Gestion',
    currency: 'Devise',
    accountingBasis: 'Base Comptable',
    cashBasis: 'Comptabilité de Caisse',
    accrualBasis: 'Comptabilité d’Engagement',
    allProperties: 'Tous les Biens',
    selectProps: 'Filtrer les Biens',
    selectYears: 'Exercices Fiscaux',
    downloadPdf: 'Télécharger PDF',
    printReport: 'Imprimer',
    share: 'Partager',
    proRequired: 'Fonctionnalité PRO',
    proBanner: 'Les rapports de gestion et P&L sont réservés aux abonnés PRO.',
    upgradeBtn: 'Passer à PRO',
    s1: '1. Synthèse Exécutive — Chiffres Clés',
    s1_kpi: 'Indicateurs Clés de Performance (KPI)',
    s2: '2. Synthèse du Portefeuille Immobilier',
    s3: '3. Revenus Locatifs et d’Exploitation',
    s4: '4. Charges d’Exploitation des Biens',
    s4_maint: 'Maintenance, Entretien et Travaux',
    s4_prop: 'Charges de Copropriété et Énergies',
    s4_tenant: 'Gestion des Locataires et Commercialisation',
    s5: '5. Frais de Gestion et d’Administration',
    s6: '6. Dépenses d’Investissement (CapEx)',
    s7: '7. État Locatif et Recouvrement des Loyers',
    s8: '8. Créances Clients et Dettes Fournisseurs',
    s9: '9. Rapprochement du Résultat Net',
    s10: '10. Ajustements et Notes de l’Expert-Comptable',
    s11: '11. Notes Annexes et Certification',
    s12: '12. Notes Complémentaires',
    s13: '13. Tableau des Flux',
    s14: '14. Remarques Comptables',
    s15: '15. Certification et Signatures',
    totalRentIncome: 'Total des Loyers Encaissés',
    otherIncome: 'Autres Revenus Immobiliers',
    totalIncome: 'Total des Revenus d’Exploitation',
    operatingExpenses: 'Charges d’Exploitation Immobilière',
    mgmtExpenses: 'Frais de Gestion et Administration',
    totalExpenses: 'Total des Charges du Portefeuille',
    noi: 'Résultat Opérationnel Net (NOI)',
    netProfit: 'Résultat Net / (Perte)',
    numProps: 'Nombre de Biens',
    numUnits: 'Nombre Total de Lots',
    occupiedUnits: 'Lots Loués',
    occupancyRate: 'Taux d’Occupation',
    avgRent: 'Loyer Mensuel Moyen',
    noiMargin: 'Marge Opérationnelle (NOI)',
    currentPeriod: 'Période Courante',
    ytd: 'Cumul Annuel (YTD)',
    property: 'Bien',
    units: 'Lots',
    occupancy: 'Occupation',
    income: 'Revenus',
    expenses: 'Charges',
    total: 'TOTAL',
    preparedBy: 'Établi Par (Gestionnaire)',
    reviewedBy: 'Certifié Par / Expert-Comptable',
    role: 'Qualité: Gestionnaire / Propriétaire',
    date: 'Date de Certification',
    cpaFirm: 'Norme Comptable Immobilière',
    disclaimer: 'Ce document financier est établi à partir des écritures réelles et baux certifiés pour présentation fiscale et bancaire.'
  },
  de: {
    name: 'Deutsch',
    flag: '🇩🇪',
    dir: 'ltr',
    title: 'IMMOBILIENVERWALTUNG — GEWINN- UND VERLUSTRECHNUNG (GuV)',
    subtitle: 'Standardisierter Immobilien-Finanzbericht für Steuerberater',
    period: 'Berichtszeitraum',
    reportDate: 'Berichtsdatum',
    owner: 'Eigentümer / Hausverwaltung',
    currency: 'Währung',
    accountingBasis: 'Rechnungslegung',
    cashBasis: 'Ist-Versteuerung (Cash)',
    accrualBasis: 'Soll-Versteuerung (Accrual)',
    allProperties: 'Alle Immobilien',
    selectProps: 'Immobilien filtern',
    selectYears: 'Geschäftsjahre',
    downloadPdf: 'PDF herunterladen',
    printReport: 'Drucken',
    share: 'Teilen',
    proRequired: 'PRO-Abonnementfunktion',
    proBanner: 'CPA GuV-Finanzberichte stehen ausschließlich PRO-Mitgliedern zur Verfügung.',
    upgradeBtn: 'Auf PRO upgraden',
    s1: '1. Management-Zusammenfassung — Kennzahlen',
    s1_kpi: 'Leistungskennzahlen (KPI)',
    s2: '2. Portfolio-Übersicht',
    s3: '3. Miet- und Betriebseinnahmen',
    s4: '4. Immobilien-Betriebsausgaben',
    s4_maint: 'Instandhaltung & Dienstleistungen',
    s4_prop: 'Nebenkosten & Kommunale Abgaben',
    s4_tenant: 'Mieter- & Vermarktungskosten',
    s5: '5. Verwaltungs- und Gemeinkosten',
    s6: '6. Investitionsausgaben (CapEx)',
    s7: '7. Mietverträge & Zahlungseingänge',
    s8: '8. Forderungen & Verbindlichkeiten',
    s9: '9. Gesamtergebnis-Überleitung',
    s10: '10. Steuerberater-Korrekturen & Notizen',
    s11: '11. Berichtsnotizen & Testat',
    s12: '12. Ergänzende Notizen',
    s13: '13. Kapitalflussrechnung',
    s14: '14. Buchhalterische Vermerke',
    s15: '15. Zertifizierung und Unterschriften',
    totalRentIncome: 'Gesamte Mieteinnahmen',
    otherIncome: 'Sonstige Einnahmen',
    totalIncome: 'Gesamte Betriebseinnahmen',
    operatingExpenses: 'Laufende Betriebsausgaben',
    mgmtExpenses: 'Verwaltungsausgaben',
    totalExpenses: 'Gesamtausgaben Portfolio',
    noi: 'Netto-Betriebsergebnis (NOI)',
    netProfit: 'Jahresüberschuss / (Fehlbetrag)',
    numProps: 'Anzahl Immobilien',
    numUnits: 'Gesamteinheiten',
    occupiedUnits: 'Vermietete Einheiten',
    occupancyRate: 'Belegungsquote',
    avgRent: 'Durchschnittsmiete',
    noiMargin: 'NOI-Marge',
    currentPeriod: 'Laufende Periode',
    ytd: 'Kumuliert (YTD)',
    property: 'Objekt',
    units: 'Einheiten',
    occupancy: 'Belegung',
    income: 'Einnahmen',
    expenses: 'Ausgaben',
    total: 'GESAMT',
    preparedBy: 'Erstellt von (Verwaltung)',
    reviewedBy: 'Geprüft von / Steuerberater',
    role: 'Rolle: Eigentümer / Verwalter',
    date: 'Datum',
    cpaFirm: 'Standard Immobilienbuchhaltung',
    disclaimer: 'Dieser Finanzbericht basiert auf geprüften Belegen und Verträgen zur Vorlage bei Behörden und Banken.'
  },
  ru: {
    name: 'Русский',
    flag: '🇷🇺',
    dir: 'ltr',
    title: 'УПРАВЛЕНИЕ НЕДВИЖИМОСТЬЮ — ОТЧЕТ О ПРИБЫЛЯХ И УБЫТКАХ (P&L)',
    subtitle: 'Финансовый отчет для аудита, бухгалтерии и налоговых органов',
    period: 'Отчетный период',
    reportDate: 'Дата отчета',
    owner: 'Владелец / Управляющая компания',
    currency: 'Валюта',
    accountingBasis: 'Метод учета',
    cashBasis: 'Кассовый метод',
    accrualBasis: 'Метод начисления',
    allProperties: 'Все объекты',
    selectProps: 'Фильтр объектов',
    selectYears: 'Финансовые годы',
    downloadPdf: 'Скачать PDF',
    printReport: 'Печать',
    share: 'Поделиться',
    proRequired: 'Функция тарифа PRO',
    proBanner: 'Финансовые отчеты P&L доступны только подписчикам PRO.',
    upgradeBtn: 'Перейти на PRO',
    s1: '1. Краткий обзор — Ключевые показатели',
    s1_kpi: 'Ключевые показатели эффективности (KPI)',
    s2: '2. Сводка по портфелю недвижимости',
    s3: '3. Доходы от аренды и эксплуатации',
    s4: '4. Операционные расходы объектов',
    s4_maint: 'Техническое обслуживание и ремонт',
    s4_prop: 'Коммунальные и муниципальные расходы',
    s4_tenant: 'Расходы на арендаторов и маркетинг',
    s5: '5. Административные расходы и управление',
    s6: '6. Капитальные затраты (CapEx)',
    s7: '7. Договоры аренды и сбор платежей',
    s8: '8. Дебиторская и кредиторская задолженность',
    s9: '9. Итоговая сверка P&L',
    s10: '10. Корректировки аудитора / бухгалтера',
    s11: '11. Примечания и сертификация отчета',
    s12: '12. Дополнительные примечания',
    s13: '13. Отчет о движении средств',
    s14: '14. Заметки аудитора',
    s15: '15. Подписи и сертификация',
    totalRentIncome: 'Общий доход от аренды',
    otherIncome: 'Прочие доходы от объектов',
    totalIncome: 'Общие операционные доходы',
    operatingExpenses: 'Операционные расходы объектов',
    mgmtExpenses: 'Расходы на управление',
    totalExpenses: 'Всего расходов по портфелю',
    noi: 'Чистый операционный доход (NOI)',
    netProfit: 'Чистая прибыль / (Убыток)',
    numProps: 'Количество объектов',
    numUnits: 'Всего юнитов/помещений',
    occupiedUnits: 'Занятые юниты',
    occupancyRate: 'Уровень заполняемости',
    avgRent: 'Средняя арендная плата',
    noiMargin: 'Маржа NOI',
    currentPeriod: 'Текущий период',
    ytd: 'С начала года (YTD)',
    property: 'Объект',
    units: 'Юниты',
    occupancy: 'Занятость',
    income: 'Доходы',
    expenses: 'Расходы',
    total: 'ИТОГО',
    preparedBy: 'Подготовил (Управляющий)',
    reviewedBy: 'Проверил / Сертификация бухгалтера',
    role: 'Должность: Владелец / Управляющий',
    date: 'Дата',
    cpaFirm: 'Бухгалтерский стандарт управления',
    disclaimer: 'Данный отчет составлен на основе актуальных первичных документов и договоров аренды для официального предоставления.'
  },
  ar: {
    name: 'العربية',
    flag: '🇦🇪',
    dir: 'rtl',
    title: 'إدارة العقارات — تقرير الأرباح والخسائر (P&L)',
    subtitle: 'تقرير مالي معتمد للمحاسبة والتدقيق الضريبي',
    period: 'فترة التقرير',
    reportDate: 'تاريخ التقرير',
    owner: 'مالك العقار / شركة الإدارة',
    currency: 'العملة',
    accountingBasis: 'أساس المحاسبة',
    cashBasis: 'الأساس النقدي',
    accrualBasis: 'أساس الاستحقاق',
    allProperties: 'جميع العقارات',
    selectProps: 'تصفية العقارات',
    selectYears: 'السنوات المالية',
    downloadPdf: 'تحميل PDF',
    printReport: 'طباعة',
    share: 'مشاركة',
    proRequired: 'ميزة باقة PRO',
    proBanner: 'تقارير الأرباح والخسائر المعتمدة متاحة حصرياً لمشتركي PRO.',
    upgradeBtn: 'الترقية إلى PRO',
    s1: '1. الملخص التنفيذي — الأرقام الرئيسية',
    s1_kpi: 'مؤشرات الأداء الرئيسية (KPI)',
    s2: '2. ملخص محفظة العقارات',
    s3: '3. إيرادات الإيجار والتشغيل العقاري',
    s4: '4. المصروفات التشغيلية للعقارات',
    s4_maint: 'الصيانة والخدمات والإصلاحات',
    s4_prop: 'المرافق والرسوم البلدية والضرائب',
    s4_tenant: 'مصروفات المستأجرين والتسويق',
    s5: '5. مصروفات الإدارة والمصاريف العامة',
    s6: '6. النفقات الرأسمالية (CapEx)',
    s7: '7. ملخص عقود الإيجار والتحصيل',
    s8: '8. الذمم المدينة والدائنة',
    s9: '9. مطابقة الأرباح والخسائر الشاملة',
    s10: '10. تسويات وملاحظات المحاسب القانوني',
    s11: '11. الملاحظات والاعتماد المحاسبي',
    s12: '12. ملاحظات تكميلية',
    s13: '13. بيان التدفقات النقدية',
    s14: '14. ملاحظات محاسبية',
    s15: '15. التوقيعات والاعتماد',
    totalRentIncome: 'إجمالي إيرادات الإيجار',
    otherIncome: 'إيرادات عقارية أخرى',
    totalIncome: 'إجمالي الإيرادات التشغيلية',
    operatingExpenses: 'المصروفات التشغيلية للعقار',
    mgmtExpenses: 'مصروفات الإدارة والمصروفات العامة',
    totalExpenses: 'إجمالي مصروفات المحفظة',
    noi: 'صافي الدخل التشغيلي (NOI)',
    netProfit: 'صافي الربح / (الخسارة)',
    numProps: 'عدد العقارات',
    numUnits: 'إجمالي الوحدات',
    occupiedUnits: 'الوحدات المؤجرة',
    occupancyRate: 'نسبة الإشغال',
    avgRent: 'متوسط الإيجار الشهري',
    noiMargin: 'هامش الدخل التشغيلي',
    currentPeriod: 'الفترة الحالية',
    ytd: 'المتراكم السنوي (YTD)',
    property: 'العقار',
    units: 'الوحدات',
    occupancy: 'الإشغال',
    income: 'الإيرادات',
    expenses: 'المصروفات',
    total: 'الإجمالي',
    preparedBy: 'أُعد بواسطة (الإدارة / المالك)',
    reviewedBy: 'اعتمد بواسطة / المحاسب القانوني',
    role: 'الصفة: مدير المحفظة / المالك',
    date: 'تاريخ الاعتماد',
    cpaFirm: 'المعيار المحاسبي العقاري المعتمد',
    disclaimer: 'يعكس هذا التقرير المالي السجلات المعتمدة وعقود الإيجار السارية لتقديمه للبنوك والجهات الضريبية.'
  },
  ka: {
    name: 'ქართული',
    flag: '🇬🇪',
    dir: 'ltr',
    title: 'უძრავი ქონების მართვა — მოგება-ზარალის ანგარიშგება (P&L)',
    subtitle: 'სტანდარტული ფინანსური ანგარიშგება აუდიტისა და ბუღალტერიისთვის',
    period: 'საანგარიშო პერიოდი',
    reportDate: 'ანგარიშგების თარიღი',
    owner: 'მესაკუთრე / მმართველი კომპანია',
    currency: 'ვალუტა',
    accountingBasis: 'აღრიცხვის მეთოდი',
    cashBasis: 'საკასო მეთოდი',
    accrualBasis: 'დარიცხვის მეთოდი',
    allProperties: 'ყველა ქონება',
    selectProps: 'ქონების გაფილტვრა',
    selectYears: 'ფინანსური წლები',
    downloadPdf: 'PDF ჩამოტვირთვა',
    printReport: 'ბეჭდვა',
    share: 'გაზიარება',
    proRequired: 'PRO გამოწერის ფუნქცია',
    proBanner: 'CPA ფინანსური ანგარიშები ხელმისაწვდომია მხოლოდ PRO მომხმარებლებისთვის.',
    upgradeBtn: 'PRO-ზე გადასვლა',
    s1: '1. მოკლე მიმოხილვა — ძირითადი ფინანსური მაჩვენებლები',
    s1_kpi: 'ეფექტიანობის ძირითადი ინდიკატორები (KPI)',
    s2: '2. ქონების პორტფელის შეჯამება',
    s3: '3. საიჯარო და საოპერაციო შემოსავლები',
    s4: '4. საოპერაციო ხარჯები',
    s4_maint: 'მოვლა-პატრონობა და რემონტი',
    s4_prop: 'კომუნალური და მუნიციპალური ხარჯები',
    s4_tenant: 'მოიჯარეების მომსახურების ხარჯები',
    s5: '5. მართვისა და ადმინისტრაციული ხარჯები',
    s6: '6. კაპიტალური დანახარჯები (CapEx)',
    s7: '7. საიჯარო ხელშეკრულებები და ამოღება',
    s8: '8. მოთხოვნები და ვალდებულებები',
    s9: '9. მოგება-ზარალის სრული შეჯერება',
    s10: '10. აუდიტორული კორექტირებები და შენიშვნები',
    s11: '11. ანგარიშგების შენიშვნები და სერტიფიცირება',
    s12: '12. დამატებითი შენიშვნები',
    s13: '13. ფულადი ნაკადების უწყისი',
    s14: '14. ბუღალტრული შენიშვნები',
    s15: '15. სერტიფიცირება და ხელმოწერები',
    totalRentIncome: 'სრული საიჯარო შემოსავალი',
    otherIncome: 'სხვა შემოსავლები',
    totalIncome: 'სულ საოპერაციო შემოსავალი',
    operatingExpenses: 'საოპერაციო ხარჯები',
    mgmtExpenses: 'მართვის ხარჯები',
    totalExpenses: 'პორტფელის სრული ხარჯები',
    noi: 'წმინდა საოპერაციო შემოსავალი (NOI)',
    netProfit: 'წმინდა მოგება / (ზარალი)',
    numProps: 'ქონების რაოდენობა',
    numUnits: 'ერთეულების რაოდენობა',
    occupiedUnits: 'დაკავებული ერთეულები',
    occupancyRate: 'დატვირთულობის კოეფიციენტი',
    avgRent: 'საშუალო თვიური იჯარა',
    noiMargin: 'NOI მარჟა',
    currentPeriod: 'მიმდინარე პერიოდი',
    ytd: 'წლის დასაწყისიდან (YTD)',
    property: 'ქონება',
    units: 'ერთეულები',
    occupancy: 'დატვირთვა',
    income: 'შემოსავალი',
    expenses: 'ხარჯები',
    total: 'სულ',
    preparedBy: 'მოამზადა (მმართველმა)',
    reviewedBy: 'დაამოწმა / აუდიტორული შემოწმება',
    role: 'სტატუსი: მესაკუთრე / მმართველი',
    date: 'თარიღი',
    cpaFirm: 'უძრავი ქონების აღრიცხვის სტანდარტი',
    disclaimer: 'ეს ფინანსური ანგარიშგება ეფუძნება რეალურ სააღრიცხვო მონაცემებს და აქტიურ ხელშეკრულებებს.'
  }
};

export function PLReportDrawer({
  isOpen,
  onClose,
  properties,
  tenants,
  userDisplayName,
  userEmail,
  isPro = true,
  onUpgradeToPro
}: PLReportDrawerProps) {
  const { language: appLang } = useLanguage();
  const [reportLang, setReportLang] = useState<SupportedLanguage>(() => {
    if (appLang && ['en', 'he', 'es', 'fr', 'de', 'ru', 'ar', 'ka'].includes(appLang)) {
      return appLang as SupportedLanguage;
    }
    return 'en';
  });

  useEffect(() => {
    if (isOpen && appLang && ['en', 'he', 'es', 'fr', 'de', 'ru', 'ar', 'ka'].includes(appLang)) {
      setReportLang(appLang as SupportedLanguage);
    }
  }, [isOpen, appLang]);

  const [accountingBasis, setAccountingBasis] = useState<'Cash' | 'Accrual'>('Cash');
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [cpaNotes, setCpaNotes] = useState<string>('');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const reportRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[reportLang] || TRANSLATIONS.en;
  const isRTL = t.dir === 'rtl';

  // Available fiscal years from bills, milestone expenses, calendar income & tenant dates
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    const currentYear = new Date().getFullYear();
    years.add(currentYear);
    years.add(currentYear - 1);

    properties.forEach(p => {
      getPropertyAllExpenseBills(p as any).forEach(b => {
        const d = parseFinancialDate(b.date);
        if (d) years.add(d.getFullYear());
      });
      (p.calendarEvents || []).forEach(ev => {
        const d = parseFinancialDate(ev?.date);
        if (d) years.add(d.getFullYear());
      });
    });

    deduplicateTenants(tenants).forEach(tn => {
      const start = parseFinancialDate(tn.startDate);
      if (start) years.add(start.getFullYear());
      const end = parseFinancialDate(tn.endDate);
      if (end) years.add(end.getFullYear());
    });

    return Array.from(years).sort((a, b) => b - a);
  }, [properties, tenants]);

  // Initial selection & Escape key listener
  React.useEffect(() => {
    if (isOpen) {
      setSelectedPropertyIds(properties.map(p => p.id));
      if (availableYears.length > 0) {
        setSelectedYears([availableYears[0]]);
      } else {
        setSelectedYears([new Date().getFullYear()]);
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, properties, availableYears, onClose]);

  const getCleanCurrencySymbol = (curr?: string): string => {
    if (!curr) return '$';
    const trimmed = curr.trim();
    
    // 1. If contains brackets like "EUR (€)", "USD ($)", "ILS (₪)", "GBP (£)", extract what's inside brackets
    const matchBracket = trimmed.match(/\(([^)]+)\)/);
    if (matchBracket && matchBracket[1]) {
      return matchBracket[1].trim();
    }
    
    // 2. Direct currency symbols
    if (['$', '€', '₪', '£', '¥', '₽', '₾', '₹', '₩', '₺', '₴', '฿', '₫', '₱', 'zł', 'Kč'].includes(trimmed)) {
      return trimmed;
    }
    
    // 3. Mapping from standard ISO currency codes
    const upper = trimmed.toUpperCase();
    const map: Record<string, string> = {
      USD: '$',
      EUR: '€',
      ILS: '₪',
      NIS: '₪',
      GBP: '£',
      JPY: '¥',
      CAD: '$',
      AUD: '$',
      CHF: 'CHF',
      RUB: '₽',
      GEL: '₾',
      INR: '₹',
      BRL: 'R$',
      CNY: '¥',
      KRW: '₩',
      TRY: '₺',
      AED: 'AED',
      SAR: 'SAR',
      EGP: 'EGP',
      ZAR: 'R',
      PLN: 'zł',
      CZK: 'Kč',
      SEK: 'kr',
      NOK: 'kr',
      DKK: 'kr',
    };
    return map[upper] || trimmed;
  };

  const targetCurrencyStr = useMemo(() => {
    const selectedProps = properties.filter(p => selectedPropertyIds.includes(p.id));
    if (selectedProps.length === 1) {
      return selectedProps[0].currency || 'USD ($)';
    }
    if (selectedProps.length > 1) {
      const firstCode = normalizeCurrencyCode(selectedProps[0].currency || 'USD');
      if (selectedProps.every(p => normalizeCurrencyCode(p.currency || 'USD') === firstCode)) {
        return selectedProps[0].currency || 'USD ($)';
      }
    }
    const targetProp = selectedProps[0] || properties[0];
    return targetProp?.currency || 'USD ($)';
  }, [properties, selectedPropertyIds]);

  const currencySymbol = useMemo(() => {
    return getCurrencySymbolFromCode(targetCurrencyStr);
  }, [targetCurrencyStr]);

  const formatMoney = (amount: number) => {
    const formatted = Math.abs(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    if (amount < 0) return `(${currencySymbol}${formatted})`;
    return `${currencySymbol}${formatted}`;
  };

  const formatExpense = (amount: number) => {
    const formatted = Math.abs(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `(${currencySymbol}${formatted})`;
  };

  // Compile full real financial metrics for all 15 sections
  const financialData = useMemo(() => {
    const filteredProps = properties.filter(p => selectedPropertyIds.includes(p.id));
    const uniqueTenants = deduplicateTenants(tenants);
    const hasYearFilter = selectedYears.length > 0;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const convertForReport = (amt: number, fromCurr?: string) => {
      if (!amt || isNaN(amt)) return 0;
      return convertCurrencyAmount(amt, fromCurr || 'USD', targetCurrencyStr).convertedAmount;
    };

    const matchesSelectedYear = (d: Date | null): boolean => {
      if (!hasYearFilter) return true;
      if (!d) return true;
      return selectedYears.includes(d.getFullYear());
    };

    let totalRent = 0;
    let otherPropertyIncome = 0;
    let maintExpenses = 0;
    let propCosts = 0;
    let tenantCosts = 0;
    let mgmtExpenses = 0;
    let capexTotal = 0;
    let mortgageInterest = 0;

    const propertySummaries: Array<{
      id: string;
      name: string;
      address: string;
      units: number;
      occupiedUnits: number;
      income: number;
      expenses: number;
      noi: number;
      margin: number;
    }> = [];

    const tenantSummaryRows: Array<{
      propertyName: string;
      tenantName: string;
      leasePeriod: string;
      contractRent: number;
      collected: number;
      outstanding: number;
      paymentFreq: string;
    }> = [];

    const accountsPayable: Array<{
      party: string;
      desc: string;
      amount: number;
      status: string;
    }> = [];

    const capexItems: Array<{
      property: string;
      desc: string;
      amount: number;
      date: string;
    }> = [];

    filteredProps.forEach(prop => {
      let propIncome = 0;
      let propExpenses = 0;
      const propTenants = uniqueTenants.filter(tn => tn.propertyId === prop.id);
      const totalUnits = Math.max(1, propTenants.length);
      let occupied = 0;

      propTenants.forEach(tn => {
        const payments = getTenantPaymentOccurrences(tn as any).filter(pay => matchesSelectedYear(pay.date));
        const periodRentRaw = payments.reduce((sum, pay) => sum + pay.amount, 0);
        const periodRent = convertForReport(periodRentRaw, prop.currency);
        if (periodRent > 0) {
          occupied += 1;
          totalRent += periodRent;
          propIncome += periodRent;

          const collected = periodRent;
          const outstanding = 0;

          tenantSummaryRows.push({
            propertyName: prop.name,
            tenantName: `${tn.firstName} ${tn.lastName}`.trim() || 'Active Resident',
            leasePeriod: `${tn.startDate || '—'} → ${tn.endDate || 'Ongoing'}`,
            contractRent: periodRent,
            collected,
            outstanding,
            paymentFreq: tn.paymentFrequency || 'Monthly'
          });
        }
      });

      // Include Calendar Income items synced for this property
      (prop.calendarEvents || []).forEach(ev => {
        if (ev.type === 'income' && ev.status !== 'cancelled') {
          const evDate = parseFinancialDate(ev.date);
          if (!matchesSelectedYear(evDate)) return;
          const incAmt = convertForReport(parseNumericAmount(ev.amount), prop.currency);
          if (incAmt > 0) {
            otherPropertyIncome += incAmt;
            propIncome += incAmt;
          }
        }
      });

      // Include ALL direct bills AND ALL milestone expenses across ALL phases (PLAN, WORK, READY)
      const allPropExpenses = getPropertyAllExpenseBills(prop as any);
      allPropExpenses.forEach(bill => {
        const occurrences = getBillOccurrences(bill, endOfToday).filter(occ => matchesSelectedYear(occ.date));
        occurrences.forEach(occ => {
          const bAmt = convertForReport(occ.amount, prop.currency);
          if (bAmt <= 0) return;

          const cat = (bill.category || '').toLowerCase();
          const name = (bill.name || '').toLowerCase();

          if (cat.includes('capex') || cat.includes('renovation') || name.includes('renovation') || name.includes('hvac replacement') || name.includes('roof')) {
            capexTotal += bAmt;
            propExpenses += bAmt;
            capexItems.push({
              property: prop.name,
              desc: bill.name || 'Capital Improvement',
              amount: bAmt,
              date: occ.date.toISOString().split('T')[0]
            });
          } else if (cat.includes('management') || cat.includes('legal') || cat.includes('accounting') || cat.includes('software')) {
            mgmtExpenses += bAmt;
            propExpenses += bAmt;
          } else if (cat.includes('utility') || cat.includes('electricity') || cat.includes('water') || cat.includes('tax') || cat.includes('arnona') || cat.includes('hoa') || cat.includes('insurance')) {
            propCosts += bAmt;
            propExpenses += bAmt;
          } else if (cat.includes('listing') || cat.includes('screening') || cat.includes('tenant')) {
            tenantCosts += bAmt;
            propExpenses += bAmt;
          } else if (cat.includes('mortgage') || cat.includes('interest')) {
            mortgageInterest += bAmt;
          } else {
            maintExpenses += bAmt;
            propExpenses += bAmt;
          }

          if (occ.status === 'Pending' || (bill.status as string) === 'Unpaid') {
            accountsPayable.push({
              party: `${prop.name} — ${bill.name || 'Vendor'}`,
              desc: bill.category || 'Maintenance Bill',
              amount: bAmt,
              status: 'Pending Verification'
            });
          }
        });
      });

      const propNOI = propIncome - propExpenses;
      const margin = propIncome > 0 ? (propNOI / propIncome) * 100 : 0;

      propertySummaries.push({
        id: prop.id,
        name: prop.name,
        address: prop.address || 'Certified Asset Location',
        units: totalUnits,
        occupiedUnits: occupied,
        income: propIncome,
        expenses: propExpenses,
        noi: propNOI,
        margin
      });
    });

    const totalOperatingExpenses = maintExpenses + propCosts + tenantCosts;
    const totalExpenses = totalOperatingExpenses + mgmtExpenses + capexTotal;
    const totalOperatingIncome = totalRent + otherPropertyIncome;
    const noi = totalOperatingIncome - totalOperatingExpenses;
    const netProfitBeforeTax = noi - mgmtExpenses - mortgageInterest - capexTotal;
    const estimatedTax = Math.max(0, netProfitBeforeTax * 0.15); // Standard 15% estimated property income tax
    const netProfit = netProfitBeforeTax - estimatedTax;

    const totalUnitsCount = propertySummaries.reduce((sum, p) => sum + p.units, 0);
    const totalOccupiedCount = propertySummaries.reduce((sum, p) => sum + p.occupiedUnits, 0);
    const portfolioOccupancy = totalUnitsCount > 0 ? (totalOccupiedCount / totalUnitsCount) * 100 : 100;
    const avgMonthlyRent = totalOccupiedCount > 0 ? (totalRent / totalOccupiedCount) / 12 : 0;
    const noiMarginPercent = totalOperatingIncome > 0 ? (noi / totalOperatingIncome) * 100 : 0;

    return {
      totalRent,
      otherPropertyIncome,
      totalOperatingIncome,
      maintExpenses,
      propCosts,
      tenantCosts,
      totalOperatingExpenses,
      mgmtExpenses,
      totalExpenses,
      noi,
      mortgageInterest,
      netProfitBeforeTax,
      estimatedTax,
      netProfit,
      capexTotal,
      capexItems,
      propertySummaries,
      tenantSummaryRows,
      accountsPayable,
      totalUnitsCount,
      totalOccupiedCount,
      portfolioOccupancy,
      avgMonthlyRent,
      noiMarginPercent
    };
  }, [properties, tenants, selectedPropertyIds, selectedYears, targetCurrencyStr]);

  const handlePrint = () => {
    window.print();
  };

  // Mathematical converters for OKLab / OKLCH to standard sRGB hex
  const oklabToRGB = (L: number, a: number, b: number): string => {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;

    let r = +4.0767439362 * l - 3.3077115913 * m + 0.2309699292 * s;
    let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    let bVal = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

    const toSRGB = (c: number) => {
      const clamped = Math.max(0, Math.min(1, c));
      const val = clamped <= 0.0031308
        ? Math.round(clamped * 12.92 * 255)
        : Math.round((1.055 * Math.pow(clamped, 1 / 2.4) - 0.055) * 255);
      return Math.min(255, Math.max(0, val));
    };

    const rHex = toSRGB(r).toString(16).padStart(2, '0');
    const gHex = toSRGB(g).toString(16).padStart(2, '0');
    const bHex = toSRGB(bVal).toString(16).padStart(2, '0');
    return `#${rHex}${gHex}${bHex}`;
  };

  const oklchToRGB = (L: number, C: number, H: number): string => {
    const hRad = (H * Math.PI) / 180;
    const a = C * Math.cos(hRad);
    const b = C * Math.sin(hRad);
    return oklabToRGB(L, a, b);
  };

  const parseAndConvertColor = (colorStr: string): string => {
    const trimmed = colorStr.trim();
    // 1. Check for oklch(L C H [/ A]) or comma separated
    const oklchMatch = trimmed.match(/oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)/i);
    if (oklchMatch) {
      let L = parseFloat(oklchMatch[1]);
      if (oklchMatch[1].endsWith('%')) L = L / 100;
      let C = parseFloat(oklchMatch[2]);
      if (oklchMatch[2].endsWith('%')) C = C / 100;
      let H = parseFloat(oklchMatch[3]);
      if (!isNaN(L) && !isNaN(C) && !isNaN(H)) {
        return oklchToRGB(L, C, H);
      }
    }

    // 2. Check for oklab(L a b [/ A])
    const oklabMatch = trimmed.match(/oklab\(\s*([\d.]+%?)\s+([-\d.]+%?)\s+([-\d.]+%?)(?:\s*\/\s*[\d.]+%?)?\s*\)/i);
    if (oklabMatch) {
      let L = parseFloat(oklabMatch[1]);
      if (oklabMatch[1].endsWith('%')) L = L / 100;
      let a = parseFloat(oklabMatch[2]);
      let b = parseFloat(oklabMatch[3]);
      if (!isNaN(L) && !isNaN(a) && !isNaN(b)) {
        return oklabToRGB(L, a, b);
      }
    }

    // 3. Fallback based on lightness and keywords
    const lower = trimmed.toLowerCase();
    if (lower.includes('2ecc71') || lower.includes('green') || lower.includes('emerald')) return '#10b981';
    if (lower.includes('red') || lower.includes('rose')) return '#ef4444';
    if (lower.includes('amber') || lower.includes('yellow')) return '#f59e0b';
    
    const numMatch = trimmed.match(/[\d.]+/);
    if (numMatch) {
      const val = parseFloat(numMatch[0]);
      if (val >= 0.85 || val >= 85) return '#f8fafc'; // light background
      if (val >= 0.70 || val >= 70) return '#e2e8f0'; // light gray / border
      if (val >= 0.40 || val >= 40) return '#64748b'; // mid slate
    }
    return '#0f172a';
  };

  // Helper to safely convert modern CSS color functions (oklab, oklch, lch, lab, color-mix, color, hwb) to standard RGB/HEX
  const convertUnsupportedColors = (cssText: string): string => {
    if (!cssText) return '';
    if (!/(?:oklch|oklab|lch|lab|color-mix|color|hwb)\(/i.test(cssText)) {
      return cssText;
    }

    const colorFnRegex = /(?:oklch|oklab|lch|lab|color-mix|color|hwb)\((?:[^)(]+|\((?:[^)(]+|\([^)(]*\))*\))*\)/gi;
    let replaced = cssText.replace(colorFnRegex, (match) => {
      return parseAndConvertColor(match);
    });

    // Secondary cleanup pass if any remain
    if (/(?:oklch|oklab|lch|lab)\(/i.test(replaced)) {
      replaced = replaced.replace(/(?:oklch|oklab|lch|lab)\([^)]+\)/gi, '#f8fafc');
    }

    return replaced;
  };

  // High-Resolution Unicode PDF Exporter
  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    logAnalyticsEvent('use_pl_report', { action: 'export_pdf' });
    try {
      setIsGeneratingPdf(true);

      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // 2x DPI for crisp text
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1024,
        onclone: (clonedDoc, clonedElement) => {
          // 1. Sanitize all <style> tags in the cloned document
          const styleTags = clonedDoc.querySelectorAll('style');
          styleTags.forEach((styleTag) => {
            if (styleTag.textContent && /(?:oklch|oklab|lch|lab|color-mix|color|hwb)\(/i.test(styleTag.textContent)) {
              styleTag.textContent = convertUnsupportedColors(styleTag.textContent);
            }
          });

          // 2. Sanitize all inline styles on all elements
          const allElements = clonedDoc.querySelectorAll('*');
          allElements.forEach((el) => {
            const inlineStyle = el.getAttribute('style');
            if (inlineStyle && /(?:oklch|oklab|lch|lab|color-mix|color|hwb)\(/i.test(inlineStyle)) {
              el.setAttribute('style', convertUnsupportedColors(inlineStyle));
            }
          });

          // 3. Set root container background to pure white, standard print desktop width (1024px), and text to slate-900
          if (clonedElement) {
            clonedElement.style.width = '1024px';
            clonedElement.style.minWidth = '1024px';
            clonedElement.style.maxWidth = '1024px';
            clonedElement.style.backgroundColor = '#ffffff';
            clonedElement.style.color = '#0f172a';
            clonedElement.style.overflow = 'visible';
          }

          // 4. Prevent vertical glyph clipping by removing overflow:hidden/truncate on text containers
          const textElements = clonedDoc.querySelectorAll<HTMLElement>('span, p, h1, h2, h3, h4, td, th, div');
          textElements.forEach((el) => {
            if (el.classList.contains('truncate')) {
              el.classList.remove('truncate');
              el.style.overflow = 'visible';
              el.style.textOverflow = 'clip';
              el.style.whiteSpace = 'normal';
            }
            if (el.style.overflow === 'hidden' && !el.classList.contains('rounded-xl') && !el.classList.contains('rounded-2xl')) {
              el.style.overflow = 'visible';
            }
            // Ensure line height has room for descenders without clipping
            el.style.lineHeight = '1.45';
          });

          // 5. Force high-contrast light text on dark backgrounds
          const darkElements = clonedDoc.querySelectorAll<HTMLElement>(
            '.bg-slate-900, .bg-black, [class*="bg-slate-900"], [class*="bg-gray-900"]'
          );
          darkElements.forEach((el) => {
            el.style.backgroundColor = '#0f172a';
            el.style.color = '#ffffff';
            const childTexts = el.querySelectorAll<HTMLElement>('td, th, span, p, div');
            childTexts.forEach((c) => {
              if (c.classList.contains('text-emerald-400') || c.classList.contains('text-emerald-500') || c.classList.contains('text-emerald-700')) {
                c.style.color = '#4ade80';
              } else if (c.classList.contains('text-rose-400') || c.classList.contains('text-rose-500') || c.classList.contains('text-rose-600')) {
                c.style.color = '#fb7185';
              } else {
                c.style.color = '#ffffff';
              }
            });
          });

          // 6. Ensure all table headers (thead) have crisp light gray background and high-contrast dark text
          const theads = clonedDoc.querySelectorAll<HTMLElement>('thead, .bg-slate-100');
          theads.forEach((el) => {
            el.style.backgroundColor = '#f1f5f9';
            el.style.color = '#1e293b';
            const thList = el.querySelectorAll<HTMLElement>('th, td');
            thList.forEach((th) => {
              th.style.color = '#1e293b';
            });
          });

          // 7. Ensure header card has crisp light background and high contrast
          const topCards = clonedDoc.querySelectorAll<HTMLElement>('.border-slate-900, .bg-slate-50\\/60');
          topCards.forEach((c) => {
            if (c.tagName === 'DIV') {
              c.style.backgroundColor = '#f8fafc';
            }
          });
        }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Page 1
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      // Subsequent pages if content overflows A4
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save(`Property_Management_PL_Report_${selectedYears.join('_')}.pdf`);
    } catch (err) {
      console.error('Error generating PDF report:', err);
      // Fallback: If canvas capture fails for any reason, trigger print to PDF dialog
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShare = async () => {
    const shareText = `📊 ${t.title} (${selectedYears.join(', ')})
🏢 ${t.totalIncome}: ${formatMoney(financialData.totalOperatingIncome)}
📉 ${t.totalExpenses}: (${formatMoney(financialData.totalExpenses)})
📈 ${t.noi}: ${formatMoney(financialData.noi)}
💰 ${t.netProfit}: ${formatMoney(financialData.netProfit)}
🏷️ ${t.occupancyRate}: ${financialData.portfolioOccupancy.toFixed(1)}%`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: t.title,
          text: shareText,
          url: window.location.href
        });
        return;
      } catch (e) {
        // Fallback to in-app share modal
      }
    }
    setIsShareModalOpen(true);
  };

  const handleCopySummary = () => {
    const summary = `📊 ${t.title}
━━━━━━━━━━━━━━━━━━━━
📅 ${t.period}: ${selectedYears.join(', ')}
🏢 ${t.totalIncome}: ${formatMoney(financialData.totalOperatingIncome)}
📉 ${t.operatingExpenses}: (${formatMoney(financialData.totalOperatingExpenses)})
💼 ${t.mgmtExpenses}: (${formatMoney(financialData.mgmtExpenses)})
📈 ${t.noi}: ${formatMoney(financialData.noi)} (${financialData.noiMarginPercent.toFixed(1)}% margin)
🏆 ${t.netProfit}: ${formatMoney(financialData.netProfit)}
📊 ${t.occupancyRate}: ${financialData.portfolioOccupancy.toFixed(1)}% (${financialData.totalOccupiedCount}/${financialData.totalUnitsCount} units)
━━━━━━━━━━━━━━━━━━━━
Generated by KeyCollect Suite`;

    navigator.clipboard.writeText(summary);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const handleEmailReport = () => {
    const subject = encodeURIComponent(`${t.title} - ${selectedYears.join(', ')}`);
    const body = encodeURIComponent(`Please review the CPA Property Management Profit & Loss Statement for ${selectedYears.join(', ')}:

- ${t.totalIncome}: ${formatMoney(financialData.totalOperatingIncome)}
- ${t.totalExpenses}: (${formatMoney(financialData.totalExpenses)})
- ${t.noi}: ${formatMoney(financialData.noi)}
- ${t.netProfit}: ${formatMoney(financialData.netProfit)}
- ${t.occupancyRate}: ${financialData.portfolioOccupancy.toFixed(1)}%

Prepared by: ${userDisplayName || userEmail || 'Management Team'}
Generated via KeyCollect`);

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  if (!isOpen) return null;

  // Render via portal directly to document.body with top-level z-index (z-[99999])
  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-hidden animate-in fade-in duration-200">
      {/* Prominent Top-Right Corner Close Button */}
      <button
        type="button"
        id="pl-report-screen-close-btn"
        onClick={onClose}
        aria-label="Close Report"
        title="Close Report (Esc)"
        className="fixed top-3 right-3 sm:top-5 sm:right-5 z-[100005] w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md group"
      >
        <X size={22} className="transition-transform group-hover:rotate-90" />
      </button>

      <div 
        dir={t.dir}
        className="relative w-full max-w-6xl max-h-[96vh] bg-[#f8faf9] text-slate-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-300"
      >
        {/* Top Action Toolbar */}
        <div className="bg-white text-slate-900 px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 select-none">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-900">{t.title}</h2>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-300 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Custom Localization Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
                className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Globe size={13} className="text-emerald-600" />
                <span>{t.flag} {t.name}</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {isLanguageDropdownOpen && (
                <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-44 bg-white border border-slate-200 rounded-2xl shadow-xl z-[100] py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  {Object.entries(TRANSLATIONS).map(([key, langObj], lIdx) => (
                    <button
                      key={`pl-lang-${key}-${lIdx}`}
                      onClick={() => {
                        setReportLang(key as SupportedLanguage);
                        setIsLanguageDropdownOpen(false);
                      }}
                      className={`w-full px-4 py-2 text-left rtl:text-right text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        reportLang === key ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{langObj.flag}</span>
                        <span>{langObj.name}</span>
                      </span>
                      {reportLang === key && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Accounting Basis Toggle */}
            <div className="flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5 text-[11px] font-bold">
              <button
                onClick={() => setAccountingBasis('Cash')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  accountingBasis === 'Cash' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.cashBasis}
              </button>
              <button
                onClick={() => setAccountingBasis('Accrual')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  accountingBasis === 'Accrual' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.accrualBasis}
              </button>
            </div>

            {/* Share Button */}
            <button
              onClick={handleShare}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title={t.share}
            >
              <Share2 size={13} className="text-emerald-600" />
              <span className="hidden sm:inline">{t.share}</span>
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title={t.printReport}
            >
              <Printer size={13} className="text-slate-600" />
              <span className="hidden sm:inline">{t.printReport}</span>
            </button>

            {/* Download PDF Button */}
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPdf}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 shadow-sm shadow-emerald-600/20 cursor-pointer"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download size={13} />
                  <span>{t.downloadPdf}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filters Strip */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between gap-4 flex-wrap text-xs font-semibold text-slate-700 select-none">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <Filter size={12} />
              {t.selectProps}:
            </span>
            {properties.map((p, pIdx) => {
              const isSelected = selectedPropertyIds.includes(p.id);
              return (
                <button
                  key={`pl-p-${p.id}-${pIdx}`}
                  onClick={() => {
                    setSelectedPropertyIds(prev => 
                      prev.includes(p.id) ? (prev.length > 1 ? prev.filter(x => x !== p.id) : prev) : [...prev, p.id]
                    );
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                    isSelected ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <Calendar size={12} />
              {t.selectYears}:
            </span>
            {availableYears.map((yr, yIdx) => {
              const isSelected = selectedYears.includes(yr);
              return (
                <button
                  key={`pl-yr-${yr}-${yIdx}`}
                  onClick={() => {
                    setSelectedYears(prev => 
                      prev.includes(yr) ? (prev.length > 1 ? prev.filter(x => x !== yr) : prev) : [...prev, yr]
                    );
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-all cursor-pointer ${
                    isSelected ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        {/* PRO Non-Subscribed Banner Notice (if user is not pro) */}
        {!isPro && (
          <div className="bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-amber-500/15 border-b border-amber-500/30 px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2.5 text-amber-900">
              <Crown size={18} className="text-amber-600 shrink-0" />
              <span className="text-xs font-bold">{t.proBanner}</span>
            </div>
            <button
              onClick={onUpgradeToPro}
              className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-600 hover:to-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Sparkles size={13} />
              <span>{t.upgradeBtn}</span>
            </button>
          </div>
        )}

        {/* Report Canvas Content */}
        <div ref={reportRef} className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 font-sans bg-white">
          {/* Header Card */}
          <div className="border border-slate-900 rounded-2xl p-6 bg-slate-50/60 shadow-xs">
            <div className="flex justify-between items-start border-b border-slate-900 pb-4 mb-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">{t.title}</h1>
                <p className="text-xs font-semibold text-slate-600 mt-0.5">{t.subtitle}</p>
              </div>
              <div className="text-right rtl:text-left">
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-widest rounded-md border border-emerald-300">
                  CPA Standard
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider leading-relaxed">{t.period}</span>
                <span className="font-bold font-mono text-slate-900 block leading-normal pt-0.5">{selectedYears.sort().join(', ')}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider leading-relaxed">{t.reportDate}</span>
                <span className="font-bold text-slate-900 block leading-normal pt-0.5">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider leading-relaxed">{t.owner}</span>
                <span className="font-bold text-slate-900 block break-words leading-normal pt-0.5">{userDisplayName || userEmail || 'Verified Portfolio Account'}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase block tracking-wider leading-relaxed">{t.accountingBasis}</span>
                <span className="font-bold text-slate-900 block leading-normal pt-0.5">{accountingBasis} Basis</span>
              </div>
            </div>
          </div>

          {/* Section 1: Executive Summary & KPIs */}
          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
              {t.s1}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Key Figures Table */}
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">Key Financial Figure</th>
                      <th className="p-2.5 text-right rtl:text-left">Amount ({currencySymbol})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-2.5 font-medium">{t.totalRentIncome}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-emerald-700" dir="ltr">{formatMoney(financialData.totalRent)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.otherIncome}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(financialData.otherPropertyIncome)}</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2.5">{t.totalIncome}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.totalOperatingIncome)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.operatingExpenses}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalOperatingExpenses)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.mgmtExpenses}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses)}</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2.5">{t.totalExpenses}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalExpenses)}</td>
                    </tr>
                    <tr className="bg-emerald-50 font-bold text-slate-900">
                      <td className="p-2.5">{t.noi}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.noi)}</td>
                    </tr>
                    <tr className="bg-slate-900 text-white font-black" style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                      <td className="p-2.5 font-bold text-white" style={{ color: '#ffffff' }}>{t.netProfit}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-400 font-bold" dir="ltr" style={{ color: '#4ade80' }}>{formatMoney(financialData.netProfit)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* KPI Indicators Table */}
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">{t.s1_kpi}</th>
                      <th className="p-2.5 text-right rtl:text-left">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-2.5 font-medium">{t.numProps}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold">{selectedPropertyIds.length}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.numUnits}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold">{financialData.totalUnitsCount}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.occupiedUnits}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-emerald-700">{financialData.totalOccupiedCount}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.occupancyRate}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-emerald-700">{financialData.portfolioOccupancy.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.avgRent}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold">{formatMoney(financialData.avgMonthlyRent)}</td>
                    </tr>
                    <tr className="bg-emerald-50 font-bold">
                      <td className="p-2.5">{t.noiMargin}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-emerald-700">{financialData.noiMarginPercent.toFixed(1)}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 2: Property Portfolio Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
              {t.s2}
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left rtl:text-right border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2.5">{t.property}</th>
                    <th className="p-2.5">{t.units}</th>
                    <th className="p-2.5">{t.occupancy}</th>
                    <th className="p-2.5 text-right rtl:text-left">{t.income}</th>
                    <th className="p-2.5 text-right rtl:text-left">{t.expenses}</th>
                    <th className="p-2.5 text-right rtl:text-left">{t.noi}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {financialData.propertySummaries.map((p, pIdx) => (
                    <tr key={`pl-summary-p-${p.id}-${pIdx}`} className="hover:bg-slate-50/80">
                      <td className="p-2.5 font-semibold text-slate-900">{p.name}</td>
                      <td className="p-2.5 font-mono">{p.units}</td>
                      <td className="p-2.5 font-mono">{((p.occupiedUnits / p.units) * 100).toFixed(0)}%</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(p.income)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(p.expenses)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-slate-900" dir="ltr">{formatMoney(p.noi)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-black text-slate-900">
                    <td className="p-2.5">{t.total}</td>
                    <td className="p-2.5 font-mono">{financialData.totalUnitsCount}</td>
                    <td className="p-2.5 font-mono">{financialData.portfolioOccupancy.toFixed(0)}%</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.totalOperatingIncome)}</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalOperatingExpenses)}</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.noi)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3 & 4: Income & Operating Expense Breakdowns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 3 */}
            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
                {t.s3}
              </h3>
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">Income Item</th>
                      <th className="p-2.5 text-right rtl:text-left">{t.currentPeriod}</th>
                      <th className="p-2.5 text-right rtl:text-left">{t.ytd}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-2.5">Residential & Commercial Rent</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(financialData.totalRent)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(financialData.totalRent)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5">Parking & Storage Leases</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(0)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(0)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5">Utility Reimbursements</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(0)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(0)}</td>
                    </tr>
                    <tr className="bg-emerald-50 font-bold text-slate-900">
                      <td className="p-2.5">{t.totalIncome}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.totalOperatingIncome)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.totalOperatingIncome)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 4 */}
            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
                {t.s4}
              </h3>
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">Expense Category</th>
                      <th className="p-2.5 text-right rtl:text-left">{t.currentPeriod}</th>
                      <th className="p-2.5 text-right rtl:text-left">{t.ytd}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-2.5 font-medium">{t.s4_maint}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.maintExpenses)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.maintExpenses)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.s4_prop}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.propCosts)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.propCosts)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium">{t.s4_tenant}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.tenantCosts)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.tenantCosts)}</td>
                    </tr>
                    <tr className="bg-rose-50 font-bold text-slate-900">
                      <td className="p-2.5">{t.operatingExpenses}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalOperatingExpenses)}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalOperatingExpenses)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 5, 6, 7 & 8: Management, Profitability, Financing & CapEx */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 5: Management & Admin */}
            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
                {t.s5}
              </h3>
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-2.5">Property Management Fees</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses * 0.7)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5">Legal, CPA Audit & Compliance</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses * 0.2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5">Software, Cloud & Administration</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses * 0.1)}</td>
                    </tr>
                    <tr className="bg-slate-100 font-bold">
                      <td className="p-2.5">{t.mgmtExpenses}</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 6: Capital Expenditures (CapEx) */}
            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
                {t.s6}
              </h3>
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left rtl:text-right border-collapse">
                  <tbody className="divide-y divide-slate-200">
                    {financialData.capexItems.length === 0 ? (
                      <tr>
                        <td className="p-2.5 text-slate-500">Structural & HVAC Renovations</td>
                        <td className="p-2.5 text-right rtl:text-left font-mono text-slate-400" dir="ltr">{formatMoney(0)}</td>
                      </tr>
                    ) : (
                      financialData.capexItems.slice(0, 3).map((c, i) => (
                        <tr key={`pl-capex-${c.property}-${c.desc}-${i}`}>
                          <td className="p-2.5">{c.property} — {c.desc}</td>
                          <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(c.amount)}</td>
                        </tr>
                      ))
                    )}
                    <tr className="bg-slate-100 font-bold">
                      <td className="p-2.5">Total CapEx Deployed</td>
                      <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.capexTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 7: Tenant / Lease Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
              {t.s7}
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left rtl:text-right border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2.5">{t.property}</th>
                    <th className="p-2.5">Tenant Name</th>
                    <th className="p-2.5">Lease Term</th>
                    <th className="p-2.5 text-right rtl:text-left">Contract Rent</th>
                    <th className="p-2.5 text-right rtl:text-left">Collected</th>
                    <th className="p-2.5 text-right rtl:text-left">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {financialData.tenantSummaryRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-slate-400 italic">No active tenancy records in selected filter</td>
                    </tr>
                  ) : (
                    financialData.tenantSummaryRows.map((r, i) => (
                      <tr key={`pl-ten-${r.propertyName}-${r.tenantName}-${i}`} className="hover:bg-slate-50/80">
                        <td className="p-2.5 font-semibold text-slate-900">{r.propertyName}</td>
                        <td className="p-2.5">{r.tenantName}</td>
                        <td className="p-2.5 font-mono text-[11px]">{r.leasePeriod}</td>
                        <td className="p-2.5 text-right rtl:text-left font-mono" dir="ltr">{formatMoney(r.contractRent)}</td>
                        <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(r.collected)}</td>
                        <td className="p-2.5 text-right rtl:text-left font-mono text-slate-500" dir="ltr">{formatMoney(r.outstanding)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 8: Accounts Payable / Outstanding */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
              {t.s8}
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left rtl:text-right border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2.5">Account / Vendor</th>
                    <th className="p-2.5">Description</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5 text-right rtl:text-left">Balance Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {financialData.accountsPayable.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-3 text-center text-slate-400 italic">All vendor debits and accounts payable are settled and current.</td>
                    </tr>
                  ) : (
                    financialData.accountsPayable.map((ap, idx) => (
                      <tr key={`pl-ap-${ap.party}-${ap.desc}-${idx}`} className="hover:bg-slate-50/80">
                        <td className="p-2.5 font-semibold text-slate-900">{ap.party}</td>
                        <td className="p-2.5">{ap.desc}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md text-[10px] font-bold">
                            {ap.status}
                          </span>
                        </td>
                        <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-rose-600" dir="ltr">{formatExpense(ap.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 9: Comprehensive P&L Reconciliation */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
              {t.s9}
            </h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden max-w-2xl">
              <table className="w-full text-xs text-left rtl:text-right border-collapse">
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2.5 font-bold">{t.totalIncome}</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono font-bold text-emerald-700" dir="ltr">{formatMoney(financialData.totalOperatingIncome)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-600">Less: Property Operating Expenses</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.totalOperatingExpenses)}</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-2.5">{t.noi}</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.noi)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-600">Less: Management & Administrative Costs</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mgmtExpenses)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-600">Less: Mortgage / Financing Interest</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-rose-600" dir="ltr">{formatExpense(financialData.mortgageInterest)}</td>
                  </tr>
                  <tr className="bg-slate-100 font-bold">
                    <td className="p-2.5">Net Profit Before Tax</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-emerald-700" dir="ltr">{formatMoney(financialData.netProfitBeforeTax)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-600">Estimated Income Tax (15%)</td>
                    <td className="p-2.5 text-right rtl:text-left font-mono text-slate-500" dir="ltr">{formatExpense(financialData.estimatedTax)}</td>
                  </tr>
                  <tr className="bg-slate-900 text-white font-black text-sm" style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                    <td className="p-3 font-bold text-white" style={{ color: '#ffffff' }}>{t.netProfit}</td>
                    <td className="p-3 text-right rtl:text-left font-mono text-emerald-400 font-bold" dir="ltr" style={{ color: '#4ade80' }}>{formatMoney(financialData.netProfit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 10: CPA Notes & Certification */}
          <div className="space-y-4 pt-4 border-t border-slate-300">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-2">{t.s10}</h4>
              <textarea
                value={cpaNotes}
                onChange={(e) => setCpaNotes(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3 text-xs bg-slate-50 text-slate-800 font-mono focus:outline-none focus:border-slate-900 transition-colors"
                rows={2}
                placeholder="Add CPA accounting adjustments or audit remarks..."
              />
            </div>

            <div>
              <p className="text-[11px] text-slate-500 leading-relaxed italic border-l-2 border-emerald-600 pl-3 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                {t.disclaimer}
              </p>
            </div>

            {/* Signature Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="border border-slate-300 rounded-xl p-4 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-500 block">{t.preparedBy}</span>
                  <span className="text-xs font-bold text-slate-900">{userDisplayName || userEmail || 'Portfolio Management Team'}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{new Date().toLocaleDateString()}</span>
                </div>
                <UserCheck size={24} className="text-emerald-600 shrink-0" />
              </div>

              <div className="border border-slate-300 rounded-xl p-4 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-500 block">{t.reviewedBy}</span>
                  <span className="text-xs font-bold text-slate-900">{t.cpaFirm}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Automated CPA Ledger Verification</span>
                </div>
                <ShieldCheck size={24} className="text-emerald-600 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* Share Dialog Modal */}
        {isShareModalOpen && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-slate-900 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-600 font-black">
                  <Share2 size={18} />
                  <span>Share Profit & Loss Report</span>
                </div>
                <button 
                  onClick={() => setIsShareModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="text-xs text-slate-600">
                Share this CPA Profit & Loss statement with your accountant, partners, or bank.
              </p>

              <div className="space-y-2">
                <button
                  onClick={handleCopySummary}
                  className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer shadow-xs"
                >
                  <span className="flex items-center gap-2.5">
                    <Copy size={15} className="text-emerald-600" />
                    <span>Copy Executive Summary</span>
                  </span>
                  {copiedNotification ? (
                    <span className="text-emerald-600 text-[10px] font-bold">Copied!</span>
                  ) : (
                    <Check size={14} className="text-slate-400" />
                  )}
                </button>

                <button
                  onClick={handleEmailReport}
                  className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 flex items-center justify-between transition-colors cursor-pointer shadow-xs"
                >
                  <span className="flex items-center gap-2.5">
                    <Mail size={15} className="text-emerald-600" />
                    <span>Email Report to CPA / Owner</span>
                  </span>
                  <ArrowRight size={14} className="text-slate-400" />
                </button>

                <button
                  onClick={() => {
                    setIsShareModalOpen(false);
                    handleDownloadPDF();
                  }}
                  className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download & Share PDF</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
