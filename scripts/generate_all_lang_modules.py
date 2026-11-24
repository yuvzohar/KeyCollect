import os

out_dir = "src/services/contractTranslations"

# 3. German
with open(f"{out_dir}/germanTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getGermanSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('de', d.currency);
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
  const country = getCountryName(d.country || 'Germany', 'de');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('de-DE');

  return `KAUFVERTRAG ÜBER EINE EIGENTUMSWOHNUNG (IMMOBILIENKAUFVERTRAG)
Jurisdiktionsneutrales Muster — vor Verwendung durch einen qualifizierten Rechtsanwalt oder Notar zu prüfen.

1. VERTRAGSPARTEIEN
Dieser Kaufvertrag über eine Wohnimmobilie (nachfolgend „Vertrag“) wird am ${dateStr} geschlossen zwischen:
Verkäufer: Vollständiger Name / Firma: ${seller}, Geburtsdatum / Handelsregister: ________, Ausweis / Pass-Nr.: ${sellerId}, Anschrift: ${sellerAddress}, Telefon: ________, E-Mail: ________
Käufer: Vollständiger Name / Firma: ${buyer}, Geburtsdatum / Handelsregister: ________, Ausweis / Pass-Nr.: ${buyerId}, Anschrift: ${buyerAddress}, Telefon: ________, E-Mail: ________
Verkäufer und Käufer werden einzeln als „Partei“ und gemeinsam als „Parteien“ bezeichnet.

2. KAUFGEGENSTAND UND VERTRAGSGEGENSTAND
2.1 Der Verkäufer verkauft und der Käufer kauft das in diesem Vertrag beschriebene Wohnungseigentum (die „Immobilie“) samt allen Rechten, Bestandteilen, Zubehör und gesetzlichem Miteigentumsanteil.
2.2 Der Verkauf unterliegt den Bestimmungen dieses Vertrages und den geltenden Gesetzen der Rechtsordnung ${country}.
2.3 Dieser Vertrag enthält alle getroffenen Vereinbarungen der Parteien.

3. BESCHREIBUNG DER IMMOBILIE
Lage der Immobilie: ${address}.
Grundbuchbezeichnung / Kataster-Nr.: ________; Wohnungs-Nr. / Einheit: ${unit}; Gebäude / Haus: ${building}; Etage: ${floor}; Wohnfläche ca.: ${area} m²; Balkone / Terrassen: ________ m²; Stellplatz-Nr.: ________; Kellerabteil-Nr.: ________; Miteigentumsanteil am Gemeinschaftseigentum: ________.

4. KAUFPREIS UND ZAHLUNGSMODALITÄTEN
4.1 Gesamtkaufpreis: ${price} ${currency}.
4.2 Anzahlung / Notaranderkonto: ${deposit} ${currency}, fällig bei Unterzeichnung. Restkaufpreis: verbleibender Betrag von ${price} ${currency}, fällig bei Übergabe / Fälligkeitsmitteilung (Closing: ${closing}).
4.3 Zahlungen erfolgen per Banküberweisung auf das benannte Treuhand-/Notaranderkonto.

5. EIGENTUMSUMSCHREIBUNG UND GRUNDBUCHSTAND
5.1 Der Verkäufer garantiert lastenfreie Übergabe frei von nicht übernommenen Grundpfandrechten, Hypotheken, Dienstbarkeiten oder Rechten Dritter.
5.2 Die Auflassung und Eintragung der Eigentumsvormerkung (Auflassungsvormerkung) erfolgt zugunsten des Käufers.

6. ÜBERGABE, NUTZEN UND LASTEN
6.1 Die Übergabe des Besitzes, der Nutzungen und Lasten erfolgt am Tag der vollständigen Kaufpreiszahlung.
6.2 Der Verkäufer übergibt die Immobilie geräumt von beweglichen Sachen (soweit nicht mitverkauft), besenrein und mit sämtlichen Schlüsseln.

7. ANWENDBARES RECHT UND GERICHTSSTAND
Es gilt das Recht von ${country}. Gerichtsstand ist der Belegenheitsort der Immobilie.

8. UNTERSCHRIFTEN

VERKÄUFER:
Name: ${seller}
Unterschrift: _______________________________________
Datum: ${dateStr}

KÄUFER:
Name: ${buyer}
Unterschrift: _______________________________________
Datum: ${dateStr}

NOTAR / BEURKUNDENDE STELLE:
Name / Notariat: ___________________________________________
Unterschrift und Siegel: __________________________________
Datum: ____________________________________________

ANHÄNGE:
ANHANG 1 — GRUNDBUCHAUSZUG UND FLURKARTE
ANHANG 2 — MITVERKAUFTES INVENTAR
ANHANG 3 — ZAHLUNGSPLAN`;
}

export function getGermanRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('de', d.currency);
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
  const country = getCountryName(d.country || 'Germany', 'de');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('de-DE');

  return `WOHNRAUMMIETVERTRAG
Muster-Mietvertrag nach den Bestimmungen des Mietrechts in ${country}.

1. VERTRAGSPARTEIEN
Abgeschlossen am ${dateStr} zwischen:
Vermieter: ${landlord}, Ausweis-Nr./Steuer-ID: ${landlordId}, Anschrift: ${landlordAddress}.
Mieter: ${tenant}, Ausweis-Nr./Steuer-ID: ${tenantId}, Anschrift: ${tenantAddress}.

2. MIETGEGENSTAND
Vermietet wird die Wohnung in: ${address}.
Wohnung: ${unit} | Etage: ${floor} | Wohnfläche ca.: ${area} m².

3. MIETZEIT UND KÜNDIGUNG
Mietbeginn: ${startDate}. Mietende: ${endDate}. Gesetzliche Kündigungsfristen gelten.

4. MIETE UND NEBENKOSTEN
4.1 Die monatliche Nettokaltmiete beträgt: ${rent} ${currency}.
4.2 Die Miete ist monatlich im Voraus bis zum 3. Werktag auf das Konto des Vermieters zu zahlen.

5. MIETKAUTION
Mietkaution: ${deposit} ${currency}, anzulegen auf einem insolvenzfesten Kautionskonto.

6. UNTERSCHRIFTEN

VERMIETER:
Name: ${landlord}
Unterschrift: _______________________________________
Datum: ${dateStr}

MIETER:
Name: ${tenant}
Unterschrift: _______________________________________
Datum: ${dateStr}`;
}
''')

# 4. Chinese
with open(f"{out_dir}/chineseTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getChineseSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('zh', d.currency);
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
  const country = getCountryName(d.country || 'China', 'zh');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('zh-CN');

  return `住宅不动产买卖与转让合同
标准通用法律示范文本 — 使用前须经当地专业执业律师审核。

1. 合同当事人
本住宅买卖合同（以下简称“本合同”）于 ${dateStr} 由以下双方订立：
卖方：法定全名：${seller}，身份证/护照号码：${sellerId}，注册地址：${sellerAddress}，联系电话：________，电子邮箱：________
买方：法定全名：${buyer}，身份证/护照号码：${buyerId}，注册地址：${buyerAddress}，联系电话：________，电子邮箱：________
卖方和买方单称“一方”，合称“双方”。

2. 买卖标的
2.1 卖方同意出售，买方同意购买本合同所述之住宅公寓物业（以下简称“该物业”），包括该物业所附带之全部法定所有权、附属设施、固定装修及附随权益。
2.2 本次买卖受本合同条款及 ${country} 现行适用法律法规之管辖。
2.3 本合同构成双方就该物业买卖之完整协议。

3. 物业基本情况
物业坐落位置：${address}。
产权证号 / 地籍登记编号：________；单元/房号：${unit}；楼栋名称：${building}；楼层：${floor}；建筑面积约：${area} 平方米；阳台面积：________ 平方米；车位编号：________；储藏室：________；共有部分产权份额：________。

4. 购房总价及支付方式
4.1 购房总价款：${price} ${currency}。
4.2 定金 / 首付款：${deposit} ${currency}，于签署本合同时支付至指定托管账户。尾款：${price} ${currency}之剩余款项，于交割过户日（${closing}）付清。
4.3 所有付款均须通过银行转账汇入指定之公证或监管账户。

5. 产权状况与卖方保证
5.1 卖方保证对该物业拥有完全合法的处分权与所有权，物业不存在未披露的抵押、司法查封、质押、优先购买权或第三方权利负担。
5.2 卖方负责配合在过户日前注销原有一切抵押担保登记。

6. 交割、交付与产权过户
6.1 过户交割定于 ${closing} 办理。
6.2 卖方须将腾空完好、附带全部钥匙及门禁权限的房屋交付买方占有。

7. 适用法律与争议解决
本合同适用 ${country} 法律。因本合同引起的任何争议应友好协商解决；协商不成的，提交物业所在地主管法院裁判。

8. 签署确认

卖方签署：
姓名：${seller}
签字/盖章：_______________________________________
日期：${dateStr}

买方签署：
姓名：${buyer}
签字/盖章：_______________________________________
日期：${dateStr}

公证处 / 见证人：
公证员姓名：___________________________________________
印鉴 / 签署：__________________________________
日期：____________________________________________

附件：
附件一：不动产登记及产权证明文件
附件二：随附家具家电及附属设施清单
附件三：付款进度及银行账户明细`;
}

export function getChineseRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('zh', d.currency);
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
  const country = getCountryName(d.country || 'China', 'zh');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('zh-CN');

  return `住宅房屋租赁合同
依照 ${country} 相关法律法规订立之标准房屋租赁合同。

1. 租赁当事人
出租方（甲方）：${landlord}，身份证/护照号：${landlordId}，地址：${landlordAddress}。
承租方（乙方）：${tenant}，身份证/护照号：${tenantId}，地址：${tenantAddress}。

2. 租赁房屋情况
房屋坐落：${address}。
房号：${unit} | 楼层：${floor} | 建筑面积：${area} 平方米。

3. 租赁期限
租赁期自 ${startDate} 起至 ${endDate} 止。

4. 租金及押金
4.1 月租金为：${rent} ${currency}。租金每月按期支付。
4.2 履约保证金（押金）：${deposit} ${currency}。租赁期满无违约并结清水电费用后全额无息退还。

5. 房屋使用及维修
乙方不得擅自改变房屋用途或转租。甲方负责房屋主体结构及主要设施的正常维修维护。

6. 签署

出租方（甲方）：
姓名：${landlord}
签字：_______________________________________
日期：${dateStr}

承租方（乙方）：
姓名：${tenant}
签字：_______________________________________
日期：${dateStr}`;
}
''')

# 5. Arabic
with open(f"{out_dir}/arabicTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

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
''')

# 6. French
with open(f"{out_dir}/frenchTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getFrenchSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('fr', d.currency);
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
  const country = getCountryName(d.country || 'France', 'fr');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('fr-FR');

  return `COMPROMIS DE VENTE / CONTRAT DE VENTE D'APPARTEMENT RÉSIDENTIEL
Modèle juridique type — à vérifier et adapter par un notaire ou avocat qualifié avant signature.

1. PARTIES
Le présent Contrat de Vente Immobilière est conclu le ${dateStr} entre :
Vendeur : Nom légal complet : ${seller}, Date de naissance / SIREN : ________, N° Pièce d'identité / Passeport : ${sellerId}, Domicile : ${sellerAddress}.
Acquéreur : Nom légal complet : ${buyer}, Date de naissance / SIREN : ________, N° Pièce d'identité / Passeport : ${buyerId}, Domicile : ${buyerAddress}.

2. OBJET DE LA VENTE
Le Vendeur s'engage à vendre et l'Acquéreur à acquérir le bien immobilier désigné ci-après situé à : ${address}.
Désignation : Lot N° ${unit} ; Bâtiment ${building} ; Étage ${floor} ; Superficie Loi Carrez environ : ${area} m² ; Quote-part des parties communes : ________.

3. PRIX DE VENTE ET MODALITÉS DE PAIEMENT
3.1 Prix de vente principal : ${price} ${currency}.
3.2 Dépôt de garantie / Séquestre : ${deposit} ${currency}, versé sur le compte séquestre du notaire à la signature.
3.3 Solde du prix : payable au jour de la signature de l'acte authentique de vente (${closing}).

4. CONDITIONS SUSPENSIVES
- Obtention d'un prêt immobilier (le cas échéant).
- État hypothécaire vierge de toute inscription non apurée.
- Purge de tout droit de préemption urbain.

5. SIGNATURES

LE VENDEUR :
Nom : ${seller}
Signature : _______________________________________
Date : ${dateStr}

L'ACQUÉREUR :
Nom : ${buyer}
Signature : _______________________________________
Date : ${dateStr}`;
}

export function getFrenchRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('fr', d.currency);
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
  const country = getCountryName(d.country || 'France', 'fr');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('fr-FR');

  return `CONTRAT DE BAIL D'HABITATION (LOCATION RÉSIDENTIELLE)
Contrat conforme à la réglementation applicable en ${country}.

1. DÉSIGNATION DES PARTIES
Bailleur : ${landlord}, N° Pièce d'identité : ${landlordId}, Domicile : ${landlordAddress}.
Locataire : ${tenant}, N° Pièce d'identité : ${tenantId}, Domicile : ${tenantAddress}.

2. OBJET DU BAIL
Logement situé à : ${address}. Appartement N° ${unit}, Étage ${floor}, Surface : ${area} m².

3. DURÉE ET LOYER
3.1 Durée : du ${startDate} au ${endDate}.
3.2 Loyer mensuel : ${rent} ${currency}, payable d'avance le 1er de chaque mois.
3.3 Dépôt de garantie : ${deposit} ${currency}.

4. SIGNATURES

LE BAILLEUR :
Nom : ${landlord}
Signature : _______________________________________
Date : ${dateStr}

LE LOCATAIRE :
Nom : ${tenant}
Signature : _______________________________________
Date : ${dateStr}`;
}
''')

# 7. Hebrew
with open(f"{out_dir}/hebrewTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getHebrewSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('he', d.currency);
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
  const country = getCountryName(d.country || 'ישראל', 'he');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('he-IL');

  return `הסכם מכר דירת מגורים
תבנית משפטית סטנדרטית — מיועדת לבדיקה והתאמה על ידי עורך דין מוסמך טרם החתימה.

1. הצדדים להסכם
הסכם מכר דירת מגורים זה (להלן: "ההסכם") נערך ונחתם ביום ${dateStr} בין:
המוכר: שם מלא: ${seller}, ת.ז. / ח.פ.: ${sellerId}, כתובת: ${sellerAddress}, טלפון: ________, דוא"ל: ________
הקונה: שם מלא: ${buyer}, ת.ז. / ח.פ.: ${buyerId}, כתובת: ${buyerAddress}, טלפון: ________, דוא"ל: ________
המוכר והקונה יכונו להלן כל אחד בנפרד "צד" וביחד "הצדדים".

2. הממכר והעסקה
2.1 המוכר מצהיר כי הינו בעל מלוא הזכויות בדירת המגורים המוגדרת להלן, ומסכים למכור לקונה, והקונה מסכים לרכוש מאת המוכר, את מלוא זכויות הבעלות בדירה (להלן: "הדירה" או "הממכר").
2.2 העסקה כפופה לתנאי הסכם זה ולדיני המקרקעין והמיסוי החלים ב-${country}.
2.3 הסכם זה ממצה את מלוא ההסכמות בין הצדדים.

3. תיאור הדירה ופרטי זיהוי
הדירה ממוקמת בכתובת: ${address}.
פרטי זיהוי: גוש: ________ חלקה: ________ תת חלקה: ________; דירה מספר: ${unit}; בניין: ${building}; קומה: ${floor}; שטח רצפה משוער: ${area} מ"ר; מרפסת: ________ מ"ר; חניה צמודה: ________; מחסן צמוד: ________; חלק ברכוש המשותף: כמפורט בנסח הטאבו.

4. התמורה ולוח התשלומים
4.1 תמורת הדירה ישלם הקונה למוכר סך כולל של ${price} ${currency} (להלן: "התמורה").
4.2 דמי קדימה / תשלום ראשון: סך של ${deposit} ${currency} ישולם במעמד חתימת הסכם זה לחשבון נאמנות.
4.3 תשלום שני: סך של ________ ${currency} ישולם עד ליום ________ כנגד רישום הערת אזהרה לטובת הקונה.
4.4 יתרת התמורה: תשולם במועד מסירת החזקה בדירה (${closing}) כנגד מסירת החזקה וכל מסמכי העברת הזכויות.

5. הצהרות המוכר
5.1 המוכר מצהיר כי הדירה נקייה וחופשית מכל חוב, עיקול, שעבוד, משכנתא, זכות צד ג' או צו הריסה.
5.2 המוכר מתחייב להמציא לקונה אישורי מס שבח, אישור עירייה והיטל השבחה להעברה בטאבו.

6. הצהרות הקונה
הקונה מצהיר כי בדק את הדירה מבחינה פיזית ותכנונית ומצא אותה מתאימה לצרכיו (AS-IS), למעט פגם או מום נסתר שהיה ידוע למוכר ולא גולה לקונה.

7. מסירת החזקה
החזקה הבלעדית בדירה תימסר לקונה ביום ${closing} כשהיא פנויה מכל אדם וחפץ שאינו כלול בממכר ובמצב תקין כפי שהוא במועד החתימה, בכפוף לתשלום מלוא התמורה.

8. מיסים והוצאות
8.1 מס שבח (אם חל) והיטל השבחה עד מועד חתימת ההסכם יחולו על המוכר וישולמו על ידו.
8.2 מס רכישה יחול על הקונה וישולם על ידו במועד הקבוע בחוק.
8.3 הוצאות שוטפות של הדירה (ארנונה, חשמל, מים, גז וועד בית) עד מועד מסירת החזקה יחולו על המוכר, וממועד זה ואילך על הקונה.

9. תרופות והפרות
הפרה יסודית של הסכם זה תזכה את הצד הנפגע בכל הסעדים והתרופות הקבועים בדין לרבות פיצוי מוסכם.

10. דין ושיפוט
הסכם זה כפוף לדיני ${country} וסמכות השיפוט הבלעדית נתונה לבתי המשפט המוסמכים במחוז הנכס.

11. חתימות הצדדים

המוכר:
שם: ${seller}
חתימה: _______________________________________
תאריך: ${dateStr}
ת.ז./דרכון: ${sellerId}

הקונה:
שם: ${buyer}
חתימה: _______________________________________
תאריך: ${dateStr}
ת.ז./דרכון: ${buyerId}

אישור עורך דין / נוטריון:
שם עו"ד: ___________________________________________
חתימה וחותמת: __________________________________
תאריך: ____________________________________________

נספחים להסכם:
נספח א' — נסח טאבו / אישור זכויות
נספח ב' — מפרט תכולה וציוד צמוד
נספח ג' — לוח תשלומים וחשבון נאמנות`;
}

export function getHebrewRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('he', d.currency);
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
  const country = getCountryName(d.country || 'ישראל', 'he');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('he-IL');

  return `הסכם שכירות בלתי מוגנת לדירת מגורים
נערך ונחתם ביום ${dateStr} בין:

המשכיר: ${landlord}, ת.ז. / ח.פ.: ${landlordId}, כתובת: ${landlordAddress} (להלן: "המשכיר")
השוכר: ${tenant}, ת.ז. / דרכון: ${tenantId}, כתובת: ${tenantAddress} (להלן: "השוכר")

1. המושכר
המשכיר משכיר בזה לשוכר והשוכר שוכר בזה מן המשכיר את הדירה בת ${unit} חדרים, קומה ${floor}, בשטח של כ-${area} מ"ר ברחוב ${address} (להלן: "המושכר").

2. תקופת השכירות
תקופת השכירות היא למשך 12 חודשים, החל מיום ${startDate} ועד ליום ${endDate} (להלן: "תקופת השכירות").

3. דמי השכירות
3.1 דמי השכירות החודשיים מועמדים בזה על סך של ${rent} ${currency} לחודש (להלן: "דמי השכירות").
3.2 דמי השכירות ישולמו על ידי השוכר למשכיר בכל 1 לחודש בהעברה בנקאית לחשבון המשכיר.

4. מטרת השכירות ואיסור העברת זכויות
המושכר מושכר לשוכר למטרת מגורים בלבד עבורו ובני ביתו. השוכר אינו רשאי להשכיר בשכירות משנה או להעביר זכות כלשהי במושכר.

5. תשלומים שוטפים
השוכר יישא בכל התשלומים השוטפים הנובעים משימוש במושכר בתקופת השכירות: ארנונה, חשמל, מים, גז ותשלומי ועד בית/דמי ניהול.

6. ביטחונות
להבטחת התחייבויות השוכר, יפקיד השוכר בידי המשכיר ערבות/פיקדון בסך ${deposit} ${currency} שיוחזר לשוכר עם תום תקופת השכירות ולאחר פירעון כל החובות.

7. חתימות הצדדים

המשכיר:
שם: ${landlord}
חתימה: _______________________________________
תאריך: ${dateStr}

השוכר:
שם: ${tenant}
חתימה: _______________________________________
תאריך: ${dateStr}

נספח א' — פרוטוקול מסירה ומצב המושכר
נספח ב' — רשימת ריהוט וציוד קיים בדירה`;
}
''')

print("All language template modules written successfully.")
