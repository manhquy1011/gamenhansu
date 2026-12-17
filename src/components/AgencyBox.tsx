import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SlidersHorizontal, AlertCircle, Maximize2, ChevronUp, ChevronDown } from 'lucide-react';
import { AGENCY_MAP } from '../data/initialData';
import { Agency, AgencyId, AgencyQuota, PersonnelPiece, QuotaCheckResult } from '../types';
import { PIECE_BASE_DIMENSIONS, PersonnelPieceCard } from './PersonnelPieceCard';

interface AgencyBoxProps {
  agency: Agency;
  pieces: PersonnelPiece[];
  quota: AgencyQuota;
  activeDragPiece: PersonnelPiece | null;
  quotaCheck: QuotaCheckResult | null;
  onSelectPiece: (piece: PersonnelPiece) => void;
  onEditQuota: (agency: Agency) => void;
  onFocusAgency: (agency: Agency) => void;
}

const SIZE_ORDER: Record<PersonnelPiece['size'], number> = {
  large: 0,
  medium: 1,
  small: 2,
};

const ROOM_COLS_BY_SIZE: Record<PersonnelPiece['size'], number> = {
  large: 4,
  medium: 6,
  small: 8,
};

function computeAutoFitScale(
  groups: PersonnelPiece[][],
  innerWidth: number,
  innerHeight: number
): { scale: number; gap: number; tierGap: number } {
  if (groups.length === 0 || innerWidth <= 40 || innerHeight <= 40) {
    return { scale: 0.82, gap: 6, tierGap: 8 };
  }

  // Keep pieces legible (>= 0.64 when width permits) so crowded agencies scroll cleanly instead of shrinking too tiny
  const MAX_SCALE = 0.88;
  const MIN_SCALE = 0.64;
  const STEP = 0.02;

  for (let s = MAX_SCALE; s >= MIN_SCALE - 0.001; s -= STEP) {
    const scale = Math.max(MIN_SCALE, Number(s.toFixed(2)));
    const gap = Math.max(4, Math.round(6 * scale));
    const tierGap = Math.max(6, Math.round(9 * scale));

    let fitsWidth = true;
    let totalHeight = 0;

    groups.forEach((group, groupIdx) => {
      const size = group[0].size;
      const cols = ROOM_COLS_BY_SIZE[size];
      const base = PIECE_BASE_DIMENSIONS[size];
      const w = Math.ceil(base.width * scale);
      const h = Math.ceil((base.height + 3) * scale);

      const requiredRowWidth = cols * w + (cols - 1) * gap;
      if (requiredRowWidth > innerWidth) {
        fitsWidth = false;
      }

      if (groupIdx > 0) {
        totalHeight += tierGap;
      }

      const rowCount = Math.ceil(group.length / cols);
      totalHeight += rowCount * h + Math.max(0, rowCount - 1) * gap;
    });

    if (fitsWidth && totalHeight <= innerHeight) {
      return { scale, gap, tierGap };
    }
  }

  // Fallback: guarantee horizontal fit for 4/6/8 columns while keeping readable height and enabling vertical scroll
  const fallbackGap = 4;
  const maxWidthFittingScale = Math.min(
    ...groups.map((g) => {
      const size = g[0].size;
      const cols = ROOM_COLS_BY_SIZE[size];
      const usableWidth = Math.max(40, innerWidth - (cols - 1) * fallbackGap - cols);
      return Math.max(
        0.28,
        Math.floor((usableWidth / (cols * PIECE_BASE_DIMENSIONS[size].width)) * 100) / 100
      );
    })
  );
  const safeWidthScale = Math.min(MIN_SCALE, maxWidthFittingScale);

  return { scale: safeWidthScale, gap: fallbackGap, tierGap: 7 };
}

export const AgencyBox: React.FC<AgencyBoxProps> = ({
  agency,
  pieces,
  quota,
  activeDragPiece,
  quotaCheck,
  onSelectPiece,
  onEditQuota,
  onFocusAgency,
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `agency-${agency.id}`,
    data: { agencyId: agency.id },
  });

  const piecesAreaRef = useRef<HTMLDivElement | null>(null);
  const [areaSize, setAreaSize] = useState<{ width: number; height: number }>({
    width: 340,
    height: 148,
  });
  const [scrollState, setScrollState] = useState<{
    canScrollUp: boolean;
    canScrollDown: boolean;
  }>({ canScrollUp: false, canScrollDown: false });
  const [isHovered, setIsHovered] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = piecesAreaRef.current;
    if (!el) return;
    const canUp = el.scrollTop > 2;
    const canDown = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
    setScrollState((prev) =>
      prev.canScrollUp !== canUp || prev.canScrollDown !== canDown
        ? { canScrollUp: canUp, canScrollDown: canDown }
        : prev
    );
  }, []);

  const handleStepScroll = (direction: 'up' | 'down') => {
    const el = piecesAreaRef.current;
    if (!el) return;
    const step = Math.max(90, Math.round(el.clientHeight * 0.7));
    el.scrollBy({
      top: direction === 'down' ? step : -step,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const el = piecesAreaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      // Use clientWidth/clientHeight so OS scrollbars never cause horizontal overflow
      // Subtract padding (10px * 2 = 20px) for exact inner packing box
      const innerW = Math.max(120, Math.floor(el.clientWidth) - 20);
      const innerH = Math.max(96, Math.floor(el.clientHeight) - 20);
      setAreaSize((prev) =>
        Math.abs(prev.width - innerW) > 2 || Math.abs(prev.height - innerH) > 2
          ? { width: innerW, height: innerH }
          : prev
      );
      updateScrollState();
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateScrollState]);

  const groupedBySize = useMemo(() => {
    const sorted = [...pieces].sort((a, b) => {
      const sizeDiff = SIZE_ORDER[a.size] - SIZE_ORDER[b.size];
      if (sizeDiff !== 0) return sizeDiff;
      return a.code.localeCompare(b.code, undefined, { numeric: true });
    });

    const large = sorted.filter((p) => p.size === 'large');
    const medium = sorted.filter((p) => p.size === 'medium');
    const small = sorted.filter((p) => p.size === 'small');

    return [large, medium, small].filter((g) => g.length > 0);
  }, [pieces]);

  const { scale: fitScale, gap: fitGap, tierGap: fitTierGap } = useMemo(
    () => computeAutoFitScale(groupedBySize, areaSize.width, areaSize.height),
    [groupedBySize, areaSize.width, areaSize.height]
  );

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateScrollState);
    return () => window.cancelAnimationFrame(raf);
  }, [pieces.length, fitScale, areaSize.width, areaSize.height, updateScrollState]);

  const hasScrollOverflow = scrollState.canScrollUp || scrollState.canScrollDown;

  const counts = useMemo(() => {
    let large = 0;
    let medium = 0;
    let small = 0;
    const byOrigin: Partial<Record<AgencyId, number>> = {};

    for (const p of pieces) {
      if (p.size === 'large') large++;
      else if (p.size === 'medium') medium++;
      else small++;
      byOrigin[p.originAgencyId] = (byOrigin[p.originAgencyId] ?? 0) + 1;
    }

    return {
      total: pieces.length,
      large,
      medium,
      small,
      byOrigin: Object.entries(byOrigin) as [AgencyId, number][],
    };
  }, [pieces]);

  const fillPercent = quota.maxTotal > 0 ? Math.min(100, Math.round((counts.total / quota.maxTotal) * 100)) : counts.total > 0 ? 100 : 0;
  const overTotal = counts.total > quota.maxTotal;
  const overLarge = counts.large > quota.maxLarge;
  const overMedium = counts.medium > quota.maxMedium;
  const overSmall = counts.small > quota.maxSmall;
  const isOverLimit = overTotal || overLarge || overMedium || overSmall;
  const isFull = counts.total >= quota.maxTotal;

  const isDraggingHere = activeDragPiece !== null && isOver;
  const willExceedHere = isDraggingHere && quotaCheck !== null && !quotaCheck.allowed;
  const isValidHere = isDraggingHere && (quotaCheck === null || quotaCheck.allowed);

  const statusText = isOverLimit
    ? 'Vượt ĐM'
    : isFull
      ? 'Đã đầy'
      : counts.total === 0
        ? 'Trống'
        : 'Còn chỗ';

  const statusColorClass = isOverLimit
    ? 'text-[#B91C1C] font-semibold'
    : isFull
      ? 'text-[#B45309]'
      : 'text-[#57534E]';

  const statsPanel = (
    <aside
      aria-label={`Thống kê ${agency.name}`}
      className="w-[96px] xl:w-[112px] shrink-0 flex flex-col justify-between px-2 py-2 bg-white/95 min-h-0"
      style={{
        borderRight: agency.column === 'left' ? `1px solid ${isOverLimit ? '#FCA5A5' : agency.theme.roomBorder}` : undefined,
        borderLeft: agency.column === 'right' ? `1px solid ${isOverLimit ? '#FCA5A5' : agency.theme.roomBorder}` : undefined,
      }}
    >
      <div className="min-h-0 overflow-y-auto">
        <div
          className={[
            'px-1 py-0.5 -mx-1 rounded-md transition-colors',
            overTotal ? 'bg-[#FEE2E2] text-[#991B1B]' : '',
          ].join(' ')}
        >
          <div className="flex items-baseline justify-between gap-1">
            <span className={`text-[10.5px] font-medium whitespace-nowrap ${overTotal ? 'text-[#991B1B] font-semibold' : 'text-[#6B675E]'}`}>
              Tổng
            </span>
            <span
              className={`font-mono tabular-nums text-[13.5px] font-bold whitespace-nowrap ${
                overTotal ? 'text-[#B91C1C]' : 'text-[#1C1B18]'
              }`}
            >
              {counts.total}
              <span className={`text-[10.5px] font-medium ${overTotal ? 'text-[#B91C1C]' : 'text-[#78716C]'}`}>
                /{quota.maxTotal}
              </span>
            </span>
          </div>

          {/* Thin capacity meter */}
          <div className={`mt-1 h-1.5 w-full rounded-full overflow-hidden ${overTotal ? 'bg-[#FECACA]' : 'bg-[#E7E5DF]'}`}>
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${fillPercent}%`,
                backgroundColor: isOverLimit
                  ? '#DC2626'
                  : isFull
                    ? '#D97706'
                    : agency.theme.roomAccent,
              }}
            />
          </div>
        </div>

        <div className={`mt-1 text-[10.5px] flex items-center gap-1 whitespace-nowrap ${statusColorClass}`}>
          {isOverLimit && <AlertCircle className="w-3 h-3 shrink-0 text-[#DC2626]" />}
          <span className="truncate">{statusText}</span>
        </div>

        {/* 3-size breakdown with per-row red highlight when exceeded */}
        <div className="mt-1.5 pt-1.5 border-t border-[#ECEAE2] space-y-0.5 text-[11px]">
          <div
            title="Lãnh đạo cấp cơ quan (Cỡ lớn)"
            className={[
              'flex items-center justify-between gap-1 px-1 py-0.5 -mx-1 rounded transition-colors',
              overLarge ? 'bg-[#FEE2E2] text-[#991B1B] font-semibold' : '',
            ].join(' ')}
          >
            <span className={overLarge ? 'text-[#991B1B]' : 'text-[#57534E]'}>Lớn</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                overLarge
                  ? 'text-[#B91C1C]'
                  : counts.large >= quota.maxLarge
                    ? 'text-[#B45309]'
                    : 'text-[#1C1B18]'
              }`}
            >
              {counts.large}/{quota.maxLarge}
            </span>
          </div>
          <div
            title="Lãnh đạo cấp phòng (Cỡ nhỡ)"
            className={[
              'flex items-center justify-between gap-1 px-1 py-0.5 -mx-1 rounded transition-colors',
              overMedium ? 'bg-[#FEE2E2] text-[#991B1B] font-semibold' : '',
            ].join(' ')}
          >
            <span className={overMedium ? 'text-[#991B1B]' : 'text-[#57534E]'}>Nhỡ</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                overMedium
                  ? 'text-[#B91C1C]'
                  : counts.medium >= quota.maxMedium
                    ? 'text-[#B45309]'
                    : 'text-[#1C1B18]'
              }`}
            >
              {counts.medium}/{quota.maxMedium}
            </span>
          </div>
          <div
            title="Chuyên viên (Cỡ bé)"
            className={[
              'flex items-center justify-between gap-1 px-1 py-0.5 -mx-1 rounded transition-colors',
              overSmall ? 'bg-[#FEE2E2] text-[#991B1B] font-semibold' : '',
            ].join(' ')}
          >
            <span className={overSmall ? 'text-[#991B1B]' : 'text-[#57534E]'}>Bé</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                overSmall
                  ? 'text-[#B91C1C]'
                  : counts.small >= quota.maxSmall
                    ? 'text-[#B45309]'
                    : 'text-[#1C1B18]'
              }`}
            >
              {counts.small}/{quota.maxSmall}
            </span>
          </div>
        </div>

        {/* Color origin composition */}
        {counts.byOrigin.length > 0 && (
          <div className="mt-1.5 pt-1.5 border-t border-[#ECEAE2]">
            <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
              {counts.byOrigin.map(([originId, qty]) => {
                const origin = AGENCY_MAP[originId];
                return (
                  <span
                    key={originId}
                    title={`Màu gốc ${origin.name}: ${qty} người`}
                    className="inline-flex items-center gap-0.5 text-[10.5px] font-mono tabular-nums text-[#292524]"
                  >
                    <span
                      className="w-2 h-2 rounded-[2px] border border-black/15 shrink-0"
                      style={{ backgroundColor: origin.theme.pieceBg }}
                    />
                    {qty}
                  </span>
                );
              })}
            </div>
          </div>
        )}
        {/* Compact muted planning note in the stats column */}
        {(agency.shortNote || agency.note) && (
          <p
            title={agency.note || agency.shortNote}
            className="mt-1.5 pt-1.5 border-t border-[#ECEAE2] text-[9.5px] xl:text-[10px] leading-[1.35] text-[#78716C] italic break-words"
          >
            {agency.shortNote || agency.note}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onEditQuota(agency)}
        className="mt-1.5 shrink-0 w-full inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-medium text-[#44403C] bg-[#F5F4F0] hover:bg-[#EAE7DF] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18]"
      >
        <SlidersHorizontal className="w-3 h-3 shrink-0" />
        Định mức
      </button>
    </aside>
  );

  const dropRoomPanel = (
    <div
      ref={setNodeRef}
      className="flex-1 min-w-0 flex flex-col overflow-hidden transition-colors duration-150"
      style={{
        backgroundColor: willExceedHere
          ? '#FEF2F2'
          : isValidHere
            ? agency.theme.roomDropBg
            : agency.theme.roomBg,
      }}
    >
      {/* Room header strip — click agency name to expand to center screen */}
      <div
        className="px-3.5 py-2 flex items-center justify-between gap-2 border-b shrink-0"
        style={{
          backgroundColor: agency.theme.roomHeaderBg,
          borderColor: agency.theme.roomBorder,
        }}
      >
        <button
          type="button"
          onClick={() => onFocusAgency(agency)}
          title={`Phóng to xem chi tiết ${agency.name}`}
          className="group flex items-center gap-2 min-w-0 text-left rounded-md -ml-1 px-1 py-0.5 hover:bg-black/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18]"
        >
          <span
            className="w-3 h-3 rounded-[4px] border border-black/15 shrink-0"
            style={{ backgroundColor: agency.theme.pieceBg }}
            aria-hidden="true"
          />
          <h2
            className="text-[14px] font-bold tracking-tight truncate group-hover:underline underline-offset-2"
            style={{ color: agency.theme.roomText, fontFamily: 'var(--font-display)' }}
          >
            {agency.name}
          </h2>
          <Maximize2
            className="w-3.5 h-3.5 shrink-0 opacity-45 group-hover:opacity-90 transition-opacity"
            style={{ color: agency.theme.roomText }}
            aria-hidden="true"
          />
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          {hasScrollOverflow && (
            <div
              className="inline-flex items-center rounded-md border bg-white/80 overflow-hidden"
              style={{ borderColor: agency.theme.roomBorder }}
              aria-label={`Cuộn danh sách ${agency.name}`}
            >
              <button
                type="button"
                onClick={() => handleStepScroll('up')}
                disabled={!scrollState.canScrollUp}
                title="Cuộn lên"
                aria-label="Cuộn lên"
                className="p-1 transition-colors hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ color: agency.theme.roomText }}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStepScroll('down')}
                disabled={!scrollState.canScrollDown}
                title="Cuộn xuống"
                aria-label="Cuộn xuống"
                className="p-1 border-l transition-colors hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ color: agency.theme.roomText, borderColor: agency.theme.roomBorder }}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <span
            className="text-[11px] font-medium whitespace-nowrap shrink-0 opacity-80"
            style={{ color: agency.theme.roomText }}
          >
            {agency.theme.colorName}
          </span>
        </div>
      </div>

      {/* Warning banner when hovering over a room that will exceed quota (drop still allowed) */}
      {willExceedHere && quotaCheck?.reason && (
        <div className="mx-2.5 mt-2 px-2.5 py-1.5 rounded-md bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-[11.5px] font-medium flex items-center gap-1.5 shrink-0">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Cảnh báo: {quotaCheck.reason} (vẫn có thể thả)</span>
        </div>
      )}

      {/* Auto-fitting pieces frame grouped by size on separate rows, with scroll controls when overflowing */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={piecesAreaRef}
          onScroll={updateScrollState}
          className="flex-1 min-h-[120px] min-[900px]:min-h-0 p-2.5 overflow-y-auto overflow-x-hidden flex flex-col items-stretch"
        >
          {groupedBySize.length === 0 ? (
            <div className="w-full h-full min-h-[96px] flex flex-col items-center justify-center text-center px-3">
              <span
                className="text-[12px] font-medium opacity-70"
                style={{ color: agency.theme.roomText }}
              >
                {isValidHere || willExceedHere
                  ? `Thả quân cờ vào ${agency.shortName}`
                  : 'Kéo thả quân cờ từ khu lưu thông vào đây'}
              </span>
            </div>
          ) : (
            <div className="w-full flex flex-col" style={{ gap: `${fitTierGap}px` }}>
              {groupedBySize.map((group) => {
                const size = group[0].size;
                const cols = ROOM_COLS_BY_SIZE[size];
                const colWidth = Math.ceil(PIECE_BASE_DIMENSIONS[size].width * fitScale);
                return (
                  <div
                    key={size}
                    className="grid justify-start"
                    style={{
                      gridTemplateColumns: `repeat(${cols}, ${colWidth}px)`,
                      gap: `${fitGap}px`,
                    }}
                  >
                    {group.map((piece) => (
                      <PersonnelPieceCard
                        key={piece.id}
                        piece={piece}
                        scale={fitScale}
                        onSelect={onSelectPiece}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Floating scroll-down / scroll-up hint pill button at bottom-right when more pieces lie below */}
        {scrollState.canScrollDown && (
          <button
            type="button"
            onClick={() => handleStepScroll('down')}
            title="Cuộn xuống xem thêm quân cờ"
            aria-label="Cuộn xuống xem thêm quân cờ"
            className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-white/95 border shadow-sm hover:bg-white transition-colors"
            style={{
              borderColor: agency.theme.roomBorder,
              color: agency.theme.roomText,
            }}
          >
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            Xem thêm
          </button>
        )}
      </div>
    </div>
  );

  const showHoverBubble =
    Boolean(agency.hoverInfo && agency.hoverInfo.length > 0) &&
    isHovered &&
    activeDragPiece === null;
  const isTopRowAgency = agency.id === 'mttq' || agency.id === 'congdoan';

  return (
    <div
      className="relative h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Floating hover speech bubble with structural agency details */}
      {agency.hoverInfo && agency.hoverInfo.length > 0 && (
        <div
          role="tooltip"
          aria-hidden={!showHoverBubble}
          className={[
            'pointer-events-none absolute z-30 w-[380px] max-w-[92vw] rounded-xl bg-white border shadow-xl px-3.5 py-2.5 transition-all duration-150',
            isTopRowAgency ? 'top-[calc(100%+10px)]' : 'bottom-[calc(100%+10px)]',
            agency.column === 'right' ? 'right-3' : 'left-3',
            showHoverBubble
              ? 'opacity-100 translate-y-0'
              : isTopRowAgency
                ? 'opacity-0 -translate-y-1'
                : 'opacity-0 translate-y-1',
          ].join(' ')}
          style={{ borderColor: agency.theme.roomBorder }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <span
              className="w-2.5 h-2.5 rounded-[3px] border border-black/15 shrink-0"
              style={{ backgroundColor: agency.theme.pieceBg }}
              aria-hidden="true"
            />
            <span
              className="text-[12px] font-bold tracking-tight"
              style={{ color: agency.theme.roomText, fontFamily: 'var(--font-display)' }}
            >
              Thông tin cơ cấu · {agency.name}
            </span>
          </div>
          <div className="space-y-1 text-[12px] leading-[1.45] text-[#292524]">
            {agency.hoverInfo.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
          {/* Speech bubble pointer arrow */}
          <span
            aria-hidden="true"
            className={[
              'absolute w-3 h-3 rotate-45 bg-white',
              isTopRowAgency
                ? '-top-[6px] border-l border-t'
                : '-bottom-[6px] border-r border-b',
              agency.column === 'right' ? 'right-8' : 'left-8',
            ].join(' ')}
            style={{ borderColor: agency.theme.roomBorder }}
          />
        </div>
      )}

      <section
        aria-label={agency.name}
        className="flex items-stretch h-full rounded-xl border overflow-hidden transition-shadow duration-150"
        style={{
          borderColor: willExceedHere || isOverLimit
            ? '#DC2626'
            : isValidHere
              ? agency.theme.roomAccent
              : agency.theme.roomBorder,
          boxShadow: willExceedHere
            ? '0 0 0 2px rgba(220, 38, 38, 0.30)'
            : isOverLimit
              ? '0 0 0 1px rgba(220, 38, 38, 0.22)'
              : isValidHere
                ? `0 0 0 2px ${agency.theme.roomAccent}40`
                : '0 1px 2px rgba(28, 27, 24, 0.04)',
        }}
      >
        {agency.column === 'left' ? (
          <>
            {statsPanel}
            {dropRoomPanel}
          </>
        ) : (
          <>
            {dropRoomPanel}
            {statsPanel}
          </>
        )}
      </section>
    </div>
  );
};
