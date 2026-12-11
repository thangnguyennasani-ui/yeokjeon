import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  ListOrdered,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Save,
  Check,
  X,
  AlertCircle,
  MonitorPlay,
} from 'lucide-react';
import { SiteContent, TableSpot } from '../../data/defaultContent';
import { ImageSlot } from './AdminFields';
import { FloorPlanPicker } from '../FloorPlanPicker';
import { TRANSLATIONS } from '../../i18n/translations';

interface AdminTableMapperTabProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  serverStorageWritable: boolean;
  onSaveAll: () => void;
  saving: boolean;
}

type ResizeHandle = 'nw' | 'ne' | 'sw' | 'se';

export const AdminTableMapperTab: React.FC<AdminTableMapperTabProps> = ({
  draft,
  updateDraft,
  onNotify,
  serverStorageWritable,
  onSaveAll,
  saving,
}) => {
  const [activeFloor, setActiveFloor] = useState<1 | 2>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [addMode, setAddMode] = useState(false);
  const [showBadges, setShowBadges] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [previewGuestOpen, setPreviewGuestOpen] = useState(false);
  const [renumberPreview, setRenumberPreview] = useState<Record<string, number> | null>(null);

  // 20-step Undo/Redo history for active floor tables
  const [undoStack, setUndoStack] = useState<Record<1 | 2, TableSpot[][]>>({ 1: [], 2: [] });
  const [redoStack, setRedoStack] = useState<Record<1 | 2, TableSpot[][]>>({ 1: [], 2: [] });

  const canvasRef = useRef<HTMLDivElement>(null);

  // Marquee selection box state (% coordinates)
  const [marquee, setMarquee] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const floors = draft.booking.floors;
  const currentFloor = useMemo(
    () => floors.find((f) => f.id === activeFloor) || floors[0],
    [floors, activeFloor]
  );
  const tables = currentFloor?.tables || [];

  const floor1Count = floors.find((f) => f.id === 1)?.tables.length || 0;
  const floor2Count = floors.find((f) => f.id === 2)?.tables.length || 0;
  const floor2NeedsCount =
    floors.find((f) => f.id === 2)?.tables.filter((t) => t.needsPlacement).length || 0;

  const setFloorTables = useCallback(
    (floorId: 1 | 2, nextTables: TableSpot[], recordHistory = true) => {
      if (recordHistory) {
        setUndoStack((prev) => ({
          ...prev,
          [floorId]: [...prev[floorId].slice(-19), structuredClone(tables)],
        }));
        setRedoStack((prev) => ({ ...prev, [floorId]: [] }));
      }
      updateDraft((prev) => ({
        ...prev,
        booking: {
          ...prev.booking,
          floors: prev.booking.floors.map((f) =>
            f.id === floorId ? { ...f, tables: nextTables } : f
          ),
        },
      }));
    },
    [tables, updateDraft]
  );

  const handleUndo = useCallback(() => {
    const stack = undoStack[activeFloor];
    if (stack.length === 0) return;
    const prevSnapshot = stack[stack.length - 1];
    setUndoStack((u) => ({ ...u, [activeFloor]: u[activeFloor].slice(0, -1) }));
    setRedoStack((r) => ({
      ...r,
      [activeFloor]: [...r[activeFloor].slice(-19), structuredClone(tables)],
    }));
    setFloorTables(activeFloor, prevSnapshot, false);
  }, [activeFloor, setFloorTables, tables, undoStack]);

  const handleRedo = useCallback(() => {
    const stack = redoStack[activeFloor];
    if (stack.length === 0) return;
    const nextSnapshot = stack[stack.length - 1];
    setRedoStack((r) => ({ ...r, [activeFloor]: r[activeFloor].slice(0, -1) }));
    setUndoStack((u) => ({
      ...u,
      [activeFloor]: [...u[activeFloor].slice(-19), structuredClone(tables)],
    }));
    setFloorTables(activeFloor, nextSnapshot, false);
  }, [activeFloor, redoStack, setFloorTables, tables]);

  const duplicateSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const maxNum = tables.reduce((m, t) => Math.max(m, t.number), 0);
    let nextNum = maxNum + 1;
    const newIds: string[] = [];
    const additions: TableSpot[] = [];

    for (const tid of selectedIds) {
      const src = tables.find((t) => t.id === tid);
      if (!src) continue;
      const id = `f${activeFloor}-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 5)}`;
      newIds.push(id);
      additions.push({
        ...structuredClone(src),
        id,
        number: nextNum++,
        cx: Math.min(96, Number((src.cx + 2.5).toFixed(1))),
        cy: Math.min(96, Number((src.cy + 2.5).toFixed(1))),
        needsPlacement: false,
      });
    }

    if (additions.length > 0) {
      setFloorTables(activeFloor, [...tables, ...additions]);
      setSelectedIds(newIds);
    }
  }, [activeFloor, selectedIds, setFloorTables, tables]);

  const deleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const delSet = new Set(selectedIds);
    setFloorTables(
      activeFloor,
      tables.filter((t) => !delSet.has(t.id))
    );
    setSelectedIds([]);
  }, [activeFloor, selectedIds, setFloorTables, tables]);

  // Keyboard shortcuts for canvas editing (arrows nudge, Shift+arrows 1%, Delete, Ctrl+D, Ctrl+Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          deleteSelected();
        }
        return;
      }

      const step = e.shiftKey ? 1.0 : 0.1;
      const moveMap: Record<string, { dx: number; dy: number }> = {
        ArrowLeft: { dx: -step, dy: 0 },
        ArrowRight: { dx: step, dy: 0 },
        ArrowUp: { dx: 0, dy: -step },
        ArrowDown: { dx: 0, dy: step },
      };
      const delta = moveMap[e.key];
      if (delta && selectedIds.length > 0) {
        e.preventDefault();
        const selSet = new Set(selectedIds);
        setFloorTables(
          activeFloor,
          tables.map((t) =>
            selSet.has(t.id)
              ? {
                  ...t,
                  cx: Math.max(1, Math.min(99, Number((t.cx + delta.dx).toFixed(1)))),
                  cy: Math.max(1, Math.min(99, Number((t.cy + delta.dy).toFixed(1)))),
                  needsPlacement: false,
                }
              : t
          )
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeFloor,
    deleteSelected,
    duplicateSelected,
    handleRedo,
    handleUndo,
    selectedIds,
    setFloorTables,
    tables,
  ]);

  // Drag-to-move, corner resize, and Shift-drag marquee selection
  const interactionRef = useRef<{
    type: 'drag' | 'resize' | 'marquee' | null;
    handle?: ResizeHandle;
    startClientX: number;
    startClientY: number;
    startMarqueeX: number;
    startMarqueeY: number;
    initialTables: TableSpot[];
    moved: boolean;
  }>({
    type: null,
    startClientX: 0,
    startClientY: 0,
    startMarqueeX: 0,
    startMarqueeY: 0,
    initialTables: [],
    moved: false,
  });

  const getRelativePercent = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { px: 50, py: 50 };
    const px = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { px, py };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-table-spot]')) return;

    const { px, py } = getRelativePercent(e.clientX, e.clientY);

    if (addMode) {
      const maxNum = tables.reduce((m, t) => Math.max(m, t.number), 0);
      const id = `f${activeFloor}-${Date.now().toString(36)}`;
      const newTable: TableSpot = {
        id,
        number: maxNum + 1,
        cx: Number(px.toFixed(1)),
        cy: Number(py.toFixed(1)),
        w: 4.5,
        h: 6.2,
        seats: 4,
        zone: '',
        active: true,
        needsPlacement: false,
      };
      setFloorTables(activeFloor, [...tables, newTable]);
      setSelectedIds([id]);
      setAddMode(false);
      return;
    }

    if (e.shiftKey) {
      interactionRef.current = {
        type: 'marquee',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startMarqueeX: px,
        startMarqueeY: py,
        initialTables: tables,
        moved: false,
      };
      setMarquee({ x1: px, y1: py, x2: px, y2: py });
      return;
    }

    setSelectedIds([]);
  };

  const handleTablePointerDown = (e: React.PointerEvent<HTMLDivElement>, tableId: string) => {
    e.stopPropagation();
    if (addMode) return;

    let nextSelected = selectedIds;
    if (e.shiftKey) {
      nextSelected = selectedIds.includes(tableId)
        ? selectedIds.filter((id) => id !== tableId)
        : [...selectedIds, tableId];
      setSelectedIds(nextSelected);
    } else if (!selectedIds.includes(tableId)) {
      nextSelected = [tableId];
      setSelectedIds(nextSelected);
    }

    interactionRef.current = {
      type: 'drag',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startMarqueeX: 0,
      startMarqueeY: 0,
      initialTables: structuredClone(tables),
      moved: false,
    };
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    tableId: string,
    handle: ResizeHandle
  ) => {
    e.stopPropagation();
    setSelectedIds([tableId]);
    interactionRef.current = {
      type: 'resize',
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startMarqueeX: 0,
      startMarqueeY: 0,
      initialTables: structuredClone(tables),
      moved: false,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const state = interactionRef.current;
      if (!state.type || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dxPct = ((e.clientX - state.startClientX) / rect.width) * 100;
      const dyPct = ((e.clientY - state.startClientY) / rect.height) * 100;

      if (Math.hypot(e.clientX - state.startClientX, e.clientY - state.startClientY) > 2) {
        state.moved = true;
      }

      if (state.type === 'marquee') {
        const { px, py } = getRelativePercent(e.clientX, e.clientY);
        setMarquee({
          x1: state.startMarqueeX,
          y1: state.startMarqueeY,
          x2: px,
          y2: py,
        });
        return;
      }

      if (state.type === 'drag') {
        const selSet = new Set(selectedIds);
        const updated = state.initialTables.map((t) =>
          selSet.has(t.id)
            ? {
                ...t,
                cx: Math.max(1, Math.min(99, Number((t.cx + dxPct).toFixed(1)))),
                cy: Math.max(1, Math.min(99, Number((t.cy + dyPct).toFixed(1)))),
                needsPlacement: false,
              }
            : t
        );
        setFloorTables(activeFloor, updated, false);
        return;
      }

      if (state.type === 'resize' && selectedIds.length === 1 && state.handle) {
        const tid = selectedIds[0];
        const signX = state.handle.includes('e') ? 1 : -1;
        const signY = state.handle.includes('s') ? 1 : -1;
        const updated = state.initialTables.map((t) => {
          if (t.id !== tid) return t;
          const nextW = Math.max(1.8, Math.min(35, Number((t.w + signX * dxPct * 2).toFixed(1))));
          const nextH = Math.max(2.0, Math.min(35, Number((t.h + signY * dyPct * 2).toFixed(1))));
          return { ...t, w: nextW, h: nextH, needsPlacement: false };
        });
        setFloorTables(activeFloor, updated, false);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const state = interactionRef.current;
      if (!state.type) return;

      if (state.type === 'marquee') {
        const { px, py } = getRelativePercent(e.clientX, e.clientY);
        const minX = Math.min(state.startMarqueeX, px);
        const maxX = Math.max(state.startMarqueeX, px);
        const minY = Math.min(state.startMarqueeY, py);
        const maxY = Math.max(state.startMarqueeY, py);
        const hit = tables
          .filter((t) => t.cx >= minX && t.cx <= maxX && t.cy >= minY && t.cy <= maxY)
          .map((t) => t.id);
        setSelectedIds(hit);
        setMarquee(null);
      } else if (state.moved) {
        // Push initial state before drag/resize to undo stack
        setUndoStack((prev) => ({
          ...prev,
          [activeFloor]: [...prev[activeFloor].slice(-19), state.initialTables],
        }));
        setRedoStack((prev) => ({ ...prev, [activeFloor]: [] }));
      }

      interactionRef.current.type = null;
      interactionRef.current.moved = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [activeFloor, selectedIds, setFloorTables, tables]);

  // Alignment helpers for multi-select
  const alignRowY = () => {
    if (selectedIds.length < 2) return;
    const sel = tables.filter((t) => selectedIds.includes(t.id));
    const avgY = Number((sel.reduce((s, t) => s + t.cy, 0) / sel.length).toFixed(1));
    const selSet = new Set(selectedIds);
    setFloorTables(
      activeFloor,
      tables.map((t) => (selSet.has(t.id) ? { ...t, cy: avgY, needsPlacement: false } : t))
    );
  };

  const distributeX = () => {
    if (selectedIds.length < 3) return;
    const sel = tables
      .filter((t) => selectedIds.includes(t.id))
      .sort((a, b) => a.cx - b.cx);
    const minX = sel[0].cx;
    const maxX = sel[sel.length - 1].cx;
    const step = (maxX - minX) / (sel.length - 1);
    const posMap = new Map<string, number>();
    sel.forEach((t, idx) => {
      posMap.set(t.id, Number((minX + idx * step).toFixed(1)));
    });
    setFloorTables(
      activeFloor,
      tables.map((t) =>
        posMap.has(t.id) ? { ...t, cx: posMap.get(t.id)!, needsPlacement: false } : t
      )
    );
  };

  // Auto renumber left->right, top->bottom with preview
  const computeAutoRenumberPreview = () => {
    const active = [...tables].filter((t) => t.active);
    active.sort((a, b) => {
      if (Math.abs(a.cy - b.cy) <= 5.0) return a.cx - b.cx;
      return a.cy - b.cy;
    });
    const map: Record<string, number> = {};
    active.forEach((t, idx) => {
      map[t.id] = idx + 1;
    });
    setRenumberPreview(map);
  };

  const applyAutoRenumber = () => {
    if (!renumberPreview) return;
    setFloorTables(
      activeFloor,
      tables.map((t) =>
        renumberPreview[t.id] ? { ...t, number: renumberPreview[t.id] } : t
      )
    );
    setRenumberPreview(null);
    onNotify(`Đã đánh số lại ${Object.keys(renumberPreview).length} bàn theo thứ tự.`);
  };

  const singleSelected =
    selectedIds.length === 1 ? tables.find((t) => t.id === selectedIds[0]) || null : null;

  const updateSingleTable = (patch: Partial<TableSpot>) => {
    if (!singleSelected) return;
    setFloorTables(
      activeFloor,
      tables.map((t) => (t.id === singleSelected.id ? { ...t, ...patch } : t))
    );
  };

  const aspectRatio =
    currentFloor?.aspectRatio || (activeFloor === 1 ? '1984 / 1252' : '2300 / 1408');

  return (
    <div className="space-y-4">
      {/* Header Summary + Floor Switch + Save */}
      <div className="bg-[#141414] border border-white/10 rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-[#0D0D0D] border border-white/10 rounded-[7px] p-1 gap-1">
            {([1, 2] as const).map((fid) => (
              <button
                key={fid}
                type="button"
                onClick={() => {
                  setActiveFloor(fid);
                  setSelectedIds([]);
                  setRenumberPreview(null);
                }}
                className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeFloor === fid
                    ? 'bg-[#E60012] text-white'
                    : 'text-[#B8B8B8] hover:text-white'
                }`}
              >
                <span>Tầng {fid}</span>
                {fid === 2 && floor2NeedsCount > 0 && (
                  <span
                    title={`${floor2NeedsCount} bàn chưa định vị`}
                    className="w-2 h-2 rounded-full bg-amber-300"
                  />
                )}
              </button>
            ))}
          </div>

          <span className="text-xs font-bold text-[#CCCCCC] tabular-nums">
            Tầng 1: {floor1Count} bàn · Tầng 2: {floor2Count} bàn
          </span>

          {floor2NeedsCount > 0 && activeFloor === 2 && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 rounded-[5px]">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Còn {floor2NeedsCount} bàn chấm đỏ chưa kéo vào vị trí trên sơ đồ Tầng 2</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewGuestOpen(true)}
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-2 rounded-[6px] cursor-pointer"
          >
            <MonitorPlay className="w-3.5 h-3.5 text-[#E60012]" />
            <span>Xem thử như khách</span>
          </button>

          <button
            type="button"
            onClick={onSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#E60012] hover:bg-[#B3000F] disabled:opacity-60 text-white text-xs font-bold px-3.5 py-2 rounded-[6px] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
          </button>
        </div>
      </div>

      {/* Canvas Toolbar */}
      <div className="bg-[#141414] border border-white/10 rounded-[10px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAddMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-xs font-bold border transition-colors cursor-pointer ${
              addMode
                ? 'bg-[#E60012] border-[#E60012] text-white'
                : 'bg-[#1C1C1C] border-white/15 text-white hover:border-[#E60012]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{addMode ? 'Click lên sơ đồ để đặt bàn...' : 'Thêm bàn'}</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack[activeFloor].length === 0}
            title="Hoàn tác (Ctrl+Z)"
            className="p-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/10 text-white disabled:opacity-35 hover:bg-white/10 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack[activeFloor].length === 0}
            title="Làm lại (Ctrl+Shift+Z)"
            className="p-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/10 text-white disabled:opacity-35 hover:bg-white/10 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-5 bg-white/10 mx-1" />

          <button
            type="button"
            onClick={duplicateSelected}
            disabled={selectedIds.length === 0}
            title="Nhân bản (Ctrl+D)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/10 text-xs font-semibold text-white disabled:opacity-35 hover:bg-white/10 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Nhân bản</span>
          </button>

          <button
            type="button"
            onClick={deleteSelected}
            disabled={selectedIds.length === 0}
            title="Xóa bàn (Delete)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/10 text-xs font-semibold text-[#FF8A93] disabled:opacity-35 hover:bg-[#E60012]/20 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa ({selectedIds.length})</span>
          </button>

          {selectedIds.length >= 2 && (
            <button
              type="button"
              onClick={alignRowY}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/15 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
            >
              <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
              <span>Thẳng hàng Y</span>
            </button>
          )}
          {selectedIds.length >= 3 && (
            <button
              type="button"
              onClick={distributeX}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/15 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
            >
              <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
              <span>Chia đều X</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={computeAutoRenumberPreview}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/15 text-xs font-semibold text-white hover:border-[#E60012] cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5 text-[#E60012]" />
            <span>Đánh số lại tự động</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBadges((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#1C1C1C] border border-white/10 text-xs font-semibold text-[#CCCCCC] hover:text-white cursor-pointer"
          >
            {showBadges ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showBadges ? 'Ẩn nhãn' : 'Hiện nhãn'}</span>
          </button>

          <div className="inline-flex items-center gap-1 bg-[#0D0D0D] border border-white/10 rounded-[5px] px-1.5 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              className="p-0.5 text-white hover:text-[#E60012] cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-bold tabular-nums w-9 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="p-0.5 text-white hover:text-[#E60012] cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="p-0.5 text-[#FF8A93] cursor-pointer"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Auto Renumber Preview Banner */}
      {renumberPreview && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-[8px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-emerald-200 font-semibold">
            Xem trước đánh số lại tự động (trên xuống dưới, trái sang phải). Nhấn Xác nhận để áp dụng.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={applyAutoRenumber}
              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1 rounded-[5px] cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Áp dụng</span>
            </button>
            <button
              type="button"
              onClick={() => setRenumberPreview(null)}
              className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white font-bold px-3 py-1 rounded-[5px] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Hủy</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Split: Canvas (Left) + Inspector (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 bg-[#0E0E0E] border border-white/10 rounded-[10px] p-3 overflow-auto max-h-[75vh]">
          <p className="text-[11px] text-[#8E8E8E] mb-2">
            Mẹo: Kéo bàn để di chuyển · Kéo 4 góc để đổi kích thước · Giữ <kbd className="px-1 bg-white/10 rounded">Shift</kbd> + kéo chuột để chọn nhiều bàn · Phím mũi tên để nhích <code className="text-white">0.1%</code> (giữ Shift nhích <code className="text-white">1%</code>).
          </p>

          <div
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            style={{
              aspectRatio,
              width: `${zoom * 100}%`,
            }}
            className={`relative mx-auto bg-black rounded-[8px] overflow-hidden border border-white/15 select-none ${
              addMode ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            <img
              src={currentFloor?.image}
              alt={`Sơ đồ Tầng ${activeFloor}`}
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  const ratioStr = `${img.naturalWidth} / ${img.naturalHeight}`;
                  if (currentFloor && currentFloor.aspectRatio !== ratioStr) {
                    updateDraft((prev) => ({
                      ...prev,
                      booking: {
                        ...prev.booking,
                        floors: prev.booking.floors.map((f) =>
                          f.id === activeFloor ? { ...f, aspectRatio: ratioStr } : f
                        ),
                      },
                    }));
                  }
                }
              }}
              className="block w-full h-full object-fill pointer-events-none"
            />

            {/* Marquee Selection Box */}
            {marquee && (
              <div
                style={{
                  left: `${Math.min(marquee.x1, marquee.x2)}%`,
                  top: `${Math.min(marquee.y1, marquee.y2)}%`,
                  width: `${Math.abs(marquee.x2 - marquee.x1)}%`,
                  height: `${Math.abs(marquee.y2 - marquee.y1)}%`,
                }}
                className="pointer-events-none absolute border border-[#E60012] bg-[#E60012]/20 z-30"
              />
            )}

            {/* Table Spots */}
            {tables.map((t) => {
              const isSelected = selectedIds.includes(t.id);
              const previewNum = renumberPreview?.[t.id];
              return (
                <div
                  key={t.id}
                  data-table-spot
                  onPointerDown={(e) => handleTablePointerDown(e, t.id)}
                  style={{
                    left: `${t.cx}%`,
                    top: `${t.cy}%`,
                    width: `${t.w}%`,
                    height: `${t.h}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-[4px] flex items-center justify-center cursor-move transition-colors ${
                    isSelected
                      ? 'bg-[#E60012]/45 border-2 border-white shadow-[0_0_0_2px_#E60012] z-20'
                      : t.active
                      ? 'bg-black/55 border border-white/80 hover:border-[#E60012] z-10'
                      : 'bg-neutral-800/60 border border-dashed border-white/35 opacity-55 z-10'
                  }`}
                >
                  {/* Red indicator dot on tables that still need placement */}
                  {t.needsPlacement && (
                    <span
                      title="Cần kéo vào đúng vị trí"
                      className="pointer-events-none absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-[#E60012] ring-2 ring-white"
                    />
                  )}

                  {showBadges && (
                    <span className="pointer-events-none font-display font-black text-[10px] text-white drop-shadow tabular-nums">
                      {previewNum !== undefined ? `${t.number}→${previewNum}` : t.number}
                    </span>
                  )}

                  {/* Corner resize handles when single table selected */}
                  {isSelected && selectedIds.length === 1 && (
                    <>
                      {(['nw', 'ne', 'sw', 'se'] as ResizeHandle[]).map((h) => (
                        <div
                          key={h}
                          onPointerDown={(e) => handleResizePointerDown(e, t.id, h)}
                          className={`absolute w-2.5 h-2.5 bg-white border border-[#E60012] rounded-[2px] ${
                            h === 'nw'
                              ? '-top-1 -left-1 cursor-nwse-resize'
                              : h === 'ne'
                              ? '-top-1 -right-1 cursor-nesw-resize'
                              : h === 'sw'
                              ? '-bottom-1 -left-1 cursor-nesw-resize'
                              : '-bottom-1 -right-1 cursor-nwse-resize'
                          }`}
                        />
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Inspector + Floor Plan Image Slot */}
        <div className="xl:col-span-4 space-y-4">
          {/* Selected Table Inspector */}
          <div className="bg-[#141414] border border-white/10 rounded-[10px] p-4 space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-white">
              Thuộc tính bàn đang chọn
            </h3>

            {selectedIds.length === 0 ? (
              <p className="text-xs text-[#8E8E8E]">
                Nhấn chọn một bàn trên sơ đồ để chỉnh số bàn, số chỗ, khu vực, kích thước hoặc trạng thái mở đặt bàn.
              </p>
            ) : selectedIds.length > 1 ? (
              <div className="space-y-3 text-xs">
                <p className="font-bold text-[#FF8A93]">
                  Đang chọn {selectedIds.length} bàn trên Tầng {activeFloor}.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={alignRowY}
                    className="px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                  >
                    Căn thẳng hàng ngang
                  </button>
                  {selectedIds.length >= 3 && (
                    <button
                      type="button"
                      onClick={distributeX}
                      className="px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                    >
                      Chia đều khoảng cách
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="px-3 py-1.5 rounded-[5px] bg-[#E60012]/20 hover:bg-[#E60012]/35 text-[#FF8A93] font-semibold cursor-pointer"
                  >
                    Xóa {selectedIds.length} bàn
                  </button>
                </div>
              </div>
            ) : (
              singleSelected && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-[#9A9A9A] mb-1">Số bàn</label>
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={singleSelected.number}
                        onChange={(e) =>
                          updateSingleTable({ number: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#9A9A9A] mb-1">Số chỗ ngồi</label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={singleSelected.seats}
                        onChange={(e) =>
                          updateSingleTable({
                            seats: Math.max(1, Math.min(40, Number(e.target.value) || 4)),
                          })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/15 rounded-[5px] px-2.5 py-1.5 text-white tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Zone VN / EN / KR */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-[#9A9A9A]">
                      Khu vực (VN / EN / KR)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['VN', 'EN', 'KR'] as const).map((lang) => (
                        <input
                          key={lang}
                          type="text"
                          placeholder={lang}
                          value={
                            singleSelected.zoneLabel?.[lang] ??
                            (lang === 'VN' ? singleSelected.zone : '')
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateSingleTable({
                              zone: lang === 'VN' ? val : singleSelected.zone,
                              zoneLabel: {
                                VN: singleSelected.zoneLabel?.VN ?? singleSelected.zone ?? '',
                                EN: singleSelected.zoneLabel?.EN ?? '',
                                KR: singleSelected.zoneLabel?.KR ?? '',
                                [lang]: val,
                              },
                            });
                          }}
                          className="w-full bg-[#1C1C1C] border border-white/15 rounded-[5px] px-2 py-1 text-[11px] text-white"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Coordinates fine control */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <div>
                      <label className="block text-[10px] text-[#8E8E8E] mb-0.5">X (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={singleSelected.cx}
                        onChange={(e) =>
                          updateSingleTable({
                            cx: Number(e.target.value) || 0,
                            needsPlacement: false,
                          })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/10 rounded px-1.5 py-1 text-[11px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#8E8E8E] mb-0.5">Y (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={singleSelected.cy}
                        onChange={(e) =>
                          updateSingleTable({
                            cy: Number(e.target.value) || 0,
                            needsPlacement: false,
                          })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/10 rounded px-1.5 py-1 text-[11px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#8E8E8E] mb-0.5">Rộng</label>
                      <input
                        type="number"
                        step="0.1"
                        value={singleSelected.w}
                        onChange={(e) =>
                          updateSingleTable({ w: Math.max(1.5, Number(e.target.value) || 4) })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/10 rounded px-1.5 py-1 text-[11px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#8E8E8E] mb-0.5">Cao</label>
                      <input
                        type="number"
                        step="0.1"
                        value={singleSelected.h}
                        onChange={(e) =>
                          updateSingleTable({ h: Math.max(1.5, Number(e.target.value) || 6) })
                        }
                        className="w-full bg-[#1C1C1C] border border-white/10 rounded px-1.5 py-1 text-[11px] tabular-nums"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 font-semibold text-white cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={singleSelected.active}
                      onChange={(e) => updateSingleTable({ active: e.target.checked })}
                      className="accent-[#E60012]"
                    />
                    <span>Hiển thị & cho phép khách đặt bàn này</span>
                  </label>

                  {singleSelected.needsPlacement && (
                    <button
                      type="button"
                      onClick={() => updateSingleTable({ needsPlacement: false })}
                      className="w-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-bold py-1.5 rounded-[5px] cursor-pointer"
                    >
                      Đánh dấu bàn đã đặt đúng vị trí
                    </button>
                  )}

                  <div className="pt-1 border-t border-white/10 flex justify-between">
                    <button
                      type="button"
                      onClick={duplicateSelected}
                      className="inline-flex items-center gap-1 text-white/80 hover:text-white font-semibold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Nhân bản</span>
                    </button>
                    <button
                      type="button"
                      onClick={deleteSelected}
                      className="inline-flex items-center gap-1 text-[#FF8A93] hover:text-[#E60012] font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa bàn</span>
                    </button>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Replace Floor Plan Image */}
          <ImageSlot
            label={`Ảnh sơ đồ mặt bằng Tầng ${activeFloor}`}
            url={currentFloor?.image || ''}
            defaultUrl={
              activeFloor === 1
                ? '/assets/floorplans/floor1.png'
                : '/assets/floorplans/floor2.png'
            }
            onChangeUrl={(u) =>
              updateDraft((prev) => ({
                ...prev,
                booking: {
                  ...prev.booking,
                  floors: prev.booking.floors.map((f) =>
                    f.id === activeFloor ? { ...f, image: u } : f
                  ),
                },
              }))
            }
            onNotify={onNotify}
            serverStorageWritable={serverStorageWritable}
          />
        </div>
      </div>

      {/* Preview as Guest Modal */}
      {previewGuestOpen && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[920px] max-h-[90vh] overflow-y-auto bg-[#0D0D0D] border border-white/15 rounded-[12px] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-bold text-sm text-white uppercase">
                  Xem thử sơ đồ bàn như khách hàng
                </h3>
                <p className="text-[11px] text-[#8E8E8E]">
                  Hiển thị trực tiếp từ cấu hình hiện tại (kể cả thay đổi chưa lưu).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGuestOpen(false)}
                className="p-2 rounded-[6px] bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <FloorPlanPicker
              floors={draft.booking.floors}
              activeFloor={activeFloor}
              onFloorChange={setActiveFloor}
              selectedIdsByFloor={{ 1: [], 2: [] }}
              onToggleTable={() => {}}
              onApplySuggested={() => {}}
              onRemoveTable={() => {}}
              bookedTableIds={[]}
              guests={4}
              maxTables={draft.booking.maxTablesPerBooking}
              language="VN"
              copy={draft.i18n.VN.bookingPage || TRANSLATIONS.VN.bookingPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};
