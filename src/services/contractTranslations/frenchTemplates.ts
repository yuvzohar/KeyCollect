import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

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
