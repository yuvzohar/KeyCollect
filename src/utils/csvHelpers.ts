import { Bill, SupplierService, CSVValidationResult } from '../types';

export function formatToDDMMYYYY(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return 'dd/mm/yyyy';
  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return 'dd/mm/yyyy';
    const dd = String(dateInput.getDate()).padStart(2, '0');
    const mm = String(dateInput.getMonth() + 1).padStart(2, '0');
    const yyyy = dateInput.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  const trimmed = dateInput.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      const dd = String(parsed.getDate()).padStart(2, '0');
      const mm = String(parsed.getMonth() + 1).padStart(2, '0');
      const yyyy = parsed.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    }
  }
  if (/^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/.test(trimmed)) {
    const parts = trimmed.split(/[\/\-.]/);
    const dd = parts[0].padStart(2, '0');
    const mm = parts[1].padStart(2, '0');
    const yyyy = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
    return `${dd}/${mm}/${yyyy}`;
  }
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return trimmed;
}

export function getRecurringIntervalLabel(interval: string | undefined, lang: string): string {
  const norm = interval || 'one-time';
  if (lang === 'he') {
    switch (norm) {
      case 'one-time': return 'חד-פעמי';
      case 'weekly': return 'שבועי';
      case 'monthly': return 'חודשי';
      case '3-months': return 'תלת-חודשי';
      case '6-months': return 'חצי-שנתי';
      case 'yearly': return 'שנתי';
      default: return 'חד-פעמי';
    }
  } else {
    switch (norm) {
      case 'one-time': return 'One-time';
      case 'weekly': return 'Weekly';
      case 'monthly': return 'Monthly';
      case '3-months': return '3-Months';
      case '6-months': return '6-Months';
      case 'yearly': return 'Yearly';
      default: return 'One-time';
    }
  }
}

export function cleanAndParseAmount(amountStr: string | null | undefined): number {
  if (!amountStr) return 0;
  const trimmed = amountStr.trim();
  if (!trimmed) return 0;
  const hasParenthesis = trimmed.startsWith('(') && trimmed.endsWith(')');
  let clean = trimmed.replace(/[^\d.-]/g, '');
  if (hasParenthesis) {
    clean = '-' + clean;
  }
  const parsed = parseFloat(clean);
  return isNaN(parsed) ? 0 : parsed;
}

export function parseCsvDate(dateStr: string | null | undefined): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  // Check for DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const parts = trimmed.split(/[\/\-.]/);
  if (parts.length === 3) {
    let day = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    let year = parseInt(parts[2], 10);

    // If year is in parts[0] (YYYY-MM-DD)
    if (parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    } else if (year < 100) {
      year += 2000;
    }

    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year > 1900 && year < 2100) {
      const d = new Date(year, month - 1, day);
      if (!isNaN(d.getTime())) return d;
    }
  }

  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? null : d;
}

export function parseCSVLine(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current);
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(current);
      lines.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }
  if (current || row.length > 0) {
    row.push(current);
    lines.push(row);
  }
  return lines;
}

export function getUniqueSuppliers(suppliersList: SupplierService[] = []): SupplierService[] {
  if (!Array.isArray(suppliersList)) return [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const result: SupplierService[] = [];
  for (const item of suppliersList) {
    if (!item || !item.name) continue;
    const normName = item.name.trim().toLowerCase();
    if (seenIds.has(item.id) || seenNames.has(normName)) {
      continue;
    }
    seenIds.add(item.id);
    seenNames.add(normName);
    result.push(item);
  }
  return result;
}

export function createNewSupplierFromCsv(name: string, propertyId: string, language: string): SupplierService {
  const normalized = name.toLowerCase();
  let category = 'Other';
  if (normalized.includes('electric') || normalized.includes('חשמל') || normalized.includes('power')) {
    category = 'Electricity';
  } else if (normalized.includes('water') || normalized.includes('מים')) {
    category = 'Water';
  } else if (normalized.includes('internet') || normalized.includes('אינטרנט') || normalized.includes('wifi')) {
    category = 'Internet';
  } else if (normalized.includes('gas') || normalized.includes('גז')) {
    category = 'Gas';
  } else if (normalized.includes('tv') || normalized.includes('טלוויזיה') || normalized.includes('yes') || normalized.includes('hot')) {
    category = 'TV';
  } else if (normalized.includes('tax') || normalized.includes('מס') || normalized.includes('מעמ')) {
    category = 'Tax office';
  } else if (normalized.includes('insurance') || normalized.includes('ביטוח')) {
    category = 'Insurance';
  } else if (normalized.includes('lawyer') || normalized.includes('עורך דין')) {
    category = 'Lawyer';
  } else if (normalized.includes('notary') || normalized.includes('נוטריון')) {
    category = 'Notary';
  } else if (normalized.includes('rent') || normalized.includes('שכירות')) {
    category = 'Property management';
  }
  return {
    id: 'supplier-' + Math.random().toString(36).substr(2, 9),
    name: name,
    category: category,
    details: language === 'he' 
      ? 'נוצר באופן אוטומטי מייבוא CSV.' 
      : 'Automatically created via CSV import.',
    propertyId: propertyId
  };
}

export function validateAndParseCSV(
  text: string, 
  propertyId: string, 
  phase: 'planning' | 'work' | 'ready', 
  suppliersList: SupplierService[] = []
): { error: string } | any {
  let cleanText = text;
  if (cleanText.charCodeAt(0) === 0xFEFF) {
    cleanText = cleanText.substring(1);
  }
  const allRows = parseCSVLine(cleanText).map(r => r.map(cell => cell.trim()));
  // Filter out completely empty lines
  const rows = allRows.filter(r => r.length > 0 && r.some(cell => cell !== ''));
  if (rows.length === 0) {
    return { error: 'The CSV file is empty.' };
  }

  const headers = rows[0].map(h => h.toLowerCase());
  const required = ['expense_type', 'amount', 'date', 'description', 'url', 'remind_date', 'is_paid'];
  const missingHeaders = required.filter(r => !headers.includes(r));
  if (missingHeaders.length > 0) {
    return { error: `Invalid CSV headers. The CSV file must contain the following columns: ${required.join(', ')}. Missing: ${missingHeaders.join(', ')}` };
  }

  const typeIdx = headers.indexOf('expense_type');
  const amountIdx = headers.indexOf('amount');
  const dateIdx = headers.indexOf('date');
  const descIdx = headers.indexOf('description');
  const urlIdx = headers.indexOf('url');
  const remindIdx = headers.indexOf('remind_date');
  const paidIdx = headers.indexOf('is_paid');

  const errors: { line: number; error: string; rawRow: string }[] = [];
  const validBills: Bill[] = [];
  const newSuppliersToCreate: string[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const lineNumber = i + 1; // 1-indexed line number (header is line 1)

    // Pad row with empty strings if it has fewer fields
    const paddedRow = [...row];
    while (paddedRow.length < headers.length) {
      paddedRow.push('');
    }

    const rowErrors: string[] = [];

    // 1. Validate expense_type (mandatory)
    let expenseType = paddedRow[typeIdx] ? paddedRow[typeIdx].trim() : '';
    if (!expenseType) {
      rowErrors.push('Missing expense type');
    } else {
      const existingSupplier = suppliersList.find(s => s.name.toLowerCase() === expenseType.toLowerCase());
      if (existingSupplier) {
        expenseType = existingSupplier.name;
      } else {
        const isAlreadyAdded = newSuppliersToCreate.some(name => name.toLowerCase() === expenseType.toLowerCase());
        if (!isAlreadyAdded) {
          newSuppliersToCreate.push(expenseType);
        }
      }
    }

    // 2. Validate amount (mandatory)
    const amountVal = paddedRow[amountIdx];
    let amountNum = 0;
    if (!amountVal) {
      rowErrors.push('Missing amount');
    } else {
      amountNum = cleanAndParseAmount(amountVal);
      if (amountNum <= 0) {
        rowErrors.push('Amount must be a positive number');
      }
    }

    // 3. Validate date (mandatory)
    const dateVal = paddedRow[dateIdx];
    let parsedDate: Date | null = null;
    if (!dateVal) {
      rowErrors.push('Missing payment date');
    } else {
      parsedDate = parseCsvDate(dateVal);
      if (!parsedDate) {
        rowErrors.push('Invalid date format (must be DD/MM/YYYY)');
      }
    }

    // 4. Validate url (optional, but check if it's broken)
    const urlVal = paddedRow[urlIdx];
    if (urlVal && urlVal !== '') {
      if (!/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(urlVal)) {
        rowErrors.push('Invalid attachment link / broken URL');
      }
    }

    // 5. Validate remind_date (optional)
    const remindDateVal = paddedRow[remindIdx];
    let parsedRemindDate: Date | null = null;
    if (remindDateVal && remindDateVal !== '') {
      parsedRemindDate = parseCsvDate(remindDateVal);
      if (!parsedRemindDate) {
        rowErrors.push('Invalid remind date format (must be DD/MM/YYYY)');
      }
    }

    // 6. Parse is_paid (optional)
    const isPaidVal = paddedRow[paidIdx]?.toLowerCase() || '';
    const isPaid = isPaidVal === 'true' || isPaidVal === 'yes' || isPaidVal === '1' || isPaidVal === 'paid';

    // Record error or add to success list
    if (rowErrors.length > 0) {
      errors.push({
        line: lineNumber,
        error: rowErrors.join(', '),
        rawRow: row.join(',')
      });
    } else if (parsedDate) {
      // Build Bill object
      const billId = Math.random().toString(36).substr(2, 9);
      const attachmentsList = urlVal ? [{
        id: 'csv-att-' + Math.random().toString(36).substr(2, 9),
        name: 'Attachment Link',
        type: 'image' as any,
        url: urlVal
      }] : [];

      validBills.push({
        id: billId,
        propertyId,
        name: expenseType,
        amount: amountNum,
        date: parsedDate.toISOString(),
        status: isPaid ? 'Paid' : 'Pending',
        notes: paddedRow[descIdx] || '',
        reminderDate: parsedRemindDate ? parsedRemindDate.toISOString() : undefined,
        attachments: attachmentsList,
        phase
      });
    }
  }

  return {
    successCount: validBills.length,
    failedCount: errors.length,
    totalCount: rows.length - 1,
    errors,
    validBills,
    newSuppliersToCreate
  };
}
