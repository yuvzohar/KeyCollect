import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getArabicSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('ar', d.currency);
  const price = d.priceOrRent || '__________________';
  const deposit = d.depositAmount || '__________________';
  const seller = d.sellerOrLandlordName || '__________________________________';
  const sellerId = d.sellerOrLandlordId || '____________________';
  const sellerAddress = d.propertyAddress || '__________________________________';
  const buyer = d.buyerOrTenantName || '__________________________________';
  const buyerId = d.buyerOrTenantId || '____________________';
  const buyerAddress = d.country || '__________________________________';
  const address = d.propertyAddress || '__________________________________';
  const unit = d.unitNumber || '____';
  const floor = d.floorNumber || '____';
  const building = d.buildingName || d.propertyName || '____________________';
  const area = d.surfaceArea || '____';
  const country = getCountryName(d.country || 'United Arab Emirates', 'ar');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('ar-AE');

  return `عقد بيع وشراء شقة سكنية (عقد عقاري رسمي)
نموذج قانوني محايد يخضع للمراجعة والتكييف من قبل مستشار قانوني محلي معتمد قبل التوقيع.

١. أطراف العقد
تم إبرام هذا العقد في تاريخ ${dateStr} بين كل من:
الطرف الأول (البائع): الاسم القانوني الكامل: ${seller}، بطاقة هوية / جواز سفر رقم: ${sellerId}، العنوان: ${sellerAddress}.
الطرف الثاني (المشتري): الاسم القانوني الكامل: ${buyer}، بطاقة هوية / جواز سفر رقم: ${buyerId}، العنوان: ${buyerAddress}.
يشار إلى البائع والمشتري منفردين بـ "الطرف" ومجتمعين بـ "الطرفين".

٢. موضوع البيع والشراء
٢.١ يوافق البائع بموجب هذا العقد على بيع، ويوافق المشتري على شراء الشقة السكنية الموصوفة في هذا العقد (المشار إليها فيما يلي بـ "العقار") بكافة حقوقها والتزاماتها وملحقاتها الثابتة.
٢.٢ يخضع البيع للشروط والأحكام الواردة في هذا العقد وللقوانين والأنظمة المعمول بها في ${country}.

٣. وصف العقار وبياناته
موقع العقار: ${address}.
رقم السجل العقاري / الكاداستر: ________؛ رقم الشقة / الوحدة: ${unit}؛ المبنى: ${building}؛ الطابق: ${floor}؛ المساحة الداخلية التقريبية: ${area} متر مربع؛ الشرفة: ________ م٢؛ موقف السيارات: ________؛ حصة العقار في الأجزاء المشتركة: ________.

٤. الثمن الإجمالي وطريقة الدفع
٤.١ ثمن الشراء الإجمالي: ${price} ${currency}.
٤.٢ العربون / الدفعة الأولى: ${deposit} ${currency} تدفع عند التوقيع في حساب الضمان (Escrow).
٤.٣ الرصيد المتبقي: باقي مبلغ ${price} ${currency} يدفع بالكامل عند الإقفال ونقل الملكية (${closing}).

٥. خلو العقار من الحقوق العينية
يقر البائع ويضمن أن العقار خالٍ من أية رهون، حجوزات، أو حقوق للغير لم يُفصح عنها كتابةً.

٦. القانون الواجب التطبيق والاختصاص القضائي
يخضع هذا العقد ويفسر وفقاً لقوانين ${country}، وتختص محاكم موقع العقار بنظر أي نزاع ينشأ عنه.

٧. التواقيع

الطرف الأول (البائع):
الاسم: ${seller}
التوقيع: _______________________________________
التاريخ: ${dateStr}

الطرف الثاني (المشتري):
الاسم: ${buyer}
التوقيع: _______________________________________
التاريخ: ${dateStr}

الموثق / كاتب العدل:
الاسم والصفة: ___________________________________________
الختم والتوقيع: __________________________________
التاريخ: ____________________________________________`;
}

export function getArabicRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('ar', d.currency);
  const rent = d.priceOrRent || '__________________';
  const deposit = d.depositAmount || '__________________';
  const landlord = d.sellerOrLandlordName || '__________________________________';
  const landlordId = d.sellerOrLandlordId || '____________________';
  const landlordAddress = d.propertyAddress || '__________________________________';
  const tenant = d.buyerOrTenantName || '__________________________________';
  const tenantId = d.buyerOrTenantId || '____________________';
  const tenantAddress = d.country || '__________________________________';
  const address = d.propertyAddress || '__________________________________';
  const unit = d.unitNumber || '____';
  const floor = d.floorNumber || '____';
  const area = d.surfaceArea || '____';
  const country = getCountryName(d.country || 'United Arab Emirates', 'ar');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('ar-AE');

  return `عقد إيجار شقة سكنية
نموذج عقد إيجار سكني رسمي متوافق مع أحكام القوانين العقارية في ${country}.

١. أطراف العقد
المؤجر (الطرف الأول): ${landlord}، رقم الهوية / السجل: ${landlordId}، العنوان: ${landlordAddress}.
المستأجر (الطرف الثاني): ${tenant}، رقم الهوية / الجواز: ${tenantId}، العنوان: ${tenantAddress}.

٢. العين المؤجرة
الشقة السكنية الواقعة في: ${address}.
رقم الوحدة: ${unit} | الطابق: ${floor} | المساحة: ${area} متر مربع.

٣. مدة الإيجار
تبدأ الإجارة من ${startDate} وتنتهي في ${endDate}.

٤. القيمة الإيجارية والتأمين
٤.١ بدل الإيجار الشهري: ${rent} ${currency} يدفع بانتظام في بداية كل شهر.
٤.٢ مبلغ التأمين المسترد: ${deposit} ${currency} يُعاد للمستأجر عند إخلاء المأجور وتسليمه بالحالة المتفق عليها.

٥. التواقيع

المؤجر:
الاسم: ${landlord}
التوقيع: _______________________________________
التاريخ: ${dateStr}

المستأجر:
الاسم: ${tenant}
التوقيع: _______________________________________
التاريخ: ${dateStr}`;
}
