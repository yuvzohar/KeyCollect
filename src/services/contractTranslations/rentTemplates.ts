import { ContractDetails } from './types';
import { getEnglishRentalTemplate } from './englishTemplates';
import { getHebrewRentalTemplate } from './hebrewTemplates';
import { getRussianRentalTemplate } from './russianTemplates';
import { getSpanishRentalTemplate } from './spanishTemplates';
import { getGermanRentalTemplate } from './germanTemplates';
import { getChineseRentalTemplate } from './chineseTemplates';
import { getArabicRentalTemplate } from './arabicTemplates';
import { getFrenchRentalTemplate } from './frenchTemplates';

export function getRentalContractByLang(d: ContractDetails, lang: string): string {
  const normLang = (lang || 'en').toLowerCase().trim();

  switch (normLang) {
    case 'he':
      return getHebrewRentalTemplate(d);
    case 'ru':
      return getRussianRentalTemplate(d);
    case 'es':
      return getSpanishRentalTemplate(d);
    case 'de':
      return getGermanRentalTemplate(d);
    case 'zh':
      return getChineseRentalTemplate(d);
    case 'ar':
      return getArabicRentalTemplate(d);
    case 'fr':
      return getFrenchRentalTemplate(d);
    case 'en':
    default:
      return getEnglishRentalTemplate(d);
  }
}
