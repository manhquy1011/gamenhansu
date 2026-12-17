import React, { useRef, useState } from 'react';
import { X, Save, FolderOpen, Trash2, Download, Upload, RotateCcw, ImageDown } from 'lucide-react';
import { SavedPlan } from '../types';
import { formatTimeVi } from '../utils/storage';

interface SavedPlansDrawerProps {
  plans: SavedPlan[];
  lastSavedAt: string | null;
  onSavePlan: (planName: string) => void;
  onLoadPlan: (plan: SavedPlan) => void;
  onDeletePlan: (planId: string) => void;
  onExportJson: () => void;
  onExportPng4K: () => void;
  isExportingPng: boolean;
  onImportJson: (file: File) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

export const SavedPlansDrawer: React.FC<SavedPlansDrawerProps> = ({
  plans,
  lastSavedAt,
  onSavePlan,
  onLoadPlan,
  onDeletePlan,
  onExportJson,
  onExportPng4K,
  isExportingPng,
  onImportJson,
  onResetDefault,
  onClose,
}) => {
  const [planName, setPlanName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultName = `Phương án ${plans.length + 1} (${formatTimeVi(new Date().toISOString())})`;
    onSavePlan(planName.trim() || defaultName);
    setPlanName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plans-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] h-full bg-[#FAF9F6] border-l border-[#DCD9CE] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#E5E2D9] bg-white flex items-center justify-between gap-4">
          <div>
            <h2
              id="plans-drawer-title"
              className="text-[17px] font-bold tracking-tight text-[#1C1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Phương án đã lưu
            </h2>
            <p className="text-[12px] text-[#6B675E] mt-0.5 tabular-nums">
              Tự động lưu trên máy · Lần cuối: {formatTimeVi(lastSavedAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-lg text-[#57534E] hover:bg-[#F1EFE9] hover:text-[#1C1B18] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Save New Snapshot */}
          <form onSubmit={handleSave} className="space-y-2.5">
            <label className="block text-[12.5px] font-semibold text-[#1C1B18]">
              Lưu bản chụp phương án hiện tại
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={60}
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="VD: Phương án điều chuyển quý 1..."
                className="flex-1 min-w-0 px-3 py-2 text-[13px] bg-white border border-[#D8D5CA] rounded-lg text-[#1C1B18] focus:outline-none focus:border-[#1C1B18]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4 shrink-0" />
                Lưu mới
              </button>
            </div>
          </form>

          {/* Saved Snapshots List */}
          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <h3 className="text-[13px] font-semibold text-[#1C1B18]">
                Danh sách bản lưu ({plans.length})
              </h3>
            </div>

            {plans.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D8D5CA] bg-white/60 px-4 py-8 text-center">
                <p className="text-[13px] font-medium text-[#57534E]">
                  Chưa có phương án nào được chụp lại.
                </p>
                <p className="text-[12px] text-[#78716C] mt-1">
                  Trạng thái hiện tại vẫn luôn được tự động lưu khi bạn kéo thả.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E7E4DC] border border-[#E2DFD5] rounded-xl bg-white overflow-hidden">
                {plans.map((plan) => {
                  const assigned = plan.pieces.filter((p) => p.currentAgencyId !== null).length;
                  return (
                    <div key={plan.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#1C1B18] truncate">
                          {plan.name}
                        </div>
                        <div className="text-[11.5px] text-[#6B675E] mt-0.5 tabular-nums">
                          <span>{formatTimeVi(plan.savedAt)}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>
                            {assigned}/{plan.pieces.length} đã xếp
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLoadPlan(plan)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[12px] font-medium bg-[#F2F0EA] text-[#1C1B18] hover:bg-[#E5E2D9] transition-colors whitespace-nowrap"
                        >
                          <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                          Mở
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlan(plan.id)}
                          aria-label={`Xóa ${plan.name}`}
                          className="p-1.5 rounded-md text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Backup / Import / Restore */}
          <div className="pt-4 border-t border-[#E5E2D9] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#1C1B18]">Sao lưu & Xuất ảnh</h3>
            <button
              type="button"
              disabled={isExportingPng}
              onClick={onExportPng4K}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-[13px] font-semibold bg-[#1C1B18] text-white hover:bg-[#33312C] disabled:opacity-65 transition-colors whitespace-nowrap"
            >
              <ImageDown className="w-4 h-4 shrink-0" />
              {isExportingPng ? 'Đang xuất ảnh PNG 4K...' : 'Lưu ảnh toàn màn hình (PNG 4K)'}
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-medium bg-white border border-[#D8D5CA] text-[#1C1B18] hover:bg-[#F4F2EC] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                Xuất tệp JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-medium bg-white border border-[#D8D5CA] text-[#1C1B18] hover:bg-[#F4F2EC] transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 shrink-0" />
                Nhập tệp JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportJson(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>

            <div className="pt-2">
              {confirmReset ? (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[#991B1B]">
                    Đặt lại danh sách gốc ban đầu?
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefault();
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1 rounded text-[12px] font-semibold bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                    >
                      Đồng ý
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 rounded text-[12px] text-[#57534E] hover:bg-white"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#78716C] hover:text-[#B91C1C] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Khôi phục danh sách quân cờ mặc định ban đầu
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
