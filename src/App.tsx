import { useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  RotateCw,
  Sun,
  Trees,
  Trophy,
  X,
} from 'lucide-react';
import SchoolMapCanvas from './components/SchoolMapCanvas';
import StreetViewModal from './components/StreetViewModal';
import { CAMPUS_LOCATIONS, type LocationCategory } from './data/campusData';

type FilterType = 'all' | LocationCategory;

const FILTER_TABS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'building', label: 'อาคารเรียน' },
  { key: 'facility', label: 'สถานที่' },
  { key: 'sport', label: 'สนามกีฬา' },
];

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetSeq, setResetSeq] = useState(0);
  const [isNight, setIsNight] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [streetViewLocationId, setStreetViewLocationId] = useState<string | null>(null);

  const filteredLocations = useMemo(() => {
    if (filter === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((loc) => loc.category === filter);
  }, [filter]);

  const selectedLocation = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const streetViewLocation = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === streetViewLocationId && l.streetViewImage) ?? null,
    [streetViewLocationId]
  );

  const handleSelectLocation = (id: string | null) => {
    setSelectedId(id);
    setResetSeq((s) => s + 1);
    const loc = id ? CAMPUS_LOCATIONS.find((l) => l.id === id) : null;
    setStreetViewLocationId(loc?.streetViewImage ? loc.id : null);
  };

  const handleResetOverview = () => {
    setSelectedId(null);
    setStreetViewLocationId(null);
    setResetSeq((s) => s + 1);
  };

  const panelSurface = isNight
    ? 'bg-[#1f1636]/95 text-pink-50 border-pink-400/25 shadow-xl'
    : 'bg-white/95 text-pink-950 border-pink-200 shadow-lg';

  const getCategoryIcon = (cat: LocationCategory) => {
    if (cat === 'building') return <Building2 className="w-3.5 h-3.5 shrink-0" />;
    if (cat === 'sport') return <Trophy className="w-3.5 h-3.5 shrink-0" />;
    return <Trees className="w-3.5 h-3.5 shrink-0" />;
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-pink-50">
      {/* Full-viewport 3D Interactive Map */}
      <SchoolMapCanvas
        selectedId={selectedId}
        resetSeq={resetSeq}
        isNight={isNight}
        showLabels={showLabels}
        autoRotate={autoRotate}
        onSelectLocation={handleSelectLocation}
      />

      {/* Top Header Bar */}
      <header className="pointer-events-none fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-4">
        <div
          className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-colors ${panelSurface}`}
        >
          <div className="w-9 h-9 rounded-xl bg-pink-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold leading-tight truncate">
              โรงเรียนสารสาสน์สุขสวัสดิ์
            </h1>
            <p
              className={`text-xs leading-tight truncate ${
                isNight ? 'text-pink-300' : 'text-pink-600'
              }`}
            >
              Sarasas Suksawad School
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetOverview}
          className={`pointer-events-auto flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-pink-500 ${
            selectedId === null
              ? 'bg-pink-500 text-white border-pink-400 shadow-sm'
              : isNight
                ? 'bg-[#1f1636]/95 text-pink-100 border-pink-400/30 hover:bg-pink-600 hover:text-white'
                : 'bg-white/95 text-pink-900 border-pink-200 hover:bg-pink-50'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          <span>ภาพรวมทั้งโรงเรียน</span>
        </button>
      </header>

      {/* Left Menu: Select Building / Campus Zone */}
      <aside className="fixed top-20 left-3 z-30 flex items-start gap-1.5 pointer-events-none">
        {leftOpen ? (
          <div
            className={`pointer-events-auto w-56 sm:w-64 max-h-[calc(100vh-110px)] flex flex-col rounded-2xl border transition-colors ${panelSurface}`}
          >
            <div
              className={`flex items-center justify-between px-3.5 py-2.5 border-b ${
                isNight ? 'border-pink-400/20' : 'border-pink-100'
              }`}
            >
              <span className="text-sm font-semibold">สถานที่และอาคาร</span>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="ซ่อนเมนูด้านซ้าย"
                className={`p-1 rounded-lg transition-colors ${
                  isNight ? 'hover:bg-pink-500/20 text-pink-200' : 'hover:bg-pink-100 text-pink-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Category Tabs */}
            <div
              className={`grid grid-cols-4 gap-1 p-1.5 mx-2.5 mt-2 rounded-xl ${
                isNight ? 'bg-pink-950/60' : 'bg-pink-50'
              }`}
            >
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`py-1 px-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-pink-500 text-white shadow-xs'
                        : isNight
                          ? 'text-pink-200 hover:text-white'
                          : 'text-pink-700 hover:text-pink-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Location List */}
            <nav className="campus-scroll overflow-y-auto p-2 space-y-1">
              {filteredLocations.map((loc) => {
                const isSelected = selectedId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectLocation(loc.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs sm:text-sm transition-colors ${
                      isSelected
                        ? 'bg-pink-500 text-white font-medium shadow-xs'
                        : isNight
                          ? 'text-pink-100 hover:bg-pink-500/20'
                          : 'text-pink-950 hover:bg-pink-50'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: isSelected ? '#ffffff' : loc.accentHex }}
                    />
                    <span className="flex-1 truncate">{loc.shortName}</span>
                    {loc.streetViewImage && (
                      <Camera
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-white' : 'text-pink-500'
                        }`}
                        aria-label="มีมุมมอง Street View"
                      />
                    )}
                    <span className={isSelected ? 'text-white/90' : 'opacity-60'}>
                      {getCategoryIcon(loc.category)}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            className={`pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${panelSurface}`}
          >
            <Building2 className="w-4 h-4 text-pink-500" />
            <span>รายชื่ออาคาร</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </aside>

      {/* Right Menu: Day / Night Time Switch & View Options */}
      <aside className="fixed top-20 right-3 z-30 flex items-start gap-1.5 pointer-events-none">
        {rightOpen ? (
          <div
            className={`pointer-events-auto w-52 sm:w-56 rounded-2xl border p-3 space-y-3 transition-colors ${panelSurface}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">ตั้งค่าเวลาและมุมมอง</span>
              <button
                type="button"
                onClick={() => setRightOpen(false)}
                aria-label="ซ่อนเมนูด้านขวา"
                className={`p-1 rounded-lg transition-colors ${
                  isNight ? 'hover:bg-pink-500/20 text-pink-200' : 'hover:bg-pink-100 text-pink-700'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Day / Night Segmented Switch */}
            <div>
              <div
                className={`text-[11px] font-medium mb-1.5 ${
                  isNight ? 'text-pink-300' : 'text-pink-700'
                }`}
              >
                ช่วงเวลา (Day / Night)
              </div>
              <div
                className={`grid grid-cols-2 gap-1 p-1 rounded-xl ${
                  isNight ? 'bg-pink-950/70' : 'bg-pink-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsNight(false)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    !isNight
                      ? 'bg-pink-500 text-white shadow-xs'
                      : 'text-pink-200 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>กลางวัน</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsNight(true)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    isNight
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-pink-700 hover:text-pink-950'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>กลางคืน</span>
                </button>
              </div>
            </div>

            {/* Map Controls */}
            <div className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  showLabels
                    ? isNight
                      ? 'bg-pink-500/25 border-pink-400/50 text-pink-100'
                      : 'bg-pink-50 border-pink-200 text-pink-900'
                    : isNight
                      ? 'bg-transparent border-pink-400/20 text-pink-300'
                      : 'bg-white border-pink-100 text-pink-600'
                }`}
              >
                <span className="flex items-center gap-2">
                  {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>ป้ายชื่ออาคาร</span>
                </span>
                <span>{showLabels ? 'เปิด' : 'ปิด'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  autoRotate
                    ? isNight
                      ? 'bg-pink-500/25 border-pink-400/50 text-pink-100'
                      : 'bg-pink-50 border-pink-200 text-pink-900'
                    : isNight
                      ? 'bg-transparent border-pink-400/20 text-pink-300'
                      : 'bg-white border-pink-100 text-pink-600'
                }`}
              >
                <span className="flex items-center gap-2">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>หมุนรอบอัตโนมัติ</span>
                </span>
                <span>{autoRotate ? 'เปิด' : 'ปิด'}</span>
              </button>
            </div>

            <div
              className={`text-[11px] leading-relaxed pt-1 border-t ${
                isNight ? 'border-pink-400/20 text-pink-200/80' : 'border-pink-100 text-pink-700/80'
              }`}
            >
              ลากเมาส์หมุน 360° · เลื่อนลูกกลิ้งซูมเข้า-ออก · คลิกขวาเลื่อนมุมมอง · คลิกป้ายชื่อเพื่อซูมดูอาคาร
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            className={`pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${panelSurface}`}
          >
            <ChevronLeft className="w-4 h-4" />
            {isNight ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-pink-500" />
            )}
            <span>กลางวัน / กลางคืน</span>
          </button>
        )}
      </aside>

      {/* Bottom Selected Building Info Card */}
      {selectedLocation && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(460px,92vw)]">
          <div
            className={`pointer-events-auto rounded-2xl border p-4 transition-colors ${panelSurface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-xs shrink-0"
                    style={{ backgroundColor: selectedLocation.accentHex }}
                  />
                  <h2 className="text-base font-semibold truncate">{selectedLocation.name}</h2>
                </div>
                <p
                  className={`text-xs mt-0.5 ${
                    isNight ? 'text-pink-300' : 'text-pink-600'
                  }`}
                >
                  {selectedLocation.englishName}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetOverview}
                aria-label="ปิดรายละเอียดอาคาร"
                className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                  isNight ? 'hover:bg-pink-500/20 text-pink-200' : 'hover:bg-pink-100 text-pink-700'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedLocation.streetViewImage && (
              <div className="mt-3 pt-2.5 border-t border-pink-200/50 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStreetViewLocationId(selectedLocation.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs sm:text-sm font-medium transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-pink-500"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>เปิดมุมมอง Street View</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Panoramic Street View Modal */}
      {streetViewLocation?.streetViewImage && (
        <StreetViewModal
          title={streetViewLocation.name}
          subtitle={streetViewLocation.englishName}
          imageUrl={streetViewLocation.streetViewImage}
          isNight={isNight}
          onClose={() => setStreetViewLocationId(null)}
        />
      )}
    </div>
  );
}
