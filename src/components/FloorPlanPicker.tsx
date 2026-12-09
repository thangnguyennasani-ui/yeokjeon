import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Plus, Minus, RotateCcw, Sparkles, AlertTriangle, X, Users } from 'lucide-react';
import { FloorConfig, TableSpot } from '../data/defaultContent';
import { Language, TranslationSchema } from '../i18n/translations';
import { findSuggestedTables } from '../utils/bookingHelpers';

interface FloorPlanPickerProps {
  floors: FloorConfig[];
  activeFloor: 1 | 2;
  onFloorChange: (floor: 1 | 2) => void;
  selectedIdsByFloor: Record<1 | 2, string[]>;
  onToggleTable: (floor: 1 | 2, table: TableSpot) => void;
  onApplySuggested: (floor: 1 | 2, tableIds: string[]) => void;
  onRemoveTable: (floor: 1 | 2, tableId: string) => void;
  bookedTableIds: string[];
  guests: number;
  maxTables: number;
  loadingAvailability?: boolean;
  language: Language;
  copy: TranslationSchema['bookingPage'];
  compact?: boolean;
  readOnly?: boolean;
}

export const FloorPlanPicker: React.FC<FloorPlanPickerProps> = ({
  floors,
  activeFloor,
  onFloorChange,
  selectedIdsByFloor,
  onToggleTable,
  onApplySuggested,
  onRemoveTable,
  bookedTableIds,
  guests,
  maxTables,
  loadingAvailability = false,
  language,
  copy,
  compact = false,
  readOnly = false,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const tableBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [rippleId, setRippleId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [noSuggestionHint, setNoSuggestionHint] = useState(false);
  const [naturalRatios, setNaturalRatios] = useState<Record<string, string>>({});

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    moved: false,
  });

  const pinchRef = useRef<{
    pointers: Map<number, { x: number; y: number }>;
    startDist: number;
    startZoom: number;
  }>({
    pointers: new Map(),
    startDist: 0,
    startZoom: 1,
  });

  const currentFloor = useMemo(
    () => floors.find((f) => f.id === activeFloor) || floors[0],
    [floors, activeFloor]
  );

  const activeTables = useMemo(
    () => (currentFloor?.tables || []).filter((t) => t.active),
    [currentFloor]
  );

  const bookedSet = useMemo(() => new Set(bookedTableIds), [bookedTableIds]);
  const selectedIds = selectedIdsByFloor[activeFloor] || [];
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const { recommendedIds, highlightIds } = useMemo(
    () => findSuggestedTables(activeTables, bookedSet, guests, maxTables),
    [activeTables, bookedSet, guests, maxTables]
  );
  const highlightSet = useMemo(() => new Set(highlightIds), [highlightIds]);

  const selectedTables = useMemo(
    () =>
      selectedIds
        .map((id) => activeTables.find((t) => t.id === id))
        .filter((t): t is TableSpot => Boolean(t))
        .sort((a, b) => a.number - b.number),
    [selectedIds, activeTables]
  );

  const totalSelectedSeats = selectedTables.reduce((sum, t) => sum + (t.seats || 0), 0);

  // Trigger reveal on mount / floor switch
  useEffect(() => {
    setRevealed(false);
    const t = setTimeout(() => setRevealed(true), 60);
    return () => clearTimeout(t);
  }, [activeFloor]);

  // Reset zoom when switching floors
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeFloor]);

  const clampPan = (nx: number, ny: number, z: number) => {
    const el = viewportRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * el.clientWidth) / 2;
    const maxY = ((z - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  // Non-passive wheel zoom inside map viewport (data-lenis-prevent also prevents Lenis scroll hijack)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      setZoom((prevZoom) => {
        const nextZoom = Math.max(1, Math.min(3, Number((prevZoom + delta).toFixed(2))));
        if (nextZoom <= 1) {
          setPan({ x: 0, y: 0 });
        } else {
          setPan((prevPan) => clampPan(prevPan.x, prevPan.y, nextZoom));
        }
        return nextZoom;
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Pointer pan + pinch-to-zoom with 6px tap-vs-drag threshold
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pinchRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinchRef.current.pointers.size === 2) {
      const pts = Array.from(pinchRef.current.pointers.values()) as { x: number; y: number }[];
      pinchRef.current.startDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchRef.current.startZoom = zoom;
      dragStateRef.current.active = false;
      setIsPanning(false);
      return;
    }

    // Do not start drag on corner zoom controls
    if ((e.target as HTMLElement).closest('[data-zoom-control]')) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pinchRef.current.pointers.has(e.pointerId)) {
      pinchRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pinchRef.current.pointers.size === 2 && pinchRef.current.startDist > 10) {
      const pts = Array.from(pinchRef.current.pointers.values()) as { x: number; y: number }[];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const nextZ = Math.max(
        1,
        Math.min(3, Number((pinchRef.current.startZoom * (dist / pinchRef.current.startDist)).toFixed(2)))
      );
      setZoom(nextZ);
      setPan((p) => clampPan(p.x, p.y, nextZ));
      return;
    }

    const ds = dragStateRef.current;
    if (!ds.active || ds.pointerId !== e.pointerId) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (!ds.moved && Math.hypot(dx, dy) >= 6) {
      ds.moved = true;
      setIsPanning(true);
    }
    if (ds.moved && zoom > 1) {
      setPan(clampPan(ds.origPanX + dx, ds.origPanY + dy, zoom));
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pinchRef.current.pointers.delete(e.pointerId);
    if (dragStateRef.current.pointerId === e.pointerId) {
      const wasDragged = dragStateRef.current.moved;
      dragStateRef.current.active = false;
      setIsPanning(false);
      // Clear moved after microtask so click handler knows if pointer dragged
      if (wasDragged) {
        setTimeout(() => {
          dragStateRef.current.moved = false;
        }, 30);
      } else {
        dragStateRef.current.moved = false;
      }
    }
  };

  const handleTableClick = (t: TableSpot) => {
    if (readOnly || dragStateRef.current.moved) return;
    if (bookedSet.has(t.id)) return;
    setRippleId(t.id);
    setTimeout(() => setRippleId((cur) => (cur === t.id ? null : cur)), 520);
    onToggleTable(activeFloor, t);
  };

  // Arrow-key nearest neighbor table navigation
  const handleTableKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: TableSpot) => {
    const dirMap: Record<string, { dx: number; dy: number }> = {
      ArrowRight: { dx: 1, dy: 0 },
      ArrowLeft: { dx: -1, dy: 0 },
      ArrowDown: { dx: 0, dy: 1 },
      ArrowUp: { dx: 0, dy: -1 },
    };
    const dir = dirMap[e.key];
    if (!dir) return;

    e.preventDefault();
    let best: TableSpot | null = null;
    let bestScore = Infinity;

    for (const candidate of activeTables) {
      if (candidate.id === current.id) continue;
      const vx = candidate.cx - current.cx;
      const vy = candidate.cy - current.cy;
      const dot = vx * dir.dx + vy * dir.dy;
      if (dot <= 0.5) continue;
      const perp = Math.abs(vx * dir.dy - vy * dir.dx);
      const score = dot + perp * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }

    if (best) {
      tableBtnRefs.current.get(best.id)?.focus();
    }
  };

  const handleSuggestClick = () => {
    if (readOnly) return;
    if (recommendedIds.length === 0) {
      setNoSuggestionHint(true);
      setTimeout(() => setNoSuggestionHint(false), 3000);
      return;
    }
    setNoSuggestionHint(false);
    onApplySuggested(activeFloor, recommendedIds);
  };

  const getZoneDisplay = (t: TableSpot): string => {
    if (t.zoneLabel && t.zoneLabel[language]) return t.zoneLabel[language];
    return t.zone || '';
  };

  const ratioKey = currentFloor ? `${currentFloor.id}:${currentFloor.image}` : '';
  const aspectRatio =
    (ratioKey && naturalRatios[ratioKey]) ||
    currentFloor?.aspectRatio ||
    (currentFloor?.id === 1 ? '1984 / 1252' : '2300 / 1408');

  return (
    <div className="space-y-3.5 select-none">
      {/* Floor Toggle Header + Smart Suggest CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          className="inline-flex items-center bg-[#141414] border border-white/12 rounded-[8px] p-1 gap-1"
          role="tablist"
          aria-label={copy.floorLabel}
        >
          {floors.map((f) => {
            const isActive = f.id === activeFloor;
            const activeCount = f.tables.filter((t) => t.active).length;
            const selectedOnFloorCount = (selectedIdsByFloor[f.id] || []).length;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFloorChange(f.id)}
                className={`relative px-3.5 py-2 rounded-[6px] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isActive ? 'text-white' : 'text-[#A0A0A0] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={compact ? 'compact-floor-pill' : 'booking-floor-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#E60012] rounded-[6px] shadow-[0_4px_14px_rgba(230,0,18,0.4)]"
                  />
                )}
                <span className="relative z-10">{f.label[language] || f.label.VN}</span>
                <span
                  className={`relative z-10 text-[10px] font-semibold tabular-nums ${
                    isActive ? 'text-white/90' : 'text-[#7A7A7A]'
                  }`}
                >
                  · {activeCount} {copy.tablesCountUnit}
                </span>
                {selectedOnFloorCount > 0 && (
                  <span
                    className={`relative z-10 ml-0.5 px-1.5 py-0.5 rounded-[4px] text-[10px] font-black tabular-nums ${
                      isActive ? 'bg-black/30 text-white' : 'bg-[#E60012]/20 text-[#FF6B77]'
                    }`}
                  >
                    {selectedOnFloorCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={handleSuggestClick}
            className="inline-flex items-center gap-1.5 bg-[#1B1213] hover:bg-[#291517] border border-[#E60012]/50 hover:border-[#E60012] text-[#FF8892] hover:text-white text-xs font-bold px-3.5 py-2 rounded-[6px] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E60012]" />
            <span>{copy.map.suggestBtn}</span>
          </button>
        )}
      </div>

      {noSuggestionHint && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-[6px] px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span>{copy.errors.noSuggestion}</span>
        </div>
      )}

      {/* Interactive Zoomable & Pannable Floor Plan Canvas */}
      <div
        ref={viewportRef}
        data-lenis-prevent
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        style={{ aspectRatio, touchAction: zoom > 1 ? 'none' : 'pan-y' }}
        className={`relative w-full overflow-hidden rounded-[12px] bg-[#0F0F0F] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.65)] ${
          zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        {/* Inner Transformed Layer (Image + Table Badges) */}
        <div
          className="relative w-full h-full origin-center transition-transform duration-150 ease-out"
          style={{
            aspectRatio,
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          {/* Cross-fading Floor Plan Image with Clip-Path Reveal */}
          <AnimatePresence mode="wait">
            <motion.img
              key={`${currentFloor?.id}-${currentFloor?.image}`}
              src={currentFloor?.image}
              alt={`${currentFloor?.label[language] || 'Floor Plan'} - Yeokjeon Halmaek`}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0 && currentFloor) {
                  const key = `${currentFloor.id}:${currentFloor.image}`;
                  const ratio = `${img.naturalWidth} / ${img.naturalHeight}`;
                  setNaturalRatios((prev) =>
                    prev[key] === ratio ? prev : { ...prev, [key]: ratio }
                  );
                }
              }}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                clipPath: revealed ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 4% 0%)',
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              draggable={false}
              className="block w-full h-full object-fill pointer-events-none select-none"
            />
          </AnimatePresence>

          {/* Loading Availability Shimmer */}
          {loadingAvailability && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse z-20"
            />
          )}

          {/* Table Spot Overlay Container */}
          <div className="absolute inset-0">
            {activeTables.map((t, idx) => {
              const isBooked = bookedSet.has(t.id);
              const isSelected = selectedSet.has(t.id);
              const isTooSmall = !isBooked && !isSelected && t.seats < guests;
              const isSuggested = !isBooked && !isSelected && highlightSet.has(t.id);
              const isHovered = hoveredId === t.id;
              const zoneText = getZoneDisplay(t);
              const labelText = `Bàn ${t.number} · ${t.seats} ${copy.seatsUnit}${
                zoneText ? ` · ${zoneText}` : ''
              }`;

              const statusNote = isBooked
                ? copy.map.bookedTooltip
                : isTooSmall
                ? `${labelText} (${copy.map.tooSmallTooltip})`
                : labelText;

              return (
                <div
                  key={t.id}
                  style={{
                    left: `${t.cx}%`,
                    top: `${t.cy}%`,
                    width: `${t.w}%`,
                    height: `${t.h}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center"
                >
                  {/* Suggested pulsing dashed ring */}
                  {isSuggested && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 rounded-[7px] border border-dashed border-[#E60012] animate-pulse"
                    />
                  )}

                  {/* Selection expanding ripple */}
                  {rippleId === t.id && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1.5 rounded-[8px] border-2 border-[#E60012] animate-ping opacity-75"
                    />
                  )}

                  {/* Transparent >= 28x28px hit target centered on table without distorting visual badge */}
                  <button
                    ref={(el) => {
                      if (el) tableBtnRefs.current.set(t.id, el);
                      else tableBtnRefs.current.delete(t.id);
                    }}
                    type="button"
                    disabled={isBooked || readOnly}
                    data-table-id={t.id}
                    data-table-number={t.number}
                    data-cursor={isBooked || readOnly ? undefined : 'select'}
                    aria-pressed={isSelected}
                    aria-label={statusNote}
                    onClick={() => handleTableClick(t)}
                    onKeyDown={(e) => handleTableKeyDown(e, t)}
                    onMouseEnter={() => setHoveredId(t.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === t.id ? null : prev))}
                    onFocus={() => setHoveredId(t.id)}
                    onBlur={() => setHoveredId((prev) => (prev === t.id ? null : prev))}
                    className={`peer absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-w-[28px] min-h-[28px] w-full h-full rounded-[5px] bg-transparent border-0 p-0 z-10 focus:outline-none ${
                      isBooked || readOnly ? 'cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  />

                  {/* Visual Badge Box matching exact table w% x h% */}
                  <span
                    aria-hidden="true"
                    style={{
                      transitionDelay: revealed ? `${Math.min(idx * 15, 450)}ms` : '0ms',
                      backgroundImage: isBooked
                        ? 'repeating-linear-gradient(135deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 3px, rgba(20,20,20,0.65) 3px, rgba(20,20,20,0.65) 6px)'
                        : undefined,
                    }}
                    className={`pointer-events-none relative w-full h-full rounded-[5px] flex items-center justify-center font-display font-extrabold text-[8px] sm:text-[10px] md:text-[11px] leading-none tabular-nums transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-white ${
                      revealed ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    } ${
                      isBooked
                        ? 'border border-white/25 text-white/55 opacity-50'
                        : isSelected
                        ? 'bg-[#E60012]/40 border-2 border-[#E60012] text-white shadow-[0_0_18px_rgba(230,0,18,0.65)] scale-[1.03]'
                        : isTooSmall
                        ? 'bg-amber-500/20 border border-amber-400/90 text-amber-100 peer-hover:border-[#E60012] peer-hover:shadow-[0_0_14px_rgba(230,0,18,0.5)] peer-hover:scale-105'
                        : 'bg-black/55 border border-white/80 text-white peer-hover:bg-[#E60012]/25 peer-hover:border-[#E60012] peer-hover:shadow-[0_0_16px_rgba(230,0,18,0.6)] peer-hover:scale-105'
                    }`}
                  >
                    <span className="pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                      {t.number}
                    </span>

                    {/* White Checkmark Corner Badge when Selected */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-white text-[#E60012] flex items-center justify-center shadow"
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </span>

                  {/* Tooltip on Hover / Focus */}
                  {isHovered && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap bg-[#111111]/95 border border-white/20 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-[6px] shadow-xl"
                    >
                      <p className="font-bold text-white">{labelText}</p>
                      {isBooked && <p className="text-[10px] text-[#FF8A93]">{copy.map.bookedTooltip}</p>}
                      {isTooSmall && (
                        <p className="text-[10px] text-amber-300">{copy.map.tooSmallTooltip}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Corner Zoom / Reset Controls */}
        <div
          data-zoom-control
          className="absolute bottom-3 right-3 z-30 flex items-center gap-1 bg-black/80 backdrop-blur-md border border-white/15 rounded-[7px] p-1 shadow-lg"
        >
          <button
            type="button"
            onClick={() => handleZoomStep(-0.35)}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="w-7 h-7 rounded-[5px] flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 text-[10px] font-bold text-white/80 tabular-nums min-w-[38px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoomStep(0.35)}
            disabled={zoom >= 3}
            aria-label="Zoom in"
            className="w-7 h-7 rounded-[5px] flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset zoom"
              className="w-7 h-7 rounded-[5px] flex items-center justify-center text-[#FF8A93] hover:bg-white/15 cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#B8B8B8]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[3px] border border-white/80 bg-black/50 inline-block" />
          <span>{copy.map.legendAvailable}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[3px] border-2 border-[#E60012] bg-[#E60012]/45 inline-block" />
          <span>{copy.map.legendSelected}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-[3px] border border-white/30 inline-block opacity-60"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, rgba(255,255,255,0.25) 0 2px, transparent 2px 4px)',
            }}
          />
          <span>{copy.map.legendBooked}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[3px] border border-amber-400 bg-amber-500/25 inline-block" />
          <span>{copy.map.legendTooSmall}</span>
        </span>
      </div>

      {/* Selected Table Chips + Seat Capacity Warning */}
      {selectedTables.length > 0 && (
        <div className="bg-[#141414] border border-white/10 rounded-[8px] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedTables.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-1.5 bg-[#E60012]/15 border border-[#E60012]/45 text-white text-xs font-bold px-2.5 py-1 rounded-[5px]"
                >
                  <span>
                    Bàn {t.number} ({t.seats} {copy.seatsUnit})
                  </span>
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => onRemoveTable(activeFloor, t.id)}
                      aria-label={`Remove table ${t.number}`}
                      className="text-white/70 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8B8B8] tabular-nums">
              <Users className="w-3.5 h-3.5 text-[#E60012]" />
              <span>
                {totalSelectedSeats} / {guests} {copy.seatsUnit}
              </span>
            </span>
          </div>

          {totalSelectedSeats < guests && (
            <div className="flex items-start gap-2 text-xs text-amber-300 pt-0.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span>{copy.map.capacityWarning}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
