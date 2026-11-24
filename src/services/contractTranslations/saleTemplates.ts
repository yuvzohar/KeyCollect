import { ContractDetails } from './types';
import { getEnglishSaleTemplate } from './englishTemplates';
import { getHebrewSaleTemplate } from './hebrewTemplates';
import { getRussianSaleTemplate } from './russianTemplates';
import { getSpanishSaleTemplate } from './spanishTemplates';
import { getGermanSaleTemplate } from './germanTemplates';
import { getChineseSaleTemplate } from './chineseTemplates';
import { getArabicSaleTemplate } from './arabicTemplates';
import { getFrenchSaleTemplate } from './frenchTemplates';

export function getSaleContractByLang(d: ContractDetails, lang: string): string {
  const normLang = (lang || 'en').toLowerCase().trim();

  switch (normLang) {
    case 'he':
      return getHebrewSaleTemplate(d);
    case 'ru':
      return getRussianSaleTemplate(d);
    case 'es':
      return getSpanishSaleTemplate(d);
    case 'de':
      return getGermanSaleTemplate(d);
    case 'zh':
      return getChineseSaleTemplate(d);
    case 'ar':
      return getArabicSaleTemplate(d);
    case 'fr':
      return getFrenchSaleTemplate(d);
    case 'en':
    default:
      return getEnglishSaleTemplate(d);
  }
}
