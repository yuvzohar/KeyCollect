/**
 * Official Real Estate Contract Templates and Multi-Language Translation Engine
 * Directly based on the Master Residential Apartment Sale and Rental Agreements.
 * 
 * Master Contracts:
 * 1. RESIDENTIAL APARTMENT SALE AND PURCHASE AGREEMENT (50 Sections + 7 Schedules)
 * 2. RESIDENTIAL APARTMENT RENTAL / LEASE AGREEMENT (45 Sections + 5 Schedules)
 * 
 * Full multi-language translation support:
 * - English (en)
 * - French (fr)
 * - Hebrew (he)
 * - Spanish (es)
 * - German (de)
 * - Russian (ru)
 * - Chinese (zh)
 * - Arabic (ar)
 */

import { ContractDetails } from './contractTranslations/types';
import { getSaleContractByLang } from './contractTranslations/saleTemplates';
import { getRentalContractByLang } from './contractTranslations/rentTemplates';

export type { ContractDetails };

export function getMasterSaleContract(d: ContractDetails, lang: string): string {
  const normLang = (lang || 'en').toLowerCase().trim();
  return getSaleContractByLang(d, normLang);
}

export function getMasterRentalContract(d: ContractDetails, lang: string): string {
  const normLang = (lang || 'en').toLowerCase().trim();
  return getRentalContractByLang(d, normLang);
}

export function getContractTemplate(d: ContractDetails): string {
  const isRent = (d.contractType || '').toLowerCase().includes('rent') || (d.contractType || '').toLowerCase().includes('lease');
  const lang1 = (d.language || 'en').toLowerCase().trim();
  const lang2 = d.secondaryLanguage ? d.secondaryLanguage.toLowerCase().trim() : undefined;

  if (lang2 && lang2 !== lang1) {
    const c1 = isRent ? getMasterRentalContract(d, lang1) : getMasterSaleContract(d, lang1);
    const c2 = isRent ? getMasterRentalContract(d, lang2) : getMasterSaleContract(d, lang2);
    return formatDualLanguageContract(d, lang1, lang2, c1, c2, isRent);
  }

  return isRent ? getMasterRentalContract(d, lang1) : getMasterSaleContract(d, lang1);
}

// =========================================================================
// DUAL-LANGUAGE SYNCHRONIZED CONTRACT BUILDER
// =========================================================================

function formatDualLanguageContract(
  d: ContractDetails,
  l1: string,
  l2: string,
  c1: string,
  c2: string,
  isRent: boolean
): string {
  const langNames: Record<string, string> = {
    en: 'ENGLISH',
    he: 'עברית (HEBREW)',
    fr: 'FRANÇAIS (FRENCH)',
    es: 'ESPAÑOL (SPANISH)',
    de: 'DEUTSCH (GERMAN)',
    ru: 'РУССКИЙ (RUSSIAN)',
    zh: '中文 (CHINESE)',
    ar: 'العربية (ARABIC)'
  };

  const name1 = langNames[l1] || l1.toUpperCase();
  const name2 = langNames[l2] || l2.toUpperCase();
  const titleType = isRent ? 'RENTAL / LEASE AGREEMENT' : 'SALE AND PURCHASE AGREEMENT';

  return `# 🌐 DUAL-LANGUAGE RESIDENTIAL APARTMENT ${titleType}
## CONTRAT IMMOBILIER BILINGUE / הסכם נדל"ן דו-לשוני מקביל
**Languages:** ${name1} & ${name2} | **Jurisdiction:** ${d.country || 'Applicable Jurisdiction'}

---

### 📌 SECTION 1 / PARTIE 1 / חלק א' : [ ${name1} ]

${c1}

---

### 📌 SECTION 2 / PARTIE 2 / חלק ב' : [ ${name2} ]

${c2}

---

### ⚖️ DUAL-LANGUAGE ATTESTATION & SIGNATURES / אישור וחתימות דו-לשוניות
*Both parties acknowledge having read, understood, and approved the terms in both ${name1} and ${name2} versions. In the event of linguistic discrepancies, the primary version shall prevail unless required otherwise by mandatory local law.*

**PARTY A / צד א' / PREMIÈRE PARTIE:** ___________________________  
**PARTY B / צד ב' / SECONDE PARTIE:** ___________________________`;
}
