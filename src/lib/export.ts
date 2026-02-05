import type { CopilotUser, UserCohort, DashboardMetrics } from './types';

export function exportUsersToCSV(users: CopilotUser[], filename: string): void {
  const hasDepartmentData = users.some(u => u.department !== null);
  
  const headers = [
    'Identifier',
    ...(hasDepartmentData ? ['Department'] : []),
    'Last Activity',
    'Days Since Activity',
    'Last Authenticated',
    'Days Since Auth',
    'Copilot Surface',
    'Activity Bucket',
    'Cohort',
    'Data Quality Issues',
  ];

  const rows = users.map(user => [
    user.identifier,
    ...(hasDepartmentData ? [user.department || ''] : []),
    user.lastActivity?.toISOString().split('T')[0] || '',
    user.daysSinceActivity?.toString() || '',
    user.lastAuthenticated?.toISOString().split('T')[0] || '',
    user.daysSinceAuth?.toString() || '',
    user.surfaceBucket,
    user.activityBucket,
    formatCohort(user.cohort),
    user.dataQualityIssues.join('; '),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
}

export function formatCohort(cohort: UserCohort): string {
  const labels: Record<UserCohort, string> = {
    'active': 'Active',
    'at-risk': 'At Risk',
    'dormant': 'Dormant',
    'shelfware': 'Likely Shelfware',
    'data-quality': 'Data Quality Issue',
  };
  return labels[cohort];
}

function downloadFile(content: string | Blob, filename: string, mimeType: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportDashboardToPNG(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Dashboard element not found');
  }

  const { default: html2canvas } = await import('html2canvas');
  
  const rect = element.getBoundingClientRect();
  
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
    logging: false,
    useCORS: true,
    allowTaint: true,
    width: rect.width,
    height: rect.height,
    windowWidth: document.documentElement.scrollWidth,
    windowHeight: document.documentElement.scrollHeight,
    onclone: (clonedDoc) => {
      const clonedElement = clonedDoc.getElementById(elementId);
      if (clonedElement) {
        clonedElement.style.backgroundColor = '#ffffff';
        convertOklchToRgb(clonedElement);
        
        const svgs = clonedElement.querySelectorAll('svg');
        svgs.forEach(svg => {
          const rect = svg.getBoundingClientRect();
          if (!svg.getAttribute('width')) {
            svg.setAttribute('width', String(rect.width || 300));
          }
          if (!svg.getAttribute('height')) {
            svg.setAttribute('height', String(rect.height || 200));
          }
        });
      }
    }
  });

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function exportDashboardToPDF(
  elementId: string, 
  filename: string,
  metrics: DashboardMetrics,
  dataSourceName: string
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Dashboard element not found');
  }

  const { default: html2canvas } = await import('html2canvas');
  
  const rect = element.getBoundingClientRect();
  
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
    logging: false,
    useCORS: true,
    allowTaint: true,
    width: rect.width,
    height: rect.height,
    windowWidth: document.documentElement.scrollWidth,
    windowHeight: document.documentElement.scrollHeight,
    onclone: (clonedDoc) => {
      const clonedElement = clonedDoc.getElementById(elementId);
      if (clonedElement) {
        clonedElement.style.backgroundColor = '#ffffff';
        convertOklchToRgb(clonedElement);
        
        const svgs = clonedElement.querySelectorAll('svg');
        svgs.forEach(svg => {
          const svgRect = svg.getBoundingClientRect();
          if (!svg.getAttribute('width')) {
            svg.setAttribute('width', String(svgRect.width || 300));
          }
          if (!svg.getAttribute('height')) {
            svg.setAttribute('height', String(svgRect.height || 200));
          }
        });
      }
    }
  });

  const imgData = canvas.toDataURL('image/png');
  
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 40;
  const contentWidth = pageWidth - (margin * 2);
  
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const ratio = contentWidth / imgWidth;
  const scaledHeight = imgHeight * ratio;
  
  let pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj

2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj

3 0 obj
<<
  /Type /Page
  /Parent 2 0 R
  /MediaBox [0 0 ${pageWidth} ${pageHeight}]
  /Contents 4 0 R
  /Resources <<
    /Font << /F1 5 0 R >>
    /XObject << /Img1 6 0 R >>
  >>
>>
endobj

4 0 obj
<< /Length 7 0 R >>
stream
BT
/F1 18 Tf
${margin} ${pageHeight - margin - 20} Td
(Copilot Usage Report) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 40} Td
(Data Source: ${dataSourceName}) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 55} Td
(Generated: ${new Date().toLocaleDateString()}) Tj
ET
BT
/F1 12 Tf
${margin} ${pageHeight - margin - 85} Td
(Summary Metrics) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 105} Td
(Total Seats: ${metrics.totalSeats}    Active \\(30d\\): ${metrics.activeUsers}    Inactive \\(30+d\\): ${metrics.inactiveUsers}    Dormant \\(60+d\\): ${metrics.dormantUsers}) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 120} Td
(Active Rate: ${metrics.activeRate.toFixed(1)}%) Tj
ET
q
${contentWidth} 0 0 ${Math.min(scaledHeight, pageHeight - margin - 180)} ${margin} ${Math.max(margin, pageHeight - margin - 160 - Math.min(scaledHeight, pageHeight - margin - 180))} cm
/Img1 Do
Q
endstream
endobj

5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj

`;

  const imgDataPart = imgData.split(',')[1];
  const imgBytes = atob(imgDataPart);
  const imgLen = imgBytes.length;

  pdfContent += `6 0 obj
<<
  /Type /XObject
  /Subtype /Image
  /Width ${imgWidth}
  /Height ${imgHeight}
  /ColorSpace /DeviceRGB
  /BitsPerComponent 8
  /Filter /DCTDecode
  /Length ${imgLen}
>>
stream
`;

  const pngCanvas = document.createElement('canvas');
  pngCanvas.width = imgWidth;
  pngCanvas.height = imgHeight;
  const ctx = pngCanvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(canvas, 0, 0);
  }
  
  const jpegDataUrl = pngCanvas.toDataURL('image/jpeg', 0.85);
  const jpegData = jpegDataUrl.split(',')[1];
  const jpegBytes = atob(jpegData);
  const jpegLen = jpegBytes.length;

  pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj

2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj

3 0 obj
<<
  /Type /Page
  /Parent 2 0 R
  /MediaBox [0 0 ${pageWidth} ${pageHeight}]
  /Contents 4 0 R
  /Resources <<
    /Font << /F1 5 0 R >>
    /XObject << /Img1 6 0 R >>
  >>
>>
endobj

4 0 obj
<< /Length 500 >>
stream
BT
/F1 18 Tf
${margin} ${pageHeight - margin - 20} Td
(Copilot Usage Report) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 40} Td
(Data Source: ${escapeForPDF(dataSourceName)}) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 55} Td
(Generated: ${new Date().toLocaleDateString()}) Tj
ET
BT
/F1 12 Tf
${margin} ${pageHeight - margin - 85} Td
(Summary Metrics) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 105} Td
(Total Seats: ${metrics.totalSeats}  |  Active: ${metrics.activeUsers}  |  Inactive: ${metrics.inactiveUsers}  |  Dormant: ${metrics.dormantUsers}) Tj
ET
BT
/F1 10 Tf
${margin} ${pageHeight - margin - 120} Td
(Active Rate: ${metrics.activeRate.toFixed(1)}%) Tj
ET
q
${contentWidth} 0 0 ${Math.min(scaledHeight, pageHeight - margin - 180)} ${margin} ${Math.max(margin, pageHeight - margin - 160 - Math.min(scaledHeight, pageHeight - margin - 180))} cm
/Img1 Do
Q
endstream
endobj

5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj

6 0 obj
<<
  /Type /XObject
  /Subtype /Image
  /Width ${imgWidth}
  /Height ${imgHeight}
  /ColorSpace /DeviceRGB
  /BitsPerComponent 8
  /Filter /DCTDecode
  /Length ${jpegLen}
>>
stream
`;

  const binaryParts: BlobPart[] = [pdfContent];
  
  const jpegArray = new Uint8Array(jpegLen);
  for (let i = 0; i < jpegLen; i++) {
    jpegArray[i] = jpegBytes.charCodeAt(i);
  }
  binaryParts.push(jpegArray);
  
  const trailer = `
endstream
endobj

7 0 obj
500
endobj

xref
0 8
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000314 00000 n 
0000000867 00000 n 
0000000946 00000 n 

trailer
<< /Size 8 /Root 1 0 R >>
startxref
${pdfContent.length + jpegLen + 20}
%%EOF`;

  binaryParts.push(trailer);

  const blob = new Blob(binaryParts, { type: 'application/pdf' });
  downloadFile(blob, filename, 'application/pdf');
}

function escapeForPDF(str: string): string {
  return str.replace(/[()\\]/g, '\\$&');
}

function convertOklchToRgb(element: HTMLElement): void {
  const computedStyle = window.getComputedStyle(element);
  
  const colorProperties = ['color', 'backgroundColor', 'borderColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'outlineColor'];
  
  colorProperties.forEach(prop => {
    const value = computedStyle.getPropertyValue(prop);
    if (value && value.includes('oklch')) {
      const rgbValue = oklchToRgb(value);
      if (rgbValue) {
        element.style.setProperty(prop, rgbValue);
      }
    }
  });

  const fill = element.getAttribute('fill');
  if (fill && fill.includes('oklch')) {
    const rgbValue = oklchToRgb(fill);
    if (rgbValue) {
      element.setAttribute('fill', rgbValue);
    }
  }

  const stroke = element.getAttribute('stroke');
  if (stroke && stroke.includes('oklch')) {
    const rgbValue = oklchToRgb(stroke);
    if (rgbValue) {
      element.setAttribute('stroke', rgbValue);
    }
  }

  Array.from(element.children).forEach(child => {
    if (child instanceof HTMLElement || child instanceof SVGElement) {
      convertOklchToRgb(child as HTMLElement);
    }
  });
}

function oklchToRgb(oklchString: string): string | null {
  const match = oklchString.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.%]+))?\)/);
  if (!match) return null;

  const l = parseFloat(match[1]);
  const c = parseFloat(match[2]);
  const h = parseFloat(match[3]);
  const alpha = match[4] ? (match[4].includes('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4])) : 1;

  const hRad = (h * Math.PI) / 180;
  const a_ = c * Math.cos(hRad);
  const b_ = c * Math.sin(hRad);

  const L_ = l;
  const m = L_ + 0.3963377774 * a_ + 0.2158037573 * b_;
  const s = L_ - 0.1055613458 * a_ - 0.0638541728 * b_;
  const lms_l = L_ - 0.0894841775 * a_ - 1.2914855480 * b_;

  const l_ = m ** 3;
  const m_ = s ** 3;
  const s_ = lms_l ** 3;

  let r = +4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  let g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  let b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_;

  r = Math.max(0, Math.min(1, r));
  g = Math.max(0, Math.min(1, g));
  b = Math.max(0, Math.min(1, b));

  const toSrgb = (c: number) => {
    if (c <= 0.0031308) return c * 12.92;
    return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  };

  r = Math.round(toSrgb(r) * 255);
  g = Math.round(toSrgb(g) * 255);
  b = Math.round(toSrgb(b) * 255);

  if (alpha < 1) {
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}
