export type AgencyId = 'mttq' | 'doan' | 'phunu' | 'congdoan' | 'nongdan' | 'ccb';

export type PieceSize = 'small' | 'medium' | 'large';

export interface AgencyQuota {
  maxTotal: number;
  maxLarge: number;
  maxMedium: number;
  maxSmall: number;
}

export interface AgencyTheme {
  colorName: string;
  // Lighter room / agency box colors
  roomBg: string;
  roomHeaderBg: string;
  roomDropBg: string;
  roomBorder: string;
  roomAccent: string;
  roomText: string;
  // Richer, deeper piece colors (noticeably stronger than room)
  pieceBg: string;
  pieceBorder: string;
  pieceShadow: string;
  pieceText: string;
  pieceSubtext: string;
  swatchHex: string;
}

export interface Agency {
  id: AgencyId;
  name: string;
  shortName: string;
  column: 'left' | 'right';
  order: number;
  quota: AgencyQuota;
  theme: AgencyTheme;
  note?: string;
  shortNote?: string;
  hoverInfo?: string[];
}

export interface PersonnelPiece {
  id: string;
  code: string; // e.g. "#01"
  displayName: string; // Name shown directly on the piece card (e.g., "HUYỀN")
  fullName: string; // Detailed full name editable in inspector
  originAgencyId: AgencyId; // Color classification by agency
  currentAgencyId: AgencyId | null; // null = central circulation / staging space
  size: PieceSize;
  positionTitle: string;
  specialty: string;
  yearsOfService: string;
  phone: string;
  notes: string;
}

export interface SavedPlan {
  id: string;
  name: string;
  savedAt: string; // ISO string
  pieces: PersonnelPiece[];
  quotas: Record<AgencyId, AgencyQuota>;
}

export interface BoardState {
  pieces: PersonnelPiece[];
  quotas: Record<AgencyId, AgencyQuota>;
  soundEnabled: boolean;
  lastSavedAt: string | null;
  seedVersion?: number;
}

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
}
