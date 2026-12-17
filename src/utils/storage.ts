import { AgencyId, AgencyQuota, BoardState, PersonnelPiece, QuotaCheckResult, SavedPlan } from '../types';
import {
  AGENCY_MAP,
  BASELINE_BATCH_1_PIECES,
  CCB_HOME_PIECES,
  CONGDOAN_MEDIUM_HOME_PIECES,
  CONGDOAN_NONGDAN_HOME_PIECES,
  CONGDOAN_SMALL_HOME_PIECES,
  DEFAULT_QUOTAS,
  DOAN_BATCH_PIECES,
  DOAN_STAFF_HOME_PIECES,
  INITIAL_PIECES,
  MTTQ_LEADERSHIP_PIECES,
  NGA_PIECE,
  NONGDAN_STAFF_HOME_PIECES,
  PHUNU_LEADERSHIP_PIECES,
  PHUNU_STAFF_HOME_PIECES,
  SIZE_META,
} from '../data/initialData';

const BOARD_STORAGE_KEY = 'hr_tactical_board_state_v1';
const PLANS_STORAGE_KEY = 'hr_tactical_board_plans_v1';
const CURRENT_SEED_VERSION = 22;

export function loadBoardState(): BoardState {
  try {
    const raw = localStorage.getItem(BOARD_STORAGE_KEY);
    if (!raw) {
      return {
        pieces: INITIAL_PIECES.map((p) => ({ ...p })),
        quotas: cloneQuotas(DEFAULT_QUOTAS),
        soundEnabled: true,
        lastSavedAt: null,
        seedVersion: CURRENT_SEED_VERSION,
      };
    }
    const parsed = JSON.parse(raw) as Partial<BoardState>;
    if (!Array.isArray(parsed.pieces) || !parsed.quotas) {
      throw new Error('Invalid state shape');
    }

    let pieces = parsed.pieces;
    const quotas = { ...cloneQuotas(DEFAULT_QUOTAS), ...parsed.quotas };
    const savedVersion = parsed.seedVersion ?? 1;

    // Migration v2: add the 7 MTTQ large yellow pieces
    if (savedVersion < 2) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = MTTQ_LEADERSHIP_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v3: apply updated official quotas for Mặt trận Tổ quốc (62) & Liên đoàn Lao động (90)
    if (savedVersion < 3) {
      quotas.mttq = { ...DEFAULT_QUOTAS.mttq };
      quotas.congdoan = { ...DEFAULT_QUOTAS.congdoan };
    }

    // Migration v4: add NGA (medium, ocean blue / Đoàn Thanh niên) in staging
    if (savedVersion < 4) {
      if (!pieces.some((p) => p.id === NGA_PIECE.id)) {
        pieces = [...pieces, { ...NGA_PIECE }];
      }
    }

    // Migration v5: add 28 baseline home-agency pieces (26 MTTQ yellow, PHÚ orange, SƠN con ocean blue)
    if (savedVersion < 5) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = BASELINE_BATCH_1_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v6: remove NGA VP (contract staff, excluded from quota)
    if (savedVersion < 6) {
      pieces = pieces.filter((p) => p.id !== 'staff-55');
    }

    // Migration v7: add 5 ocean-blue Đoàn Thanh niên pieces (ĐĂNG, SƠN large; KIÊN, BÍCH VÂN, HOA medium)
    if (savedVersion < 7) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = DOAN_BATCH_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v8: apply official default quotas for all 6 agencies
    if (savedVersion < 8) {
      quotas.mttq = { ...DEFAULT_QUOTAS.mttq };
      quotas.doan = { ...DEFAULT_QUOTAS.doan };
      quotas.phunu = { ...DEFAULT_QUOTAS.phunu };
      quotas.congdoan = { ...DEFAULT_QUOTAS.congdoan };
      quotas.nongdan = { ...DEFAULT_QUOTAS.nongdan };
      quotas.ccb = { ...DEFAULT_QUOTAS.ccb };
    }

    // Migration v9: add 5 sky-blue Hội Phụ nữ large leadership pieces (MAI, TÂM, AN, THU, HẰNG)
    if (savedVersion < 9) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = PHUNU_LEADERSHIP_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v10: promote/add LĐLĐ (T. CHUNG, HÙNG, THỌ, NGỌC) & Hội ND (H. TRUNG, HỮU, ĐOÀN) as home pieces
    if (savedVersion < 10) {
      const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
      const updated = pieces.map((p) => ({ ...p }));

      for (const target of CONGDOAN_NONGDAN_HOME_PIECES) {
        if (updated.some((p) => p.id === target.id)) continue;

        const targetName = normalize(target.displayName);
        const matchIdx = updated.findIndex(
          (p) =>
            p.originAgencyId === target.originAgencyId &&
            normalize(p.displayName) === targetName
        );

        if (matchIdx >= 0) {
          // Adopt user-created piece into canonical home ID & home agency while preserving its size & notes
          updated[matchIdx] = {
            ...updated[matchIdx],
            id: target.id,
            currentAgencyId: target.originAgencyId,
          };
        } else {
          updated.push({ ...target });
        }
      }

      pieces = updated;
    }

    // Migration v11: move PHÚ (staff-51) and SƠN con (staff-52) to flexible central circulation corridor (total 23 waiting pieces)
    if (savedVersion < 11) {
      pieces = pieces.map((p) =>
        p.id === 'staff-51' || p.id === 'staff-52' ? { ...p, currentAgencyId: null } : p
      );
    }

    // Migration v12: add 17 green Hội Cựu chiến binh (CCB) home pieces
    if (savedVersion < 12) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = CCB_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v13: add 15 sky-blue Hội Phụ nữ home pieces (7 medium, 8 small)
    if (savedVersion < 13) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = PHUNU_STAFF_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v14: add 15 brown Hội Nông dân home pieces (6 medium, 9 small)
    if (savedVersion < 14) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = NONGDAN_STAFF_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v15: add 12 ocean-blue Đoàn Thanh niên small home pieces
    if (savedVersion < 15) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = DOAN_STAFF_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v16: add 40 orange Liên đoàn Lao động medium home pieces
    if (savedVersion < 16) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = CONGDOAN_MEDIUM_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v17: add 33 orange Liên đoàn Lao động small home pieces
    if (savedVersion < 17) {
      const existingIds = new Set(pieces.map((p) => p.id));
      const toAdd = CONGDOAN_SMALL_HOME_PIECES.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
      }));
      if (toAdd.length > 0) {
        pieces = [...pieces, ...toAdd];
      }
    }

    // Migration v18: update Hội Cựu chiến binh (ccb) default quota to 20 (4 large, 7 medium, 9 small)
    if (savedVersion < 18) {
      quotas.ccb = { ...DEFAULT_QUOTAS.ccb };
    }

    // Migration v19: update Hội Phụ nữ (phunu) default quota to 30 (4 large, 8 medium, 18 small)
    if (savedVersion < 19) {
      quotas.phunu = { ...DEFAULT_QUOTAS.phunu };
    }

    // Migration v20: update Đoàn Thanh niên (doan) default quota to 32 (4 large, 11 medium, 17 small)
    if (savedVersion < 20) {
      quotas.doan = { ...DEFAULT_QUOTAS.doan };
    }

    // Migration v21: update Mặt trận Tổ quốc (mttq) default quota to 48 (5 large, 14 medium, 29 small)
    if (savedVersion < 21) {
      quotas.mttq = { ...DEFAULT_QUOTAS.mttq };
    }

    // Migration v22: update Liên đoàn Lao động (congdoan) default quota to 90 (5 large, 46 medium, 39 small)
    if (savedVersion < 22) {
      quotas.congdoan = { ...DEFAULT_QUOTAS.congdoan };
    }

    return {
      pieces,
      quotas,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      lastSavedAt: parsed.lastSavedAt ?? null,
      seedVersion: CURRENT_SEED_VERSION,
    };
  } catch {
    return {
      pieces: INITIAL_PIECES.map((p) => ({ ...p })),
      quotas: cloneQuotas(DEFAULT_QUOTAS),
      soundEnabled: true,
      lastSavedAt: null,
      seedVersion: CURRENT_SEED_VERSION,
    };
  }
}

export function saveBoardState(state: BoardState): void {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedPlans(): SavedPlan[] {
  try {
    const raw = localStorage.getItem(PLANS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePlansToStorage(plans: SavedPlan[]): void {
  try {
    localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plans));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function cloneQuotas(quotas: Record<AgencyId, AgencyQuota>): Record<AgencyId, AgencyQuota> {
  return {
    mttq: { ...quotas.mttq },
    doan: { ...quotas.doan },
    phunu: { ...quotas.phunu },
    congdoan: { ...quotas.congdoan },
    nongdan: { ...quotas.nongdan },
    ccb: { ...quotas.ccb },
  };
}

export function checkAgencyQuota(
  targetAgencyId: AgencyId,
  piece: PersonnelPiece,
  allPieces: PersonnelPiece[],
  quotas: Record<AgencyId, AgencyQuota>
): QuotaCheckResult {
  // Moving within the same agency is always allowed
  if (piece.currentAgencyId === targetAgencyId) {
    return { allowed: true };
  }

  const quota = quotas[targetAgencyId];
  const agency = AGENCY_MAP[targetAgencyId];
  const existing = allPieces.filter(
    (p) => p.currentAgencyId === targetAgencyId && p.id !== piece.id
  );

  if (existing.length >= quota.maxTotal) {
    return {
      allowed: false,
      reason: `${agency.shortName} đã đạt giới hạn tổng (${existing.length}/${quota.maxTotal})`,
    };
  }

  const sameSizeCount = existing.filter((p) => p.size === piece.size).length;
  const sizeLimit =
    piece.size === 'large'
      ? quota.maxLarge
      : piece.size === 'medium'
        ? quota.maxMedium
        : quota.maxSmall;

  if (sameSizeCount >= sizeLimit) {
    return {
      allowed: false,
      reason: `${agency.shortName} đã đủ ${SIZE_META[piece.size].label.toLowerCase()} (${sameSizeCount}/${sizeLimit})`,
    };
  }

  return { allowed: true };
}

export function formatTimeVi(isoString: string | null): string {
  if (!isoString) return 'Chưa lưu';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(date);
  } catch {
    return 'Vừa lưu';
  }
}
