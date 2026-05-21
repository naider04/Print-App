import React, { useRef } from 'react';
import { 
  Printer, 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  Trash2, 
  Sliders, 
  Type, 
  Layout, 
  Sparkles,
  Info
} from 'lucide-react';
import { 
  PrintSettings, 
  PAPER_SIZES, 
  FONT_OPTIONS, 
  ImageItem, 
  AppMode, 
  ImageFitMode 
} from '../types';

interface SidebarProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  settings: PrintSettings;
  setSettings: React.Dispatch<React.SetStateAction<PrintSettings>>;
  images: ImageItem[];
  setImages: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  wordsText: string;
  setWordsText: (text: string) => void;
  onPrint: () => void;
  onAddFiles: (files: FileList) => void;
}

export default function Sidebar({
  mode,
  setMode,
  settings,
  setSettings,
  images,
  setImages,
  wordsText,
  setWordsText,
  onPrint,
  onAddFiles,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSettingChange = <K extends keyof PrintSettings>(key: K, value: PrintSettings[K]) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const clearAllImages = () => {
    if (window.confirm('Are you sure you want to remove all uploaded images?')) {
      setImages([]);
    }
  };

  const loadPresetWords = (type: 'labels' | 'numbers' | 'prices' | 'blank') => {
    switch (type) {
      case 'labels':
        setWordsText('Sugar\nSalt\nFlour\nCoffee\nTea\nSpices\nRice\nBeans\nOats\nPasta\nCookies\nCereal\nHoney\nOlive Oil');
        break;
      case 'numbers':
        setWordsText('1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16');
        break;
      case 'prices':
        setWordsText('$1.99\n$2.50\n$5.00\n$9.99\n$12.50\n$15.00\n$19.99\n$25.00\n$49.99\n$99.00');
        break;
      case 'blank':
        setWordsText('Label 1\nLabel 2\nWrite here\nDouble-click to edit\nCustomize borders');
        break;
    }
  };

  return (
    <aside id="sidebar-panel" className="no-print w-full lg:w-[420px] bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col h-full overflow-hidden shrink-0">
      {/* Sidebar Header */}
      <div className="p-5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500 flex items-center justify-center text-indigo-400">
            <Layout className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white leading-tight">Print Layout Designer</h1>
            <p className="text-xs text-slate-400">Create precise printed sheets easily</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        
        {/* SECTION 1: CORE PAPER SETTINGS */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Sheet Configuration</h2>
          </div>
          
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-4">
            {/* Paper Size Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Paper Size</label>
              <select 
                value={settings.paperSize}
                onChange={e => handleSettingChange('paperSize', e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
              >
                {Object.keys(PAPER_SIZES).map(key => (
                  <option key={key} value={key}>
                    {PAPER_SIZES[key].name} ({PAPER_SIZES[key].widthMm} × {PAPER_SIZES[key].heightMm} mm)
                  </option>
                ))}
              </select>
            </div>

            {/* Paper Orientation */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Orientation</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSettingChange('orientation', 'portrait')}
                  className={`py-2 px-3 rounded-lg border text-sm font-medium transition ${
                    settings.orientation === 'portrait'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Portrait
                </button>
                <button
                  type="button"
                  onClick={() => handleSettingChange('orientation', 'landscape')}
                  className={`py-2 px-3 rounded-lg border text-sm font-medium transition ${
                    settings.orientation === 'landscape'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Landscape
                </button>
              </div>
            </div>

            {/* Sheet Margin */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-slate-300">Sheet Margin</label>
                <span className="text-xs font-mono text-indigo-400">{settings.marginMm} mm</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={settings.marginMm}
                  onChange={e => handleSettingChange('marginMm', Number(e.target.value))}
                  className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={settings.marginMm}
                  onChange={e => handleSettingChange('marginMm', Math.min(100, Math.max(0, Number(e.target.value))))}
                  className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: APP MODE SELECTOR */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Layout className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Grid Mode</h2>
          </div>
          <div className="grid grid-cols-2 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setMode('images')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium text-xs transition ${
                mode === 'images'
                  ? 'bg-slate-850 text-white border border-slate-700/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Images ({images.length})
            </button>
            <button
              onClick={() => setMode('words')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-medium text-xs transition ${
                mode === 'words'
                  ? 'bg-slate-850 text-white border border-slate-700/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              Words Grid
            </button>
          </div>
        </div>

        {/* SECTION 3a: IMAGES CONTROLS */}
        {mode === 'images' && (
          <div className="space-y-6 animate-fade-in">
            {/* Upload Area */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-300">Add Images</label>
                {images.length > 0 && (
                  <button 
                    onClick={clearAllImages}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" /> Clear All
                  </button>
                )}
              </div>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-800 hover:border-indigo-500/85 hover:bg-slate-950/80 bg-slate-950/40 p-5 rounded-xl cursor-pointer flex flex-col items-center justify-center text-center transition group"
              >
                <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition mb-3">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-200">
                  Click to browse or drop images here
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Supports drag & drop or direct <kbd className="bg-slate-900 px-1 py-0.5 rounded border border-slate-800">Ctrl+V</kbd> paste
                </p>
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>

            {/* Layout Params */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Dimensions & Gaps</h3>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-4">
                {/* Keep Original Proportions Toggle */}
                <div className="border-b border-slate-850 pb-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-xs font-semibold text-slate-200">Preserve Proportions</label>
                      <p className="text-[10px] text-slate-400 font-medium">Keep original aspect ratios (no crop/stretch)</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={settings.keepProportions}
                        onChange={e => handleSettingChange('keepProportions', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {settings.keepProportions && (
                    <div className="mt-3 bg-slate-900/40 p-2.5 rounded-lg border border-slate-850 space-y-2">
                      <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Match Dimension Using:</label>
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded border border-slate-850">
                        <button
                          type="button"
                          onClick={() => handleSettingChange('proportionConstraint', 'height')}
                          className={`py-1.5 px-1.5 text-[10px] font-semibold rounded-md transition ${
                            settings.proportionConstraint === 'height'
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Equal Height
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSettingChange('proportionConstraint', 'width')}
                          className={`py-1.5 px-1.5 text-[10px] font-semibold rounded-md transition ${
                            settings.proportionConstraint === 'width'
                              ? 'bg-indigo-650 text-white shadow-sm'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Equal Width
                        </button>
                      </div>
                      <p className="text-[9px] text-indigo-300 leading-relaxed">
                        {settings.proportionConstraint === 'height' 
                          ? '• Equal Height: Images fit perfectly side-by-side on sheets, wrapping elegantly like words.'
                          : '• Equal Width: Images take uniform widths and flow downwards into orderly matching segments.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Image Width */}
                <div className={settings.keepProportions && settings.proportionConstraint === 'height' ? 'opacity-50 pointer-events-none' : ''}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <label className="text-xs text-slate-300 font-medium">Image Width</label>
                      {settings.keepProportions && settings.proportionConstraint === 'height' && (
                        <span className="text-[9px] bg-slate-800 text-indigo-300 px-1.5 py-0.5 rounded font-mono uppercase font-semibold">Auto</span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-indigo-400">
                      {settings.keepProportions && settings.proportionConstraint === 'height' ? 'Auto-proportional' : `${settings.imageWidthMm} mm`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="300"
                      disabled={settings.keepProportions && settings.proportionConstraint === 'height'}
                      value={settings.imageWidthMm}
                      onChange={e => handleSettingChange('imageWidthMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="5"
                      max="300"
                      disabled={settings.keepProportions && settings.proportionConstraint === 'height'}
                      value={settings.imageWidthMm}
                      onChange={e => handleSettingChange('imageWidthMm', Math.min(500, Math.max(1, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Image Height */}
                <div className={settings.keepProportions && settings.proportionConstraint === 'width' ? 'opacity-50 pointer-events-none' : ''}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <label className="text-xs text-slate-300 font-medium">Image Height / Length</label>
                      {settings.keepProportions && settings.proportionConstraint === 'width' && (
                        <span className="text-[9px] bg-slate-800 text-indigo-305 px-1.5 py-0.5 rounded font-mono uppercase font-semibold">Auto</span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-indigo-400">
                      {settings.keepProportions && settings.proportionConstraint === 'width' ? 'Auto-proportional' : `${settings.imageHeightMm} mm`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="300"
                      disabled={settings.keepProportions && settings.proportionConstraint === 'width'}
                      value={settings.imageHeightMm}
                      onChange={e => handleSettingChange('imageHeightMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="5"
                      max="300"
                      disabled={settings.keepProportions && settings.proportionConstraint === 'width'}
                      value={settings.imageHeightMm}
                      onChange={e => handleSettingChange('imageHeightMm', Math.min(500, Math.max(1, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Image Spacing / Gap */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-300 font-medium">Gap Between Images</label>
                    <span className="text-xs font-mono text-indigo-400">{settings.imageGapMm} mm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={settings.imageGapMm}
                      onChange={e => handleSettingChange('imageGapMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={settings.imageGapMm}
                      onChange={e => handleSettingChange('imageGapMm', Math.min(100, Math.max(0, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Auto-Orient Images */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs text-slate-300 font-medium">Auto-Orient Images</label>
                    <span className="text-[10px] text-indigo-400 font-medium font-mono uppercase bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-900/30">
                      {settings.autoOrient === 'none' ? 'Original' : settings.autoOrient === 'landscape' ? 'Horizontal' : 'Vertical'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-2 leading-tight">
                    Automatically rotate images 90° to normalize longest side dimensions and fit more per page.
                  </p>
                  <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    {([
                      { value: 'none', label: 'None' },
                      { value: 'landscape', label: 'Landscape' },
                      { value: 'portrait', label: 'Portrait' }
                    ] as const).map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleSettingChange('autoOrient', opt.value)}
                        className={`py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md transition ${
                          settings.autoOrient === opt.value
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Resize Fit Strategy */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Resize / Fit Strategy</label>
                  {settings.keepProportions ? (
                    <div className="bg-indigo-950/40 text-indigo-300 border border-indigo-900/60 p-2.5 rounded-lg text-[11px] leading-relaxed">
                      💡 <strong>Original Proportions Active:</strong> Crop/stretch strategies are bypassed in order to maintain your images&apos; perfect, natural aspect ratio.
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                        {(['crop', 'stretch', 'contain'] as ImageFitMode[]).map(f => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => handleSettingChange('imageFit', f)}
                            className={`py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md transition ${
                              settings.imageFit === f
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {f === 'crop' ? 'Crop' : f === 'stretch' ? 'Stretch' : 'Contain'}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                        {settings.imageFit === 'crop' && '• Crop (Cover): Fills the grid space precisely, cutting off extra sides if proportions differ.'}
                        {settings.imageFit === 'stretch' && '• Stretch (Fill): Distorts the image to match width & length exactly.'}
                        {settings.imageFit === 'contain' && '• Contain: Fits entire image inside constraints without cropping, leaving empty gaps.'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Uploaded List Detail */}
            {images.length > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">Uploaded Images ({images.length})</label>
                <div className="bg-slate-950/60 rounded-xl border border-slate-800/80 max-h-48 overflow-y-auto divide-y divide-slate-850">
                  {images.map((img, i) => (
                    <div key={img.id} className="flex items-center gap-3 p-2.5">
                      <div className="w-10 h-10 rounded bg-slate-900 overflow-hidden flex items-center justify-center shrink-0 border border-slate-800">
                        <img src={img.src} alt={img.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-200 truncate">{img.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">#{i + 1} • {img.size ? `${(img.size / 1024).toFixed(1)} KB` : 'Pasted'}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteImage(img.id)}
                        className="text-slate-500 hover:text-rose-450 p-1.5 rounded-lg hover:bg-slate-900 transition shrink-0"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 3b: WORDS CONTROLS */}
        {mode === 'words' && (
          <div className="space-y-6 animate-fade-in">
            {/* Words entry text list */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-305">Add Words / Labels</label>
                <span className="text-[10px] text-slate-500">One item per line</span>
              </div>
              <textarea
                value={wordsText}
                onChange={e => setWordsText(e.target.value)}
                placeholder="Enter words, names, prices or codes here. Each row becomes a separate cell in the layout table."
                rows={5}
                className="w-full bg-slate-950/60 text-slate-200 border border-slate-800 rounded-lg p-3 text-sm font-mono placeholder:text-slate-550 focus:border-indigo-500 outline-none leading-relaxed resize-y"
              />
              
              {/* Presets Grid */}
              <div className="mt-2.5 space-y-1.5">
                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Example Presets:</p>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => loadPresetWords('labels')}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-[10px] rounded border border-slate-800 hover:border-slate-700 text-slate-300 font-medium transition"
                  >
                    Jars/Pantry
                  </button>
                  <button
                    onClick={() => loadPresetWords('prices')}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-[10px] rounded border border-slate-800 hover:border-slate-700 text-slate-300 font-medium transition"
                  >
                    Price Tags
                  </button>
                  <button
                    onClick={() => loadPresetWords('numbers')}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-[10px] rounded border border-slate-800 hover:border-slate-700 text-slate-300 font-medium transition"
                  >
                    Numbers
                  </button>
                  <button
                    onClick={() => loadPresetWords('blank')}
                    className="p-1.5 bg-slate-900 hover:bg-slate-850 text-[10px] rounded border border-slate-800 hover:border-slate-700 text-slate-300 font-medium transition"
                  >
                    Demos
                  </button>
                </div>
              </div>
            </div>

            {/* Typography Configuration */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Type className="w-3.5 h-3.5 text-indigo-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Typography Setup</h3>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3.5">
                {/* Font Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Font Family</label>
                  <select 
                    value={settings.wordFont}
                    onChange={e => handleSettingChange('wordFont', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  >
                    {FONT_OPTIONS.map(font => (
                      <option key={font.id} value={font.id}>
                        {font.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Weight and Size Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Thickness (Grosor)</label>
                    <select 
                      value={settings.wordWeight}
                      onChange={e => handleSettingChange('wordWeight', e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value="light">Thin (300)</option>
                      <option value="normal">Regular (400)</option>
                      <option value="semibold">Medium (600)</option>
                      <option value="bold">Bold (700)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Font Size (Pt)</label>
                    <input 
                      type="number"
                      min="4"
                      max="120"
                      value={settings.wordSizePt}
                      onChange={e => handleSettingChange('wordSizePt', Math.min(200, Math.max(1, Number(e.target.value))))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Text Color / Color Pickers */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Text Color</label>
                    <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
                      <input 
                        type="color"
                        value={settings.wordColor}
                        onChange={e => handleSettingChange('wordColor', e.target.value)}
                        className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer overflow-hidden p-0"
                      />
                      <input 
                        type="text" 
                        value={settings.wordColor}
                        onChange={e => handleSettingChange('wordColor', e.target.value)}
                        className="w-full bg-transparent text-[10px] font-mono border-0 p-0 text-slate-222 outline-none uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Cell Fill Color</label>
                    <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
                      <input 
                        type="color"
                        value={settings.wordBgColor}
                        onChange={e => handleSettingChange('wordBgColor', e.target.value)}
                        className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer overflow-hidden p-0"
                      />
                      <input 
                        type="text" 
                        value={settings.wordBgColor}
                        onChange={e => handleSettingChange('wordBgColor', e.target.value)}
                        className="w-full bg-transparent text-[10px] font-mono border-0 p-0 text-slate-222 outline-none uppercase"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Word Cell / Label Sizing */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Layout className="w-3.5 h-3.5 text-indigo-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Word Table Dimensions</h3>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-4">
                {/* Cell Width */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-300 font-medium">Cell Width</label>
                    <span className="text-xs font-mono text-indigo-400">{settings.wordCellWidthMm} mm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="10"
                      max="300"
                      value={settings.wordCellWidthMm}
                      onChange={e => handleSettingChange('wordCellWidthMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="10"
                      max="300"
                      value={settings.wordCellWidthMm}
                      onChange={e => handleSettingChange('wordCellWidthMm', Math.min(500, Math.max(1, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Cell Height */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-300 font-medium">Cell Height</label>
                    <span className="text-xs font-mono text-indigo-400">{settings.wordCellHeightMm} mm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="300"
                      value={settings.wordCellHeightMm}
                      onChange={e => handleSettingChange('wordCellHeightMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={settings.wordCellHeightMm}
                      onChange={e => handleSettingChange('wordCellHeightMm', Math.min(500, Math.max(1, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Separation Padding X (sides) */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-300 font-medium">Word Padding: Sides</label>
                    <span className="text-xs font-mono text-indigo-400">{settings.wordPaddingXMm} mm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={settings.wordPaddingXMm}
                      onChange={e => handleSettingChange('wordPaddingXMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={settings.wordPaddingXMm}
                      onChange={e => handleSettingChange('wordPaddingXMm', Math.min(100, Math.max(0, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Separation Padding Y (above/below) */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs text-slate-300 font-medium">Word Padding: Above & Below</label>
                    <span className="text-xs font-mono text-indigo-400">{settings.wordPaddingYMm} mm</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={settings.wordPaddingYMm}
                      onChange={e => handleSettingChange('wordPaddingYMm', Number(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={settings.wordPaddingYMm}
                      onChange={e => handleSettingChange('wordPaddingYMm', Math.min(100, Math.max(0, Number(e.target.value))))}
                      className="w-14 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-1 text-xs font-mono text-center text-slate-200 outline-none"
                    />
                  </div>
                </div>

                {/* Table Lines / Borders Settings */}
                <div className="border-t border-slate-800 pt-3.5 space-y-3">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Line Width (Px)</label>
                      <input 
                        type="number"
                        min="0"
                        max="10"
                        value={settings.wordBorderWidthPx}
                        onChange={e => handleSettingChange('wordBorderWidthPx', Math.max(0, Number(e.target.value)))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Line Color</label>
                      <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
                        <input 
                          type="color"
                          value={settings.wordBorderColor}
                          onChange={e => handleSettingChange('wordBorderColor', e.target.value)}
                          className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer overflow-hidden p-0"
                        />
                        <input 
                          type="text" 
                          value={settings.wordBorderColor}
                          onChange={e => handleSettingChange('wordBorderColor', e.target.value)}
                          className="w-full bg-transparent text-[10px] font-mono border-0 p-0 text-slate-222 outline-none uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Footer with Trigger Print Action */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 shrink-0">
        <button
          onClick={onPrint}
          className="w-full bg-indigo-650 hover:bg-indigo-600 active:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 active:translate-y-[1px] transition duration-150 cursor-pointer"
        >
          <Printer className="w-4.5 h-4.5" />
          Print / Open Print Dialog
        </button>
        <div className="mt-2.5 flex items-start gap-1 p-2 rounded bg-slate-900 border border-slate-850">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Tips: Choose <strong>No margins</strong> or <strong>Default</strong>, and enable background colors/images in the browser print window to achieve perfect margins and borders.
          </p>
        </div>
      </div>
    </aside>
  );
}
