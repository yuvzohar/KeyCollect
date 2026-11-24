import { ContractDetails, getCurrencySymbol } from './types';

export function getEnglishSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('en', d.currency);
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
  const country = d.country || 'United States';
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('en-US');

  return `RESIDENTIAL APARTMENT SALE AND PURCHASE AGREEMENT
Jurisdiction-neutral template — to be reviewed and adapted by qualified local counsel before use.

1. PARTIES
This Residential Apartment Sale and Purchase Agreement (the “Agreement”) is entered into on ${dateStr} by and between:
Seller: Full Legal Name: ${seller} Date of Birth / Registration No.: ________ Passport / ID No.: ${sellerId} Address: ${sellerAddress} Telephone: ________ Email: ________
Buyer: Full Legal Name: ${buyer} Date of Birth / Registration No.: ________ Passport / ID No.: ${buyerId} Address: ${buyerAddress} Telephone: ________ Email: ________
The Seller and Buyer are individually a “Party” and collectively the “Parties.”

2. SALE AND PURCHASE
2.1 The Seller agrees to sell, and the Buyer agrees to purchase, the residential apartment described in this Agreement (the “Property”) together with all rights, interests, fixtures, fittings and items expressly included in the sale.
2.2 The sale is subject to the terms and conditions of this Agreement and to all applicable laws and regulations of ${country}.
2.3 This Agreement constitutes the entire agreement between the Parties concerning the sale and purchase of the Property, subject to documents expressly incorporated into it.

3. DESCRIPTION OF THE PROPERTY
The Property is located at: ${address}.
Property identification details: Land Registry / Cadastre No. ________; Apartment / Unit No. ${unit}; Building / Block No. ${building}; Floor ${floor}; Approximate internal area ${area} sq. m.; Balconies / terraces ________ sq. m.; Parking ________; Storage ________; Ownership share in common areas ________.
The legal description contained in the applicable land registry, cadastral record, title deed or equivalent official document shall prevail in the event of any discrepancy, subject to the Buyer's rights under this Agreement and applicable law.

4. PROPERTY RIGHTS AND COMMON AREAS
4.1 The sale includes the Seller's full legal ownership interest in the Property, together with all rights legally attached to it.
4.2 Unless expressly excluded in writing, the sale includes the Seller's corresponding interest in common areas, entrances, stairways, elevators, common land, access areas and building services legally appurtenant to the Property.
4.3 Parking, storage, cellar, garden, terrace, roof area or other accessory areas are included only to the extent the Seller legally owns or has transferable rights to them.

5. PURCHASE PRICE
5.1 Total Purchase Price: ${price} ${currency}.
5.2 Deposit / Earnest Money: ${deposit} ${currency}, payable upon signing. Second Payment: ________ ${currency}, payable on or before ________. Balance: ________ ${currency}, payable at Closing.
5.3 Payments shall be made by bank transfer to the account designated by the Seller, escrow agent, lawyer, notary or other authorized closing party.
5.4 A payment is deemed made only when cleared funds are received.
5.5 The Parties may agree that payments be held in escrow until closing conditions are satisfied.

6. DEPOSIT / EARNEST MONEY
6.1 The deposit shall be held by Escrow Agent / Notary in accordance with applicable law and written instructions.
6.2 Unless otherwise required by law, the deposit shall be credited against the Purchase Price at Closing.
6.3 If the transaction fails because of a condition permitting the Buyer to terminate, the deposit shall be returned, subject to applicable law.
6.4 If the Buyer defaults without a contractual right to terminate, the Seller shall have the remedies specified in Section 23.
6.5 If the Seller defaults without a contractual right to terminate, the Buyer shall have the remedies specified in Section 24.

7. TITLE AND SELLER'S OWNERSHIP
7.1 The Seller represents and warrants that, as of the date of this Agreement and at Closing: (a) the Seller is the lawful owner or has authority to sell; (b) the Seller has capacity and authority; (c) no undisclosed priority purchase right exists; (d) the Property is not subject to undisclosed mortgage, lien, attachment, seizure, charge, usufruct, lease, option or third-party claim; (e) the Seller has not previously sold or agreed to transfer the Property; and (f) no undisclosed proceeding materially affects the Seller's ability to complete the sale.
7.2 The Seller shall provide documents reasonably necessary to establish ownership and transfer good and marketable title, subject to local law.
7.3 Existing mortgages, liens or charges that must be discharged shall be released at or before Closing unless the Buyer agrees otherwise.
7.4 The Buyer shall receive the Property free and clear of monetary liens and encumbrances created by or attributable to the Seller, except those expressly accepted in writing.

8. TITLE SEARCH AND DUE DILIGENCE
8.1 The Buyer may conduct due diligence concerning title, cadastral records, mortgages, liens, planning and zoning, permits, taxes, condominium records, assessments, leases, physical condition and other relevant matters.
8.2 The Seller shall reasonably cooperate and provide documents in the Seller's possession or control reasonably necessary for due diligence.
8.3 If due diligence reveals a material defect in title, undisclosed encumbrance, legal restriction, unauthorized construction, material governmental violation or other material matter the Seller cannot or will not remedy, the Buyer may require cure, agree to a price adjustment or other protection, or terminate and receive repayment of amounts paid where permitted by law.

9. INSPECTION OF THE PROPERTY
9.1 The Buyer may inspect the Property personally and/or through qualified professionals before Closing.
9.2 Inspection may include structural condition, plumbing, electrical, HVAC, water/drainage, windows/doors, roof/exterior elements affecting the apartment, moisture, pests, fixtures and appliances, and other material conditions.
9.3 The Seller is not required to correct ordinary wear and tear or defects disclosed before signing unless otherwise agreed.
9.4 Agreed repairs shall be listed in Schedule 4 and completed professionally before Closing.
9.5 The Seller shall not materially alter, damage, remove or deteriorate the Property between signing and Closing except through ordinary use or with written consent.

10. FINANCING CONTINGENCY
Select one: - Purchase NOT conditional upon financing. - Purchase conditional upon financing. Loan amount: ________ Minimum/maximum interest rate: ________ Loan term: ________ Financing deadline: ________.
10.1 If applicable, Buyer shall make reasonable good-faith efforts to obtain financing.
10.2 If financing cannot be obtained despite reasonable efforts, Buyer may terminate before the deadline and receive return of amounts paid, subject to law and the deposit provisions.
10.3 Without a financing contingency, Buyer remains responsible for completing the purchase regardless of external financing.

11. INCLUDED PROPERTY AND FIXTURES
Unless expressly excluded, the sale includes all fixtures and permanently attached items and the following movable items: ________. Excluded items: ________. Items not expressly excluded remain with the Property if legally considered fixtures.

12. CONDITION OF THE PROPERTY
12.1 Except for express representations and warranties, the Buyer acknowledges an opportunity to inspect the Property.
12.2 The Property shall be delivered at Closing in substantially the same condition as on the date of this Agreement, reasonable wear and tear excepted.
12.3 The Seller shall disclose, to the extent required by law, known material defects, legal violations, governmental notices, structural problems, water damage, infestation, insurance claims and other material matters.
12.4 Nothing excludes or limits mandatory statutory warranty, disclosure, fraud protection or other non-waivable rights.

13. SELLER'S REPRESENTATIONS
The Seller represents and warrants, to the extent legally permitted, that: ownership information is materially accurate; material legal claims have been disclosed; existing leases or occupancy rights have been disclosed; no undisclosed person has a right to occupy after Closing; material governmental notices have been disclosed; known material condominium assessments have been disclosed; pre-Closing taxes and charges will be disclosed and, unless otherwise agreed, paid by Seller; and the Seller has not intentionally concealed any known material defect. These representations survive Closing to the extent permitted by law.

14. BUYER'S REPRESENTATIONS
The Buyer represents that: the Buyer has legal capacity; the Buyer has had an opportunity to inspect and investigate; any material purchase contingencies are disclosed; the Buyer has sufficient funds or reasonably expects financing, subject to any financing contingency; and the Buyer will comply with applicable laws concerning the purchase and transfer.

15. TAXES, UTILITIES AND OTHER CHARGES
15.1 Property taxes, municipal charges, building charges, utilities and recurring costs shall be apportioned as of Closing unless local law requires otherwise.
15.2 Pre-Closing charges are generally Seller's responsibility; post-Closing charges are generally Buyer's responsibility.
15.3 Special assessments imposed before Closing shall be paid by Seller unless agreed otherwise; those imposed after Closing shall be paid by Buyer except where legally attributable to Seller or a pre-Closing period.

16. CLOSING
16.1 Closing shall occur on ${closing} at ________ or another date agreed in writing.
16.2 At Closing, Buyer pays the balance; Seller executes the deed/transfer instrument; Seller provides title and lien-release documents; Parties execute registration documents; possession transfers under Section 17; and all required completion documents are signed.
16.3 Ownership transfers at the time prescribed by applicable law and the relevant registration/conveyance documents.
16.4 The Parties shall complete any notarization, registration, certification or other formalities required by local law.

17. POSSESSION AND DELIVERY
17.1 Seller shall deliver vacant possession at Closing unless otherwise agreed.
17.2 At delivery the Property shall be vacant of occupants unless expressly agreed, free of Seller's personal belongings except included items, reasonably clean, in the agreed condition, and accompanied by all keys, access cards, remotes and security devices.
17.3 If sold subject to a tenancy, the tenancy terms shall be listed in Schedule 5.

18. FINAL WALK-THROUGH
Buyer may conduct a final inspection within 24 hours before Closing to confirm condition, repairs, included fixtures and absence of material new damage. If a material issue is identified, the Parties shall attempt in good faith to agree on repair, credit, escrow retention, delayed Closing or another lawful solution.

19. RISK OF LOSS OR DAMAGE
19.1 Risk remains with Seller until the earlier of Closing and legal transfer of possession, subject to local law.
19.2 If material damage occurs before Closing, Buyer may postpone Closing, accept with insurance proceeds/price adjustment, or terminate if material and no reasonable solution is agreed.
19.3 Seller shall maintain insurance required by law or reasonably appropriate until Closing.

20. CONDOMINIUM / HOMEOWNERS' ASSOCIATION
Seller shall disclose, where applicable, current fees, outstanding fees, special assessments, known planned assessments, known disputes, applicable rules/restrictions and material restrictions on use, renovation, leasing or transfer known to Seller. Seller pays amounts attributable to the period before Closing unless otherwise agreed; Buyer becomes responsible from transfer/possession as required by law.

21. BROKER / REAL ESTATE AGENT
Broker/Agent: ________ Agency: ________ Commission: ________ Responsible Party: ________. Each Party pays commissions separately agreed to pay. Each Party represents that no other broker/finder is entitled to a commission due to that Party's actions and indemnifies the other for undisclosed claims, to the extent permitted by law.

22. CLOSING COSTS AND TRANSFER EXPENSES
Unless mandatory law provides otherwise: Seller pays release of Seller's mortgages/liens, Seller-attributable taxes/charges, Seller's legal fees and Seller's broker commission; Buyer pays Buyer's legal fees, Buyer-attributable registration/transfer taxes, financing/mortgage costs and Buyer's broker commission if applicable. Shared costs: ________.

23. BUYER DEFAULT
If Buyer materially fails to perform and does not cure within 14 days after written notice, unless law provides otherwise, Seller may exercise available remedies including retaining/claiming the deposit where lawful, damages, specific performance where available, and/or termination. Seller shall mitigate recoverable losses where required by law.

24. SELLER DEFAULT
If Seller materially fails to perform and does not cure within 14 days after written notice, Buyer may require completion, seek specific performance where available, recover amounts paid, claim damages and/or terminate. If Seller cannot convey agreed title due to an undisclosed defect that cannot reasonably be cured, Buyer may terminate and receive repayment without prejudice to other lawful rights.

25. FAILURE TO CLOSE
If Closing cannot occur due to circumstances beyond a Party's reasonable control, the Parties shall cooperate on a reasonable alternative date. If a Party is responsible, the non-defaulting Party retains Sections 23/24 remedies and applicable-law rights.

26. FORCE MAJEURE
Neither Party is liable for delay caused by circumstances beyond reasonable control, including natural disasters, war, governmental restrictions or civil unrest, where legally qualifying as force majeure. The affected Party shall promptly notify the other. Force majeure does not automatically excuse already-due payment obligations unless required by law.

27. NOTICES
Notices shall be in writing and delivered by personal delivery, registered/certified mail, recognized courier, email where legally permitted, or another agreed method. Notices shall be sent to the addresses/emails in Section 1 unless updated in writing and shall be deemed received under applicable law or upon confirmed delivery where permitted.

28. CONFIDENTIALITY
Non-public personal, financial and transaction information shall be kept confidential except where disclosure is required by law/authority, necessary for legal/tax/accounting/financial advice, necessary to complete the transaction, or authorized by the other Party.

29. ANTI-FRAUD AND SOURCE OF FUNDS
Each Party shall comply with applicable anti-money-laundering, sanctions, tax, identity verification and related laws. Buyer represents purchase funds have lawful sources. Seller represents the Property and ownership interest are not knowingly connected with unlawful activity. Either Party may request reasonable compliance documentation from banks, lawyers, notaries, registries or authorities.

30. ASSIGNMENT
Buyer may not assign this Agreement without Seller's prior written consent except where expressly permitted by law or this Agreement. Seller may not assign obligations or transfer the Property after signing except with Buyer's written consent unless otherwise permitted by law. Any permitted assignee is bound by this Agreement.

31. NO PARTNERSHIP OR AGENCY
Nothing in this Agreement creates a partnership, joint venture, employment or agency relationship between the Parties.

32. ENTIRE AGREEMENT
This Agreement, schedules, annexes and written amendments constitute the entire agreement. Previous negotiations and understandings are superseded except those expressly incorporated. No Party relies on representations not expressly contained herein except where such exclusion is prohibited by law.

33. AMENDMENTS
No amendment, modification, waiver or variation is effective unless in writing and signed by both Parties, except where applicable law permits another form.

34. WAIVER
Failure to enforce a provision does not waive the right to enforce it later. A waiver is effective only to the extent expressly stated.

35. SEVERABILITY
If a provision is invalid, illegal or unenforceable, it shall be modified or severed to the minimum extent necessary and the remaining provisions remain in force to the extent permitted by law.

36. GOVERNING LAW
This Agreement shall be governed by the laws of ${country}, without regard to conflict-of-law rules to the extent legally permitted.

37. DISPUTE RESOLUTION
The Parties shall first attempt good-faith negotiation. If unresolved within 30 days, they may attempt mediation unless urgent relief is required. Unresolved disputes shall be submitted to the competent courts of ${country}, unless applicable law requires otherwise. Either Party may seek urgent protective relief where legally available.

38. LEGAL AND PROFESSIONAL ADVICE
Each Party acknowledges an opportunity to obtain independent legal advice and understands the financial and legal obligations. Neither Party relies upon the other Party's lawyer, broker, accountant or adviser as representing that Party's interests. A Party declining legal advice does so voluntarily, subject to non-waivable rights.

39. ELECTRONIC SIGNATURES AND COUNTERPARTS
Where legally permitted, this Agreement may be signed electronically and electronic signatures shall have the effect permitted by law. It may be executed in counterparts, each constituting an original and together one instrument.

40. LANGUAGE
This Agreement is executed in English. If translated, the prevailing version shall be English. If local law requires another language for validity, registration or notarization, the Parties shall comply.

41. FURTHER ASSURANCES
Each Party shall execute additional documents and take reasonable actions necessary to complete the transaction and transfer the Property in accordance with this Agreement and applicable law.

42. SURVIVAL
Provisions intended by their nature to survive Closing, including confidentiality, representations, warranties, indemnification, taxes, liability and dispute resolution, survive to the extent permitted by law.

43. TIME OF THE ESSENCE
Where legally permitted, time shall be of the essence for payment obligations, Closing and other dates expressly identified as essential.

44. ADDITIONAL SPECIAL CONDITIONS
None.

45. CONDITIONS PRECEDENT
- Satisfactory title search.
- Seller able to provide transferable title.
- Release of existing mortgages and liens.
- Satisfactory property inspection.
- Financing approval.
- Required governmental approvals.
- Required condominium/homeowners' association approvals.
- Required tax clearances.
- Other: ________

46. DOCUMENTS TO BE PROVIDED BY SELLER
1. Original title deed or equivalent ownership document.
2. Land registry/cadastral documentation.
3. Evidence of identity and authority.
4. Mortgage release documentation.
5. Tax clearance documentation.
6. Property tax payment records.
7. Condominium/homeowners' association clearance.
8. Building permits and approvals available to Seller.
9. Utility payment information.
10. Existing leases/tenancy documents, if applicable.
11. Keys, access cards and remotes.
12. Required transfer documents.
13. Seller declarations required by law.
14. Other documents reasonably necessary.

47. DOCUMENTS TO BE PROVIDED BY BUYER
1. Proof of identity.
2. Evidence of financing or available funds.
3. Required bank documentation.
4. Required tax documentation.
5. Purchase funds.
6. Documents required for registration.
7. Buyer declarations required by law.
8. Other documents reasonably necessary.

48. CLOSING STATEMENT
Before Closing, the Parties shall receive or approve a written statement showing Purchase Price, deposits, balance, taxes, registration fees, legal fees, broker commissions, condominium charges, utility adjustments, prorations, credits, deductions, escrow amounts and the final amount payable by each Party. Material discrepancies shall be addressed before Closing.

49. ACKNOWLEDGEMENT OF THE PARTIES
Each Party confirms that it has read and understood this Agreement; had an opportunity to obtain independent legal advice; understands its obligations; enters voluntarily; had an opportunity to inspect and conduct due diligence; has included material agreed terms in this Agreement or schedules; and agrees to be bound subject to applicable law.

50. SIGNATURES
SELLER:
Full Name: ${seller}
Signature: _______________________________________
Date: ${dateStr}
ID / Passport No.: ${sellerId}

BUYER:
Full Name: ${buyer}
Signature: _______________________________________
Date: ${dateStr}
ID / Passport No.: ${buyerId}

SELLER'S SPOUSE / CO-OWNER, IF REQUIRED
Full Name: ______________________________________
Signature: _______________________________________
Date: ____________________________________________

BUYER'S SPOUSE / CO-BUYER, IF REQUIRED
Full Name: ______________________________________
Signature: _______________________________________
Date: ____________________________________________

WITNESS 1
Full Name: ______________________________________
Signature: _______________________________________
Date: ____________________________________________

WITNESS 2
Full Name: ______________________________________
Signature: _______________________________________
Date: ____________________________________________

NOTARY / AUTHORIZED OFFICIAL, IF REQUIRED
Name: ___________________________________________
Title: ___________________________________________
Signature / Seal: __________________________________
Date: ____________________________________________

SCHEDULES

SCHEDULE 1 — PROPERTY DESCRIPTION
- Property Address: ${address}
- Land Registry / Cadastre Number: ________
- Apartment Number: ${unit}
- Floor: ${floor}
- Area: ${area} sq. m.
- Parking: ________
- Storage: ________
- Ownership Share: ________
- Additional Legal Description: ________

SCHEDULE 2 — INCLUDED ITEMS
1. ________ 2. ________ 3. ________ 4. ________ 5. ________

SCHEDULE 3 — EXCLUDED ITEMS
1. ________ 2. ________ 3. ________

SCHEDULE 4 — REPAIRS / WORK TO BE COMPLETED
The Seller agrees to complete the following before Closing: 1. ________ 2. ________ 3. ________ Completion standard: Standard professional standard

SCHEDULE 5 — EXISTING TENANCY
If applicable: Tenant ________; Lease commencement ________; Lease expiry ________; Monthly rent ________; Security deposit ________; Other tenant rights ________. Tenancy shall: - Continue after Closing and transfer to Buyer. - Terminate before Closing. - Other: ________

SCHEDULE 6 — DISCLOSED ENCUMBRANCES / EXCEPTIONS
The following matters are disclosed and accepted by Buyer: 1. None 2. ________ 3. ________

SCHEDULE 7 — PAYMENT SCHEDULE
- Deposit: ${deposit} ${currency} — Due Upon Signing — Recipient: Escrow Agent
- Second Payment: ________ ${currency} — Due ________ — Recipient: Seller/Escrow
- Final Balance: ________ ${currency} — Due Closing — Recipient: Seller
- Total: ${price} ${currency}`;
}

export function getEnglishRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('en', d.currency);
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
  const country = d.country || 'United States';
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('en-US');

  return `RESIDENTIAL APARTMENT RENTAL / LEASE AGREEMENT
Jurisdiction-neutral template — review and adapt to the law of the country where the Property is located before signing.

1. PARTIES
This Residential Apartment Rental / Lease Agreement (the “Agreement”) is entered into on ${dateStr} by and between:
Landlord: ${landlord}, ID / Registration No. ${landlordId}, Address ${landlordAddress}, Telephone ________, Email ________.
Tenant: ${tenant}, ID / Passport No. ${tenantId}, Address ${tenantAddress}, Telephone ________, Email ________.
Additional Tenant(s), if any: ________.
Property Manager / Agent, if any: ________.
Landlord and Tenant are individually a “Party” and collectively the “Parties.” All adult occupants who are intended to be legally responsible under applicable law should be identified and sign this Agreement.

2. RENTAL PROPERTY
The Landlord rents to the Tenant the residential apartment located at: ${address}.
Apartment / Unit No.: ${unit} | Floor: ${floor} | Approx. area: ${area} sq. m.
Parking: ________ | Storage: ________ | Balcony / Terrace: ________
The rental includes the fixtures, furnishings, appliances and accessory areas listed in Schedule 1.

3. PURPOSE AND PERMITTED USE
3.1 The Property shall be used solely as a private residence by the Tenant and the approved occupants listed in this Agreement.
3.2 The Tenant shall not use the Property for an unlawful purpose, hazardous activity, nuisance, unauthorized business, short-term accommodation or other use prohibited by law or this Agreement.
3.3 The Tenant shall comply with applicable building, condominium, homeowners' association and reasonable property rules provided to the Tenant.

4. TERM OF TENANCY
4.1 The tenancy begins on ${startDate} and ends on ${endDate} (the “Term”).
4.2 Move-in date/time: ${startDate}. Move-out date/time: ${endDate}.
4.3 The tenancy shall not automatically renew unless required by law or expressly provided in this Agreement.
4.4 Any renewal or extension shall be documented in writing, including its duration and rent.

5. RENT
5.1 Monthly rent is ${rent} ${currency} (“Rent”).
5.2 Rent is due on the 1st day of each month, payable by bank transfer.
5.3 Payment account / method: Designated Bank Account.
5.4 The first payment is due on ${startDate}. Prorated rent, if applicable: ________.
5.5 Rent increases, if any, shall be only as expressly stated below and to the extent permitted by applicable law: ________.
5.6 No fee, charge or rent increase may be imposed contrary to mandatory law.

6. SECURITY DEPOSIT / GUARANTEES
6.1 Security deposit: ${deposit} ${currency}, subject to any statutory limits.
6.2 Other security: ________ in the amount of ________, if lawful.
6.3 The security may be used only for lawful purposes, such as unpaid rent, unpaid tenant obligations, damage beyond ordinary wear and tear, or other amounts permitted by law.
6.4 The Landlord shall provide an accounting of any deduction and return the remaining security within the period required by applicable law.
6.5 The Tenant shall not treat the security deposit as the final month's rent unless the Landlord agrees in writing and applicable law permits it.

7. UTILITIES, TAXES AND REGULAR CHARGES
Unless mandatory law provides otherwise:
Tenant pays: electricity; water; gas; internet/communications; municipal/user charges; ordinary building/HOA charges attributable to the Tenant's use.
Landlord pays: property ownership taxes and charges imposed on the owner; structural/building expenses attributable to ownership; extraordinary building assessments unless otherwise permitted by law and expressly agreed.
7.1 Tenant shall transfer relevant utility accounts into Tenant's name where required within 14 days of move-in and provide confirmation if requested.
7.2 Each Party shall pay its allocated charges on time.

8. CONDITION AND MOVE-IN INSPECTION
8.1 Tenant acknowledges having inspected the Property and accepts it in the condition recorded in Schedule 2, subject to disclosed defects and the Landlord's legal obligations concerning habitability and repairs.
8.2 The Parties shall record meter readings, keys, access devices, furnishings, appliances and visible defects at move-in.
8.3 Photographs or a signed condition report may be attached to this Agreement and form part of it.

9. LANDLORD'S REPRESENTATIONS AND OBLIGATIONS
The Landlord represents and agrees, subject to applicable law, that:
a. the Landlord has authority to rent the Property;
b. the Tenant shall have lawful and peaceful possession during the Term while complying with this Agreement;
c. the Property shall meet applicable habitability, safety and legal requirements at commencement;
d. required structural and major-system repairs shall be performed within the periods required by law; and
e. the Landlord shall comply with applicable notice, privacy, anti-discrimination and tenancy laws.

10. TENANT'S OBLIGATIONS
The Tenant shall:
a. pay Rent and allocated charges on time;
b. keep the Property reasonably clean and sanitary;
c. use fixtures and systems properly;
d. promptly report leaks, defects, damage, hazards and repair needs;
e. prevent avoidable damage caused by the Tenant, occupants or guests;
f. comply with lawful building rules;
g. not interfere unreasonably with neighbours;
h. return the Property at the end of the Term in the condition required by this Agreement, ordinary wear and tear excepted; and
i. comply with all applicable laws.

11. REPAIRS AND MAINTENANCE
11.1 Landlord is responsible for structural elements, major building systems and repairs that the law places on the Landlord, except where damage is caused by Tenant negligence, misuse or unauthorized alterations.
11.2 Tenant is responsible for ordinary cleanliness, routine care and minor maintenance that applicable law permits to be assigned to the Tenant.
11.3 Tenant shall notify Landlord promptly of repair needs.
11.4 Landlord shall respond to repair requests within a reasonable period and within any mandatory statutory deadline.
11.5 Tenant shall not arrange major repairs at Landlord's expense without prior authorization, except where applicable law permits emergency action.

12. EMERGENCY REPAIRS
12.1 Tenant shall immediately notify Landlord or the emergency contact of any condition threatening life, safety or significant property damage.
12.2 In an emergency, Tenant shall take reasonable steps to limit damage, including contacting emergency services where appropriate.
12.3 Emergency repair rights and reimbursement shall be governed by applicable law.

13. LANDLORD ACCESS
13.1 Landlord or authorized representatives may enter the Property only as permitted by law and, except for emergencies or other legally permitted circumstances, after reasonable advance notice and at reasonable times.
13.2 Access may be required for repairs, inspections, maintenance, legally required checks, valuation, insurance, or showing the Property to prospective purchasers or tenants near the end of the Term.
13.3 Landlord shall respect Tenant's lawful privacy and possession.

14. ALTERATIONS AND IMPROVEMENTS
14.1 Tenant shall not make structural changes, install permanent fixtures, paint, drill extensively, replace locks, alter electrical/plumbing systems or make material improvements without Landlord's prior written consent where required.
14.2 Any approved work shall comply with applicable law and building rules.
14.3 Unless otherwise agreed in writing, approved improvements become part of the Property and shall not create ownership rights for Tenant, subject to mandatory law.

15. FURNISHINGS, APPLIANCES AND INVENTORY
All furniture, appliances, fixtures, keys, remotes and other items included in the rental are listed in Schedule 1. Tenant shall use them reasonably and return them at move-out, ordinary wear and tear excepted.

16. PETS
- No pets permitted, except as required by applicable law.
- Pets permitted as follows: ________.
Tenant is responsible for lawful pet-related damage, cleaning and nuisance, subject to applicable law. Assistance/service animals shall be handled in accordance with applicable law.

17. SMOKING AND HAZARDOUS MATERIALS
Smoking / vaping is: - prohibited inside the Property - permitted only in designated outdoor areas - other: ________.
Tenant shall not store illegal, explosive, excessively hazardous or prohibited materials in the Property and shall comply with fire and safety regulations.

18. OCCUPANTS, GUESTS AND SUBLETTING
18.1 Approved occupants: Tenant and registered family members.
18.2 Tenant shall not allow permanent additional occupants without Landlord's written consent where legally required.
18.3 Ordinary guests are permitted subject to reasonable building rules and applicable law.
18.4 Tenant shall not assign, sublet, license, list or offer the Property for short-term accommodation without Landlord's written consent where required and without complying with applicable law.
18.5 Any lawful assignment/sublet shall not release Tenant from obligations unless Landlord expressly agrees or law provides otherwise.

19. BUILDING / HOA RULES
Tenant shall comply with building or homeowners' association rules provided to Tenant, including rules concerning noise, common areas, waste, parking, elevators, pets and shared facilities, provided such rules are lawful and applicable to the tenancy.

20. PARKING AND STORAGE
If included, Tenant may use Parking Space No. ________ and Storage No. ________ solely for lawful purposes. Tenant shall comply with building rules and shall not store hazardous materials or obstruct access. Parking/storage rights end with the tenancy unless otherwise agreed.

21. INSURANCE
21.1 Landlord shall maintain insurance for the building/property to the extent appropriate or required by law.
21.2 Tenant is responsible for obtaining contents/renter's insurance and personal liability coverage where required by this Agreement or law.
21.3 Each Party remains responsible for losses caused by its own negligence, unlawful conduct or breach, subject to applicable law and insurance terms.

22. DAMAGE, CASUALTY AND UNINHABITABILITY
22.1 Tenant shall promptly notify Landlord of fire, flooding, serious damage or other casualty.
22.2 If the Property becomes materially uninhabitable through no fault of Tenant, the Parties' rights concerning rent suspension, alternative accommodation, repair and termination shall be governed by applicable law and any express terms below: ________.
22.3 If damage is caused by Tenant's negligence or intentional act, Tenant may be responsible to the extent permitted by law.

23. QUIET ENJOYMENT AND NUISANCE
Landlord shall not unreasonably interfere with Tenant's lawful possession. Tenant shall not create unreasonable noise, disturbance, danger, obstruction, property damage or nuisance affecting neighbours, the building or Landlord.

24. DEFAULT BY TENANT
24.1 Tenant default may include failure to pay Rent, material breach of this Agreement, unlawful use, serious property damage or other material violation.
24.2 Landlord shall provide notices and cure periods required by applicable law before exercising remedies.
24.3 Lawful remedies may include recovery of unpaid sums, repair costs, termination and possession proceedings, subject to statutory procedures. Landlord shall not use unlawful self-help eviction, lockout or utility interruption.

25. DEFAULT BY LANDLORD
If Landlord materially breaches the Agreement, Tenant shall have remedies available under applicable law, including rights concerning repairs, rent abatement, termination, damages or other relief where legally available. Tenant shall normally provide required notice and opportunity to cure unless emergency circumstances or law provide otherwise.

26. EARLY TERMINATION BY TENANT
Tenant may terminate before the end of the Term only as permitted by this Agreement or applicable law. Optional agreed early-termination right: Tenant may terminate by giving 60 days' written notice and paying one month rent penalty, subject to mandatory law. Any statutory termination right overrides inconsistent contractual language.

27. EARLY TERMINATION BY LANDLORD
Landlord may terminate only on grounds and with notice/procedure permitted by applicable law and this Agreement. Nothing authorizes termination or eviction contrary to mandatory tenant protections.

28. RENEWAL / EXTENSION OPTION
- No automatic renewal.
- Tenant has an option to renew for 12 months subject to: notice by 60 days before expiry; rent mutually agreed; other conditions as per law.
- Other renewal arrangement: ________. Any statutory renewal rights prevail.

29. MOVE-OUT AND HANDOVER
29.1 Tenant shall vacate by 12:00 PM on ${endDate}, unless law or written agreement provides otherwise.
29.2 Tenant shall remove personal belongings, return all keys/access devices, remove waste, clean the Property reasonably, and repair damage beyond ordinary wear and tear for which Tenant is responsible.
29.3 The Parties should conduct a final inspection and record meter readings and returned items.
29.4 Tenant shall provide a forwarding address for deposit/accounting purposes where appropriate.

30. SECURITY DEPOSIT RETURN
After move-out, Landlord shall inspect the Property and return the balance of the security, less lawful deductions, within the period required by applicable law (typically 14 to 30 days). Any deductions should be reasonably itemized where required. Ordinary wear and tear shall not be charged as damage.

31. HOLDOVER
If Tenant remains after expiration without a valid extension, the Parties' rights and obligations shall be governed by applicable law. Acceptance of a payment after expiration shall not automatically constitute renewal unless law or written agreement provides otherwise.

32. SALE OR TRANSFER OF THE PROPERTY
Landlord may sell or transfer the Property subject to the Tenant's rights under applicable law. A purchaser or successor shall assume the Landlord's obligations to the extent required by law or this Agreement. Showings shall comply with Section 13.

33. NO WAIVER
A Party's failure to enforce a provision, delay in exercising a right, or acceptance of a late payment shall not automatically waive future enforcement unless the Party expressly agrees in writing or law provides otherwise.

34. INDEMNIFICATION
Each Party shall be responsible for claims, losses or damage caused by its own breach, negligence, unlawful conduct or intentional acts, to the extent permitted by law. No provision requires either Party to indemnify the other for matters that cannot legally be shifted.

35. PRIVACY AND PERSONAL INFORMATION
Each Party may collect and use the other's personal information only as reasonably necessary to perform this Agreement, comply with law, manage the tenancy, process payments, handle repairs, insurance or disputes, or as otherwise legally permitted.

36. NOTICES
Notices shall be given in writing by personal delivery, recognized courier, registered mail, email where legally permitted, or another agreed method. Notice details:
Landlord: ${landlord} (${landlordAddress})
Tenant: ${tenant} (${tenantAddress})
Notices shall be deemed received according to applicable law or confirmed delivery rules.

37. DISPUTE RESOLUTION
The Parties shall first attempt good-faith discussion. If unresolved, they may use mediation where appropriate. Formal disputes shall be submitted to the courts or legally authorized tribunal having jurisdiction over the Property, unless mandatory law requires another forum.

38. GOVERNING LAW
This Agreement shall be governed by the laws of ${country}, subject to all mandatory landlord-tenant protections applicable to the Property.

39. COMPLIANCE WITH MANDATORY LAW
If any provision conflicts with mandatory law, the mandatory law shall prevail and the remainder of the Agreement shall remain effective to the extent permitted. No provision is intended to waive non-waivable statutory rights or obligations.

40. ENTIRE AGREEMENT
This Agreement and its schedules constitute the complete agreement between the Parties concerning the tenancy and supersede prior written or oral understandings, except documents expressly incorporated. Any amendment shall be in writing and signed by the Parties unless law permits another form.

41. SEVERABILITY
If any provision is invalid or unenforceable, it shall be modified or severed to the minimum extent necessary and the remaining provisions shall continue to apply to the extent permitted by law.

42. ELECTRONIC SIGNATURES AND COUNTERPARTS
Where legally permitted, electronic signatures shall have the legal effect permitted by applicable law. This Agreement may be signed in counterparts, each of which is an original and all of which together form one agreement.

43. LANGUAGE
This Agreement is executed in English. If translated, the prevailing version shall be English. If local law requires another language for validity or enforcement, the Parties shall comply.

44. SPECIAL CONDITIONS
None.

45. SIGNATURES
LANDLORD:
Full Name: ${landlord}
Signature: _______________________________________
Date: ${dateStr}

TENANT:
Full Name: ${tenant}
Signature: _______________________________________
Date: ${dateStr}

ADDITIONAL TENANT:
Full Name: ______________________________________
Signature: _______________________________________
Date: ____________________________________________

GUARANTOR, IF ANY:
Full Name: ______________________________________
ID / Registration No.: _____________________________
Signature: _______________________________________
Date: ____________________________________________

WITNESS / NOTARY, IF REQUIRED:
Name: ___________________________________________
Signature / Seal: __________________________________
Date: ____________________________________________

SCHEDULES

SCHEDULE 1 — INVENTORY AND INCLUDED ITEMS
- Property furnished: - Yes - No
- Furniture/appliances included: ________
- Keys/access cards/remotes: ________
- Parking/storage: ________
- Other included items: ________

SCHEDULE 2 — MOVE-IN CONDITION REPORT
- Date of inspection: ${startDate}
- General condition: Good habitable condition
- Walls/ceilings: Clean and intact
- Floors: Good condition
- Windows/doors: Functional
- Kitchen/appliances: Clean and operating
- Bathroom/plumbing: Operational
- Electrical/lighting: Working
- HVAC: Operating
- Balcony/exterior: Safe and clean
- Meters: Electricity ________ / Water ________ / Gas ________
- Existing defects/damage: None reported
- Photographs attached: - Yes - No

SCHEDULE 3 — PAYMENT SCHEDULE
- Monthly Rent: ${rent} ${currency}
- Due date each month: 1st of each calendar month
- Security Deposit: ${deposit} ${currency}
- Other lawful charges: None
- Payment method/account: Designated Account
- First payment / prorated amount: ${rent} ${currency}

SCHEDULE 4 — BUILDING / HOA RULES
- Applicable rules attached: - Yes - No
- Key rules or restrictions: Standard residential peace and quiet hours, waste disposal in designated bins.

SCHEDULE 5 — EMERGENCY CONTACTS
- Landlord: ${landlord}
- Property Manager: ________
- Emergency repair contact: ________
- Building manager: ________
- Emergency services: Use the applicable local emergency number.`;
}
