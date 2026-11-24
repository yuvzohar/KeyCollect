import { jsPDF } from 'jspdf';

/**
 * Universal High-Resolution PDF Renderer for International Real Estate Documents
 * Supports English, Hebrew (RTL), Russian (Cyrillic), Japanese/Chinese, French, German, Spanish, Arabic
 * without character corruption (mojibake) or container overflow.
 */

export interface PDFRenderOptions {
  title: string;
  subtitle?: string;
  badgeText?: string;
  sections: Array<{
    heading?: string;
    content: string;
    isHighlight?: boolean;
  }>;
  footerText?: string;
  isRTL?: boolean;
}

export function generateContractPDFBlob(title: string, markdownContent: string, isRTL: boolean = false): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4'
  });

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 40;
  const printableWidth = pageWidth - margin * 2;

  // Render header
  doc.setFillColor(18, 28, 20); // Dark elegant header #121c14
  doc.rect(0, 0, pageWidth, 60, 'F');
  
  doc.setFillColor(46, 204, 113); // Accent green strip
  doc.rect(0, 58, pageWidth, 2, 'F');

  // Draw header title
  const canvasHeader = document.createElement('canvas');
  const ctxHeader = canvasHeader.getContext('2d');
  if (ctxHeader) {
    const scale = 3;
    canvasHeader.width = printableWidth * scale;
    canvasHeader.height = 40 * scale;
    ctxHeader.scale(scale, scale);
    ctxHeader.font = 'bold 13px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
    ctxHeader.fillStyle = '#ffffff';
    ctxHeader.direction = isRTL ? 'rtl' : 'ltr';
    ctxHeader.textAlign = isRTL ? 'right' : 'left';
    ctxHeader.textBaseline = 'middle';
    ctxHeader.fillText(title.toUpperCase(), isRTL ? printableWidth : 0, 20);

    const imgData = canvasHeader.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', margin, 15, printableWidth, 40);
  }

  // Parse lines from markdownContent
  const lines = markdownContent.split('\n');
  let currentY = 80;
  let pageNumber = 1;

  const addNewPage = () => {
    // Add footer on current page
    doc.setDrawColor(220, 225, 220);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 35, pageWidth - margin, pageHeight - 35);
    
    doc.setTextColor(130, 140, 130);
    doc.setFontSize(8);
    doc.text(`Official Real Estate Legal Agreement • Page ${pageNumber}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

    doc.addPage();
    pageNumber++;
    currentY = 50;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine.trim()) {
      currentY += 8;
      if (currentY > pageHeight - 60) addNewPage();
      continue;
    }

    const isH1 = rawLine.startsWith('# ');
    const isH2 = rawLine.startsWith('## ');
    const isH3 = rawLine.startsWith('### ');
    const isDivider = rawLine.startsWith('---');

    if (isDivider) {
      currentY += 6;
      doc.setDrawColor(220, 225, 220);
      doc.setLineWidth(0.75);
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 10;
      if (currentY > pageHeight - 60) addNewPage();
      continue;
    }

    const cleanText = rawLine.replace(/^[#\s]+/, '').replace(/\*\*/g, '').trim();
    const fontSize = isH1 ? 16 : isH2 ? 13 : isH3 ? 11 : 9.5;
    const isBold = isH1 || isH2 || isH3 || rawLine.includes('**');
    const textColor = isH1 ? '#0f1811' : isH2 ? '#129c47' : isH3 ? '#1a291e' : '#2b362e';
    const lineHeight = fontSize * 1.45;

    // Use Canvas text measurement for perfect multi-language word wrapping
    const canvasMeasure = document.createElement('canvas');
    const ctxMeasure = canvasMeasure.getContext('2d');
    if (!ctxMeasure) continue;

    ctxMeasure.font = `${isBold ? 'bold' : 'normal'} ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Hebrew", sans-serif`;

    const words = cleanText.split(' ');
    let currentLineWords: string[] = [];

    for (let w = 0; w < words.length; w++) {
      const testLine = [...currentLineWords, words[w]].join(' ');
      const testWidth = ctxMeasure.measureText(testLine).width;

      if (testWidth > printableWidth && currentLineWords.length > 0) {
        const lineToDraw = currentLineWords.join(' ');
        renderCanvasLine(doc, lineToDraw, margin, currentY, printableWidth, fontSize, isBold, textColor, isRTL);
        currentY += lineHeight;
        if (currentY > pageHeight - 60) addNewPage();
        currentLineWords = [words[w]];
      } else {
        currentLineWords.push(words[w]);
      }
    }

    if (currentLineWords.length > 0) {
      const lineToDraw = currentLineWords.join(' ');
      renderCanvasLine(doc, lineToDraw, margin, currentY, printableWidth, fontSize, isBold, textColor, isRTL);
      currentY += lineHeight + (isH1 || isH2 ? 6 : 2);
      if (currentY > pageHeight - 60) addNewPage();
    }
  }

  // Draw footer on the last page
  doc.setDrawColor(220, 225, 220);
  doc.setLineWidth(0.5);
  doc.line(margin, pageHeight - 35, pageWidth - margin, pageHeight - 35);
  doc.setTextColor(130, 140, 130);
  doc.setFontSize(8);
  doc.text(`Official Real Estate Legal Agreement • Page ${pageNumber}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

  return doc.output('blob');
}

function renderCanvasLine(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  isBold: boolean,
  color: string,
  isRTL: boolean
) {
  const scale = 2.5; // Sharp DPI
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontString = `${isBold ? 'bold' : 'normal'} ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Hebrew", "Noto Sans JP", sans-serif`;
  ctx.font = fontString;
  const textWidth = Math.min(maxWidth, ctx.measureText(text).width + 8);
  const textHeight = fontSize * 1.5;

  canvas.width = Math.ceil(textWidth * scale);
  canvas.height = Math.ceil(textHeight * scale);

  ctx.scale(scale, scale);
  ctx.font = fontString;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.direction = isRTL ? 'rtl' : 'ltr';
  ctx.textAlign = isRTL ? 'right' : 'left';

  const textX = isRTL ? textWidth - 2 : 2;
  const textY = textHeight / 2;

  ctx.fillText(text, textX, textY);

  const imgData = canvas.toDataURL('image/png');
  const drawX = isRTL ? x + maxWidth - textWidth : x;
  doc.addImage(imgData, 'PNG', drawX, y, textWidth, textHeight);
}
