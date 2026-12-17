import React, { useState } from 'react';
import { X, Trash2, AlertCircle } from 'lucide-react';
import { AGENCIES, AGENCY_MAP, SIZE_META } from '../data/initialData';
import { AgencyId, AgencyQuota, PersonnelPiece, PieceSize } from '../types';
import { checkAgencyQuota } from '../utils/storage';
import { PieceVisual } from './PersonnelPieceCard';

interface PieceDetailModalProps {
  piece: PersonnelPiece | null;
  isCreating?: boolean;
  defaultAgencyId?: AgencyId | null;
  allPieces: PersonnelPiece[];
  quotas: Record<AgencyId, AgencyQuota>;
  nextCode: string;
  onSave: (piece: PersonnelPiece, isNew: boolean) => void;
  onDelete: (pieceId: string) => void;
  onClose: () => void;
}

export const PieceDetailModal: React.FC<PieceDetailModalProps> = ({
  piece,
  isCreating = false,
  defaultAgencyId = null,
  allPieces,
  quotas,
  nextCode,
  onSave,
  onDelete,
  onClose,
}) => {
  const initial: PersonnelPiece = piece ?? {
    id: `staff-${Date.now()}`,
    code: nextCode,
    displayName: '',
    fullName: '',
    originAgencyId: defaultAgencyId ?? 'mttq',
    currentAgencyId: defaultAgencyId,
    size: 'small',
    positionTitle: 'Chuyên viên',
    specialty: '',
    yearsOfService: '',
    phone: '',
    notes: '',
  };

  const [draft, setDraft] = useState<PersonnelPiece>(initial);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSizeChange = (newSize: PieceSize) => {
    const oldDefaultTitle = SIZE_META[draft.size].label;
    const shouldSyncTitle = !draft.positionTitle || draft.positionTitle === oldDefaultTitle;
    setDraft((prev) => ({
      ...prev,
      size: newSize,
      positionTitle: shouldSyncTitle ? SIZE_META[newSize].label : prev.positionTitle,
    }));
    setErrorMsg(null);
  };

  const quotaWarning = (() => {
    if (draft.currentAgencyId === null) return null;
    const others = allPieces.filter((p) => p.id !== draft.id);
    const check = checkAgencyQuota(
      draft.currentAgencyId,
      { ...draft, currentAgencyId: null },
      others,
      quotas
    );
    return check.allowed ? null : (check.reason ?? 'Cơ quan sẽ vượt định mức giới hạn.');
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedDisplay = draft.displayName.trim();
    if (!trimmedDisplay) {
      setErrorMsg('Vui lòng nhập tên hiển thị trên quân cờ.');
      return;
    }

    const prepared: PersonnelPiece = {
      ...draft,
      displayName: trimmedDisplay,
      fullName: draft.fullName.trim() || trimmedDisplay,
      code: draft.code.trim() || nextCode,
    };

    onSave(prepared, isCreating);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="piece-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] h-full bg-[#FAF9F6] border-l border-[#DCD9CE] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E2D9] bg-white flex items-center justify-between gap-4">
          <div>
            <h2
              id="piece-modal-title"
              className="text-[17px] font-bold tracking-tight text-[#1C1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isCreating ? 'Thêm nhân sự mới' : `Hồ sơ quân cờ ${draft.code}`}
            </h2>
            <p className="text-[12px] text-[#6B675E] mt-0.5">
              {isCreating
                ? 'Tạo quân cờ mới và đặt vào không gian lưu thông hoặc cơ quan'
                : `${AGENCY_MAP[draft.originAgencyId].name} · ${SIZE_META[draft.size].label}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng thông tin"
            className="p-2 rounded-lg text-[#57534E] hover:bg-[#F1EFE9] hover:text-[#1C1B18] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Live Piece Preview */}
          <div className="corridor-surface rounded-xl border border-[#DFDCD2] p-4 flex flex-col items-center justify-center gap-2">
            <PieceVisual
              piece={{
                ...draft,
                displayName: draft.displayName.trim()
                  ? draft.displayName.trim()
                  : 'Tên nhân sự',
              }}
              isOverlay={false}
            />
            <span className="text-[11.5px] text-[#6B675E]">
              Xem trước kích cỡ & màu quân cờ thực tế
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[12.5px] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Display Name & Code */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                Tên trên quân cờ
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={draft.displayName}
                onChange={(e) => {
                  setDraft({ ...draft, displayName: e.target.value });
                  setErrorMsg(null);
                }}
                placeholder="VD: HUYỀN, Nguyễn Hải Anh"
                className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                Mã số
              </label>
              <input
                type="text"
                maxLength={8}
                value={draft.code}
                onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                placeholder="#22"
                className="w-full px-3 py-2 text-[13.5px] font-mono bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
              />
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
              Họ và tên đầy đủ
            </label>
            <input
              type="text"
              maxLength={64}
              value={draft.fullName}
              onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
              placeholder="Nhập họ tên đầy đủ..."
              className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
            />
          </div>

          {/* 3 Size Selector */}
          <div>
            <label className="block text-[12px] font-semibold text-[#44403C] mb-1.5">
              Kích cỡ quân cờ (Cấp bậc)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['small', 'medium', 'large'] as PieceSize[]).map((sz) => {
                const active = draft.size === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeChange(sz)}
                    className={[
                      'px-2.5 py-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18]',
                      active
                        ? 'bg-[#1C1B18] text-white border-[#1C1B18]'
                        : 'bg-white text-[#1C1B18] border-[#D8D5CA] hover:bg-[#F4F2EC]',
                    ].join(' ')}
                  >
                    <div className="text-[12.5px] font-bold">{SIZE_META[sz].shortLabel}</div>
                    <div
                      className={`text-[10.5px] mt-0.5 leading-snug ${
                        active ? 'text-[#D6D3CB]' : 'text-[#6B675E]'
                      }`}
                    >
                      {SIZE_META[sz].label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin Agency Color Picker */}
          <div>
            <label className="block text-[12px] font-semibold text-[#44403C] mb-1.5">
              Màu phân loại theo cơ quan
            </label>
            <div className="grid grid-cols-2 gap-2">
              {AGENCIES.map((agency) => {
                const selected = draft.originAgencyId === agency.id;
                return (
                  <button
                    key={agency.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, originAgencyId: agency.id })}
                    className={[
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors',
                      selected
                        ? 'border-[#1C1B18] bg-white ring-1 ring-[#1C1B18]'
                        : 'border-[#DFDCD2] bg-white/70 hover:bg-white',
                    ].join(' ')}
                  >
                    <span
                      className="w-4 h-4 rounded-[4px] border border-black/20 shrink-0"
                      style={{ backgroundColor: agency.theme.pieceBg }}
                    />
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-[#1C1B18] truncate">
                        {agency.name}
                      </div>
                      <div className="text-[10.5px] text-[#6B675E] truncate">
                        {agency.theme.colorName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Placement Selector */}
          <div>
            <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
              Vị trí bố trí hiện tại
            </label>
            <select
              value={draft.currentAgencyId ?? 'staging'}
              onChange={(e) => {
                const val = e.target.value;
                setDraft({
                  ...draft,
                  currentAgencyId: val === 'staging' ? null : (val as AgencyId),
                });
                setErrorMsg(null);
              }}
              className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
            >
              <option value="staging">Không gian lưu thông (chờ sắp xếp)</option>
              {AGENCIES.map((agency) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name} ({agency.theme.colorName})
                </option>
              ))}
            </select>
            {quotaWarning && (
              <div className="mt-2 px-3 py-2 rounded-lg bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-[12px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Cảnh báo: {quotaWarning} (vẫn có thể lưu)</span>
              </div>
            )}
          </div>

          {/* Extra HR Details */}
          <div className="pt-3 border-t border-[#E6E3DA] space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                  Chức vụ cụ thể
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={draft.positionTitle}
                  onChange={(e) => setDraft({ ...draft, positionTitle: e.target.value })}
                  placeholder="VD: Phó Trưởng ban"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                  Thâm niên / Kinh nghiệm
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={draft.yearsOfService}
                  onChange={(e) => setDraft({ ...draft, yearsOfService: e.target.value })}
                  placeholder="VD: 8 năm"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                  Chuyên môn chính
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={draft.specialty}
                  onChange={(e) => setDraft({ ...draft, specialty: e.target.value })}
                  placeholder="VD: Tổ chức, Tuyên giáo..."
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="09xx xxx xxx"
                  className="w-full px-3 py-2 text-[13px] font-mono bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#44403C] mb-1">
                Ghi chú điều động
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                placeholder="Ghi chú năng lực, nguyện vọng hoặc phương án dự kiến..."
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18] resize-none"
              />
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#E5E2D9] bg-white flex items-center justify-between gap-3">
          {!isCreating ? (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDelete(draft.id)}
                  className="px-3 py-2 rounded-lg text-[12.5px] font-semibold bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                >
                  Xác nhận xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-2 rounded-lg text-[12.5px] font-medium text-[#57534E] hover:bg-[#F1EFE9] transition-colors whitespace-nowrap"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                Xóa quân cờ
              </button>
            )
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#57534E] bg-[#F2F0EA] hover:bg-[#E7E4DC] transition-colors whitespace-nowrap"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap"
            >
              {isCreating ? 'Tạo quân cờ' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
