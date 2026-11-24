import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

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
