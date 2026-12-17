import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Search, RotateCcw, Plus } from 'lucide-react';
import { AGENCIES, AGENCY_MAP } from '../data/initialData';
import { AgencyId, PersonnelPiece, PieceSize } from '../types';
import { PIECE_BASE_DIMENSIONS, PersonnelPieceCard } from './PersonnelPieceCard';

interface CirculationCorridorProps {
  stagingPieces: PersonnelPiece[];
  totalPiecesCount: number;
  assignedCount: number;
  isDraggingActive: boolean;
  onSelectPiece: (piece: PersonnelPiece) => void;
  onAddPiece: () => void;
  onResetToInitial: () => void;
}

// Thứ tự cơ quan (màu sắc) ưu tiên trong khu vực lưu thông:
// Xanh da trời (phunu) -> Xanh nước biển (doan) -> Nâu (nongdan) -> Cam (congdoan) -> Vàng nhạt (mttq) -> Xanh lá (ccb)
const CORRIDOR_AGENCY_ORDER: AgencyId[] = [
  'phunu',
  'doan',
  'nongdan',
  'congdoan',
  'mttq',
  'ccb',
];

const SIZE_TIERS: PieceSize[] = ['large', 'medium', 'small'];

const ROW_COLS_BY_SIZE: Record<PieceSize, number> = {
  large: 2,
  medium: 3,
  small: 4,
};

const ROW_GAP_PX = 8;

// Maximum base width needed across the 3 row layouts (2 large / 3 medium / 4 small)
const MAX_ROW_BASE_WIDTH = Math.max(
  PIECE_BASE_DIMENSIONS.large.width * 2 + ROW_GAP_PX * 1,
  PIECE_BASE_DIMENSIONS.medium.width * 3 + ROW_GAP_PX * 2,
  PIECE_BASE_DIMENSIONS.small.width * 4 + ROW_GAP_PX * 3
);

export const CirculationCorridor: React.FC<CirculationCorridorProps> = ({
  stagingPieces,
  totalPiecesCount,
  assignedCount,
  isDraggingActive,
  onSelectPiece,
  onAddPiece,
  onResetToInitial,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState<'all' | PieceSize>('all');
  const [originFilter, setOriginFilter] = useState<'all' | AgencyId>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const trayRef = useRef<HTMLDivElement | null>(null);
  const [trayInnerWidth, setTrayInnerWidth] = useState<number>(360);

  const { isOver, setNodeRef } = useDroppable({
    id: 'staging',
    data: { agencyId: null },
  });

  useEffect(() => {
    const el = trayRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      // Subtract horizontal padding (p-3.5 = 28px) + subtle breathing margin
      const w = Math.max(160, Math.floor(el.clientWidth) - 32);
      setTrayInnerWidth((prev) => (Math.abs(prev - w) > 2 ? w : prev));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scale down smoothly if the center column narrows below the natural 3-medium / 4-small row width
  const corridorScale = useMemo(() => {
    const raw = trayInnerWidth / MAX_ROW_BASE_WIDTH;
    return Math.max(0.4, Math.min(1, Math.floor(raw * 100) / 100));
  }, [trayInnerWidth]);

  const groupedByAgencyAndSize = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = stagingPieces.filter((p) => {
      if (sizeFilter !== 'all' && p.size !== sizeFilter) return false;
      if (originFilter !== 'all' && p.originAgencyId !== originFilter) return false;
      if (
        q &&
        !p.displayName.toLowerCase().includes(q) &&
        !p.fullName.toLowerCase().includes(q) &&
        !p.code.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sections: {
      agencyId: AgencyId;
      totalCount: number;
      tiers: { size: PieceSize; pieces: PersonnelPiece[] }[];
    }[] = [];

    for (const agencyId of CORRIDOR_AGENCY_ORDER) {
      const agencyPieces = filtered
        .filter((p) => p.originAgencyId === agencyId)
        .sort((a, b) => a.code.localeCompare(b.code));

      if (agencyPieces.length === 0) continue;

      const tiers = SIZE_TIERS.map((size) => ({
        size,
        pieces: agencyPieces.filter((p) => p.size === size),
      })).filter((t) => t.pieces.length > 0);

      sections.push({
        agencyId,
        totalCount: agencyPieces.length,
        tiers,
      });
    }

    return sections;
  }, [stagingPieces, searchQuery, sizeFilter, originFilter]);

  const sizeCounts = useMemo(() => {
    let large = 0;
    let medium = 0;
    let small = 0;
    for (const p of stagingPieces) {
      if (p.size === 'large') large++;
      else if (p.size === 'medium') medium++;
      else small++;
    }
    return { large, medium, small };
  }, [stagingPieces]);

  const rowGap = Math.max(5, Math.round(ROW_GAP_PX * corridorScale));

  return (
    <section
      ref={setNodeRef}
      aria-label="Không gian lưu thông điều phối quân cờ"
      className={[
        'corridor-surface rounded-xl border flex flex-col h-full min-h-0 overflow-hidden transition-colors duration-150',
        isOver
          ? 'border-[#1C1B18] ring-2 ring-[#1C1B18]/15'
          : 'border-[#DCD9CE]',
      ].join(' ')}
    >
      {/* Corridor Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-[#E2DFD5] bg-[#F5F4F0]/90 rounded-t-xl shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              className="text-[15px] font-bold tracking-tight text-[#1C1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Không gian lưu thông
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B675E] tabular-nums">
              <span>{stagingPieces.length} chờ xếp</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{assignedCount}/{totalPiecesCount} đã bố trí</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onResetToInitial();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1.5 rounded-md text-[12px] font-semibold bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                >
                  Xác nhận
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1.5 rounded-md text-[12px] font-medium text-[#57534E] bg-[#E8E5DC] hover:bg-[#DDD9CE] transition-colors whitespace-nowrap"
                >
                  Hủy
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onAddPiece}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[12px] font-medium bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18] focus-visible:ring-offset-1"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  Thêm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  title="Quay về phương án ban đầu (các quân chờ về khu lưu thông, quân gốc về cơ quan gốc)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[12px] font-medium text-[#44403C] bg-[#E8E5DC] hover:bg-[#DDD9CE] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18]"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {/* Search + Color Filter */}
        <div className="mt-3 flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên..."
              className="w-full pl-8 pr-2.5 py-1.5 text-[12.5px] bg-white border border-[#DCD9CE] rounded-md text-[#1C1B18] placeholder:text-[#9A958B] focus:outline-none focus:border-[#1C1B18]"
            />
          </div>
          <select
            aria-label="Lọc theo màu cơ quan"
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value as 'all' | AgencyId)}
            className="px-2 py-1.5 text-[12px] bg-white border border-[#DCD9CE] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1C1B18] max-w-[132px]"
          >
            <option value="all">Tất cả màu</option>
            {AGENCIES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.theme.colorName} ({a.shortName})
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Size Filter Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Lọc theo kích cỡ quân cờ"
          className="mt-2.5 grid grid-cols-4 gap-1 p-1 bg-[#E7E4DC] rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'Tất cả', count: stagingPieces.length },
              { id: 'large', label: 'Lớn', count: sizeCounts.large },
              { id: 'medium', label: 'Nhỡ', count: sizeCounts.medium },
              { id: 'small', label: 'Bé', count: sizeCounts.small },
            ] as const
          ).map((tab) => {
            const active = sizeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSizeFilter(tab.id)}
                className={[
                  'px-1.5 py-1 rounded-md text-[11.5px] font-medium transition-colors whitespace-nowrap tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18]',
                  active
                    ? 'bg-white text-[#1C1B18] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1B18]',
                ].join(' ')}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Circulation staging tray grouped by Agency Color -> Size Tier (2 large / 3 medium / 4 small per row) */}
      <div ref={trayRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3.5 flex flex-col">
        {isOver && isDraggingActive && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-white/95 border border-[#1C1B18] text-[12px] font-medium text-[#1C1B18] text-center shrink-0">
            Thả quân cờ vào khu lưu thông để điều phối
          </div>
        )}

        {groupedByAgencyAndSize.length === 0 ? (
          <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center px-4">
            <p className="text-[13px] font-medium text-[#57534E]">
              {stagingPieces.length === 0
                ? 'Toàn bộ nhân sự đã được bố trí vào các cơ quan.'
                : 'Không tìm thấy quân cờ khớp bộ lọc.'}
            </p>
            {stagingPieces.length === 0 ? (
              <p className="mt-1 text-[12px] text-[#78716C]">
                Kéo bất kỳ quân cờ nào về đây để trung chuyển hoặc nhấn Thêm để tạo quân mới.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSizeFilter('all');
                  setOriginFilter('all');
                }}
                className="mt-2.5 text-[12px] font-medium text-[#1C1B18] underline underline-offset-4 hover:opacity-75"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByAgencyAndSize.map((section) => {
              const agency = AGENCY_MAP[section.agencyId];
              return (
                <div key={section.agencyId} className="space-y-2">
                  {/* Quiet color-group header */}
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#DFDCD2]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-[3px] border border-black/15 shrink-0"
                        style={{ backgroundColor: agency.theme.pieceBg }}
                        aria-hidden="true"
                      />
                      <span className="text-[11.5px] font-semibold text-[#44403C] truncate">
                        {agency.name}
                      </span>
                      <span className="text-[11px] text-[#78716C] whitespace-nowrap">
                        · {agency.theme.colorName}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-[#6B675E] shrink-0">
                      {section.totalCount}
                    </span>
                  </div>

                  {/* Size tiers: large (2/row) -> medium (3/row) -> small (4/row) */}
                  <div className="space-y-2">
                    {section.tiers.map(({ size, pieces }) => {
                      const cols = ROW_COLS_BY_SIZE[size];
                      const colWidth = Math.ceil(
                        PIECE_BASE_DIMENSIONS[size].width * corridorScale
                      );
                      return (
                        <div
                          key={size}
                          className="grid justify-start"
                          style={{
                            gridTemplateColumns: `repeat(${cols}, ${colWidth}px)`,
                            gap: `${rowGap}px`,
                          }}
                        >
                          {pieces.map((piece) => (
                            <PersonnelPieceCard
                              key={piece.id}
                              piece={piece}
                              scale={corridorScale}
                              onSelect={onSelectPiece}
                            />
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quiet Size Legend at bottom of corridor */}
        <div className="mt-auto pt-4">
          <div className="pt-3 border-t border-[#DFDCD2] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B675E]">
            <span>Lớn: 2/hàng</span>
            <span aria-hidden="true">·</span>
            <span>Nhỡ: 3/hàng</span>
            <span aria-hidden="true">·</span>
            <span>Bé: 4/hàng</span>
          </div>
        </div>
      </div>
    </section>
  );
};
