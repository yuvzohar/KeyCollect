import os

out_dir = "src/services/contractTranslations"
os.makedirs(out_dir, exist_ok=True)

# 2. Spanish
with open(f"{out_dir}/spanishTemplates.ts", "w", encoding="utf-8") as f:
    f.write('''import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getSpanishSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('es', d.currency);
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
  const country = getCountryName(d.country || 'Spain', 'es');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('es-ES');

  return `CONTRATO DE COMPRAVENTA DE VIVIENDA / APARTAMENTO RESIDENCIAL
Modelo legal neutral de jurisdicción — para ser revisado y adaptado por un asesor legal local antes de su uso.

1. PARTES
El presente Contrato de Compraventa de Vivienda Residencial (en adelante, el "Contrato") se formaliza con fecha ${dateStr} por y entre:
Vendedor: Nombre Legal Completo: ${seller}, Fecha de Nacimiento / CIF: ________, Pasaporte / DNI / NIE: ${sellerId}, Domicilio: ${sellerAddress}, Teléfono: ________, Email: ________
Comprador: Nombre Legal Completo: ${buyer}, Fecha de Nacimiento / CIF: ________, Pasaporte / DNI / NIE: ${buyerId}, Domicilio: ${buyerAddress}, Teléfono: ________, Email: ________
El Vendedor y el Comprador se denominan individualmente la "Parte" y colectivamente las "Partes".

2. COMPRAVENTA
2.1 El Vendedor acuerda vender, y el Comprador acuerda comprar, el apartamento residencial descrito en este Contrato (la "Propiedad") junto con todos los derechos, intereses, elementos fijos, enseres e instalaciones expresamente incluidos.
2.2 La venta está sujeta a los términos y condiciones del presente Contrato y a la legislación y reglamentación aplicables en ${country}.
2.3 Este Contrato constituye el acuerdo íntegro entre las Partes respecto a la compraventa de la Propiedad.

3. DESCRIPCIÓN DE LA PROPIEDAD
La Propiedad se ubica en: ${address}.
Datos identificativos: Referencia Catastral / Registro de la Propiedad: ________; Apartamento / Unidad: ${unit}; Edificio / Bloque: ${building}; Planta: ${floor}; Superficie interior aproximada: ${area} m²; Terrazas / balcones: ________ m²; Plaza de garaje: ________; Trastero: ________; Cuota de participación en elementos comunes: ________.
La descripción registral y catastral oficial prevalecerá en caso de discrepancia, sin perjuicio de los derechos del Comprador.

4. DERECHOS DE PROPIEDAD Y ELEMENTOS COMUNES
4.1 La venta incluye el pleno dominio y título legal del Vendedor sobre la Propiedad.
4.2 Incluye la cuota proporcional en zonas comunes, portales, escaleras, ascensores, acometidas e instalaciones generales del edificio.

5. PRECIO DE COMPRAVENTA
5.1 Precio Total de Compraventa: ${price} ${currency}.
5.2 Depósito / Arras: ${deposit} ${currency}, pagadero a la firma del presente Contrato en concepto de garantía/arras. Segundo Pago: ________ ${currency}. Saldo Final: resto de ${price} ${currency}, pagadero al Otorgamiento de Escritura Pública (Cierre).
5.3 Los pagos se realizarán mediante transferencia bancaria o cheque bancario a la cuenta designada.

6. DEPÓSITO / ARRAS PENITENCIALES O CONFIRMATORIAS
6.1 Las arras se custodiarán conforme a la legislación aplicable e instrucciones escritas.
6.2 La cantidad entregada se deducirá del Precio Total en el momento del Cierre.
6.3 Si la compraventa no se formaliza por causas imputables al Vendedor o falta de condiciones, el depósito se restituirá según ley.

7. TÍTULO Y PROPIEDAD DEL VENDEDOR
7.1 El Vendedor garantiza ser titular legítimo, disponer de plena capacidad y transferir la Propiedad libre de cargas, gravámenes, hipotecas, embargos o arrendamientos no consentidos.

8. DILIGENCIA DEBIDA Y BÚSQUEDA DE TÍTULO
El Comprador podrá verificar la situación registral, cargas urbanísticas, licencias, IBI y cuotas comunitarias antes del Cierre.

9. INSPECCIÓN DE LA PROPIEDAD
El Comprador podrá inspeccionar la Propiedad personalmente o mediante peritos técnicos antes de la elevación a público.

10. CONDICIÓN FINANCIERA / HIPOTECARIA
Indica si la compra está condicionada a obtención de préstamo hipotecario. Plazo máximo de resolución: ________.

11. ELEMENTOS Y MOBILIARIO INCLUIDO
Se incluyen instalaciones fijas y los muebles indicados en el Anexo 2.

12. ESTADO DEL INMUEBLE
La Propiedad se entrega en el estado conocido y aceptado por el Comprador, salvo vicios ocultos de obligado saneamiento legal.

13. MANIFESTACIONES DEL VENDEDOR
El Vendedor declara hallarse al corriente en el pago de tributos, suministros y gastos comunitarios.

14. MANIFESTACIONES DEL COMPRADOR
El Comprador declara solvencia y capacidad para formalizar la transacción.

15. IMPUESTOS Y GASTOS ORDINARIOS
15.1 El IBI, tasas municipales y suministros se prorratearán a la fecha de entrega.
15.2 Gastos anteriores al Cierre corresponden al Vendedor; posteriores, al Comprador.

16. CIERRE Y ELEVACIÓN A ESCRITURA PÚBLICA
16.1 La firma de la Escritura Pública se celebrará el ${closing} ante Notario competente.
16.2 En el acto notarial se abonará el saldo, se otorgará la escritura y se entregarán las llaves y posesión.

17. POSESIÓN Y ENTREGA
La entrega de posesión libre y vacua tendrá lugar en el acto de la firma notarial.

18. REVISIÓN FINAL
El Comprador podrá verificar el inmueble dentro de las 24 horas previas a la firma.

19. RIESGO Y RESPONSABILIDAD
El riesgo de daño o pérdida corresponde al Vendedor hasta la entrega formal de llaves.

20. COMUNIDAD DE PROPIETARIOS
El Vendedor aportará certificado de estar al corriente de pagos con la Comunidad de Propietarios.

21. INTERMEDIACIÓN INMOBILIARIA
Honorarios de corretaje asumidos según acuerdos individuales suscritos.

22. GASTOS DE TRANSMISIÓN
Notaría, Registro e Impuestos (ITP/AJD/Plusvalía Municipal) se abonarán según ley o pacto.

23. INCUMPLIMIENTO DEL COMPRADOR
En caso de desistimiento o incumplimiento imputable al Comprador, regirá el régimen legal de arras o indemnización.

24. INCUMPLIMIENTO DEL VENDEDOR
En caso de desistimiento o incumplimiento del Vendedor, procederá el cumplimiento forzoso o duplicado de arras según ley.

25. FUERZA MAYOR
Causas de fuerza mayor justifican prórroga razonable de plazos.

26. NOTIFICACIONES
Se realizarán por escrito a los domicilios designados por las Partes.

27. CONFIDENCIALIDAD
Las condiciones y datos personales son de estricta confidencialidad.

28. PREVENCIÓN DE BLANQUEO DE CAPITALES
Las Partes acreditan el origen lícito de los fondos según normativa antiblanqueo.

29. LEY APLICABLE Y JURISDICCIÓN
El Contrato se rige por las leyes de ${country} y sumisión a los tribunales de la demarcación del inmueble.

30. FIRMAS

VENDEDOR:
Nombre: ${seller}
Firma: _______________________________________
Fecha: ${dateStr}
DNI/Pasaporte: ${sellerId}

COMPRADOR:
Nombre: ${buyer}
Firma: _______________________________________
Fecha: ${dateStr}
DNI/Pasaporte: ${buyerId}

NOTARIO PÚBLICO:
Nombre / Notaría: ___________________________________________
Firma y Sello: __________________________________
Fecha: ____________________________________________

ANEXOS:
ANEXO 1 — DESCRIPCIÓN Y DATOS REGISTRALES
ANEXO 2 — MOBILIARIO Y ENSERES INCLUIDOS
ANEXO 3 — CALENDARIO DE PAGOS`;
}

export function getSpanishRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('es', d.currency);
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
  const country = getCountryName(d.country || 'Spain', 'es');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('es-ES');

  return `CONTRATO DE ARRENDAMIENTO DE VIVIENDA RESIDENCIAL
Modelo de contrato de arrendamiento conforme a la legislación aplicable de ${country}.

1. PARTES CONTRATANTES
En la fecha ${dateStr}, intervienen:
Arrendador: ${landlord}, NIF/NIE/Pasaporte: ${landlordId}, Domicilio: ${landlordAddress}.
Arrendatario: ${tenant}, NIF/NIE/Pasaporte: ${tenantId}, Domicilio: ${tenantAddress}.

2. INMUEBLE ARRENDADO
El Arrendador cede en arrendamiento la vivienda sita en: ${address}.
Piso / Puerta: ${unit} | Planta: ${floor} | Superficie: ${area} m².

3. DESTINO Y USO PERMITIDO
La vivienda se destina exclusivamente a residencia habitual y permanente del Arrendatario y su unidad familiar. Queda expresamente prohibido el subarriendo total o parcial, hospedaje turístico o actividades mercantiles.

4. DURACIÓN DEL CONTRATO
El plazo convenido es desde el ${startDate} hasta el ${endDate}, prorrogable conforme a la legislación obligatoria de arrendamientos urbanos.

5. RENTA MENSUAL Y PAGO
5.1 La renta mensual pactada es de ${rent} ${currency}.
5.2 El pago se realizará dentro de los primeros 5 días de cada mes por transferencia bancaria.

6. FIANZA LEGAL Y GARANTÍAS
6.1 Fianza legal obligatoria: ${deposit} ${currency}, depositada conforme a la normativa vigente.
6.2 Se restituirá al término del contrato previa comprobación del estado del inmueble.

7. SUMINISTROS Y GASTOS
Los consumos individualizados (electricidad, agua, gas, internet) serán de cuenta del Arrendatario. Los gastos de comunidad ordinarios e IBI corresponden según pacto legal.

8. CONSERVACIÓN Y REPARACIONES
El Arrendador realizará las reparaciones necesarias para conservar la vivienda en condiciones de habitabilidad. Las pequeñas reparaciones por uso ordinario corresponden al Arrendatario.

9. ACCESO Y COMUNICACIONES
Notificaciones formales por escrito dirigidas a las direcciones fijadas por las Partes.

10. FIRMAS

ARRENDADOR:
Nombre: ${landlord}
Firma: _______________________________________
Fecha: ${dateStr}

ARRENDATARIO:
Nombre: ${tenant}
Firma: _______________________________________
Fecha: ${dateStr}`;
}
''')

print("Spanish templates written.")
