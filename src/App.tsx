import React, { useState, useEffect, useMemo } from 'react';
import { Leaf, Share2, Save, Trash2, Languages, Sprout, Target, ExternalLink } from 'lucide-react';

// --- Types & Data ---

type Language = 'en' | 'hi';
type Unit = 'acre' | 'hectare';
type CropKey = 'wheat' | 'rice' | 'soybean' | 'cotton' | 'sugarcane' | 'maize' | 'potato' | 'mustard' | 'chickpea' | 'groundnut' | 'onion' | 'tomato' | 'bajra';

interface CropData {
  id: CropKey;
  urea: number; // kg per acre
  dap: number; // kg per acre
  mop: number; // kg per acre
}

const CROPS: CropData[] = [
  { id: 'wheat', urea: 110, dap: 55, mop: 0 },
  { id: 'rice', urea: 130, dap: 65, mop: 20 },
  { id: 'soybean', urea: 25, dap: 70, mop: 0 },
  { id: 'cotton', urea: 150, dap: 70, mop: 30 },
  { id: 'sugarcane', urea: 150, dap: 85, mop: 25 },
  { id: 'maize', urea: 120, dap: 50, mop: 20 },
  { id: 'potato', urea: 100, dap: 75, mop: 40 },
  { id: 'mustard', urea: 60, dap: 40, mop: 0 },
  { id: 'chickpea', urea: 10, dap: 50, mop: 0 },
  { id: 'groundnut', urea: 15, dap: 50, mop: 0 },
  { id: 'onion', urea: 70, dap: 50, mop: 40 },
  { id: 'tomato', urea: 80, dap: 60, mop: 40 },
  { id: 'bajra', urea: 40, dap: 30, mop: 0 },
];

const HECTARE_TO_ACRE = 2.47105;

interface SavedResult {
  id: string;
  date: number;
  crop: CropKey;
  landSize: number;
  unit: Unit;
  urea: number;
  dap: number;
  mop: number;
}

// --- Translations ---

const i18n = {
  en: {
    appTitle: 'Bhumi Calculator',
    appSubtitle: 'Bhumi Dosage Calculator',
    landSize: 'Land Size',
    enterArea: 'Enter area...',
    unitAcre: 'Acre',
    unitHectare: 'Hectare',
    cropType: 'Crop Type',
    selectCrop: 'Select a crop...',
    wheat: 'Wheat',
    rice: 'Rice',
    soybean: 'Soybean',
    cotton: 'Cotton',
    sugarcane: 'Sugarcane',
    maize: 'Maize',
    potato: 'Potato',
    mustard: 'Mustard',
    chickpea: 'Chickpea (Chana)',
    groundnut: 'Groundnut',
    onion: 'Onion',
    tomato: 'Tomato',
    bajra: 'Pearl Millet (Bajra)',
    results: 'Required Fertilizer',
    totalRequired: 'Total Required',
    perAcre: 'per acre',
    urea: 'Urea',
    dap: 'DAP',
    mop: 'MOP',
    organicBoosters: 'Bhumi Organic Boosters (Recommended)',
    bijlee: 'Bijlee (Humic Acid)',
    seaweed: 'Seaweed Extract',
    neemoli: 'Neemoli (Neem Oil)',
    silKavach: 'Sil Kavach (Spreader)',
    kg: 'kg',
    ml: 'ml',
    liter: 'L',
    save: 'Save',
    share: 'Share',
    savedRecords: 'Saved Records',
    noRecords: 'No saved records yet.',
    delete: 'Delete',
    successSave: 'Saved successfully!',
    copied: 'Copied to clipboard!',
  },
  hi: {
    appTitle: 'भूमि कैलकुलेटर',
    appSubtitle: 'भूमि डोज़ कैलकुलेटर',
    landSize: 'भूमि का आकार',
    enterArea: 'क्षेत्रफल दर्ज करें...',
    unitAcre: 'एकड़',
    unitHectare: 'हेक्टेयर',
    cropType: 'फसल का प्रकार',
    selectCrop: 'फसल चुनें...',
    wheat: 'गेहूं',
    rice: 'धान (चावल)',
    soybean: 'सोयाबीन',
    cotton: 'कपास',
    sugarcane: 'गन्ना',
    maize: 'मक्का',
    potato: 'आलू',
    mustard: 'सरसों',
    chickpea: 'चना',
    groundnut: 'मूंगफली',
    onion: 'प्याज',
    tomato: 'टमाटर',
    bajra: 'बाजरा',
    results: 'आवश्यक उर्वरक',
    totalRequired: 'कुल आवश्यकता',
    perAcre: 'प्रति एकड़',
    urea: 'यूरिया (Urea)',
    dap: 'डी.ए.पी (DAP)',
    mop: 'एम.ओ.पी (MOP)',
    organicBoosters: 'भूमि जैविक बूस्टर (सुझाए गए)',
    bijlee: 'बिजली (ह्यूमिक एसिड)',
    seaweed: 'सीवीड एक्सट्रैक्ट',
    neemoli: 'निमोली (नीम तेल)',
    silKavach: 'सिल कवच (स्प्रेडर)',
    kg: 'किलो',
    ml: 'मिली',
    liter: 'लीटर',
    save: 'सेव करें',
    share: 'शेयर',
    savedRecords: 'सेव किए गए रिकॉर्ड',
    noRecords: 'अभी तक कोई रिकॉर्ड सेव नहीं किया गया है।',
    delete: 'हटाएं',
    successSave: 'सफलतापूर्वक सेव किया गया!',
    copied: 'क्लिपबोर्ड पर कॉपी हो गया!',
  },
};

export default function App() {
  const [lang, setLang] = useState<Language>('hi');
  const [landSize, setLandSize] = useState<string>('');
  const [unit, setUnit] = useState<Unit>('acre');
  const [crop, setCrop] = useState<CropKey | ''>('');
  const [savedRecords, setSavedRecords] = useState<SavedResult[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const t = i18n[lang];

  // Load saved records on mount
  useEffect(() => {
    const records = localStorage.getItem('bhumi_records');
    if (records) {
      try {
        setSavedRecords(JSON.parse(records));
      } catch (e) {
        console.error('Failed to parse records');
      }
    }
  }, []);

  // Show toast utility
  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // Calculations
  const calculatedResult = useMemo(() => {
    if (!landSize || isNaN(Number(landSize)) || Number(landSize) <= 0 || !crop) {
      return null;
    }

    const size = Number(landSize);
    const acreage = unit === 'hectare' ? size * HECTARE_TO_ACRE : size;
    const cropData = CROPS.find((c) => c.id === crop)!;

    return {
      urea: Math.round(cropData.urea * acreage),
      dap: Math.round(cropData.dap * acreage),
      mop: Math.round(cropData.mop * acreage),
      // Organic dosage per acre based on Bhumi Growth Solutions typical applications
      bijlee: Math.round(1000 * acreage), // 1L / acre
      seaweed: Math.round(1000 * acreage), // 1L / acre
      neemoli: Math.round(1000 * acreage), // 1L / acre
      silKavach: Math.round(250 * acreage), // 250ml / acre
      cropData,
      acreage,
    };
  }, [landSize, unit, crop]);

  // Handlers
  const handleSave = () => {
    if (!calculatedResult || !crop) return;
    
    // Check if duplicate (same crop and size) exists today
    const newRecord: SavedResult = {
      id: Date.now().toString(),
      date: Date.now(),
      crop: crop,
      landSize: Number(landSize),
      unit,
      urea: calculatedResult.urea,
      dap: calculatedResult.dap,
      mop: calculatedResult.mop,
    };

    const updated = [newRecord, ...savedRecords].slice(0, 10); // Keep last 10
    setSavedRecords(updated);
    localStorage.setItem('bhumi_records', JSON.stringify(updated));
    showToast(t.successSave);
  };

  const handleShare = async () => {
    if (!calculatedResult || !crop) return;

    const cropName = t[crop as keyof typeof t];
    const text = `${t.appTitle}\n\n${t.cropType}: ${cropName}\n${t.landSize}: ${landSize} ${unit === 'acre' ? t.unitAcre : t.unitHectare}\n\n${t.results}:\n- ${t.urea}: ${calculatedResult.urea} ${t.kg}\n- ${t.dap}: ${calculatedResult.dap} ${t.kg}\n- ${t.mop}: ${calculatedResult.mop} ${t.kg}\n\n${t.organicBoosters}:\n- ${t.bijlee}: ${calculatedResult.bijlee >= 1000 ? calculatedResult.bijlee/1000 + ' ' + t.liter : calculatedResult.bijlee + ' ' + t.ml}\n- ${t.seaweed}: ${calculatedResult.seaweed >= 1000 ? calculatedResult.seaweed/1000 + ' ' + t.liter : calculatedResult.seaweed + ' ' + t.ml}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: t.appTitle,
          text: text,
        });
      } catch (e) {
        console.error('Share failed', e);
      }
    } else {
      navigator.clipboard.writeText(text);
      showToast(t.copied);
    }
  };

  const deleteRecord = (id: string) => {
    const updated = savedRecords.filter((r) => r.id !== id);
    setSavedRecords(updated);
    localStorage.setItem('bhumi_records', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen pb-20 mx-auto max-w-md bg-transparent sm:bg-white sm:shadow-xl relative overflow-hidden flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-800 text-white px-4 py-2 rounded-full shadow-lg text-sm transition-opacity">
          {toast}
        </div>
      )}

      {/* Header Container */}
      <div className="bg-white pt-10 pb-16 px-6 rounded-b-[2.5rem] shrink-0 border-b border-primary-100 shadow-sm relative z-10">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            {!logoError ? (
              <img 
                src="/logo.png" 
                alt="Bhumi Dosage Calculator" 
                className="h-16 max-w-[200px] object-contain self-start" 
                onError={() => setLogoError(true)}
              />
            ) : (
              <h1 className="text-2xl font-bold flex items-center gap-2 text-primary-700">
                <Leaf className="w-6 h-6 text-primary-500" />
                {t.appTitle}
              </h1>
            )}
            <p className="text-primary-600/80 text-sm mt-1 font-medium">{t.appSubtitle}</p>
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 transition-colors px-3 py-1.5 rounded-full text-sm font-semibold border border-primary-100"
          >
            <Languages className="w-4 h-4" />
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>
      </div>

      {/* Main Content (Scrollable) */}
      <div className="px-5 -mt-10 flex-1 overflow-y-auto no-scrollbar">
        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="space-y-5">
            {/* Land Size Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Target className="w-4 h-4 text-primary-500" />
                {t.landSize}
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  value={landSize}
                  onChange={(e) => setLandSize(e.target.value)}
                  placeholder={t.enterArea}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-lg font-medium"
                />
                <div className="flex bg-gray-100 p-1 rounded-xl shrink-0">
                  <button
                    onClick={() => setUnit('acre')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      unit === 'acre' ? 'bg-white shadow pointer-events-none text-primary-700' : 'text-gray-500'
                    }`}
                  >
                    {t.unitAcre}
                  </button>
                  <button
                    onClick={() => setUnit('hectare')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      unit === 'hectare' ? 'bg-white shadow pointer-events-none text-primary-700' : 'text-gray-500'
                    }`}
                  >
                    {t.unitHectare}
                  </button>
                </div>
              </div>
            </div>

            {/* Crop Type Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-primary-500" />
                {t.cropType}
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {CROPS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCrop(c.id)}
                    className={`px-4 py-3 rounded-xl border text-left font-medium transition-all ${
                      crop === c.id
                        ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-primary-300'
                    }`}
                  >
                    {t[c.id]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Area */}
        {calculatedResult ? (
          <div className="bg-primary-50 border border-primary-100 rounded-2xl p-5 shadow-sm mb-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h3 className="text-sm font-semibold text-primary-800 mb-4 uppercase tracking-wider">{t.results}</h3>
            
            <div className="space-y-3">
              <div className="bg-white rounded-xl p-4 flex justify-between items-center shadow-sm">
                <div>
                  <div className="font-bold text-gray-800 text-lg">{t.urea}</div>
                  <div className="text-xs text-gray-500">{calculatedResult.cropData.urea} {t.kg} {t.perAcre}</div>
                </div>
                <div className="text-xl font-black text-primary-600">
                  {calculatedResult.urea} <span className="text-sm font-medium">{t.kg}</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 flex justify-between items-center shadow-sm">
                <div>
                  <div className="font-bold text-gray-800 text-lg">{t.dap}</div>
                  <div className="text-xs text-gray-500">{calculatedResult.cropData.dap} {t.kg} {t.perAcre}</div>
                </div>
                <div className="text-xl font-black text-primary-600">
                  {calculatedResult.dap} <span className="text-sm font-medium">{t.kg}</span>
                </div>
              </div>

              {calculatedResult.mop > 0 && (
                <div className="bg-white rounded-xl p-4 flex justify-between items-center shadow-sm">
                  <div>
                    <div className="font-bold text-gray-800 text-lg">{t.mop}</div>
                    <div className="text-xs text-gray-500">{calculatedResult.cropData.mop} {t.kg} {t.perAcre}</div>
                  </div>
                  <div className="text-xl font-black text-primary-600">
                    {calculatedResult.mop} <span className="text-sm font-medium">{t.kg}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Organic Products Section */}
            <div className="mt-6 border-t border-primary-200 pt-5">
              <h4 className="text-sm font-semibold text-primary-800 mb-3 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-primary-600" />
                {t.organicBoosters}
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <a href="https://bhumigrowthsolutions.com/product/bijlee-humic-acid-fulvic-acid-starting-%e2%82%b970-litre/" target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-3 border border-primary-100 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-primary-300 transition-all group">
                  <div className="flex justify-between items-start gap-1">
                    <div className="text-sm font-bold text-gray-800 leading-tight group-hover:text-primary-700 transition-colors">{t.bijlee}</div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 shrink-0" />
                  </div>
                  <div className="mt-2 text-lg font-black text-primary-600">
                    {calculatedResult.bijlee >= 1000 ? calculatedResult.bijlee / 1000 : calculatedResult.bijlee} 
                    <span className="text-xs font-medium ml-1">{calculatedResult.bijlee >= 1000 ? t.liter : t.ml}</span>
                  </div>
                </a>
                <a href="https://bhumigrowthsolutions.com/product/seaweed-extract-liquid-fertilizer-100-natural-bio-stimulant/" target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-3 border border-primary-100 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-primary-300 transition-all group">
                  <div className="flex justify-between items-start gap-1">
                    <div className="text-sm font-bold text-gray-800 leading-tight group-hover:text-primary-700 transition-colors">{t.seaweed}</div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 shrink-0" />
                  </div>
                  <div className="mt-2 text-lg font-black text-primary-600">
                    {calculatedResult.seaweed >= 1000 ? calculatedResult.seaweed / 1000 : calculatedResult.seaweed} 
                    <span className="text-xs font-medium ml-1">{calculatedResult.seaweed >= 1000 ? t.liter : t.ml}</span>
                  </div>
                </a>
                <a href="https://bhumigrowthsolutions.com/product/neemoli-15-premium-neem-oil-bio-insecticide/" target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-3 border border-primary-100 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-primary-300 transition-all group">
                  <div className="flex justify-between items-start gap-1">
                    <div className="text-sm font-bold text-gray-800 leading-tight group-hover:text-primary-700 transition-colors">{t.neemoli}</div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 shrink-0" />
                  </div>
                  <div className="mt-2 text-lg font-black text-primary-600">
                    {calculatedResult.neemoli >= 1000 ? calculatedResult.neemoli / 1000 : calculatedResult.neemoli} 
                    <span className="text-xs font-medium ml-1">{calculatedResult.neemoli >= 1000 ? t.liter : t.ml}</span>
                  </div>
                </a>
                <a href="https://bhumigrowthsolutions.com/product/silicon-spreader-activator-penetrator-sil-kavach/" target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-3 border border-primary-100 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-primary-300 transition-all group">
                  <div className="flex justify-between items-start gap-1">
                    <div className="text-sm font-bold text-gray-800 leading-tight group-hover:text-primary-700 transition-colors">{t.silKavach}</div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary-500 shrink-0" />
                  </div>
                  <div className="mt-2 text-lg font-black text-primary-600">
                    {calculatedResult.silKavach >= 1000 ? calculatedResult.silKavach / 1000 : calculatedResult.silKavach} 
                    <span className="text-xs font-medium ml-1">{calculatedResult.silKavach >= 1000 ? t.liter : t.ml}</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-5">
              <button 
                onClick={handleSave}
                className="flex-1 bg-white border border-primary-200 text-primary-700 py-3 rounded-xl font-semibold flex justify-center items-center gap-2 hover:bg-primary-100 transition-colors active:scale-95"
              >
                <Save className="w-5 h-5" />
                {t.save}
              </button>
              <button 
                onClick={handleShare}
                className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/30 active:scale-95"
              >
                <Share2 className="w-5 h-5" />
                {t.share}
              </button>
            </div>
          </div>
        ) : (
           <div className="bg-gray-50 border border-gray-200 border-dashed rounded-2xl p-8 mb-6 text-center text-gray-500 flex flex-col items-center">
             <Target className="w-8 h-8 mb-2 text-gray-400 opacity-50" />
             <p>{t.enterArea}</p>
           </div>
        )}

        {/* History / Saved Records */}
        {savedRecords.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3 px-1">{t.savedRecords}</h3>
            <div className="space-y-3">
              {savedRecords.map(record => (
                <div key={record.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between group">
                  <div>
                    <div className="font-semibold text-gray-800 gap-2 flex items-center">
                      {t[record.crop]}
                      <span className="text-xs font-normal bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {new Date(record.date).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {record.landSize} {record.unit === 'acre' ? t.unitAcre : t.unitHectare} • {t.urea}: {record.urea}{t.kg}, {t.dap}: {record.dap}{t.kg}
                    </div>
                  </div>
                  <button 
                   onClick={() => deleteRecord(record.id)}
                   className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

