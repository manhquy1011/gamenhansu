import React, { useEffect, useMemo } from 'react';
import { X, SlidersHorizontal, AlertCircle, Plus } from 'lucide-react';
import { AGENCIES, AGENCY_MAP, SIZE_META } from '../data/initialData';
import { Agency, AgencyId, AgencyQuota, PersonnelPiece, PieceSize } from '../types';
import { PieceVisual } from './PersonnelPieceCard';

interface AgencyFocusModalProps {
  agency: Agency;
  allPieces: PersonnelPiece[];
  quotas: Record<AgencyId, AgencyQuota>;
  onSwitchAgency: (agency: Agency) => void;
  onSelectPiece: (piece: PersonnelPiece) => void;
  onEditQuota: (agency: Agency) => void;
  onAddPieceToAgency: (agencyId: AgencyId) => void;
  onClose: () => void;
}

const TIERS: { size: PieceSize; heading: string }[] = [
  { size: 'large', heading: 'Lãnh đạo cấp cơ quan (Cỡ lớn)' },
  { size: 'medium', heading: 'Lãnh đạo cấp phòng (Cỡ nhỡ)' },
  { size: 'small', heading: 'Chuyên viên (Cỡ bé)' },
];

export const AgencyFocusModal: React.FC<AgencyFocusModalProps> = ({
  agency,
  allPieces,
  quotas,
  onSwitchAgency,
  onSelectPiece,
  onEditQuota,
  onAddPieceToAgency,
  onClose,
}) => {
  const quota = quotas[agency.id];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const roomPieces = useMemo(() => {
    return allPieces
      .filter((p) => p.currentAgencyId === agency.id)
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [allPieces, agency.id]);

  const byTier = useMemo(() => {
    return {
      large: roomPieces.filter((p) => p.size === 'large'),
      medium: roomPieces.filter((p) => p.size === 'medium'),
      small: roomPieces.filter((p) => p.size === 'small'),
    };
  }, [roomPieces]);

  const byOrigin = useMemo(() => {
    const map: Partial<Record<AgencyId, number>> = {};
    for (const p of roomPieces) {
      map[p.originAgencyId] = (map[p.originAgencyId] ?? 0) + 1;
    }
    return Object.entries(map) as [AgencyId, number][];
  }, [roomPieces]);

  const total = roomPieces.length;
  const overTotal = total > quota.maxTotal;
  const overLarge = byTier.large.length > quota.maxLarge;
  const overMedium = byTier.medium.length > quota.maxMedium;
  const overSmall = byTier.small.length > quota.maxSmall;
  const isOverLimit = overTotal || overLarge || overMedium || overSmall;
  const fillPercent =
    quota.maxTotal > 0 ? Math.min(100, Math.round((total / quota.maxTotal) * 100)) : total > 0 ? 100 : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="agency-focus-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1440px] max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
        style={{
          backgroundColor: agency.theme.roomBg,
          borderColor: isOverLimit ? '#DC2626' : agency.theme.roomBorder,
        }}
      >
        {/* Top Agency Switcher Strip */}
        <div className="px-5 py-2.5 bg-white/95 border-b border-[#E5E2D9] flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            {AGENCIES.map((a) => {
              const active = a.id === agency.id;
              const count = allPieces.filter((p) => p.currentAgencyId === a.id).length;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onSwitchAgency(a)}
                  className={[
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap shrink-0',
                    active
                      ? 'bg-[#1C1B18] text-white'
                      : 'text-[#57534E] hover:bg-[#F2F0EA] hover:text-[#1C1B18]',
                  ].join(' ')}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-[3px] border border-black/15 shrink-0"
                    style={{ backgroundColor: a.theme.pieceBg }}
                  />
                  <span>{a.shortName}</span>
                  <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Thu gọn về toàn cảnh"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-[#44403C] hover:bg-[#F2F0EA] transition-colors whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4 shrink-0" />
            Đóng
          </button>
        </div>

        {/* Agency Header */}
        <div
          className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4 shrink-0"
          style={{
            backgroundColor: agency.theme.roomHeaderBg,
            borderColor: agency.theme.roomBorder,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-4 h-4 rounded-[5px] border border-black/20 shrink-0"
              style={{ backgroundColor: agency.theme.pieceBg }}
            />
            <div className="min-w-0">
              <h2
                id="agency-focus-title"
                className="text-[22px] font-extrabold tracking-tight truncate"
                style={{ color: agency.theme.roomText, fontFamily: 'var(--font-display)' }}
              >
                {agency.name}
              </h2>
              <p className="text-[12.5px] opacity-80" style={{ color: agency.theme.roomText }}>
                Màu phân loại: {agency.theme.colorName} · Nhấn trực tiếp vào quân cờ để xem và sửa hồ sơ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onAddPieceToAgency(agency.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12.5px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              Thêm vào {agency.shortName}
            </button>
            <button
              type="button"
              onClick={() => onEditQuota(agency)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12.5px] font-medium bg-white/90 text-[#1C1B18] border border-black/10 hover:bg-white transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              Định mức
            </button>
          </div>
        </div>

        {/* Body: Left Inline Stats Column + Main Full-Scale Tiered Room */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Expanded Inline Statistics Panel */}
          <aside
            aria-label={`Thống kê chi tiết ${agency.name}`}
            className="w-full md:w-[240px] shrink-0 bg-white/95 border-b md:border-b-0 md:border-r p-5 flex flex-col gap-4 overflow-y-auto"
            style={{ borderColor: isOverLimit ? '#FCA5A5' : agency.theme.roomBorder }}
          >
            {/* Total Quota Block */}
            <div
              className={[
                'p-3 rounded-xl border transition-colors',
                overTotal
                  ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                  : 'bg-[#FAF9F6] border-[#E7E4DC] text-[#1C1B18]',
              ].join(' ')}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] font-semibold opacity-80">Tổng nhân sự</span>
                <span className="font-mono tabular-nums text-[22px] font-extrabold">
                  {total}
                  <span className="text-[14px] font-semibold opacity-70">/{quota.maxTotal}</span>
                </span>
              </div>
              <div
                className={`mt-2 h-2 w-full rounded-full overflow-hidden ${
                  overTotal ? 'bg-[#FECACA]' : 'bg-[#E5E2D9]'
                }`}
              >
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${fillPercent}%`,
                    backgroundColor: isOverLimit ? '#DC2626' : agency.theme.roomAccent,
                  }}
                />
              </div>
              <div className="mt-1.5 text-[11.5px] font-medium flex items-center gap-1">
                {isOverLimit && <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#DC2626]" />}
                <span>
                  {isOverLimit
                    ? 'Cảnh báo: Vượt định mức'
                    : total >= quota.maxTotal
                      ? 'Đã đủ chỉ tiêu'
                      : `Còn ${quota.maxTotal - total} vị trí`}
                </span>
              </div>
            </div>

            {/* 3-Size Breakdown */}
            <div className="space-y-1.5 text-[13px]">
              <div className="text-[11.5px] font-semibold text-[#6B675E] mb-1">
                Chi tiết theo kích cỡ
              </div>
              {(
                [
                  {
                    label: SIZE_META.large.label,
                    short: 'Cỡ lớn',
                    count: byTier.large.length,
                    limit: quota.maxLarge,
                    over: overLarge,
                  },
                  {
                    label: SIZE_META.medium.label,
                    short: 'Cỡ nhỡ',
                    count: byTier.medium.length,
                    limit: quota.maxMedium,
                    over: overMedium,
                  },
                  {
                    label: SIZE_META.small.label,
                    short: 'Cỡ bé',
                    count: byTier.small.length,
                    limit: quota.maxSmall,
                    over: overSmall,
                  },
                ] as const
              ).map((row) => (
                <div
                  key={row.short}
                  className={[
                    'flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg',
                    row.over ? 'bg-[#FEE2E2] text-[#991B1B] font-semibold' : 'bg-[#F6F5F0]',
                  ].join(' ')}
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold truncate">{row.short}</div>
                    <div className="text-[11px] opacity-75 truncate">{row.label}</div>
                  </div>
                  <span
                    className={`font-mono tabular-nums text-[14px] font-bold shrink-0 ${
                      row.over ? 'text-[#B91C1C]' : 'text-[#1C1B18]'
                    }`}
                  >
                    {row.count}/{row.limit}
                  </span>
                </div>
              ))}
            </div>

            {/* Origin Agency Breakdown */}
            {byOrigin.length > 0 && (
              <div className="pt-3 border-t border-[#ECEAE2] space-y-1.5">
                <div className="text-[11.5px] font-semibold text-[#6B675E]">
                  Phân bổ theo màu gốc
                </div>
                {byOrigin.map(([originId, qty]) => {
                  const origin = AGENCY_MAP[originId];
                  return (
                    <div
                      key={originId}
                      className="flex items-center justify-between gap-2 text-[12px]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-[3px] border border-black/15 shrink-0"
                          style={{ backgroundColor: origin.theme.pieceBg }}
                        />
                        <span className="truncate text-[#292524]">{origin.name}</span>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-[#1C1B18] shrink-0">
                        {qty}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            {/* Planning Note / Hover Info in Left Stats Sidebar */}
            {(agency.note || (agency.hoverInfo && agency.hoverInfo.length > 0)) && (
              <div className="pt-3 border-t border-[#ECEAE2] space-y-1.5">
                <div className="text-[11px] font-semibold text-[#6B675E]">Ghi chú cơ cấu</div>
                {agency.note && (
                  <p className="text-[11.5px] leading-relaxed italic text-[#78716C]">
                    {agency.note}
                  </p>
                )}
                {agency.hoverInfo?.map((line, idx) => (
                  <p key={idx} className="text-[11.5px] leading-relaxed text-[#57534E]">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </aside>

          {/* Main Expanded Pieces Grid (Full 100% legible scale, separated by size rows) */}
          <div className="flex-1 min-w-0 p-6 overflow-y-auto">
            {roomPieces.length === 0 ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center">
                <p
                  className="text-[15px] font-semibold opacity-80"
                  style={{ color: agency.theme.roomText }}
                >
                  Chưa có nhân sự nào được bố trí vào {agency.name}.
                </p>
                <p
                  className="mt-1 text-[13px] opacity-65"
                  style={{ color: agency.theme.roomText }}
                >
                  Đóng khung này để kéo thả từ không gian lưu thông, hoặc nhấn nút Thêm ở góc trên.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {TIERS.map(({ size, heading }) => {
                  const list = byTier[size];
                  if (list.length === 0) return null;
                  const limit =
                    size === 'large'
                      ? quota.maxLarge
                      : size === 'medium'
                        ? quota.maxMedium
                        : quota.maxSmall;
                  const exceeded = list.length > limit;

                  return (
                    <div key={size} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-black/10">
                        <h3
                          className="text-[13px] font-bold tracking-tight"
                          style={{ color: agency.theme.roomText }}
                        >
                          {heading}
                        </h3>
                        <span
                          className={`font-mono tabular-nums text-[12.5px] font-semibold ${
                            exceeded
                              ? 'px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C]'
                              : 'opacity-80'
                          }`}
                          style={exceeded ? undefined : { color: agency.theme.roomText }}
                        >
                          {list.length}/{limit}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-start gap-3">
                        {list.map((piece) => (
                          <PieceVisual
                            key={piece.id}
                            piece={piece}
                            onClick={() => onSelectPiece(piece)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
