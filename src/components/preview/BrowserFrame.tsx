import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import {
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
} from 'lucide-react';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

interface BrowserFrameProps {
  domain: string;
  path: string;
  viewport: ViewportMode;
  onViewportChange: (mode: ViewportMode) => void;
  onReload: () => void;
  children: ReactNode;
  headerRight?: ReactNode;
  overlay?: ReactNode;
  frameTone?: 'light' | 'dark';
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

export function BrowserFrame({
  domain,
  path,
  viewport,
  onViewportChange,
  onReload,
  children,
  headerRight,
  overlay,
  frameTone = 'light',
  scrollContainerRef,
}: BrowserFrameProps) {
  const darkChrome = frameTone === 'dark';
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen]);

  const handleReload = () => {
    setReloading(true);
    onReload();
    window.setTimeout(() => setReloading(false), 380);
  };

  const widthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const frameBody = (
    <div
      className={`flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 bg-stone-900/95 p-3 sm:p-5' : 'space-y-3'
      }`}
    >
      {/* Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 px-1 ${
          isFullscreen ? 'text-white pb-2' : 'text-slate-600'
        }`}
      >
        <div className="flex items-center gap-2 flex-wrap">{headerRight}</div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Viewport Switcher */}
          <div
            className={`inline-flex items-center rounded-lg border p-0.5 ${
              isFullscreen
                ? 'border-stone-700 bg-stone-800'
                : darkChrome
                ? 'border-white/12 bg-white/[0.05]'
                : 'border-slate-200 bg-white shadow-xs'
            }`}
          >
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map(({ id, icon: Icon, label }) => {
              const active = viewport === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onViewportChange(id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                    active
                      ? isFullscreen
                        ? 'bg-stone-100 text-stone-900 shadow-xs'
                        : darkChrome
                        ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/40'
                        : 'bg-slate-900 text-white shadow-xs'
                      : isFullscreen
                      ? 'text-stone-300 hover:text-white'
                      : darkChrome
                      ? 'text-slate-400 hover:text-white border border-transparent'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={`${label} preview`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
              isFullscreen
                ? 'border-stone-600 bg-stone-800 hover:bg-stone-700 text-white'
                : darkChrome
                ? 'border-emerald-400/35 bg-emerald-500/12 hover:bg-emerald-500/25 text-emerald-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs'
            }`}
            title={isFullscreen ? 'Exit full-screen (Esc)' : 'Open full-screen preview'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit Full-Screen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Full-Screen Preview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Browser Shell Container */}
      <div
        className={`flex justify-center flex-1 ${
          isFullscreen
            ? 'overflow-hidden'
            : darkChrome
            ? 'rounded-2xl bg-white/[0.03] border border-white/10 p-2 sm:p-4 backdrop-blur-xl'
            : 'rounded-2xl bg-stone-200/70 border border-stone-300/70 p-2 sm:p-4'
        }`}
      >
        <div
          className={`w-full ${widthClass} transition-all duration-300 flex flex-col rounded-xl border border-stone-300 bg-white shadow-2xl overflow-hidden ${
            isFullscreen ? 'h-full' : ''
          }`}
        >
          {/* Realistic Browser Chrome */}
          <div className="h-10 bg-[#ECEAE4] border-b border-stone-300/80 px-3 flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E] border border-[#D89E24]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#28C840] border border-[#1AAB29]" />
            </div>

            <button
              type="button"
              onClick={handleReload}
              title="Reload preview"
              className="text-stone-500 hover:text-stone-800 p-1 rounded hover:bg-stone-300/50 transition-colors cursor-pointer shrink-0"
            >
              <RotateCw className={`w-3.5 h-3.5 ${reloading ? 'animate-spin' : ''}`} />
            </button>

            <div className="flex-1 min-w-0 h-6.5 rounded-md bg-white/95 border border-stone-300/80 px-2.5 flex items-center gap-1.5 text-[11px] font-mono text-stone-600 shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)]">
              <Lock className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">
                <span className="text-stone-400">https://</span>
                <span className="font-semibold text-stone-800">{domain}</span>
                <span className="text-stone-500">{path}</span>
              </span>
            </div>

            <span className="hidden md:inline-flex items-center rounded bg-stone-300/50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-stone-600 shrink-0">
              Live Preview
            </span>
          </div>

          {/* Scrollable Mini-Website Viewport */}
          <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden bg-white">
            <div
              ref={scrollContainerRef}
              className={`flex-1 overflow-y-auto overflow-x-hidden relative transition-opacity duration-200 ${
                reloading ? 'opacity-40' : 'opacity-100'
              } ${isFullscreen ? '' : 'max-h-[760px]'}`}
            >
              {children}
            </div>
            {overlay}
          </div>
        </div>
      </div>
    </div>
  );

  return frameBody;
}
