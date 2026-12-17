import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { AGENCY_MAP, SIZE_META } from '../data/initialData';
import { PersonnelPiece, PieceSize } from '../types';

interface PieceVisualProps {
  piece: PersonnelPiece;
  isOverlay?: boolean;
  isDragging?: boolean;
  onClick?: () => void;
}

export const PIECE_BASE_DIMENSIONS: Record<PieceSize, { width: number; height: number }> = {
  large: { width: 142, height: 66 },
  medium: { width: 108, height: 50 },
  small: { width: 82, height: 38 },
};

function getNameFontClass(size: PieceSize, nameLength: number): string {
  if (size === 'large') {
    if (nameLength > 14) return 'text-[13px] font-bold leading-[1.3]';
    if (nameLength > 9) return 'text-[15px] font-extrabold leading-[1.3]';
    return 'text-[17px] font-extrabold leading-[1.35]';
  }
  if (size === 'medium') {
    if (nameLength > 12) return 'text-[11px] font-bold leading-[1.28]';
    if (nameLength > 8) return 'text-[12px] font-bold leading-[1.3]';
    return 'text-[13.5px] font-bold leading-[1.35]';
  }
  if (nameLength > 11) return 'text-[9px] font-bold leading-[1.2]';
  if (nameLength > 9) return 'text-[10px] font-bold leading-[1.24]';
  return 'text-[11.5px] font-bold leading-[1.35]';
}

export const PieceVisual: React.FC<PieceVisualProps> = ({
  piece,
  isOverlay = false,
  isDragging = false,
  onClick,
}) => {
  const theme = AGENCY_MAP[piece.originAgencyId].theme;
  const sizeMeta = SIZE_META[piece.size];
  const baseDim = PIECE_BASE_DIMENSIONS[piece.size];

  const sizeClasses =
    piece.size === 'large'
      ? 'px-2.5 py-1.5 rounded-xl'
      : piece.size === 'medium'
        ? 'px-2 py-1 rounded-lg'
        : 'px-1.5 py-0.5 rounded-md';

  const nameClasses = getNameFontClass(piece.size, piece.displayName.length);

  return (
    <div
      role="button"
      tabIndex={isOverlay ? -1 : 0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      title={`${piece.fullName} — ${sizeMeta.label} (${AGENCY_MAP[piece.originAgencyId].name}) · Nhấn để xem thông tin chi tiết`}
      className={[
        'group relative select-none flex items-center justify-center text-center border transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1B18] focus-visible:ring-offset-2',
        sizeClasses,
        isOverlay
          ? 'cursor-grabbing scale-[1.05] shadow-xl'
          : 'cursor-grab active:cursor-grabbing hover:-translate-y-0.5',
        isDragging ? 'opacity-25 scale-95' : 'opacity-100',
      ].join(' ')}
      style={{
        width: `${baseDim.width}px`,
        height: `${baseDim.height}px`,
        backgroundColor: theme.pieceBg,
        borderColor: theme.pieceBorder,
        color: theme.pieceText,
        fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
        boxShadow: isOverlay
          ? `0 14px 28px -6px rgba(28, 27, 24, 0.28), 0 3px 0 ${theme.pieceShadow}`
          : `0 2.5px 0 ${theme.pieceShadow}`,
      }}
    >
      <span
        className={`${nameClasses} w-full break-words py-0.5`}
        style={{ textRendering: 'optimizeLegibility' }}
      >
        {piece.displayName}
      </span>
    </div>
  );
};

interface PersonnelPieceCardProps {
  piece: PersonnelPiece;
  scale?: number;
  onSelect: (piece: PersonnelPiece) => void;
}

export const PersonnelPieceCard: React.FC<PersonnelPieceCardProps> = ({
  piece,
  scale = 1,
  onSelect,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: piece.id,
    data: { piece },
  });

  const baseDim = PIECE_BASE_DIMENSIONS[piece.size];
  const isScaled = scale < 0.999;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="touch-none inline-block relative shrink-0"
      style={
        isScaled
          ? {
              width: `${Math.ceil(baseDim.width * scale)}px`,
              height: `${Math.ceil((baseDim.height + 3) * scale)}px`,
            }
          : undefined
      }
    >
      <div
        className="transition-transform duration-200 ease-out"
        style={
          isScaled
            ? {
                width: `${baseDim.width}px`,
                height: `${baseDim.height}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }
            : undefined
        }
      >
        <PieceVisual
          piece={piece}
          isDragging={isDragging}
          onClick={() => onSelect(piece)}
        />
      </div>
    </div>
  );
};
