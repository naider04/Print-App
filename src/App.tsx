import React, { useState, useEffect, useMemo } from 'react';
import { 
  Printer, 
  ZoomIn, 
  ZoomOut, 
  Upload, 
  Sparkles,
  Info,
  Trash2,
  FileDown,
  LayoutTemplate
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import SheetPreview from './components/SheetPreview';
import { 
  DEFAULT_SETTINGS, 
  PrintSettings, 
  ImageItem, 
  AppMode, 
  PAPER_SIZES, 
  FONT_OPTIONS,
  computePositionedPages,
  getEffectiveImageRatio
} from './types';

// Helper to generate elegant high-contrast vector gradient SVGs for demo mode
const generateSampleSvg = (title: string, color1: string, color2: string, w = 200, h = 200) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g_${title.replace(/[^a-zA-Z]/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" rx="${Math.min(w, h) * 0.08}" fill="url(#g_${title.replace(/[^a-zA-Z]/g, '')})"/>
    <circle cx="${w/2}" cy="${h/2}" r="${Math.min(w, h)/4}" fill="white" fill-opacity="0.12"/>
    <text x="${w/2}" y="${h/2 - 2}" font-family="system-ui, sans-serif" font-size="${Math.min(w, h)/12}" font-weight="850" fill="white" text-anchor="middle" letter-spacing="0.5">${title}</text>
    <text x="${w/2}" y="${h/2 + 18}" font-family="system-ui, sans-serif" font-size="${Math.min(w, h)/18}" font-weight="600" fill="white" fill-opacity="0.8" text-anchor="middle">Material Label</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export default function App() {
  const [mode, setMode] = useState<AppMode>('images');
  const [settings, setSettings] = useState<PrintSettings>(DEFAULT_SETTINGS);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [wordsText, setWordsText] = useState<string>(
    'Pantry Labels\nSugar\nSalt\nFlour\nCoffee\nTea\nPepper\nSpices\nRice\nBeans\nOats\nPasta\nGranola\nHoney\nCinnamon\nOregano'
  );
  
  // Local screen magnification/zoom percentage
  const [zoomPercent, setZoomPercent] = useState<number>(45);

  // Parse list of words
  const parsedWords = useMemo(() => {
    return wordsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line !== '');
  }, [wordsText]);

  // Bind direct clipboard paste events onto the viewport! 
  // Power-users love copying pictures directly and pasting instantly.
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (mode !== 'images') return;
      if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
        handleFileListAndAdd(e.clipboardData.files);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [mode]);

  const handleFileListAndAdd = (fileList: FileList) => {
    Array.from(fileList).forEach(file => {
      if (file.type.startsWith('image/')) {
        const src = URL.createObjectURL(file);
        const itemId = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        
        // Add image item immediately to keep interaction lightning-fast
        const newItem: ImageItem = {
          id: itemId,
          src,
          name: file.name,
          size: file.size,
          aspectRatio: 1.0, // fallback
        };
        setImages(prev => [...prev, newItem]);

        // Load the image in memory to determine actual aspect ratio
        const img = new Image();
        img.onload = () => {
          const ratio = img.naturalWidth / img.naturalHeight;
          if (ratio && !isNaN(ratio) && ratio > 0) {
            setImages(prev =>
              prev.map(item => item.id === itemId ? { ...item, aspectRatio: ratio } : item)
            );
          }
        };
        img.src = src;
      }
    });
  };

  const loadSampleImages = () => {
    const samples: ImageItem[] = [
      { id: 'sample-1', src: generateSampleSvg('Fragile ⚠️', '#ef4444', '#b91c1c', 300, 150), name: 'fragile_label.svg', size: 1024, aspectRatio: 2.0 },
      { id: 'sample-2', src: generateSampleSvg('Eco Organic 🌿', '#10b981', '#064e3b', 160, 240), name: 'eco_label.svg', size: 1024, aspectRatio: 0.67 },
      { id: 'sample-3', src: generateSampleSvg('Caution Hot ☕', '#f59e0b', '#b45309', 200, 200), name: 'caution_hot.svg', size: 1024, aspectRatio: 1.0 },
      { id: 'sample-4', src: generateSampleSvg('Express Air 📦', '#3b82f6', '#1d4ed8', 320, 120), name: 'express_air.svg', size: 1024, aspectRatio: 2.67 },
      { id: 'sample-5', src: generateSampleSvg('Premium VIP ✨', '#8b5cf6', '#4c1d95', 180, 260), name: 'premium_vip.svg', size: 1024, aspectRatio: 0.69 },
      { id: 'sample-6', src: generateSampleSvg('Handmade ❤️', '#ec4899', '#9d174d', 200, 200), name: 'handmade_badge.svg', size: 1024, aspectRatio: 1.0 },
    ];
    setImages(prev => [...prev, ...samples]);
  };

  const triggerPrint = () => {
    window.print();
  };

  // --- RECALCULATED MATH CONSTANTS SHARED FOR ACTIVE OUTPUT PRINT LAYOUT ---
  const paperConfig = PAPER_SIZES[settings.paperSize] || PAPER_SIZES.A4;
  const isLandscape = settings.orientation === 'landscape';
  const widthMm = isLandscape ? paperConfig.heightMm : paperConfig.widthMm;
  const heightMm = isLandscape ? paperConfig.widthMm : paperConfig.heightMm;
  const marginMm = settings.marginMm;

  const printableWidth = Math.max(10, widthMm - 2 * marginMm);
  const printableHeight = Math.max(10, heightMm - 2 * marginMm);

  // Word Mode Cell variables
  const cellW = settings.wordCellWidthMm;
  const cellH = settings.wordCellHeightMm;
  let wordCols = Math.max(1, Math.floor(printableWidth / cellW));
  let wordRows = Math.max(1, Math.floor(printableHeight / cellH));
  const wordPerPage = wordCols * wordRows;

  // Image Mode Cell variables
  const itemW = settings.imageWidthMm;
  const itemH = settings.imageHeightMm;
  const gap = settings.imageGapMm;
  let imgCols = Math.max(1, Math.floor((printableWidth + gap) / (itemW + gap)));
  let imgRows = Math.max(1, Math.floor((printableHeight + gap) / (itemH + gap)));
  const imgPerPage = imgCols * imgRows;

  // Split images into page chunks
  const imgPages = useMemo(() => {
    const list: ImageItem[][] = [];
    if (images.length === 0) return [[]];
    for (let i = 0; i < images.length; i += imgPerPage) {
      list.push(images.slice(i, i + imgPerPage));
    }
    return list;
  }, [images, imgPerPage]);

  const positionedPrintPages = useMemo(() => {
    return computePositionedPages(images, settings, printableWidth, printableHeight);
  }, [images, settings, printableWidth, printableHeight]);

  // Split word labels into page chunks
  const wordPages = useMemo(() => {
    const list: string[][] = [];
    if (parsedWords.length === 0) {
      // populate full page with empty boxes
      return [Array(wordPerPage).fill('')];
    }
    for (let i = 0; i < parsedWords.length; i += wordPerPage) {
      list.push(parsedWords.slice(i, i + wordPerPage));
    }
    return list;
  }, [parsedWords, wordPerPage]);

  const selectedFont = FONT_OPTIONS.find(f => f.id === settings.wordFont) || FONT_OPTIONS[0];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans select-none overflow-hidden relative">
      
      {/* SCREEN ROOT WRAPPER */}
      <div id="screen-root" className="no-print flex-1 flex flex-col lg:flex-row h-screen">
        
        {/* Left Control Sidebar */}
        <Sidebar 
          mode={mode}
          setMode={setMode}
          settings={settings}
          setSettings={setSettings}
          images={images}
          setImages={setImages}
          wordsText={wordsText}
          setWordsText={setWordsText}
          onPrint={triggerPrint}
          onAddFiles={handleFileListAndAdd}
        />

        {/* Central Layout Engine Board */}
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-100">
          
          {/* Header Action Toolbar */}
          <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-800">
                Live Sheet Preview Board
              </span>
              <div className="h-4 w-px bg-slate-200" />
              <p className="text-xs text-slate-500 hidden sm:block font-medium">
                {mode === 'images' ? 'Grid Arrangement Mode' : 'Collapsed Table Words Mode'}
              </p>
            </div>

            {/* Quick Actions & Desktop Magnification controls */}
            <div className="flex items-center gap-4">
              {mode === 'images' && images.length === 0 && (
                <button
                  onClick={loadSampleImages}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 text-xs font-semibold rounded-lg border border-indigo-200/50 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  Load Sample Stickers
                </button>
              )}

              {/* Magnifier controls */}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1">
                <button
                  onClick={() => setZoomPercent(prev => Math.max(20, prev - 5))}
                  className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-700 w-12 text-center select-none">
                  {zoomPercent}%
                </span>
                <button
                  onClick={() => setZoomPercent(prev => Math.min(150, prev + 5))}
                  className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded transition"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              {/* Instant Manual Print Action on TopBar */}
              <button
                onClick={triggerPrint}
                className="hidden md:flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-xs font-semibold rounded-lg transition shadow-md cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </header>

          {/* Interactive Scaled Sheet Preview Board */}
          <SheetPreview 
            mode={mode}
            settings={settings}
            images={images}
            words={parsedWords}
            zoomPercent={zoomPercent}
          />
        </main>
      </div>

      {/* 
        PHYSICAL PRINT CONTAINER (HIDDEN ON SCREEN, VISIBLE ON PRINT)
        This is mapped sequentially onto physical sheets at 100% scale using pure mm sizes.
      */}
      <div className="print-only-container">
        {mode === 'images' ? (
          settings.keepProportions ? (
            positionedPrintPages.map((pageImgs, pageIdx) => (
              <div 
                key={pageIdx} 
                className="print-page bg-white"
                style={{
                  width: `${widthMm}mm`,
                  height: `${heightMm}mm`,
                  padding: `${marginMm}mm`,
                }}
              >
                <div 
                  style={{
                    position: 'relative',
                    width: `${printableWidth}mm`,
                    height: `${printableHeight}mm`,
                  }}
                >
                  {pageImgs.map((posImg) => {
                    const isRotated = posImg.isRotated;
                    return (
                      <div
                        key={posImg.img.id}
                        style={{
                          position: 'absolute',
                          width: `${posImg.width}mm`,
                          height: `${posImg.height}mm`,
                          left: `${posImg.x}mm`,
                          top: `${posImg.y}mm`,
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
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
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            imgPages.map((pageImgs, pageIdx) => (
              <div 
                key={pageIdx} 
                className="print-page bg-white"
                style={{
                  width: `${widthMm}mm`,
                  height: `${heightMm}mm`,
                  padding: `${marginMm}mm`,
                }}
              >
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
                  {pageImgs.map((img) => {
                    const { isRotated } = getEffectiveImageRatio(img, settings.autoOrient);
                    return (
                      <div
                        key={img.id}
                        style={{
                          width: `${itemW}mm`,
                          height: `${itemH}mm`,
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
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
                                  width: `${itemH}mm`, // swapped width / height
                                  height: `${itemW}mm`,  // swapped width / height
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
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )
        ) : (
          wordPages.map((pageWords, pageIdx) => {
            const gridCellsCount = wordCols * wordRows;
            return (
              <div 
                key={pageIdx} 
                className="print-page bg-white"
                style={{
                  width: `${widthMm}mm`,
                  height: `${heightMm}mm`,
                  padding: `${marginMm}mm`,
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${wordCols}, ${cellW}mm)`,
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
                        style={{
                          width: `${cellW}mm`,
                          height: `${cellH}mm`,
                          borderRight: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                          borderBottom: settings.wordBorderWidthPx > 0 ? `${settings.wordBorderWidthPx}px solid ${settings.wordBorderColor}` : 'none',
                          backgroundColor: settings.wordBgColor,
                          padding: `${settings.wordPaddingYMm}mm ${settings.wordPaddingXMm}mm`,
                          boxSizing: 'border-box',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          overflow: 'hidden',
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
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
