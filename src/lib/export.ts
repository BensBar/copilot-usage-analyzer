import type { CopilotUser, UserCohort, DashboardMetrics } from './types';

function oklchToRgb(oklchStr: string): string {
  const match = oklchStr.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.%]+))?\)/i);
  if (!match) return oklchStr;
  
  const L = parseFloat(match[1]);
  const C = parseFloat(match[2]);
  const H = parseFloat(match[3]);
  const alpha = match[4] ? (match[4].includes('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4])) : 1;
  
  const a_ = C * Math.cos(H * Math.PI / 180);
  const b_ = C * Math.sin(H * Math.PI / 180);
  
  const l_ = L + 0.3963377774 * a_ + 0.2158037573 * b_;
  const m_ = L - 0.1055613458 * a_ - 0.0638541728 * b_;
  const s_ = L - 0.0894841775 * a_ - 1.2914855480 * b_;
  
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  
  r = Math.max(0, Math.min(1, r));
  g = Math.max(0, Math.min(1, g));
  b = Math.max(0, Math.min(1, b));
  
  const toSRGB = (c: number) => {
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1/2.4) - 0.055;
  };
  
  r = Math.round(toSRGB(r) * 255);
  g = Math.round(toSRGB(g) * 255);
  b = Math.round(toSRGB(b) * 255);
  
  if (alpha < 1) {
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

function convertOklchInStyles(element: HTMLElement): void {
  const processElement = (el: Element) => {
    if (el instanceof HTMLElement || el instanceof SVGElement) {
      const computed = window.getComputedStyle(el);
      const colorProps = [
        'color', 'backgroundColor', 'borderColor', 'borderTopColor',
        'borderRightColor', 'borderBottomColor', 'borderLeftColor',
        'outlineColor', 'textDecorationColor', 'fill', 'stroke'
      ];
      
      colorProps.forEach(prop => {
        const value = computed.getPropertyValue(prop.replace(/([A-Z])/g, '-$1').toLowerCase());
        if (value && value.includes('oklch')) {
          const converted = oklchToRgb(value);
          if (el instanceof HTMLElement) {
            el.style.setProperty(prop.replace(/([A-Z])/g, '-$1').toLowerCase(), converted, 'important');
          }
        }
      });
      
      if (el instanceof HTMLElement && el.style.cssText) {
        el.style.cssText = el.style.cssText.replace(/oklch\([^)]+\)/gi, (match) => oklchToRgb(match));
      }
    }
    
    Array.from(el.children).forEach(child => processElement(child));
  };
  
  processElement(element);
}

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
  
  const styleMap = captureComputedStyles(element);
  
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
        
        removeStyleSheets(clonedDoc);
        applyInlineStyles(clonedElement, styleMap, elementId);
        convertOklchInStyles(clonedElement);
        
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
  
  const styleMap = captureComputedStyles(element);
  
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
        
        removeStyleSheets(clonedDoc);
        applyInlineStyles(clonedElement, styleMap, elementId);
        convertOklchInStyles(clonedElement);
        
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

type StyleMap = Map<string, Record<string, string>>;

function generateElementPath(element: Element, rootId: string): string {
  const parts: string[] = [];
  let current: Element | null = element;
  
  while (current) {
    if (current.id === rootId) {
      parts.unshift(`#${rootId}`);
      break;
    }
    
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children);
      const index = siblings.indexOf(current);
      const tagName = current.tagName.toLowerCase();
      parts.unshift(`${tagName}:nth-child(${index + 1})`);
    }
    current = parent;
  }
  
  return parts.join(' > ');
}

function captureComputedStyles(element: HTMLElement): StyleMap {
  const styleMap: StyleMap = new Map();
  const rootId = element.id;
  
  const colorProps = [
    'color',
    'background-color', 
    'border-color',
    'border-top-color',
    'border-right-color', 
    'border-bottom-color',
    'border-left-color',
    'outline-color',
    'text-decoration-color',
    'box-shadow',
    'fill',
    'stroke',
    'stop-color',
  ];
  
  const layoutProps = [
    'display',
    'position',
    'width',
    'height',
    'min-width',
    'min-height',
    'max-width',
    'max-height',
    'padding',
    'padding-top',
    'padding-right',
    'padding-bottom',
    'padding-left',
    'margin',
    'margin-top',
    'margin-right',
    'margin-bottom',
    'margin-left',
    'border-width',
    'border-radius',
    'flex',
    'flex-direction',
    'flex-wrap',
    'justify-content',
    'align-items',
    'gap',
    'font-family',
    'font-size',
    'font-weight',
    'line-height',
    'text-align',
    'opacity',
    'overflow',
    'transform',
  ];
  
  const allProps = [...colorProps, ...layoutProps];
  
  const processElement = (el: Element) => {
    const computed = window.getComputedStyle(el);
    const path = generateElementPath(el, rootId);
    const styles: Record<string, string> = {};
    
    allProps.forEach(prop => {
      const value = computed.getPropertyValue(prop);
      if (value && value !== '' && value !== 'none' && value !== 'transparent' && value !== 'auto') {
        styles[prop] = value;
      }
    });
    
    styleMap.set(path, styles);
    
    Array.from(el.children).forEach(child => processElement(child));
  };
  
  processElement(element);
  return styleMap;
}

function removeStyleSheets(doc: Document): void {
  const stylesheets = doc.querySelectorAll('style, link[rel="stylesheet"]');
  stylesheets.forEach(sheet => {
    sheet.parentNode?.removeChild(sheet);
  });
}

function applyInlineStyles(element: HTMLElement, styleMap: StyleMap, rootId: string): void {
  const applyToElement = (el: Element) => {
    const path = generateElementPath(el, rootId);
    const styles = styleMap.get(path);
    
    if (styles && (el instanceof HTMLElement || el instanceof SVGElement)) {
      Object.entries(styles).forEach(([prop, value]) => {
        if (prop === 'fill' || prop === 'stroke' || prop === 'stop-color') {
          el.setAttribute(prop, value);
        }
        if (el instanceof HTMLElement) {
          el.style.setProperty(prop, value, 'important');
        } else if (el instanceof SVGElement && 'style' in el) {
          (el as SVGElement & { style: CSSStyleDeclaration }).style.setProperty(prop, value, 'important');
        }
      });
    }
    
    Array.from(el.children).forEach(child => applyToElement(child));
  };
  
  applyToElement(element);
}
