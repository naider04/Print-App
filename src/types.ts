export type AppMode = 'images' | 'words';

export interface PaperSize {
  name: string;
  widthMm: number;
  heightMm: number;
}

export const PAPER_SIZES: Record<string, PaperSize> = {
  A4: { name: 'A4', widthMm: 210, heightMm: 297 },
  Letter: { name: 'Letter (ANSI A)', widthMm: 215.9, heightMm: 279.4 },
  A3: { name: 'A3', widthMm: 297, heightMm: 420 },
  A5: { name: 'A5', widthMm: 148, heightMm: 210 },
  Legal: { name: 'Legal', widthMm: 215.9, heightMm: 355.6 },
};

export type ImageFitMode = 'crop' | 'stretch' | 'contain';

export interface ImageItem {
  id: string;
  src: string;
  name: string;
  size?: number; // size in bytes for feedback
  aspectRatio?: number; // width / height (e.g. 1.5 for 3:2 landscape)
}

export interface PrintSettings {
  paperSize: string;
  orientation: 'portrait' | 'landscape';
  marginMm: number;
  
  // Image layout settings
  imageWidthMm: number;
  imageHeightMm: number;
  imageGapMm: number;
  imageFit: ImageFitMode;
  keepProportions: boolean;
  proportionConstraint: 'width' | 'height';
  autoOrient: 'none' | 'landscape' | 'portrait';
  
  // Word layout settings
  wordFont: string;
  wordWeight: 'light' | 'normal' | 'semibold' | 'bold';
  wordSizePt: number;
  wordColor: string;
  wordBgColor: string;
  wordBorderColor: string;
  wordBorderWidthPx: number;
  wordCellWidthMm: number;
  wordCellHeightMm: number;
  wordPaddingXMm: number;
  wordPaddingYMm: number;
}

export const DEFAULT_SETTINGS: PrintSettings = {
  paperSize: 'A4',
  orientation: 'portrait',
  marginMm: 10,
  
  imageWidthMm: 50,
  imageHeightMm: 50,
  imageGapMm: 5,
  imageFit: 'crop',
  keepProportions: false,
  proportionConstraint: 'height',
  autoOrient: 'none',
  
  wordFont: 'sans',
  wordWeight: 'normal',
  wordSizePt: 14,
  wordColor: '#171717',
  wordBgColor: '#ffffff',
  wordBorderColor: '#d4d4d4',
  wordBorderWidthPx: 1,
  wordCellWidthMm: 60,
  wordCellHeightMm: 30,
  wordPaddingXMm: 4,
  wordPaddingYMm: 4,
};

export const FONT_OPTIONS = [
  { id: 'sans', name: 'Inter (Sans-Serif)', family: 'Inter, sans-serif' },
  { id: 'serif', name: 'Playfair Display (Serif)', family: '"Playfair Display", serif' },
  { id: 'mono', name: 'JetBrains Mono (Monospace)', family: '"JetBrains Mono", monospace' },
  { id: 'display', name: 'Space Grotesk (Tech)', family: '"Space Grotesk", sans-serif' },
  { id: 'sans-geometric', name: 'Montserrat (Geometric)', family: '"Montserrat", sans-serif' },
  { id: 'handwritten', name: 'Caveat (Handwriting)', family: '"Caveat", cursive' },
  { id: 'compressed', name: 'Oswald (Impact Display)', family: '"Oswald", sans-serif' },
];

export interface PositionedImage {
  img: ImageItem;
  width: number;
  height: number;
  x: number; // in mm relative to printable area top-left
  y: number; // in mm relative to printable area top-left
  isRotated?: boolean;
}

export function getEffectiveImageRatio(
  img: ImageItem,
  autoOrient: 'none' | 'landscape' | 'portrait'
): { ratio: number; isRotated: boolean } {
  const originalRatio = img.aspectRatio || 1.0;
  if (autoOrient === 'landscape' && originalRatio < 1.0) {
    return { ratio: 1.0 / originalRatio, isRotated: true };
  }
  if (autoOrient === 'portrait' && originalRatio > 1.0) {
    return { ratio: 1.0 / originalRatio, isRotated: true };
  }
  return { ratio: originalRatio, isRotated: false };
}

export function computePositionedPages(
  images: ImageItem[],
  settings: PrintSettings,
  printableWidth: number,
  printableHeight: number
): PositionedImage[][] {
  if (images.length === 0) return [[]];

  const pages: PositionedImage[][] = [[]];
  let currentPageIdx = 0;
  const gap = settings.imageGapMm;

  const hSetting = Math.min(settings.imageHeightMm, printableHeight);
  const wSetting = Math.min(settings.imageWidthMm, printableWidth);

  let currentX = 0;
  let currentY = 0;
  let rowMaxHeight = 0;

  images.forEach(img => {
    const { ratio, isRotated } = getEffectiveImageRatio(img, settings.autoOrient);
    let w = 0;
    let h = 0;

    if (settings.proportionConstraint === 'height') {
      h = hSetting;
      w = h * ratio;
    } else {
      // proportionConstraint === 'width'
      w = wSetting;
      h = w / ratio;
    }

    // Protection Clamps
    if (w > printableWidth) {
      w = printableWidth;
    }
    if (h > printableHeight) {
      h = printableHeight;
    }

    // Check if adding this item would overflow the current row width
    if (currentX > 0 && currentX + gap + w > printableWidth) {
      // Yes, wrap to next line
      currentX = 0;
      currentY += rowMaxHeight + gap;
      rowMaxHeight = 0;
    }

    // Check if adding this row would overflow the current page height
    if (currentY + h > printableHeight) {
      // Yes, wrap to next page
      pages.push([]);
      currentPageIdx++;
      currentX = 0;
      currentY = 0;
      rowMaxHeight = 0;
    }

    if (h > rowMaxHeight) {
      rowMaxHeight = h;
    }

    pages[currentPageIdx].push({
      img,
      width: w,
      height: h,
      x: currentX,
      y: currentY,
      isRotated,
    });

    // Advance X
    currentX += w + gap;
  });

  // Ensure we don't have trailing completely empty pages
  return pages.filter(p => p.length > 0 || pages.length === 1);
}
