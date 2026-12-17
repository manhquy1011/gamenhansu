import React from 'react';
import { X, Download } from 'lucide-react';
import { AGENCIES, AGENCY_MAP, SIZE_META } from '../data/initialData';
import { AgencyId, AgencyQuota, PersonnelPiece } from '../types';

interface SummaryModalProps {
  pieces: PersonnelPiece[];
  quotas: Record<AgencyId, AgencyQuota>;
  onClose: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({ pieces, quotas, onClose }) => {
  const stagingPieces = pieces.filter((p) => p.currentAgencyId === null);
  const assignedPieces = pieces.filter((p) => p.currentAgencyId !== null);

  const handleExportCsv = () => {
    const header = [
      'Mã số',
      'Tên quân cờ',
      'Họ và tên',
      'Kích cỡ / Cấp bậc',
      'Cơ quan gốc (Màu)',
      'Cơ quan đang bố trí',
      'Chức vụ',
      'Chuyên môn',
      'Ghi chú',
    ];

    const rows = pieces.map((p) => [
      p.code,
      p.displayName,
      p.fullName,
      SIZE_META[p.size].label,
      AGENCY_MAP[p.originAgencyId].name,
      p.currentAgencyId ? AGENCY_MAP[p.currentAgencyId].name : 'Không gian lưu thông (chờ xếp)',
      p.positionTitle,
      p.specialty,
      p.notes.replace(/\n/g, ' '),
    ]);

    const csvBody = [header, ...rows]
      .map((cols) => cols.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `thong-ke-dieu-phoi-nhan-su-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalQuota = AGENCIES.reduce((sum, a) => sum + quotas[a.id].maxTotal, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[920px] max-h-[88vh] bg-white rounded-xl border border-[#DCD9CE] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#E5E2D9] flex items-center justify-between gap-4">
          <div>
            <h2
              id="summary-modal-title"
              className="text-[18px] font-bold tracking-tight text-[#1C1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Thống kê tổng hợp 6 cơ quan
            </h2>
            <p className="text-[12.5px] text-[#6B675E] mt-0.5 tabular-nums">
              Đã bố trí {assignedPieces.length}/{pieces.length} nhân sự · Còn {stagingPieces.length} ở khu lưu thông · Tổng chỉ tiêu {totalQuota}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12.5px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              Xuất bảng CSV
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="p-2 rounded-lg text-[#57534E] hover:bg-[#F1EFE9] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E2DFD5] text-[11.5px] font-semibold text-[#6B675E]">
                <th className="py-2.5 pr-4">Cơ quan</th>
                <th className="py-2.5 px-3 text-right">Tổng / Định mức</th>
                <th className="py-2.5 px-3 text-right">Cỡ lớn (CQ)</th>
                <th className="py-2.5 px-3 text-right">Cỡ nhỡ (Phòng)</th>
                <th className="py-2.5 px-3 text-right">Cỡ bé (CV)</th>
                <th className="py-2.5 pl-4">Nhân sự hiện có</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4] text-[13px]">
              {AGENCIES.map((agency) => {
                const roomPieces = pieces.filter((p) => p.currentAgencyId === agency.id);
                const q = quotas[agency.id];
                const large = roomPieces.filter((p) => p.size === 'large').length;
                const medium = roomPieces.filter((p) => p.size === 'medium').length;
                const small = roomPieces.filter((p) => p.size === 'small').length;

                return (
                  <tr key={agency.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-[4px] border border-black/15 shrink-0"
                          style={{ backgroundColor: agency.theme.pieceBg }}
                        />
                        <div>
                          <div className="font-semibold text-[#1C1B18]">{agency.name}</div>
                          <div className="text-[11px] text-[#78716C]">
                            Cột {agency.column === 'left' ? '1 (Trái)' : '2 (Phải)'} · {agency.theme.colorName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                      <span
                        className={
                          roomPieces.length > q.maxTotal
                            ? 'px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C]'
                            : roomPieces.length >= q.maxTotal
                              ? 'text-[#B45309]'
                              : 'text-[#1C1B18]'
                        }
                      >
                        {roomPieces.length}/{q.maxTotal}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#44403C]">
                      <span className={large > q.maxLarge ? 'px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] font-semibold' : ''}>
                        {large}/{q.maxLarge}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#44403C]">
                      <span className={medium > q.maxMedium ? 'px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] font-semibold' : ''}>
                        {medium}/{q.maxMedium}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#44403C]">
                      <span className={small > q.maxSmall ? 'px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] font-semibold' : ''}>
                        {small}/{q.maxSmall}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-[12px] text-[#44403C]">
                      {roomPieces.length === 0 ? (
                        <span className="text-[#9A958B]">Chưa bố trí</span>
                      ) : (
                        roomPieces.map((p) => p.displayName).join(', ')
                      )}
                    </td>
                  </tr>
                );
              })}

              {/* Central Corridor Row */}
              <tr className="bg-[#F6F5F0]">
                <td className="py-3 pr-4 font-semibold text-[#44403C]">
                  Không gian lưu thông (Chờ xếp)
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[#1C1B18]">
                  {stagingPieces.length}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                  {stagingPieces.filter((p) => p.size === 'large').length}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                  {stagingPieces.filter((p) => p.size === 'medium').length}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-[#57534E]">
                  {stagingPieces.filter((p) => p.size === 'small').length}
                </td>
                <td className="py-3 pl-4 text-[12px] text-[#57534E]">
                  {stagingPieces.length === 0
                    ? 'Không còn nhân sự chờ'
                    : stagingPieces.map((p) => p.displayName).join(', ')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
