import { Language, PublicationItem } from '../types/portfolio';

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildPublicationPdfBlob(pub: PublicationItem, lang: Language): Blob {
  const title = pub.title[lang];
  const publisher = pub.publisher[lang];
  const abstract = pub.abstract[lang];
  const pages = pub.pages[lang];
  const keywords = pub.keywords[lang];

  const titleLines = wrapText(title, 66);
  const abstractLines = wrapText(abstract, 84);
  const keywordsLine = `${lang === 'id' ? 'Kata Kunci' : 'Keywords'}: ${keywords.join(', ')}`;

  const ops: string[] = [];
  let y = 760;

  ops.push('BT');
  ops.push('/F2 9.5 Tf');
  ops.push(`56 ${y} Td`);
  ops.push(
    `(${escapePdfText(`ACADEMIC REPOSITORY - DR. ADE HERYANA, S.ST, M.KM | ${pub.categoryKey.toUpperCase()} (${pub.year})`)}) Tj`
  );
  ops.push('ET');

  y -= 14;
  ops.push('0.72 0.58 0.32 RG 1 w 56 ' + y + ' m 556 ' + y + ' l S');

  y -= 30;
  for (const line of titleLines) {
    ops.push('BT');
    ops.push('/F2 14.5 Tf');
    ops.push(`56 ${y} Td`);
    ops.push(`(${escapePdfText(line)}) Tj`);
    ops.push('ET');
    y -= 20;
  }

  y -= 10;
  const metaRows = [
    `${lang === 'id' ? 'Penulis' : 'Authors'}: ${pub.authors}`,
    `${lang === 'id' ? 'Penerbit / Jurnal' : 'Publisher / Journal'}: ${publisher}`,
    `${pub.doiOrIsbn}  |  ${pages}`,
  ];
  for (const row of metaRows) {
    ops.push('BT');
    ops.push('/F1 10 Tf');
    ops.push(`56 ${y} Td`);
    ops.push(`(${escapePdfText(row)}) Tj`);
    ops.push('ET');
    y -= 16;
  }

  y -= 16;
  ops.push('BT');
  ops.push('/F2 11 Tf');
  ops.push(`56 ${y} Td`);
  ops.push(`(${lang === 'id' ? 'ABSTRAK' : 'ABSTRACT'}) Tj`);
  ops.push('ET');
  y -= 18;

  for (const line of abstractLines) {
    ops.push('BT');
    ops.push('/F1 10.5 Tf');
    ops.push(`56 ${y} Td`);
    ops.push(`(${escapePdfText(line)}) Tj`);
    ops.push('ET');
    y -= 16;
  }

  y -= 14;
  for (const line of wrapText(keywordsLine, 84)) {
    ops.push('BT');
    ops.push('/F2 9.5 Tf');
    ops.push(`56 ${y} Td`);
    ops.push(`(${escapePdfText(line)}) Tj`);
    ops.push('ET');
    y -= 15;
  }

  const streamContent = ops.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

/**
 * Downloads the static PDF from /public/pdfs/ when available,
 * falling back gracefully to an on-the-fly summary PDF if needed.
 */
export async function triggerPublicationDownload(
  pub: PublicationItem,
  lang: Language
): Promise<void> {
  // Uploaded D1 PDFs are served directly with Content-Disposition: attachment
  if (pub.pdfPath && pub.pdfPath.startsWith('/api/media/d1/')) {
    const anchor = document.createElement('a');
    anchor.href = pub.pdfPath;
    anchor.download = pub.pdfFilename || 'publication.pdf';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  try {
    if (pub.pdfPath) {
      const response = await fetch(pub.pdfPath, { method: 'HEAD' });
      if (response.ok && response.headers.get('content-type')?.includes('pdf')) {
        const anchor = document.createElement('a');
        anchor.href = pub.pdfPath;
        anchor.download = pub.pdfFilename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        return;
      }
    }
  } catch {
    // Fallback to generated PDF blob
  }

  const blob = buildPublicationPdfBlob(pub, lang);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = pub.pdfFilename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
