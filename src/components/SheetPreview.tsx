import React, { useMemo } from 'react';
import { 
  PrintSettings, 
  PAPER_SIZES, 
  FONT_OPTIONS, 
  ImageItem, 
  AppMode,
  computePositionedPages,
  getEffectiveImageRatio
} from '../types';

interface SheetPreviewProps {
  mode: AppMode;
  settings: PrintSettings;
  images: ImageItem[];
  words: string[];
  zoomPercent: number;
}

export default function SheetPreview({
  mode,
  settings,
  images,
  words,
  zoomPercent,
}: SheetPreviewProps) {
  const paperConfig = PAPER_SIZES[settings.paperSize] || PAPER_SIZES.A4;
  const isLandscape = settings.orientation === 'landscape';
  
  // Total dimensions of the paper
  const widthMm = isLandscape ? paperConfig.heightMm : paperConfig.widthMm;
  const heightMm = isLandscape ? paperConfig.widthMm : paperConfig.heightMm;
  
  // Outer margin
  const marginMm = settings.marginMm;
  const printableWidth = Math.max(10, widthMm - 2 * marginMm);
  const printableHeight = Math.max(10, heightMm - 2 * marginMm);

  // Render font family selection
  const selectedFont = FONT_OPTIONS.find(f => f.id === settings.wordFont) || FONT_OPTIONS[0];

  // --- IMAGES MODE CALCULATIONS ---
  const itemW = settings.imageWidthMm;
  const itemH = settings.imageHeightMm;
  const gap = settings.imageGapMm;

  // Let's compute how many columns & rows fit in images mode
  // cols * itemW + (cols-1) * gap <= printableWidth
  // cols * (itemW + gap) - gap <= printableWidth
  let imgCols = Math.floor((printableWidth + gap) / (itemW + gap));
  let imgRows = Math.floor((printableHeight + gap) / (itemH + gap));
  
  // Enforce at least 1 row/col if width is small, but clamp to sensible boundaries
  imgCols = Math.max(1, imgCols);
  imgRows = Math.max(1, imgRows);
  const imgPerPage = imgCols * imgRows;

  // Split images into pages
  const imgPages: ImageItem[][] = [];
  if (images.length === 0) {
    // Show a blank template or single empty image page
    imgPages.push([]);
  } else {
    for (let i = 0; i < images.length; i += imgPerPage) {
      imgPages.push(images.slice(i, i + imgPerPage));
    }
  }

  // Pre-calculate positioned pages if keepProportions is active
  const positionedPages = useMemo(() => {
    return computePositionedPages(images, settings, printableWidth, printableHeight);
  }, [images, settings, printableWidth, printableHeight]);

  // --- WORDS MODE CALCULATIONS ---
  const cellW = settings.wordCellWidthMm;
  const cellH = settings.wordCellHeightMm;
  
  // Words fit exactly adjacent to each other forming a table grid
  // No gap value between cells because border-collapse lines divide them
  let wordCols = Math.floor(printableWidth / cellW);
  let wordRows = Math.floor(printableHeight / cellH);
  
  wordCols = Math.max(1, wordCols);
  wordRows = Math.max(1, wordRows);
  const wordPerPage = wordCols * wordRows;

  // Parse words list and split into pages
  const wordPages: string[][] = [];
  const activeWords = words.length > 0 ? words : []; // we can let parent supply empty placeholder cells

  if (activeWords.length === 0) {
    // Show a sample table filling a single page
    const sampleCells = Array(wordPerPage).fill('');
    wordPages.push(sampleCells);
  } else {
    for (let i = 0; i < activeWords.length; i += wordPerPage) {
      wordPages.push(activeWords.slice(i, i + wordPerPage));
    }
  }

  const scale = zoomPercent / 100;
  const scaledWidthMm = widthMm * scale;
  const scaledHeightMm = heightMm * scale;

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 flex flex-col items-center bg-slate-100 divide-y-4 divide-slate-300/40 select-none no-print">
      {/* Dynamic Feedback Header */}
      <div className="w-full max-w-4xl mb-6 bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex flex-wrap gap-4 items-center justify-between text-slate-700">
        <div>
          <span className="text-xs font-semibold px-2 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
            {isLandscape ? 'Landscape' : 'Portrait'} Preview
          </span>
          <span className="ml-2 text-xs font-medium text-slate-500">
            {settings.paperSize} sheet • {widthMm} × {heightMm} mm
          </span>
        </div>
        <div className="text-xs text-slate-500 font-medium">
          {mode === 'images' ? (
            settings.keepProportions ? (
              <span>
                Original Proportions (Match {settings.proportionConstraint === 'height' ? 'Height: ' + settings.imageHeightMm : 'Width: ' + settings.imageWidthMm}mm) • <strong className="text-slate-800">{positionedPages.length}</strong> pages total
              </span>
            ) : (
              <span>
                Fits <strong className="text-slate-800">{imgPerPage}</strong> images per page ({imgCols} col × {imgRows} row) • <strong className="text-slate-800">{imgPages.length}</strong> pages total
              </span>
            )
          ) : (
            <span>
              Fits <strong className="text-slate-800">{wordPerPage}</strong> labels per page ({wordCols} col × {wordRows} row) • <strong className="text-slate-800">{wordPages.length}</strong> pages total
            </span>
          )}
        </div>
      </div>

      {/* Pages Preview list */}
      <div className="space-y-12 pb-16 flex flex-col items-center w-full">
        {mode === 'images' ? (
          /* IMAGES MODE PREVIEWS */
          settings.keepProportions ? (
            positionedPages.map((pageImgs, pageIdx) => (
              <div 
                key={pageIdx} 
                className="relative flex flex-col items-center group/page"
              >
                <div className="mb-2 text-center">
                  <span className="text-xs font-semibold text-slate-500 bg-slate-200/60 px-2.5 py-0.5 rounded-full">
                    Page {pageIdx + 1} of {positionedPages.length}
                  </span>
                </div>
                
                {/* Paper bounding container using physical calculations scaled down */}
                <div 
                  className="preview-page overflow-hidden shrink-0"
                  style={{
                    width: `${scaledWidthMm}mm`,
                    height: `${scaledHeightMm}mm`,
                  }}
                >
                  {/* Visual Representation of 100% MM paper scaled */}
                  <div 
                    className="bg-white"
                    style={{
                      width: `${widthMm}mm`,
                      height: `${heightMm}mm`,
                      padding: `${marginMm}mm`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                    }}
                  >
                    {/* Decorative bleed guidelines in preview */}
                    <div 
                      className="absolute border border-dashed border-indigo-250/20 pointer-events-none"
                      style={{
                        top: `${marginMm}mm`,
                        left: `${marginMm}mm`,
                        right: `${marginMm}mm`,
                        bottom: `${marginMm}mm`,
                      }}
                    />

                    {/* Positioning grid container */}
                    <div 
                      className="relative border border-transparent"
                      style={{
                        width: `${printableWidth}mm`,
                        height: `${printableHeight}mm`,
                      }}
                    >
                      {pageImgs.map((posImg, idx) => {
                        const isRotated = posImg.isRotated;
                        return (
                          <div
                            key={posImg.img.id}
                            className="bg-slate-50 flex items-center justify-center absolute overflow-hidden group shadow-[0_0_0_1px_rgba(0,0,0,0.06)] bg-clip-padding"
                            style={{
                              width: `${posImg.width}mm`,
                              height: `${posImg.height}mm`,
                              left: `${posImg.x}mm`,
                              top: `${posImg.y}mm`,
                            }}
                          >
                            <img 
                              src={posImg.img.src} 
                              alt={posImg.img.name} 
                              referrerPolicy="no-referrer"
                              style={
                                isRotated
                                  ? {
                                      position: 'absolute',
                                      width: `${posImg.height}mm`, // swapped width / height
                                      height: `${posImg.width}mm`,  // swapped width / height
                                      top: '50%',
                                      left: '50%',
                                      transform: 'translate(-50%, -50%) rotate(90deg)',
                                      objectFit: 'contain',
                                      display: 'block',
                                      maxWidth: 'none',
                                      maxHeight: 'none',
                                    }
                                  : {
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'contain',
                                      display: 'block',
                                    }
                              }
                            />
                            {/* Miniature layout indicator */}
                            <div className="absolute bottom-1 right-1 bg-black/60 text-[8px] text-white font-mono px-1 py-0.2 rounded opacity-0 group-hover:opacity-100 transition pointer-events-none">
                              {idx + 1}
                            </div>
                          </div>
                        );
                      })}
                      
                      {/* Blank state if page is empty */}
                      {pageImgs.length === 0 && (
                        <div 
                          className="absolute inset-0 text-center text-slate-300 border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center gap-2"
                        >
                          <span className="text-sm font-semibold text-slate-400">Layout Printable Area</span>
                          <span className="text-xs text-slate-400 font-mono">({printableWidth.toFixed(0)} × {printableHeight.toFixed(0)} mm)</span>
                          <span className="text-xs text-slate-400 max-w-xs leading-relaxed mt-2 p-3 bg-slate-50/50 rounded-lg">
                            Use the sidebar buttons or drag-and-drop to place images in this sheet grid.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            imgPages.map((pageImgs, pageIdx) => (
              <div 
                key={pageIdx} 
                className="relative flex flex-col items-center group/page"
              >
                <div className="mb-2 text-center">
                  <span className="text-xs font-semibold text-slate-500 bg-slate-200/60 px-2.5 py-0.5 rounded-full">
                    Page {pageIdx + 1} of {imgPages.length}
                  </span>
                </div>
                
                {/* Paper bounding container using physical calculations scaled down */}
                <div 
                  className="preview-page overflow-hidden shrink-0"
                  style={{
                    width: `${scaledWidthMm}mm`,
                    height: `${scaledHeightMm}mm`,
                  }}
                >
                  {/* Visual Representation of 100% MM paper scaled */}
                  <div 
                    className="bg-white flex flex-wrap align-content-start"
                    style={{
                      width: `${widthMm}mm`,
                      height: `${heightMm}mm`,
                      padding: `${marginMm}mm`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                    }}
                  >
                    {/* Decorative bleed guidelines in preview */}
                    <div 
                      className="absolute border border-dashed border-indigo-250/20 pointer-events-none"
                      style={{
                        top: `${marginMm}mm`,
                        left: `${marginMm}mm`,
                        right: `${marginMm}mm`,
                        bottom: `${marginMm}mm`,
                      }}
                    />

                    {/* Render Images Inside Grid */}
                    <div 
                      className="grid"
                      style={{
                        gridTemplateColumns: `repeat(${imgCols}, ${itemW}mm)`,
                        gap: `${gap}mm`,
                        width: '100%',
                        height: '100%',
                        alignContent: 'start',
                      }}
                    >
                      {pageImgs.map((img, idx) => {
                        const { isRotated } = getEffectiveImageRatio(img, settings.autoOrient);
                        return (
                          <div
                            key={img.id}
                            className="bg-slate-50 flex items-center justify-center relative overflow-hidden group shadow-[0_0_0_1px_rgba(0,0,0,0.06)] bg-clip-padding"
                            style={{
                              width: `${itemW}mm`,
                              height: `${itemH}mm`,
                            }}
                          >
                            <img 
                              src={img.src} 
                              alt={img.name} 
                              referrerPolicy="no-referrer"
                              style={
                                isRotated
                                  ? {
                                      position: 'absolute',
                                      width: `${itemH}mm`, // swapped width / height for render boundary
                                      height: `${itemW}mm`, // swapped width / height for render boundary
                                      top: '50%',
                                      left: '50%',
                                      transform: 'translate(-50%, -50%) rotate(90deg)',
                                      objectFit: settings.imageFit === 'crop' ? 'cover' : settings.imageFit === 'stretch' ? 'fill' : 'contain',
                                      display: 'block',
                                      maxWidth: 'none',
                                      maxHeight: 'none',
                                    }
                                  : {
                                      width: '100%',
                                      height: '100%',
                                      objectFit: settings.imageFit === 'crop' ? 'cover' : settings.imageFit === 'stretch' ? 'fill' : 'contain',
                                      display: 'block',
                                    }
                              }
                            />
                            {/* Miniature layout indicator */}
                            <div className="absolute bottom-1 right-1 bg-black/60 text-[8px] text-white font-mono px-1 py-0.2 rounded opacity-0 group-hover:opacity-100 transition pointer-events-none">
                              {idx + 1}
                            </div>
                          </div>
                        );
                      })}
                      
                      {/* If page is empty, draw helpful instructions */}
                      {pageImgs.length === 0 && (
                        <div 
                          className="col-span-full py-16 text-center text-slate-300 border-2 border-dashed border-slate-100 rounded-xl m-4 flex flex-col items-center justify-center gap-2"
                          style={{ width: `${printableWidth}mm`, height: `${printableHeight}mm` }}
                        >
                          <span className="text-sm font-semibold text-slate-400">Layout Printable Area</span>
                          <span className="text-xs text-slate-400 font-mono">({printableWidth.toFixed(0)} × {printableHeight.toFixed(0)} mm)</span>
                          <span className="text-xs text-slate-400 max-w-xs leading-relaxed mt-2 p-3 bg-slate-50/50 rounded-lg">
                            Use the sidebar buttons or drag-and-drop to place images in this sheet grid.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )
        ) : (
          /* WORDS / LABELS MODE PREVIEWS */
          wordPages.map((pageWords, pageIdx) => {
            // We want to construct a table-like visual rendering
            // Supporting cell dimensions, font weight, sizes, text & background colors
            const gridCellsCount = wordCols * wordRows;
            
            return (
              <div 
                key={pageIdx} 
                className="relative flex flex-col items-center group/page"
              >
                <div className="mb-2 text-center">
                  <span className="text-xs font-semibold text-slate-500 bg-slate-200/60 px-2.5 py-0.5 rounded-full">
                    Table Page {pageIdx + 1} of {wordPages.length}
                  </span>
                </div>
                
                {/* Paper bounding container using physical calculations scaled down */}
                <div 
                  className="preview-page overflow-hidden shrink-0"
                  style={{
                    width: `${scaledWidthMm}mm`,
                    height: `${scaledHeightMm}mm`,
                  }}
                >
                  <div 
                    className="bg-white"
                    style={{
                      width: `${widthMm}mm`,
                      height: `${heightMm}mm`,
                      padding: `${marginMm}mm`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                    }}
                  >
                    {/* Create standard border collapsed style using parent top-left alignment */}
                    <div
                      className="grid"
                      style={{
                        gridTemplateColumns: `repeat(${wordCols}, ${cellW}mm)`,
                        // We set outer border-top & border-left corresponding to cell lines
                        borderTop: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                        borderLeft: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                        width: `${wordCols * cellW}mm`,
                        height: `${wordRows * cellH}mm`,
                      }}
                    >
                      {Array.from({ length: gridCellsCount }).map((_, index) => {
                        const wordText = pageWords[index];
                        const isTextEmpty = wordText === undefined || wordText === '';
                        
                        return (
                          <div
                            key={index}
                            className="word-grid-cell flex items-center justify-center text-center overflow-hidden"
                            style={{
                              width: `${cellW}mm`,
                              height: `${cellH}mm`,
                              // Each cell has a bottom & right border
                              borderRight: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                              borderBottom: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                              backgroundColor: settings.wordBgColor,
                              padding: `${settings.wordPaddingYMm}mm ${settings.wordPaddingXMm}mm`,
                              boxSizing: 'border-box',
                            }}
                          >
                            {!isTextEmpty ? (
                              <div
                                style={{
                                  fontFamily: selectedFont.family,
                                  fontWeight: settings.wordWeight === 'light' ? 300 : settings.wordWeight === 'semibold' ? 600 : settings.wordWeight === 'bold' ? 700 : 400,
                                  fontSize: `${settings.wordSizePt}pt`,
                                  color: settings.wordColor,
                                  lineHeight: 1.25,
                                  width: '100%',
                                  wordBreak: 'break-word',
                                  whiteSpace: 'pre-wrap',
                                }}
                              >
                                {wordText}
                              </div>
                            ) : (
                              // Blank cell
                              words.length > 0 ? (
                                <span className="text-[10px] text-slate-350 opacity-15 italic font-mono uppercase">
                                  Empty ({index + 1})
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-350 opacity-40 font-mono">
                                  Cell {index + 1}
                                </span>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
