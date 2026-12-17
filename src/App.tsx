/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
} from '@dnd-kit/core';
import { Check, AlertCircle, ChevronDown, Save, ImageDown, Download } from 'lucide-react';
import { AGENCIES, AGENCY_MAP, DEFAULT_QUOTAS, INITIAL_PIECES } from './data/initialData';
import {
  Agency,
  AgencyId,
  AgencyQuota,
  BoardState,
  PersonnelPiece,
  QuotaCheckResult,
  SavedPlan,
} from './types';
import {
  checkAgencyQuota,
  cloneQuotas,
  formatTimeVi,
  loadBoardState,
  loadSavedPlans,
  saveBoardState,
  savePlansToStorage,
} from './utils/storage';
import { playBoardSound } from './utils/sound';
import { exportBoardToPng4K } from './utils/exportBoardPng';
import { AgencyBox } from './components/AgencyBox';
import { AgencyFocusModal } from './components/AgencyFocusModal';
import { CirculationCorridor } from './components/CirculationCorridor';
import { PieceVisual } from './components/PersonnelPieceCard';
import { PieceDetailModal } from './components/PieceDetailModal';
import { QuotaModal } from './components/QuotaModal';
import { SavedPlansDrawer } from './components/SavedPlansDrawer';
import { SummaryModal } from './components/SummaryModal';

const customCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }
  return closestCenter(args);
};

interface ToastState {
  id: number;
  kind: 'info' | 'warning';
  message: string;
}

export default function App() {
  const [boardState, setBoardState] = useState<BoardState>(() => loadBoardState());
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => loadSavedPlans());

  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [overDroppableId, setOverDroppableId] = useState<string | null>(null);

  const [selectedPiece, setSelectedPiece] = useState<PersonnelPiece | null>(null);
  const [isCreatingPiece, setIsCreatingPiece] = useState(false);
  const [createDefaultAgencyId, setCreateDefaultAgencyId] = useState<AgencyId | null>(null);
  const [focusedAgency, setFocusedAgency] = useState<Agency | null>(null);
  const [editingQuotaAgency, setEditingQuotaAgency] = useState<Agency | null>(null);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const saveMenuRef = useRef<HTMLDivElement | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Auto-persist board state to localStorage
  useEffect(() => {
    saveBoardState(boardState);
  }, [boardState]);

  // Persist saved plan snapshots
  useEffect(() => {
    savePlansToStorage(savedPlans);
  }, [savedPlans]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Close Save Plan dropdown on outside click or Escape
  useEffect(() => {
    if (!showSaveMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (saveMenuRef.current && !saveMenuRef.current.contains(e.target as Node)) {
        setShowSaveMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSaveMenu(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSaveMenu]);

  const showToast = useCallback((message: string, kind: 'info' | 'warning' = 'info') => {
    setToast({ id: Date.now(), kind, message });
  }, []);

  const leftAgencies = useMemo(
    () => AGENCIES.filter((a) => a.column === 'left').sort((a, b) => a.order - b.order),
    []
  );
  const rightAgencies = useMemo(
    () => AGENCIES.filter((a) => a.column === 'right').sort((a, b) => a.order - b.order),
    []
  );

  const activeDragPiece = useMemo(
    () => boardState.pieces.find((p) => p.id === activeDragId) ?? null,
    [boardState.pieces, activeDragId]
  );

  const stagingPieces = useMemo(
    () => boardState.pieces.filter((p) => p.currentAgencyId === null),
    [boardState.pieces]
  );

  const assignedCount = boardState.pieces.length - stagingPieces.length;

  const piecesByAgency = useMemo(() => {
    const grouped: Record<AgencyId, PersonnelPiece[]> = {
      mttq: [],
      doan: [],
      phunu: [],
      congdoan: [],
      nongdan: [],
      ccb: [],
    };
    for (const p of boardState.pieces) {
      if (p.currentAgencyId) {
        grouped[p.currentAgencyId].push(p);
      }
    }
    return grouped;
  }, [boardState.pieces]);

  const nextCode = useMemo(() => {
    let maxNum = 0;
    for (const p of boardState.pieces) {
      const m = p.code.match(/\d+/);
      if (m) {
        const n = parseInt(m[0], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    return `#${String(maxNum + 1).padStart(2, '0')}`;
  }, [boardState.pieces]);

  const getQuotaCheckForAgency = useCallback(
    (agencyId: AgencyId): QuotaCheckResult | null => {
      if (!activeDragPiece) return null;
      if (overDroppableId !== `agency-${agencyId}`) return null;
      return checkAgencyQuota(agencyId, activeDragPiece, boardState.pieces, boardState.quotas);
    },
    [activeDragPiece, overDroppableId, boardState.pieces, boardState.quotas]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    setActiveDragId(id);
    playBoardSound('pickup', boardState.soundEnabled);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setOverDroppableId(event.over ? String(event.over.id) : null);
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
    setOverDroppableId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    setOverDroppableId(null);

    if (!over) return;

    const draggedId = String(active.id);
    const piece = boardState.pieces.find((p) => p.id === draggedId);
    if (!piece) return;

    const targetId = String(over.id);

    if (targetId === 'staging') {
      if (piece.currentAgencyId === null) return;
      const now = new Date().toISOString();
      setBoardState((prev) => ({
        ...prev,
        lastSavedAt: now,
        pieces: prev.pieces.map((p) =>
          p.id === draggedId ? { ...p, currentAgencyId: null } : p
        ),
      }));
      playBoardSound('drop', boardState.soundEnabled);
      return;
    }

    if (targetId.startsWith('agency-')) {
      const targetAgencyId = targetId.replace('agency-', '') as AgencyId;
      if (piece.currentAgencyId === targetAgencyId) return;

      const check = checkAgencyQuota(
        targetAgencyId,
        piece,
        boardState.pieces,
        boardState.quotas
      );

      const now = new Date().toISOString();
      setBoardState((prev) => ({
        ...prev,
        lastSavedAt: now,
        pieces: prev.pieces.map((p) =>
          p.id === draggedId ? { ...p, currentAgencyId: targetAgencyId } : p
        ),
      }));

      if (!check.allowed) {
        playBoardSound('blocked', boardState.soundEnabled);
        showToast(
          `Vượt định mức: ${check.reason ?? `${AGENCY_MAP[targetAgencyId].shortName} vượt giới hạn`}`,
          'warning'
        );
      } else {
        playBoardSound('drop', boardState.soundEnabled);
      }
    }
  };

  const handleSavePiece = (updated: PersonnelPiece, isNew: boolean) => {
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      pieces: isNew
        ? [...prev.pieces, updated]
        : prev.pieces.map((p) => (p.id === updated.id ? updated : p)),
    }));
    playBoardSound('save', boardState.soundEnabled);
    showToast(isNew ? `Đã thêm quân cờ ${updated.displayName}` : `Đã cập nhật ${updated.displayName}`);
    setSelectedPiece(null);
    setIsCreatingPiece(false);
    setCreateDefaultAgencyId(null);
  };

  const handleDeletePiece = (pieceId: string) => {
    const target = boardState.pieces.find((p) => p.id === pieceId);
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      pieces: prev.pieces.filter((p) => p.id !== pieceId),
    }));
    setSelectedPiece(null);
    setIsCreatingPiece(false);
    if (target) {
      showToast(`Đã xóa quân cờ ${target.displayName}`);
    }
  };

  const handleSaveQuota = (agencyId: AgencyId, newQuota: AgencyQuota) => {
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      quotas: {
        ...prev.quotas,
        [agencyId]: newQuota,
      },
    }));
    playBoardSound('save', boardState.soundEnabled);
    showToast(`Đã cập nhật định mức ${AGENCY_MAP[agencyId].shortName}`);
  };

  const handleQuickSavePlan = () => {
    const now = new Date().toISOString();
    const newPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      name: `Phương án ${savedPlans.length + 1} (${formatTimeVi(now)})`,
      savedAt: now,
      pieces: boardState.pieces.map((p) => ({ ...p })),
      quotas: cloneQuotas(boardState.quotas),
    };
    setSavedPlans((prev) => [newPlan, ...prev]);
    setBoardState((prev) => ({ ...prev, lastSavedAt: now }));
    playBoardSound('save', boardState.soundEnabled);
    showToast(`Đã lưu "${newPlan.name}"`);
  };

  const handleSaveNamedPlan = (planName: string) => {
    const now = new Date().toISOString();
    const newPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      name: planName,
      savedAt: now,
      pieces: boardState.pieces.map((p) => ({ ...p })),
      quotas: cloneQuotas(boardState.quotas),
    };
    setSavedPlans((prev) => [newPlan, ...prev]);
    setBoardState((prev) => ({ ...prev, lastSavedAt: now }));
    playBoardSound('save', boardState.soundEnabled);
    showToast(`Đã lưu "${planName}"`);
  };

  const handleLoadPlan = (plan: SavedPlan) => {
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      pieces: plan.pieces.map((p) => ({ ...p })),
      quotas: cloneQuotas(plan.quotas),
    }));
    playBoardSound('drop', boardState.soundEnabled);
    showToast(`Đã mở "${plan.name}"`);
    setShowSavedDrawer(false);
  };

  const handleDeletePlan = (planId: string) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
    showToast('Đã xóa bản lưu phương án');
  };

  const handleResetToInitial = () => {
    const initialPlacementById = new Map(
      INITIAL_PIECES.map((p) => [p.id, p.currentAgencyId])
    );
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      pieces: prev.pieces.map((p) => ({
        ...p,
        currentAgencyId: initialPlacementById.has(p.id)
          ? (initialPlacementById.get(p.id) ?? null)
          : null,
      })),
    }));
    playBoardSound('drop', boardState.soundEnabled);
    showToast('Đã quay về phương án ban đầu');
  };

  const handleResetDefault = () => {
    const now = new Date().toISOString();
    setBoardState((prev) => ({
      ...prev,
      lastSavedAt: now,
      pieces: INITIAL_PIECES.map((p) => ({ ...p })),
      quotas: cloneQuotas(DEFAULT_QUOTAS),
    }));
    playBoardSound('drop', boardState.soundEnabled);
    showToast('Đã khôi phục danh sách quân cờ mặc định');
    setShowSavedDrawer(false);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      pieces: boardState.pieces,
      quotas: boardState.quotas,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phuong-an-nhan-su-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu JSON');
  };

  const handleExportPng4K = async () => {
    if (isExportingPng) return;
    setShowSaveMenu(false);
    setIsExportingPng(true);
    try {
      const result = await exportBoardToPng4K(boardState.pieces, boardState.quotas);
      playBoardSound('save', boardState.soundEnabled);
      showToast(`Đã lưu ảnh PNG 4K (${result.width}×${result.height}px)`);
    } catch {
      showToast('Không thể xuất ảnh PNG 4K. Vui lòng thử lại.', 'warning');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.pieces)) {
          throw new Error('Invalid format');
        }
        const now = new Date().toISOString();
        setBoardState((prev) => ({
          ...prev,
          lastSavedAt: now,
          pieces: parsed.pieces,
          quotas: parsed.quotas
            ? { ...cloneQuotas(DEFAULT_QUOTAS), ...parsed.quotas }
            : prev.quotas,
        }));
        playBoardSound('save', boardState.soundEnabled);
        showToast('Đã nhập phương án từ tệp JSON');
        setShowSavedDrawer(false);
      } catch {
        showToast('Tệp JSON không đúng định dạng phương án.', 'warning');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F0] text-[#1C1B18]">
      {/* Top Bar Contract: 1-row, 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E2DFD5]">
        <div className="max-w-[1920px] mx-auto px-4 lg:px-5 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title (single text element) */}
          <span
            className="text-[17px] font-extrabold tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Điều phối Nhân sự
          </span>

          {/* Zone 2: Clean single-line text links */}
          <nav
            aria-label="Công cụ bảng điều phối"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#57534E]"
          >
            <button
              type="button"
              onClick={() => setShowSummaryModal(true)}
              className="hover:text-[#1C1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Thống kê tổng
            </button>
            <button
              type="button"
              onClick={() => setShowSavedDrawer(true)}
              className="hover:text-[#1C1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Phương án đã lưu ({savedPlans.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPiece(null);
                setIsCreatingPiece(true);
              }}
              className="hover:text-[#1C1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Thêm nhân sự
            </button>
            <button
              type="button"
              onClick={() =>
                setBoardState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              className="hover:text-[#1C1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Âm thanh: {boardState.soundEnabled ? 'Bật' : 'Tắt'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA with Save & 4K PNG Export menu */}
          <div ref={saveMenuRef} className="relative flex items-center shrink-0">
            <button
              type="button"
              disabled={isExportingPng}
              aria-haspopup="menu"
              aria-expanded={showSaveMenu}
              onClick={() => setShowSaveMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] disabled:opacity-65 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18] focus-visible:ring-offset-2"
            >
              <span>{isExportingPng ? 'Đang xuất 4K...' : 'Lưu phương án'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                  showSaveMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showSaveMenu && (
              <div
                role="menu"
                aria-label="Tùy chọn lưu phương án"
                className="absolute right-0 top-full mt-2 w-[264px] rounded-xl bg-white border border-[#DCD9CE] shadow-xl py-1.5 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowSaveMenu(false);
                    handleQuickSavePlan();
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F4F0] transition-colors flex items-start gap-2.5"
                >
                  <Save className="w-4 h-4 text-[#1C1B18] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1C1B18]">
                      Lưu bản chụp phương án
                    </div>
                    <div className="text-[11.5px] text-[#6B675E]">
                      Lưu nhanh vào danh sách phương án
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleExportPng4K()}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F4F0] transition-colors flex items-start gap-2.5 border-t border-[#F0EDE5]"
                >
                  <ImageDown className="w-4 h-4 text-[#1C1B18] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1C1B18]">
                      Lưu ảnh màn hình (PNG 4K)
                    </div>
                    <div className="text-[11.5px] text-[#6B675E]">
                      Độ phân giải 4K (3840px), đủ toàn bộ 6 ô
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowSaveMenu(false);
                    handleExportJson();
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F4F0] transition-colors flex items-start gap-2.5 border-t border-[#F0EDE5]"
                >
                  <Download className="w-4 h-4 text-[#57534E] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#1C1B18]">
                      Xuất tệp sao lưu (JSON)
                    </div>
                    <div className="text-[11.5px] text-[#6B675E]">
                      Lưu dữ liệu để mở lại trên máy khác
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile secondary quick bar */}
        <div className="md:hidden px-4 py-2 border-t border-[#ECEAE2] flex items-center justify-between gap-4 text-[12.5px] font-medium text-[#57534E] overflow-x-auto">
          <button
            type="button"
            onClick={() => setShowSummaryModal(true)}
            className="whitespace-nowrap shrink-0 hover:text-[#1C1B18]"
          >
            Thống kê tổng
          </button>
          <button
            type="button"
            onClick={() => setShowSavedDrawer(true)}
            className="whitespace-nowrap shrink-0 hover:text-[#1C1B18]"
          >
            Phương án ({savedPlans.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPiece(null);
              setIsCreatingPiece(true);
            }}
            className="whitespace-nowrap shrink-0 hover:text-[#1C1B18]"
          >
            Thêm nhân sự
          </button>
          <button
            type="button"
            onClick={() =>
              setBoardState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            className="whitespace-nowrap shrink-0 hover:text-[#1C1B18]"
          >
            Âm thanh: {boardState.soundEnabled ? 'Bật' : 'Tắt'}
          </button>
        </div>
      </header>

      {/* Main 3-Column Tactical Board: Left 3 Agencies | Center Circulation Corridor | Right 3 Agencies */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-3 lg:px-4 py-3 flex flex-col">
        {/* Quiet unboxed summary line */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#6B675E]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            <span className="font-semibold text-[#1C1B18]">6 cơ quan</span>
            <span aria-hidden="true">·</span>
            <span>{boardState.pieces.length} quân cờ nhân sự</span>
            <span aria-hidden="true">·</span>
            <span>Đã xếp {assignedCount}</span>
            <span aria-hidden="true">·</span>
            <span>Chờ điều phối {stagingPieces.length}</span>
          </div>
          <div className="text-[12px] text-[#78716C] tabular-nums">
            Kéo thả để điều chuyển · Nhấn vào quân cờ để xem và sửa hồ sơ · Tự động lưu ({formatTimeVi(boardState.lastSavedAt)})
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={customCollisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex-1 grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1.28fr)_minmax(0,0.84fr)_minmax(0,1.28fr)] min-[1440px]:grid-cols-[minmax(0,1.42fr)_minmax(0,0.76fr)_minmax(0,1.42fr)] gap-3.5 items-stretch min-[900px]:h-[calc(100vh-106px)] min-[900px]:min-h-[760px]">
            {/* LEFT COLUMN: Mặt trận Tổ quốc (2x) + Đoàn Thanh niên (1x) + Hội Phụ nữ (1x) */}
            <div className="grid grid-rows-[2fr_1fr_1fr] gap-3 min-h-0 min-w-0">
              {leftAgencies.map((agency) => {
                const isDouble = agency.id === 'mttq';
                return (
                  <div
                    key={agency.id}
                    className={`${isDouble ? 'min-h-[340px]' : 'min-h-[180px]'} min-[900px]:min-h-0 h-full min-w-0`}
                  >
                    <AgencyBox
                      agency={agency}
                      pieces={piecesByAgency[agency.id]}
                      quota={boardState.quotas[agency.id]}
                      activeDragPiece={activeDragPiece}
                      quotaCheck={getQuotaCheckForAgency(agency.id)}
                      onSelectPiece={(p) => {
                        setIsCreatingPiece(false);
                        setSelectedPiece(p);
                      }}
                      onEditQuota={(a) => setEditingQuotaAgency(a)}
                      onFocusAgency={(a) => setFocusedAgency(a)}
                    />
                  </div>
                );
              })}
            </div>

            {/* CENTER COLUMN: Circulation & Coordination Corridor */}
            <div className="flex flex-col min-h-0 min-w-0 h-full">
              <CirculationCorridor
                stagingPieces={stagingPieces}
                totalPiecesCount={boardState.pieces.length}
                assignedCount={assignedCount}
                isDraggingActive={activeDragId !== null}
                onSelectPiece={(p) => {
                  setIsCreatingPiece(false);
                  setSelectedPiece(p);
                }}
                onAddPiece={() => {
                  setSelectedPiece(null);
                  setIsCreatingPiece(true);
                }}
                onResetToInitial={handleResetToInitial}
              />
            </div>

            {/* RIGHT COLUMN: Liên đoàn Lao động (2x) + Hội Nông dân (1x) + Hội Cựu chiến binh (1x) */}
            <div className="grid grid-rows-[2fr_1fr_1fr] gap-3 min-h-0 min-w-0">
              {rightAgencies.map((agency) => {
                const isDouble = agency.id === 'congdoan';
                return (
                  <div
                    key={agency.id}
                    className={`${isDouble ? 'min-h-[340px]' : 'min-h-[180px]'} min-[900px]:min-h-0 h-full min-w-0`}
                  >
                    <AgencyBox
                      agency={agency}
                      pieces={piecesByAgency[agency.id]}
                      quota={boardState.quotas[agency.id]}
                      activeDragPiece={activeDragPiece}
                      quotaCheck={getQuotaCheckForAgency(agency.id)}
                      onSelectPiece={(p) => {
                        setIsCreatingPiece(false);
                        setSelectedPiece(p);
                      }}
                      onEditQuota={(a) => setEditingQuotaAgency(a)}
                      onFocusAgency={(a) => setFocusedAgency(a)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <DragOverlay dropAnimation={{ duration: 160, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}>
            {activeDragPiece ? <PieceVisual piece={activeDragPiece} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Expanded Center Agency View */}
      {focusedAgency && (
        <AgencyFocusModal
          agency={focusedAgency}
          allPieces={boardState.pieces}
          quotas={boardState.quotas}
          onSwitchAgency={(a) => setFocusedAgency(a)}
          onSelectPiece={(p) => {
            setIsCreatingPiece(false);
            setSelectedPiece(p);
          }}
          onEditQuota={(a) => setEditingQuotaAgency(a)}
          onAddPieceToAgency={(agencyId) => {
            setSelectedPiece(null);
            setCreateDefaultAgencyId(agencyId);
            setIsCreatingPiece(true);
          }}
          onClose={() => setFocusedAgency(null)}
        />
      )}

      {/* Piece Detail / Create Drawer */}
      {(selectedPiece || isCreatingPiece) && (
        <PieceDetailModal
          piece={selectedPiece}
          isCreating={isCreatingPiece}
          defaultAgencyId={createDefaultAgencyId}
          allPieces={boardState.pieces}
          quotas={boardState.quotas}
          nextCode={nextCode}
          onSave={handleSavePiece}
          onDelete={handleDeletePiece}
          onClose={() => {
            setSelectedPiece(null);
            setIsCreatingPiece(false);
            setCreateDefaultAgencyId(null);
          }}
        />
      )}

      {/* Agency Quota Settings Modal */}
      {editingQuotaAgency && (
        <QuotaModal
          agency={editingQuotaAgency}
          quota={boardState.quotas[editingQuotaAgency.id]}
          currentPieces={piecesByAgency[editingQuotaAgency.id]}
          onSave={handleSaveQuota}
          onClose={() => setEditingQuotaAgency(null)}
        />
      )}

      {/* Saved Plans Drawer */}
      {showSavedDrawer && (
        <SavedPlansDrawer
          plans={savedPlans}
          lastSavedAt={boardState.lastSavedAt}
          onSavePlan={handleSaveNamedPlan}
          onLoadPlan={handleLoadPlan}
          onDeletePlan={handleDeletePlan}
          onExportJson={handleExportJson}
          onExportPng4K={() => void handleExportPng4K()}
          isExportingPng={isExportingPng}
          onImportJson={handleImportJson}
          onResetDefault={handleResetDefault}
          onClose={() => setShowSavedDrawer(false)}
        />
      )}

      {/* Full Summary Modal */}
      {showSummaryModal && (
        <SummaryModal
          pieces={boardState.pieces}
          quotas={boardState.quotas}
          onClose={() => setShowSummaryModal(false)}
        />
      )}

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={[
            'fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg shadow-lg border text-[13px] font-medium flex items-center gap-2 whitespace-nowrap',
            toast.kind === 'warning'
              ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
              : 'bg-[#1C1B18] border-[#1C1B18] text-white',
          ].join(' ')}
        >
          {toast.kind === 'warning' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Check className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
