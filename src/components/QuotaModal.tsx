import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Agency, AgencyQuota, PersonnelPiece } from '../types';

interface QuotaModalProps {
  agency: Agency;
  quota: AgencyQuota;
  currentPieces: PersonnelPiece[];
  onSave: (agencyId: Agency['id'], newQuota: AgencyQuota) => void;
  onClose: () => void;
}

export const QuotaModal: React.FC<QuotaModalProps> = ({
  agency,
  quota,
  currentPieces,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<AgencyQuota>({ ...quota });

  const currentCounts = {
    total: currentPieces.length,
    large: currentPieces.filter((p) => p.size === 'large').length,
    medium: currentPieces.filter((p) => p.size === 'medium').length,
    small: currentPieces.filter((p) => p.size === 'small').length,
  };

  const updateField = (field: keyof AgencyQuota, value: number) => {
    const clamped = Math.max(0, Math.min(500, Number.isNaN(value) ? 0 : value));
    setDraft((prev) => ({ ...prev, [field]: clamped }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(agency.id, draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quota-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-white rounded-xl border border-[#DCD9CE] shadow-2xl overflow-hidden"
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{
            backgroundColor: agency.theme.roomHeaderBg,
            borderColor: agency.theme.roomBorder,
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-3.5 h-3.5 rounded-[4px] border border-black/20 shrink-0"
              style={{ backgroundColor: agency.theme.pieceBg }}
            />
            <div className="min-w-0">
              <h2
                id="quota-modal-title"
                className="text-[15.5px] font-bold truncate"
                style={{ color: agency.theme.roomText, fontFamily: 'var(--font-display)' }}
              >
                Định mức: {agency.name}
              </h2>
              <p className="text-[11.5px] opacity-80" style={{ color: agency.theme.roomText }}>
                Giới hạn số lượng tổng và từng kích cỡ quân cờ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-md hover:bg-black/5 transition-colors"
            style={{ color: agency.theme.roomText }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {(
            [
              {
                key: 'maxTotal' as const,
                label: 'Tổng quân cờ tối đa',
                sub: 'Tổng số nhân sự tối đa trong cơ quan',
                current: currentCounts.total,
              },
              {
                key: 'maxLarge' as const,
                label: 'Cỡ lớn (Lãnh đạo cấp cơ quan)',
                sub: 'Chỉ tiêu tối đa cho quân cờ size to',
                current: currentCounts.large,
              },
              {
                key: 'maxMedium' as const,
                label: 'Cỡ nhỡ (Lãnh đạo cấp phòng)',
                sub: 'Chỉ tiêu tối đa cho quân cờ size nhỡ',
                current: currentCounts.medium,
              },
              {
                key: 'maxSmall' as const,
                label: 'Cỡ bé (Chuyên viên)',
                sub: 'Chỉ tiêu tối đa cho quân cờ size bé',
                current: currentCounts.small,
              },
            ] as const
          ).map((row) => {
            const val = draft[row.key];
            const over = row.current > val;
            return (
              <div
                key={row.key}
                className="flex items-center justify-between gap-4 pb-3 border-b border-[#EFECE4] last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#1C1B18]">{row.label}</div>
                  <div className="text-[11.5px] text-[#6B675E] tabular-nums">
                    Hiện có: <span className={over ? 'text-[#B91C1C] font-semibold' : ''}>{row.current}</span>
                    {over ? ' · Vượt giới hạn mới' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateField(row.key, val - 1)}
                    className="w-8 h-8 rounded-md border border-[#D8D5CA] bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#1C1B18] font-bold text-[15px] flex items-center justify-center"
                    aria-label={`Giảm ${row.label}`}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={val}
                    onChange={(e) => updateField(row.key, parseInt(e.target.value, 10))}
                    className="w-14 h-8 text-center font-mono tabular-nums text-[14px] font-bold border border-[#D8D5CA] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
                  />
                  <button
                    type="button"
                    onClick={() => updateField(row.key, val + 1)}
                    className="w-8 h-8 rounded-md border border-[#D8D5CA] bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#1C1B18] font-bold text-[15px] flex items-center justify-center"
                    aria-label={`Tăng ${row.label}`}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#57534E] bg-[#F2F0EA] hover:bg-[#E7E4DC] transition-colors whitespace-nowrap"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap"
            >
              Lưu định mức
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
