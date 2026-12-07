/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PhoneBrand } from './data/iphones';
import { ALL_PHONE_MODELS, BRAND_META, getBrandForModel } from './data/allPhones';
import { CameraPresetId, Iphone3DStage } from './components/Iphone3DStage';
import { StudioControlDock } from './components/StudioControlDock';
import { SpecsView } from './components/SpecsView';
import { TimelineCompareView } from './components/TimelineCompareView';
import { OsSimulatorView } from './components/OsSimulatorView';
import { getModelById } from './utils/iphoneDataHelpers';

type AppTab = 'studio' | 'specs' | 'timeline' | 'simulator';

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'studio', label: '3D Studio' },
  { id: 'specs', label: 'Specifications' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'simulator', label: 'OS Simulator' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [selectedModelId, setSelectedModelId] = useState<string>('iphone-18-pro');
  const [lastModelByBrand, setLastModelByBrand] = useState<Record<PhoneBrand, string>>({
    apple: BRAND_META.apple.defaultModelId,
    google: BRAND_META.google.defaultModelId,
    nothing: BRAND_META.nothing.defaultModelId,
    samsung: BRAND_META.samsung.defaultModelId,
  });
  const [finishByModel, setFinishByModel] = useState<Record<string, string>>({});
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [cameraNonce, setCameraNonce] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [glyphsActive, setGlyphsActive] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<[string, string, string]>([
    'iphone-18-pro',
    'pixel-10-pro',
    'galaxy-s26-ultra',
  ]);

  const selectedModel = useMemo(() => getModelById(selectedModelId), [selectedModelId]);
  const activeBrand = useMemo(() => getBrandForModel(selectedModel), [selectedModel]);

  const selectedFinish = useMemo(() => {
    const savedId = finishByModel[selectedModel.id];
    return selectedModel.finishes.find((f) => f.id === savedId) ?? selectedModel.finishes[0];
  }, [selectedModel, finishByModel]);

  const handleSelectModel = (id: string) => {
    const nextModel = getModelById(id);
    const nextBrand = getBrandForModel(nextModel);
    setSelectedModelId(nextModel.id);
    setLastModelByBrand((prev) => ({ ...prev, [nextBrand]: nextModel.id }));
  };

  const handleSelectBrand = (brand: PhoneBrand) => {
    const targetId = lastModelByBrand[brand] ?? BRAND_META[brand].defaultModelId;
    setSelectedModelId(targetId);
  };

  const handleSelectFinish = (finishId: string) => {
    setFinishByModel((prev) => ({ ...prev, [selectedModel.id]: finishId }));
  };

  const handleSelectCamera = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraNonce((n) => n + 1);
  };

  // Keyboard shortcut 'H' to toggle Zen/Cinema mode in 3D Studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'studio') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  const openModelInStudio = (id: string) => {
    handleSelectModel(id);
    setActiveTab('studio');
    setMobileMenuOpen(false);
  };

  const openModelInSimulator = (id: string) => {
    handleSelectModel(id);
    setActiveTab('simulator');
    setMobileMenuOpen(false);
  };

  return (
    <div
      data-active-tab={activeTab}
      data-selected-brand={activeBrand}
      data-selected-model={selectedModel.id}
      className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#111318]"
    >
      {/* Top Bar Contract: 3 zones (Brand wordmark — 4 concise single-line nav links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E4E6EB] px-4 sm:px-6 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('studio');
            setMobileMenuOpen(false);
          }}
          className="text-base font-bold tracking-tight text-[#111318] whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Phone Archive
        </button>

        {/* Zone 2: 4 Clean Single-Line Text Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#111318] border-[#0066CC]'
                    : 'text-[#5A6070] border-transparent hover:text-[#111318]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('simulator');
              setMobileMenuOpen(false);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0066CC] rounded-lg hover:bg-[#0055B3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {BRAND_META[activeBrand].unlockCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-[#111318] hover:bg-[#F1F3F6] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-b border-[#E4E6EB] px-4 py-3 flex flex-wrap gap-2 z-30"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer ${
                  active ? 'bg-[#111318] text-white' : 'bg-[#F4F5F7] text-[#4A5060]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative">
        {activeTab === 'studio' && (
          <div className="relative w-full h-[calc(100vh-3.5rem)] overflow-hidden">
            {/* Full-viewport 3D Interactive Stage */}
            <Iphone3DStage
              model={selectedModel}
              finish={selectedFinish}
              cameraPreset={cameraPreset}
              cameraNonce={cameraNonce}
              autoRotate={autoRotate}
              glyphsActive={glyphsActive}
            />

            {/* Top-Left Minimal Typographic Spec Header (Unboxed, Zero Pills, Non-Blocking) */}
            <div className="pointer-events-none fixed top-18 left-5 sm:left-7 z-10 max-w-md space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6070]">
                {BRAND_META[activeBrand].name} · {BRAND_META[activeBrand].lineupName}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
                {selectedModel.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums text-[#5A6070]">
                <span>{selectedModel.year}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedModel.display.sizeInches}" Display</span>
                <span aria-hidden="true">·</span>
                <span>{selectedModel.silicon.chip}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedModel.os.osVersion}</span>
              </div>
              <p className="hidden sm:block text-xs text-[#6B7280] pt-0.5">
                Drag to orbit 360° · Scroll to zoom · {ALL_PHONE_MODELS.length} flagships across 4 brands
              </p>
            </div>

            {/* Unified Collapsible Bottom Control Dock */}
            <StudioControlDock
              model={selectedModel}
              finish={selectedFinish}
              cameraPreset={cameraPreset}
              autoRotate={autoRotate}
              glyphsActive={glyphsActive}
              collapsed={dockCollapsed}
              onToggleCollapse={() => setDockCollapsed((c) => !c)}
              onSelectBrand={handleSelectBrand}
              onSelectModel={handleSelectModel}
              onSelectFinish={handleSelectFinish}
              onSelectCamera={handleSelectCamera}
              onToggleAutoRotate={() => setAutoRotate((r) => !r)}
              onToggleGlyphs={() => setGlyphsActive((g) => !g)}
              onOpenSpecs={() => setActiveTab('specs')}
              onUnlockOs={() => setActiveTab('simulator')}
            />
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="flex-1 overflow-y-auto">
            <SpecsView
              model={selectedModel}
              finish={selectedFinish}
              onSelectBrand={handleSelectBrand}
              onSelectModel={handleSelectModel}
              onSelectFinish={handleSelectFinish}
              onOpen3D={() => setActiveTab('studio')}
              onOpenSimulator={() => setActiveTab('simulator')}
            />
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="flex-1 overflow-y-auto">
            <TimelineCompareView
              selectedModelId={selectedModel.id}
              compareIds={compareIds}
              onChangeCompareIds={setCompareIds}
              onInspectModel={openModelInStudio}
              onUnlockModel={openModelInSimulator}
            />
          </div>
        )}

        {activeTab === 'simulator' && (
          <div className="flex-1 overflow-y-auto">
            <OsSimulatorView
              model={selectedModel}
              finish={selectedFinish}
              glyphsActive={glyphsActive}
              onToggleGlyphs={() => setGlyphsActive((g) => !g)}
              onSelectBrand={handleSelectBrand}
              onSelectModel={handleSelectModel}
              onSelectFinish={handleSelectFinish}
              onOpen3D={() => setActiveTab('studio')}
            />
          </div>
        )}
      </main>
    </div>
  );
}
