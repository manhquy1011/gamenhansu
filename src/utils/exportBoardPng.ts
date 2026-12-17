import { AGENCIES, AGENCY_MAP } from '../data/initialData';
import { Agency, AgencyId, AgencyQuota, PersonnelPiece, PieceSize } from '../types';
import { PIECE_BASE_DIMENSIONS } from '../components/PersonnelPieceCard';
import { formatTimeVi } from './storage';

const CANVAS_WIDTH = 3840;
const MIN_CANVAS_HEIGHT = 2160;
const HEADER_HEIGHT = 112;
const BOARD_PAD_X = 48;
const BOARD_PAD_Y = 36;
const COL_GAP = 36;
const ROW_GAP = 28;

const ROOM_COLS: Record<PieceSize, number> = {
  large: 4,
  medium: 6,
  small: 8,
};

const CORRIDOR_COLS: Record<PieceSize, number> = {
  large: 2,
  medium: 3,
  small: 4,
};

const CORRIDOR_AGENCY_ORDER: AgencyId[] = [
  'phunu',
  'doan',
  'nongdan',
  'congdoan',
  'mttq',
  'ccb',
];

const SIZE_TIERS: PieceSize[] = ['large', 'medium', 'small'];
const SIZE_ORDER: Record<PieceSize, number> = { large: 0, medium: 1, small: 2 };

const FONT_SANS = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
const FONT_DISPLAY = '"Plus Jakarta Sans", "Be Vietnam Pro", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 6
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = words.slice(i + 1);
        if (rest.length > 0) {
          current = `${current} ${rest.join(' ')}`;
        }
        break;
      }
    }
  }
  lines.push(current);
  return lines;
}

function getPieceFontSize(size: PieceSize, nameLength: number, scale: number): number {
  if (size === 'large') {
    if (nameLength > 14) return Math.round(13 * scale);
    if (nameLength > 9) return Math.round(15 * scale);
    return Math.round(17 * scale);
  }
  if (size === 'medium') {
    if (nameLength > 12) return Math.round(11 * scale);
    if (nameLength > 8) return Math.round(12 * scale);
    return Math.round(13.5 * scale);
  }
  if (nameLength > 11) return Math.round(9 * scale);
  if (nameLength > 9) return Math.round(10 * scale);
  return Math.round(11.5 * scale);
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  piece: PersonnelPiece,
  x: number,
  y: number,
  scale: number
) {
  const theme = AGENCY_MAP[piece.originAgencyId].theme;
  const base = PIECE_BASE_DIMENSIONS[piece.size];
  const w = Math.round(base.width * scale);
  const h = Math.round(base.height * scale);
  const radius =
    piece.size === 'large'
      ? Math.round(12 * scale)
      : piece.size === 'medium'
        ? Math.round(8 * scale)
        : Math.round(6 * scale);
  const shadowOffset = Math.max(3, Math.round(2.8 * scale));

  // Bottom tactile 3D lip shadow
  drawRoundedRect(ctx, x, y + shadowOffset, w, h, radius);
  ctx.fillStyle = theme.pieceShadow;
  ctx.fill();

  // Main tile body
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = theme.pieceBg;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, 1.15 * scale);
  ctx.strokeStyle = theme.pieceBorder;
  ctx.stroke();

  // Centered Vietnamese name (auto-fit font + clean 1-2 line wrap, never clipped)
  const padX =
    piece.size === 'large'
      ? Math.round(10 * scale)
      : piece.size === 'medium'
        ? Math.round(8 * scale)
        : Math.round(6 * scale);
  const maxTextW = Math.max(20, w - padX * 2);

  let fontSize = getPieceFontSize(piece.size, piece.displayName.length, scale);
  const weight = piece.size === 'large' ? 800 : 700;
  ctx.font = `${weight} ${fontSize}px ${FONT_SANS}`;

  let lines = wrapTextLines(ctx, piece.displayName, maxTextW, 2);
  // Shrink slightly if a single token or 2-line wrap still overflows width
  while (
    fontSize > 11 &&
    lines.some((line) => ctx.measureText(line).width > maxTextW + 2)
  ) {
    fontSize -= 1;
    ctx.font = `${weight} ${fontSize}px ${FONT_SANS}`;
    lines = wrapTextLines(ctx, piece.displayName, maxTextW, 2);
  }

  const lineHeight = Math.round(fontSize * 1.28);
  const totalTextH = lines.length * lineHeight;
  const startY = y + (h - totalTextH) / 2 + lineHeight / 2;

  ctx.fillStyle = theme.pieceText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    ctx.fillText(line, x + w / 2, startY + idx * lineHeight);
  });
}

function groupRoomPieces(pieces: PersonnelPiece[]): PersonnelPiece[][] {
  const sorted = [...pieces].sort((a, b) => {
    const diff = SIZE_ORDER[a.size] - SIZE_ORDER[b.size];
    if (diff !== 0) return diff;
    return a.code.localeCompare(b.code, undefined, { numeric: true });
  });
  return SIZE_TIERS.map((s) => sorted.filter((p) => p.size === s)).filter((g) => g.length > 0);
}

interface RoomMetrics {
  scale: number;
  gap: number;
  tierGap: number;
  headerH: number;
  padY: number;
  requiredHeight: number;
  groups: PersonnelPiece[][];
}

function measureAgencyRoom(
  agency: Agency,
  pieces: PersonnelPiece[],
  roomInnerWidth: number
): RoomMetrics {
  const groups = groupRoomPieces(pieces);
  const scale = 1.66;
  const gap = 11;
  const tierGap = 18;
  const headerH = 74;
  const padY = 24;

  // Verify horizontal safety against roomInnerWidth
  let safeScale = scale;
  for (const g of groups) {
    const size = g[0].size;
    const cols = ROOM_COLS[size];
    const needed = cols * PIECE_BASE_DIMENSIONS[size].width * safeScale + (cols - 1) * gap;
    if (needed > roomInnerWidth) {
      safeScale = Math.min(
        safeScale,
        (roomInnerWidth - (cols - 1) * gap - 4) / (cols * PIECE_BASE_DIMENSIONS[size].width)
      );
    }
  }

  let piecesH = 0;
  groups.forEach((g, idx) => {
    const size = g[0].size;
    const cols = ROOM_COLS[size];
    const rows = Math.ceil(g.length / cols);
    const tileH = Math.round((PIECE_BASE_DIMENSIONS[size].height + 3) * safeScale);
    if (idx > 0) piecesH += tierGap;
    piecesH += rows * tileH + Math.max(0, rows - 1) * gap;
  });

  // Minimum stats panel height (total + meter + status + 3 sizes + origins + optional note)
  const minStatsH = agency.note ? 500 : 340;
  const isDouble = agency.id === 'mttq' || agency.id === 'congdoan';
  const baseMinH = isDouble ? 680 : 380;

  const contentH = headerH + padY * 2 + Math.max(120, piecesH);
  return {
    scale: safeScale,
    gap,
    tierGap,
    headerH,
    padY,
    requiredHeight: Math.max(baseMinH, minStatsH, contentH),
    groups,
  };
}

function drawAgencyBox(
  ctx: CanvasRenderingContext2D,
  agency: Agency,
  pieces: PersonnelPiece[],
  quota: AgencyQuota,
  x: number,
  y: number,
  w: number,
  h: number,
  metrics: RoomMetrics
) {
  const statsW = 232;
  const roomW = w - statsW;
  const statsX = agency.column === 'left' ? x : x + roomW;
  const roomX = agency.column === 'left' ? x + statsW : x;

  let large = 0;
  let medium = 0;
  let small = 0;
  const byOriginMap: Partial<Record<AgencyId, number>> = {};
  for (const p of pieces) {
    if (p.size === 'large') large++;
    else if (p.size === 'medium') medium++;
    else small++;
    byOriginMap[p.originAgencyId] = (byOriginMap[p.originAgencyId] ?? 0) + 1;
  }
  const total = pieces.length;
  const byOrigin = Object.entries(byOriginMap) as [AgencyId, number][];

  const overTotal = total > quota.maxTotal;
  const overLarge = large > quota.maxLarge;
  const overMedium = medium > quota.maxMedium;
  const overSmall = small > quota.maxSmall;
  const isOverLimit = overTotal || overLarge || overMedium || overSmall;
  const isFull = total >= quota.maxTotal;

  const boxRadius = 22;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, boxRadius);
  ctx.clip();

  // Stats sidebar background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(statsX, y, statsW, h);

  // Room pastel background
  ctx.fillStyle = agency.theme.roomBg;
  ctx.fillRect(roomX, y, roomW, h);

  // Room header strip
  ctx.fillStyle = agency.theme.roomHeaderBg;
  ctx.fillRect(roomX, y, roomW, metrics.headerH);

  // Divider line under room header
  ctx.fillStyle = agency.theme.roomBorder;
  ctx.fillRect(roomX, y + metrics.headerH - 2, roomW, 2);

  // Vertical divider between stats panel and room
  ctx.fillStyle = isOverLimit ? '#FCA5A5' : agency.theme.roomBorder;
  ctx.fillRect(agency.column === 'left' ? x + statsW - 2 : x + roomW, y, 2, h);

  // --- ROOM HEADER CONTENT ---
  const swatchSize = 22;
  const headerMidY = y + metrics.headerH / 2;
  drawRoundedRect(ctx, roomX + 26, headerMidY - swatchSize / 2, swatchSize, swatchSize, 6);
  ctx.fillStyle = agency.theme.pieceBg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.stroke();

  ctx.font = `700 28px ${FONT_DISPLAY}`;
  ctx.fillStyle = agency.theme.roomText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(agency.name, roomX + 60, headerMidY + 1);

  ctx.font = `500 21px ${FONT_SANS}`;
  ctx.fillStyle = agency.theme.roomText;
  ctx.globalAlpha = 0.78;
  ctx.textAlign = 'right';
  ctx.fillText(agency.theme.colorName, roomX + roomW - 26, headerMidY + 1);
  ctx.globalAlpha = 1;

  // --- STATS SIDEBAR CONTENT ---
  const sx = statsX + 18;
  const sw = statsW - 36;
  let sy = y + 20;

  // Total box highlight if over quota
  if (overTotal) {
    drawRoundedRect(ctx, sx - 8, sy - 6, sw + 16, 60, 10);
    ctx.fillStyle = '#FEE2E2';
    ctx.fill();
  }

  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 21px ${FONT_SANS}`;
  ctx.fillStyle = overTotal ? '#991B1B' : '#6B675E';
  ctx.textAlign = 'left';
  ctx.fillText('Tổng', sx, sy + 24);

  ctx.font = `700 27px ${FONT_MONO}`;
  ctx.fillStyle = overTotal ? '#B91C1C' : '#1C1B18';
  ctx.textAlign = 'right';
  const totalStr = `${total}`;
  const quotaStr = `/${quota.maxTotal}`;
  ctx.font = `500 21px ${FONT_MONO}`;
  const quotaW = ctx.measureText(quotaStr).width;
  ctx.fillStyle = overTotal ? '#B91C1C' : '#78716C';
  ctx.fillText(quotaStr, sx + sw, sy + 24);
  ctx.font = `700 27px ${FONT_MONO}`;
  ctx.fillStyle = overTotal ? '#B91C1C' : '#1C1B18';
  ctx.fillText(totalStr, sx + sw - quotaW - 2, sy + 24);

  // Capacity progress bar
  const barY = sy + 38;
  const barH = 10;
  drawRoundedRect(ctx, sx, barY, sw, barH, 5);
  ctx.fillStyle = overTotal ? '#FECACA' : '#E7E5DF';
  ctx.fill();

  const fillPct =
    quota.maxTotal > 0 ? Math.min(1, total / quota.maxTotal) : total > 0 ? 1 : 0;
  if (fillPct > 0) {
    drawRoundedRect(ctx, sx, barY, Math.max(10, Math.round(sw * fillPct)), barH, 5);
    ctx.fillStyle = isOverLimit ? '#DC2626' : isFull ? '#D97706' : agency.theme.roomAccent;
    ctx.fill();
  }

  sy = barY + 34;

  // Status label
  const statusText = isOverLimit
    ? 'Vượt ĐM'
    : isFull
      ? 'Đã đầy'
      : total === 0
        ? 'Trống'
        : 'Còn chỗ';
  ctx.font = `${isOverLimit ? 700 : 500} 20px ${FONT_SANS}`;
  ctx.fillStyle = isOverLimit ? '#B91C1C' : isFull ? '#B45309' : '#57534E';
  ctx.textAlign = 'left';
  ctx.fillText(statusText, sx, sy);

  sy += 16;
  ctx.fillStyle = '#ECEAE2';
  ctx.fillRect(sx, sy, sw, 2);
  sy += 16;

  // 3-size rows (Lớn / Nhỡ / Bé)
  const sizeRows = [
    { label: 'Lớn', count: large, max: quota.maxLarge, over: overLarge },
    { label: 'Nhỡ', count: medium, max: quota.maxMedium, over: overMedium },
    { label: 'Bé', count: small, max: quota.maxSmall, over: overSmall },
  ];

  sizeRows.forEach((row) => {
    if (row.over) {
      drawRoundedRect(ctx, sx - 8, sy - 4, sw + 16, 36, 8);
      ctx.fillStyle = '#FEE2E2';
      ctx.fill();
    }
    ctx.textBaseline = 'middle';
    const midY = sy + 14;
    ctx.font = `${row.over ? 600 : 500} 21px ${FONT_SANS}`;
    ctx.fillStyle = row.over ? '#991B1B' : '#57534E';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, sx, midY);

    ctx.font = `700 21px ${FONT_MONO}`;
    ctx.fillStyle = row.over
      ? '#B91C1C'
      : row.count >= row.max
        ? '#B45309'
        : '#1C1B18';
    ctx.textAlign = 'right';
    ctx.fillText(`${row.count}/${row.max}`, sx + sw, midY);

    sy += 40;
  });

  // Origin agency color counts
  if (byOrigin.length > 0) {
    sy += 6;
    ctx.fillStyle = '#ECEAE2';
    ctx.fillRect(sx, sy, sw, 2);
    sy += 18;

    let ox = sx;
    ctx.font = `600 19px ${FONT_MONO}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    byOrigin.forEach(([originId, qty]) => {
      const origin = AGENCY_MAP[originId];
      const qtyStr = String(qty);
      const itemW = 16 + 6 + ctx.measureText(qtyStr).width + 14;
      if (ox + itemW > sx + sw + 4) {
        ox = sx;
        sy += 28;
      }
      drawRoundedRect(ctx, ox, sy - 7, 15, 15, 3);
      ctx.fillStyle = origin.theme.pieceBg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.stroke();

      ctx.fillStyle = '#292524';
      ctx.fillText(qtyStr, ox + 20, sy + 1);
      ox += itemW;
    });
    sy += 26;
  }

  // Optional compact muted note (e.g. Mặt trận Tổ quốc)
  const noteText = agency.shortNote || agency.note;
  if (noteText) {
    sy += 4;
    ctx.fillStyle = '#ECEAE2';
    ctx.fillRect(sx, sy, sw, 2);
    sy += 18;

    ctx.font = `italic 400 18.5px ${FONT_SANS}`;
    ctx.fillStyle = '#78716C';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const noteLines = wrapTextLines(ctx, noteText, sw, 10);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, sx, sy + idx * 25);
    });
  }

  // --- ROOM PIECES GRID (4 large / 6 medium / 8 small per row) ---
  const gridX = roomX + 24;
  let cursorY = y + metrics.headerH + metrics.padY;

  if (metrics.groups.length === 0) {
    ctx.font = `500 22px ${FONT_SANS}`;
    ctx.fillStyle = agency.theme.roomText;
    ctx.globalAlpha = 0.55;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chưa bố trí quân cờ', roomX + roomW / 2, y + metrics.headerH + (h - metrics.headerH) / 2);
    ctx.globalAlpha = 1;
  } else {
    metrics.groups.forEach((group, groupIdx) => {
      const size = group[0].size;
      const cols = ROOM_COLS[size];
      const tileW = Math.round(PIECE_BASE_DIMENSIONS[size].width * metrics.scale);
      const tileH = Math.round((PIECE_BASE_DIMENSIONS[size].height + 3) * metrics.scale);

      if (groupIdx > 0) {
        cursorY += metrics.tierGap;
      }

      group.forEach((piece, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const px = gridX + col * (tileW + metrics.gap);
        const py = cursorY + row * (tileH + metrics.gap);
        drawPiece(ctx, piece, px, py, metrics.scale);
      });

      const rows = Math.ceil(group.length / cols);
      cursorY += rows * tileH + Math.max(0, rows - 1) * metrics.gap;
    });
  }

  ctx.restore();

  // Outer crisp border
  drawRoundedRect(ctx, x, y, w, h, boxRadius);
  ctx.lineWidth = isOverLimit ? 3 : 2;
  ctx.strokeStyle = isOverLimit ? '#DC2626' : agency.theme.roomBorder;
  ctx.stroke();
}

interface CorridorSection {
  agencyId: AgencyId;
  totalCount: number;
  tiers: { size: PieceSize; pieces: PersonnelPiece[] }[];
}

function buildCorridorSections(stagingPieces: PersonnelPiece[]): CorridorSection[] {
  const sections: CorridorSection[] = [];
  for (const agencyId of CORRIDOR_AGENCY_ORDER) {
    const agencyPieces = stagingPieces
      .filter((p) => p.originAgencyId === agencyId)
      .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
    if (agencyPieces.length === 0) continue;
    const tiers = SIZE_TIERS.map((size) => ({
      size,
      pieces: agencyPieces.filter((p) => p.size === size),
    })).filter((t) => t.pieces.length > 0);
    sections.push({ agencyId, totalCount: agencyPieces.length, tiers });
  }
  return sections;
}

function measureCorridorHeight(
  sections: CorridorSection[],
  corridorScale: number,
  gap: number
): number {
  const headerH = 116;
  const padY = 28;
  const legendH = 68;
  let bodyH = 0;

  sections.forEach((sec, secIdx) => {
    if (secIdx > 0) bodyH += 34;
    bodyH += 42; // Section title strip
    sec.tiers.forEach((tier, tIdx) => {
      if (tIdx > 0) bodyH += 14;
      const cols = CORRIDOR_COLS[tier.size];
      const rows = Math.ceil(tier.pieces.length / cols);
      const tileH = Math.round((PIECE_BASE_DIMENSIONS[tier.size].height + 3) * corridorScale);
      bodyH += rows * tileH + Math.max(0, rows - 1) * gap;
    });
  });

  return headerH + padY * 2 + Math.max(360, bodyH) + legendH;
}

function drawCorridor(
  ctx: CanvasRenderingContext2D,
  sections: CorridorSection[],
  stagingCount: number,
  assignedCount: number,
  totalPiecesCount: number,
  x: number,
  y: number,
  w: number,
  h: number,
  corridorScale: number,
  gap: number
) {
  const radius = 22;
  const headerH = 116;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  // Drafting surface base
  ctx.fillStyle = '#EFECE5';
  ctx.fillRect(x, y, w, h);

  // Subtle drafting dot grid matching .corridor-surface
  ctx.fillStyle = '#D7D3C8';
  for (let dy = y + headerH + 20; dy < y + h; dy += 28) {
    for (let dx = x + 20; dx < x + w; dx += 28) {
      ctx.fillRect(dx, dy, 2.5, 2.5);
    }
  }

  // Corridor header
  ctx.fillStyle = '#F5F4F0';
  ctx.fillRect(x, y, w, headerH);
  ctx.fillStyle = '#E2DFD5';
  ctx.fillRect(x, y + headerH - 2, w, 2);

  ctx.font = `700 30px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#1C1B18';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Không gian lưu thông', x + 28, y + 26);

  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillStyle = '#6B675E';
  ctx.fillText(
    `${stagingCount} chờ xếp · ${assignedCount}/${totalPiecesCount} đã bố trí`,
    x + 28,
    y + 68
  );

  // Sections
  let cy = y + headerH + 28;
  const innerX = x + 28;
  const innerW = w - 56;

  if (sections.length === 0) {
    ctx.font = `500 24px ${FONT_SANS}`;
    ctx.fillStyle = '#57534E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Toàn bộ nhân sự đã được bố trí vào các cơ quan.',
      x + w / 2,
      y + headerH + (h - headerH) / 2
    );
  } else {
    sections.forEach((sec, secIdx) => {
      if (secIdx > 0) cy += 34;
      const agency = AGENCY_MAP[sec.agencyId];

      // Section color header
      drawRoundedRect(ctx, innerX, cy + 4, 18, 18, 4);
      ctx.fillStyle = agency.theme.pieceBg;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.stroke();

      ctx.font = `600 22px ${FONT_SANS}`;
      ctx.fillStyle = '#44403C';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${agency.name} · ${agency.theme.colorName}`, innerX + 28, cy + 13);

      ctx.font = `700 22px ${FONT_MONO}`;
      ctx.fillStyle = '#6B675E';
      ctx.textAlign = 'right';
      ctx.fillText(String(sec.totalCount), innerX + innerW, cy + 13);

      ctx.fillStyle = '#DFDCD2';
      ctx.fillRect(innerX, cy + 32, innerW, 2);
      cy += 42;

      sec.tiers.forEach((tier, tIdx) => {
        if (tIdx > 0) cy += 14;
        const cols = CORRIDOR_COLS[tier.size];
        const tileW = Math.round(PIECE_BASE_DIMENSIONS[tier.size].width * corridorScale);
        const tileH = Math.round((PIECE_BASE_DIMENSIONS[tier.size].height + 3) * corridorScale);

        tier.pieces.forEach((piece, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const px = innerX + col * (tileW + gap);
          const py = cy + row * (tileH + gap);
          drawPiece(ctx, piece, px, py, corridorScale);
        });

        const rows = Math.ceil(tier.pieces.length / cols);
        cy += rows * tileH + Math.max(0, rows - 1) * gap;
      });
    });
  }

  // Bottom legend strip
  const legendY = y + h - 54;
  ctx.fillStyle = '#DFDCD2';
  ctx.fillRect(innerX, legendY - 12, innerW, 2);
  ctx.font = `500 20px ${FONT_SANS}`;
  ctx.fillStyle = '#6B675E';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Lớn: 2/hàng', innerX, legendY + 14);
  ctx.textAlign = 'center';
  ctx.fillText('Nhỡ: 3/hàng', innerX + innerW / 2, legendY + 14);
  ctx.textAlign = 'right';
  ctx.fillText('Bé: 4/hàng', innerX + innerW, legendY + 14);

  ctx.restore();

  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#DCD9CE';
  ctx.stroke();
}

export interface ExportPngResult {
  width: number;
  height: number;
  filename: string;
}

export async function exportBoardToPng4K(
  pieces: PersonnelPiece[],
  quotas: Record<AgencyId, AgencyQuota>
): Promise<ExportPngResult> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const leftAgencies = AGENCIES.filter((a) => a.column === 'left').sort((a, b) => a.order - b.order);
  const rightAgencies = AGENCIES.filter((a) => a.column === 'right').sort((a, b) => a.order - b.order);

  const piecesByAgency: Record<AgencyId, PersonnelPiece[]> = {
    mttq: [],
    doan: [],
    phunu: [],
    congdoan: [],
    nongdan: [],
    ccb: [],
  };
  const stagingPieces: PersonnelPiece[] = [];
  for (const p of pieces) {
    if (p.currentAgencyId) {
      piecesByAgency[p.currentAgencyId].push(p);
    } else {
      stagingPieces.push(p);
    }
  }

  const totalUsableW = CANVAS_WIDTH - BOARD_PAD_X * 2 - COL_GAP * 2;
  // Exact Full HD 3-column proportion: 1.42 : 0.76 : 1.42
  const leftColW = Math.round((totalUsableW * 1.42) / 3.6);
  const rightColW = leftColW;
  const centerColW = totalUsableW - leftColW - rightColW;

  const statsW = 232;
  const roomInnerW = leftColW - statsW - 48;

  const leftMetrics = leftAgencies.map((a) => measureAgencyRoom(a, piecesByAgency[a.id], roomInnerW));
  const rightMetrics = rightAgencies.map((a) => measureAgencyRoom(a, piecesByAgency[a.id], roomInnerW));

  const corridorGap = 14;
  const corridorInnerW = centerColW - 56;
  const corridorMaxBaseW = Math.max(
    PIECE_BASE_DIMENSIONS.large.width * 2 + corridorGap * 1,
    PIECE_BASE_DIMENSIONS.medium.width * 3 + corridorGap * 2,
    PIECE_BASE_DIMENSIONS.small.width * 4 + corridorGap * 3
  );
  const corridorScale = Math.min(1.9, (corridorInnerW - 8) / corridorMaxBaseW);
  const corridorSections = buildCorridorSections(stagingPieces);

  const leftRequiredH =
    leftMetrics.reduce((sum, m) => sum + m.requiredHeight, 0) + ROW_GAP * 2;
  const rightRequiredH =
    rightMetrics.reduce((sum, m) => sum + m.requiredHeight, 0) + ROW_GAP * 2;
  const corridorRequiredH = measureCorridorHeight(corridorSections, corridorScale, corridorGap);

  const minBoardH = MIN_CANVAS_HEIGHT - HEADER_HEIGHT - BOARD_PAD_Y * 2;
  const boardH = Math.max(minBoardH, leftRequiredH, rightRequiredH, corridorRequiredH);
  const canvasHeight = HEADER_HEIGHT + BOARD_PAD_Y * 2 + boardH;

  // Distribute extra vertical space smoothly across each side column using 2:1:1 weights
  const distributeHeights = (metricsList: RoomMetrics[], agenciesList: Agency[]): number[] => {
    const baseSum = metricsList.reduce((sum, m) => sum + m.requiredHeight, 0) + ROW_GAP * 2;
    const extra = Math.max(0, boardH - baseSum);
    const weights = agenciesList.map((a) => (a.id === 'mttq' || a.id === 'congdoan' ? 2 : 1));
    const weightTotal = weights.reduce((s, w) => s + w, 0);
    const heights = metricsList.map((m, idx) =>
      Math.floor(m.requiredHeight + (extra * weights[idx]) / weightTotal)
    );
    // Assign rounding remainder to top (double) box so column bottom aligns flush
    const currentTotal = heights.reduce((s, v) => s + v, 0) + ROW_GAP * 2;
    heights[0] += boardH - currentTotal;
    return heights;
  };

  const leftHeights = distributeHeights(leftMetrics, leftAgencies);
  const rightHeights = distributeHeights(rightMetrics, rightAgencies);

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo bộ vẽ ảnh 4K.');
  }

  // 1. Page Background
  ctx.fillStyle = '#F5F4F0';
  ctx.fillRect(0, 0, CANVAS_WIDTH, canvasHeight);

  // 2. Top Header Bar
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, CANVAS_WIDTH, HEADER_HEIGHT);
  ctx.fillStyle = '#E2DFD5';
  ctx.fillRect(0, HEADER_HEIGHT - 2, CANVAS_WIDTH, 2);

  const nowIso = new Date().toISOString();
  const assignedCount = pieces.length - stagingPieces.length;

  ctx.font = `800 38px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#1C1B18';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Điều phối Nhân sự — 6 Cơ quan', BOARD_PAD_X, HEADER_HEIGHT / 2 + 1);

  ctx.font = `500 24px ${FONT_SANS}`;
  ctx.fillStyle = '#57534E';
  ctx.textAlign = 'right';
  ctx.fillText(
    `6 cơ quan · ${pieces.length} quân cờ nhân sự · Đã xếp ${assignedCount} · Chờ điều phối ${stagingPieces.length} · Xuất ảnh 4K (${formatTimeVi(nowIso)})`,
    CANVAS_WIDTH - BOARD_PAD_X,
    HEADER_HEIGHT / 2 + 1
  );

  // 3. Draw 3-Column Board
  const boardTopY = HEADER_HEIGHT + BOARD_PAD_Y;
  const leftX = BOARD_PAD_X;
  const centerX = leftX + leftColW + COL_GAP;
  const rightX = centerX + centerColW + COL_GAP;

  let leftY = boardTopY;
  leftAgencies.forEach((agency, idx) => {
    drawAgencyBox(
      ctx,
      agency,
      piecesByAgency[agency.id],
      quotas[agency.id],
      leftX,
      leftY,
      leftColW,
      leftHeights[idx],
      leftMetrics[idx]
    );
    leftY += leftHeights[idx] + ROW_GAP;
  });

  drawCorridor(
    ctx,
    corridorSections,
    stagingPieces.length,
    assignedCount,
    pieces.length,
    centerX,
    boardTopY,
    centerColW,
    boardH,
    corridorScale,
    corridorGap
  );

  let rightY = boardTopY;
  rightAgencies.forEach((agency, idx) => {
    drawAgencyBox(
      ctx,
      agency,
      piecesByAgency[agency.id],
      quotas[agency.id],
      rightX,
      rightY,
      rightColW,
      rightHeights[idx],
      rightMetrics[idx]
    );
    rightY += rightHeights[idx] + ROW_GAP;
  });

  // 4. Download lossless 4K PNG
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `dieu-phoi-nhan-su-4k-${stamp}.png`;

  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Không thể tạo tệp PNG 4K.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve();
    }, 'image/png');
  });

  return { width: CANVAS_WIDTH, height: canvasHeight, filename };
}
