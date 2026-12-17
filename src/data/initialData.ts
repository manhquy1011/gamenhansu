import { Agency, AgencyId, AgencyQuota, PersonnelPiece, PieceSize } from '../types';

export const SIZE_META: Record<
  PieceSize,
  {
    label: string;
    shortLabel: string;
    rankLabel: string;
    rankLevel: 1 | 2 | 3;
    description: string;
  }
> = {
  small: {
    label: 'Chuyên viên',
    shortLabel: 'Cỡ bé',
    rankLabel: 'Cấp I',
    rankLevel: 1,
    description: 'Quân cờ kích thước nhỏ nhất — Chuyên viên nghiệp vụ',
  },
  medium: {
    label: 'Lãnh đạo cấp phòng',
    shortLabel: 'Cỡ nhỡ',
    rankLabel: 'Cấp II',
    rankLevel: 2,
    description: 'Quân cờ kích thước nhỡ — Trưởng/Phó phòng hoặc tương đương',
  },
  large: {
    label: 'Lãnh đạo cấp cơ quan',
    shortLabel: 'Cỡ lớn',
    rankLabel: 'Cấp III',
    rankLevel: 3,
    description: 'Quân cờ kích thước lớn nhất — Chủ tịch/Phó Chủ tịch, Thủ trưởng cơ quan',
  },
};

export const AGENCIES: Agency[] = [
  // CỘT 1 (TRÁI)
  {
    id: 'mttq',
    name: 'Mặt trận Tổ quốc',
    shortName: 'MTTQ',
    column: 'left',
    order: 1,
    quota: {
      maxTotal: 48,
      maxLarge: 5,
      maxMedium: 14,
      maxSmall: 29,
    },
    shortNote: 'Dự kiến 48 BC: tối đa 4 ban (2 ban 4 LĐ, 2 ban 3 LĐ = 14 LĐ); còn lại chuyên viên.',
    hoverInfo: [
      'Thường trực: 1 Chủ tịch, 6 Phó Chủ tịch. Áp lực giảm trong nhiệm kỳ là tương đối lớn.',
      'Theo quy định 233, được phép thành lập tối đa 4 ban. Dự kiến Văn phòng và Phong trào (công tác xã hội) từ 10 người trở lên (được 4 lãnh đạo ban), Tổ chức và Dân chủ dưới 10 người (được 3 lãnh đạo ban).',
    ],
    theme: {
      colorName: 'Vàng nhạt',
      roomBg: '#FFFDF2',
      roomHeaderBg: '#FEF8DB',
      roomDropBg: '#FEF2BA',
      roomBorder: '#E9D98B',
      roomAccent: '#D9A700',
      roomText: '#5C4304',
      pieceBg: '#FDE047',
      pieceBorder: '#CA8A04',
      pieceShadow: '#A16207',
      pieceText: '#3B2304',
      pieceSubtext: '#6B4208',
      swatchHex: '#EAB308',
    },
  },
  {
    id: 'doan',
    name: 'Đoàn Thanh niên',
    shortName: 'Đoàn TN',
    column: 'left',
    order: 2,
    quota: {
      maxTotal: 32,
      maxLarge: 4,
      maxMedium: 11,
      maxSmall: 17,
    },
    hoverInfo: [
      'Thường trực đang có 1 Bí thư, 1 Phó bí thư. Tối đa theo Đề án Đại hội của Đoàn Thanh niên là 03 Phó bí thư.',
      'Theo Quy định 233, cơ quan này được phép tối đa thành lập 03 ban. Dự kiến 2 ban từ 10 người trở lên và 1 ban 6-9 người. Như vậy tối đa 11 vị trí lãnh đạo ban. Tuy nhiên đặc thù của Đoàn Thanh niên là độ tuổi. Nếu không đưa lãnh đạo về lại Đoàn Thanh niên thì đơn vị này còn có thể bổ nhiệm thêm.',
    ],
    theme: {
      colorName: 'Xanh nước biển',
      roomBg: '#F2F6FF',
      roomHeaderBg: '#E4EDFF',
      roomDropBg: '#D4E3FF',
      roomBorder: '#BACFF7',
      roomAccent: '#1D4ED8',
      roomText: '#17347A',
      pieceBg: '#1D4ED8',
      pieceBorder: '#1E3A8A',
      pieceShadow: '#172554',
      pieceText: '#FFFFFF',
      pieceSubtext: '#DBEAFE',
      swatchHex: '#1D4ED8',
    },
  },
  {
    id: 'phunu',
    name: 'Hội Phụ nữ',
    shortName: 'Hội PN',
    column: 'left',
    order: 3,
    quota: {
      maxTotal: 30,
      maxLarge: 4,
      maxMedium: 8,
      maxSmall: 18,
    },
    hoverInfo: [
      'Thường trực đang có 1 Chủ tịch, 4 Phó Chủ tịch. Đến cuối nhiệm kỳ cần nghiên cứu điều chỉnh 1 Phó Chủ tịch sang nơi khác.',
      'Theo Quy định 233, tối đa được thành lập 02 ban. Mỗi ban 10 người thì tối đa có 8 lãnh đạo ban (2 trưởng ban, 6 phó trưởng ban).',
    ],
    theme: {
      colorName: 'Xanh da trời',
      roomBg: '#F2FBFF',
      roomHeaderBg: '#E2F5FE',
      roomDropBg: '#CEEFFE',
      roomBorder: '#B1E2FA',
      roomAccent: '#0EA5E9',
      roomText: '#0B4A6F',
      pieceBg: '#38BDF8',
      pieceBorder: '#0284C7',
      pieceShadow: '#0369A1',
      pieceText: '#082F49',
      pieceSubtext: '#0C4A6E',
      swatchHex: '#38BDF8',
    },
  },
  // CỘT 2 (PHẢI)
  {
    id: 'congdoan',
    name: 'Liên đoàn Lao động',
    shortName: 'LĐLĐ',
    column: 'right',
    order: 4,
    quota: {
      maxTotal: 90,
      maxLarge: 5,
      maxMedium: 46,
      maxSmall: 39,
    },
    hoverInfo: [
      'Thường trực: 1 Chủ tịch, 3 Phó Chủ tịch.',
      'Theo quy định 233, được phép thành lập tối đa 4 ban. Mỗi ban 10 người + 5 Thường trực để được tối đa 16 lãnh đạo ban. Còn lại đưa về cơ sở (25 xã, phường + 5 Khu công nghiệp). Như vậy có ít nhất 46 vị trí lãnh đạo ban.',
    ],
    theme: {
      colorName: 'Cam',
      roomBg: '#FFF8F2',
      roomHeaderBg: '#FFEEE0',
      roomDropBg: '#FFE0C7',
      roomBorder: '#F7CCA8',
      roomAccent: '#EA580C',
      roomText: '#7C2D12',
      pieceBg: '#D9530E',
      pieceBorder: '#9A3412',
      pieceShadow: '#7C2D12',
      pieceText: '#FFFFFF',
      pieceSubtext: '#FFEDD5',
      swatchHex: '#EA580C',
    },
  },
  {
    id: 'nongdan',
    name: 'Hội Nông dân',
    shortName: 'Hội ND',
    column: 'right',
    order: 5,
    quota: {
      maxTotal: 30,
      maxLarge: 4,
      maxMedium: 8,
      maxSmall: 18,
    },
    hoverInfo: [
      'Thường trực đang có 1 Chủ tịch, 2 Phó Chủ tịch. Có thể nhận thêm 1 Phó Chủ tịch từ nơi khác đến.',
      'Theo Quy định 233, tối đa được thành lập 02 ban. Mỗi ban 10 người thì tối đa có 8 lãnh đạo ban (2 trưởng ban, 6 phó trưởng ban).',
    ],
    theme: {
      colorName: 'Nâu',
      roomBg: '#FAF6F2',
      roomHeaderBg: '#F3EAE1',
      roomDropBg: '#EADBC9',
      roomBorder: '#DCC8B5',
      roomAccent: '#854D27',
      roomText: '#4F2B13',
      pieceBg: '#7C4A21',
      pieceBorder: '#543013',
      pieceShadow: '#3B200B',
      pieceText: '#FFFFFF',
      pieceSubtext: '#F3E3D3',
      swatchHex: '#7C4A21',
    },
  },
  {
    id: 'ccb',
    name: 'Hội Cựu chiến binh',
    shortName: 'Hội CCB',
    column: 'right',
    order: 6,
    quota: {
      maxTotal: 20,
      maxLarge: 4,
      maxMedium: 7,
      maxSmall: 9,
    },
    hoverInfo: [
      'Thường trực đang có 1 Chủ tịch, 3 Phó Chủ tịch.',
      'Tối đa 2 ban, tối đa có 7 lãnh đạo ban (Văn phòng bố trí 10 người được 4 lãnh đạo, ban chuyên môn 6 người được 3 lãnh đạo).',
    ],
    theme: {
      colorName: 'Xanh lá',
      roomBg: '#F2FBF5',
      roomHeaderBg: '#E2F6E9',
      roomDropBg: '#CEF0DA',
      roomBorder: '#B3E3C4',
      roomAccent: '#15803D',
      roomText: '#14532D',
      pieceBg: '#15803D',
      pieceBorder: '#14532D',
      pieceShadow: '#0C3B1F',
      pieceText: '#FFFFFF',
      pieceSubtext: '#DCFCE7',
      swatchHex: '#15803D',
    },
  },
];

export const AGENCY_MAP: Record<AgencyId, Agency> = AGENCIES.reduce(
  (acc, agency) => {
    acc[agency.id] = agency;
    return acc;
  },
  {} as Record<AgencyId, Agency>
);

export const DEFAULT_QUOTAS: Record<AgencyId, AgencyQuota> = AGENCIES.reduce(
  (acc, agency) => {
    acc[agency.id] = { ...agency.quota };
    return acc;
  },
  {} as Record<AgencyId, AgencyQuota>
);

function createPiece(
  num: number,
  displayName: string,
  originAgencyId: AgencyId,
  size: PieceSize,
  currentAgencyId: AgencyId | null = null
): PersonnelPiece {
  const padded = String(num).padStart(2, '0');
  const defaultTitle =
    size === 'large'
      ? 'Lãnh đạo cấp cơ quan'
      : size === 'medium'
        ? 'Lãnh đạo cấp phòng'
        : 'Chuyên viên';

  return {
    id: `staff-${padded}`,
    code: `#${padded}`,
    displayName,
    fullName: displayName,
    originAgencyId,
    currentAgencyId,
    size,
    positionTitle: defaultTitle,
    specialty: '',
    yearsOfService: '',
    phone: '',
    notes: '',
  };
}

// 7 lãnh đạo cấp cơ quan (màu vàng, size to) bố trí sẵn ở Mặt trận Tổ quốc
export const MTTQ_LEADERSHIP_PIECES: PersonnelPiece[] = [
  createPiece(22, 'HÀ', 'mttq', 'large', 'mttq'),
  createPiece(23, 'TUYẾN', 'mttq', 'large', 'mttq'),
  createPiece(24, 'CƯƠNG', 'mttq', 'large', 'mttq'),
  createPiece(25, 'CHINH', 'mttq', 'large', 'mttq'),
  createPiece(26, 'ĐẠO', 'mttq', 'large', 'mttq'),
  createPiece(27, 'TRIỂN', 'mttq', 'large', 'mttq'),
  createPiece(28, 'HẢI ANH', 'mttq', 'large', 'mttq'),
];

// Quân cờ bổ sung: NGA (size nhỡ, màu xanh nước biển - Đoàn Thanh niên, chờ sắp xếp)
export const NGA_PIECE: PersonnelPiece = createPiece(8, 'NGA', 'doan', 'medium', null);

// Đợt quân cờ gốc bổ sung (29 người, đặt sẵn tại cơ quan gốc tương ứng theo màu)
export const BASELINE_BATCH_1_PIECES: PersonnelPiece[] = [
  createPiece(29, 'LONG', 'mttq', 'medium', 'mttq'),
  createPiece(30, 'DIỆN', 'mttq', 'medium', 'mttq'),
  createPiece(31, 'LIÊN', 'mttq', 'medium', 'mttq'),
  createPiece(32, 'LAN', 'mttq', 'small', 'mttq'),
  createPiece(33, 'VÂN HÀ', 'mttq', 'small', 'mttq'),
  createPiece(34, 'PHƯƠNG', 'mttq', 'small', 'mttq'),
  createPiece(35, 'CẨM ANH', 'mttq', 'medium', 'mttq'),
  createPiece(36, 'NHƯƠNG', 'mttq', 'medium', 'mttq'),
  createPiece(37, 'TOÀN', 'mttq', 'small', 'mttq'),
  createPiece(38, 'HẰNG ToC', 'mttq', 'small', 'mttq'),
  createPiece(39, 'THỦY', 'mttq', 'small', 'mttq'),
  createPiece(40, 'HOA', 'mttq', 'medium', 'mttq'),
  createPiece(41, 'HẢI', 'mttq', 'medium', 'mttq'),
  createPiece(42, 'HÀ TG', 'mttq', 'small', 'mttq'),
  createPiece(43, 'SƠN TG', 'mttq', 'medium', 'mttq'),
  createPiece(44, 'NGHĨA', 'mttq', 'small', 'mttq'),
  createPiece(45, 'CHỨC', 'mttq', 'medium', 'mttq'),
  createPiece(46, 'LỘC', 'mttq', 'medium', 'mttq'),
  createPiece(47, 'HẰNG TG', 'mttq', 'small', 'mttq'),
  createPiece(48, 'THÚY TG', 'mttq', 'small', 'mttq'),
  createPiece(49, 'HƯƠNG TG', 'mttq', 'small', 'mttq'),
  createPiece(50, 'THANH', 'mttq', 'medium', 'mttq'),
  createPiece(51, 'PHÚ', 'congdoan', 'medium', null),
  createPiece(52, 'SƠN con', 'doan', 'small', null),
  createPiece(53, 'HƯỜNG', 'mttq', 'medium', 'mttq'),
  createPiece(54, 'SƠN VP', 'mttq', 'small', 'mttq'),
  createPiece(56, 'QUYÊN', 'mttq', 'small', 'mttq'),
  createPiece(57, 'NGÂN', 'mttq', 'small', 'mttq'),
];

// Đợt quân cờ gốc bổ sung màu xanh nước biển (Đoàn Thanh niên)
export const DOAN_BATCH_PIECES: PersonnelPiece[] = [
  createPiece(58, 'ĐĂNG', 'doan', 'large', 'doan'),
  createPiece(59, 'SƠN', 'doan', 'large', 'doan'),
  createPiece(60, 'KIÊN', 'doan', 'medium', 'doan'),
  createPiece(61, 'BÍCH VÂN', 'doan', 'medium', 'doan'),
  createPiece(62, 'HOA', 'doan', 'medium', 'doan'),
];

// Đợt lãnh đạo cấp cơ quan màu xanh da trời (Hội Phụ nữ)
export const PHUNU_LEADERSHIP_PIECES: PersonnelPiece[] = [
  createPiece(63, 'MAI', 'phunu', 'large', 'phunu'),
  createPiece(64, 'TÂM', 'phunu', 'large', 'phunu'),
  createPiece(65, 'AN', 'phunu', 'large', 'phunu'),
  createPiece(66, 'THU', 'phunu', 'large', 'phunu'),
  createPiece(67, 'HẰNG', 'phunu', 'large', 'phunu'),
];

// Đợt quân cờ gốc bổ sung màu cam (Liên đoàn Lao động) và màu nâu (Hội Nông dân)
export const CONGDOAN_NONGDAN_HOME_PIECES: PersonnelPiece[] = [
  createPiece(68, 'T. CHUNG', 'congdoan', 'large', 'congdoan'),
  createPiece(69, 'HÙNG', 'congdoan', 'large', 'congdoan'),
  createPiece(70, 'THỌ', 'congdoan', 'large', 'congdoan'),
  createPiece(71, 'NGỌC', 'congdoan', 'large', 'congdoan'),
  createPiece(72, 'H. TRUNG', 'nongdan', 'large', 'nongdan'),
  createPiece(73, 'HỮU', 'nongdan', 'large', 'nongdan'),
  createPiece(74, 'ĐOÀN', 'nongdan', 'large', 'nongdan'),
];

// Đợt quân cờ gốc màu xanh lá (Hội Cựu chiến binh - 17 người)
export const CCB_HOME_PIECES: PersonnelPiece[] = [
  createPiece(75, 'THUẬN', 'ccb', 'large', 'ccb'),
  createPiece(76, 'DŨNG', 'ccb', 'large', 'ccb'),
  createPiece(77, 'TUY', 'ccb', 'large', 'ccb'),
  createPiece(78, 'QUỐC HÀ', 'ccb', 'large', 'ccb'),
  createPiece(79, 'PHÚC', 'ccb', 'medium', 'ccb'),
  createPiece(80, 'CHIẾN', 'ccb', 'medium', 'ccb'),
  createPiece(81, 'THẮM', 'ccb', 'medium', 'ccb'),
  createPiece(82, 'KỲ', 'ccb', 'medium', 'ccb'),
  createPiece(83, 'THÁM', 'ccb', 'medium', 'ccb'),
  createPiece(84, 'HÙNG', 'ccb', 'medium', 'ccb'),
  createPiece(85, 'CHÍ', 'ccb', 'medium', 'ccb'),
  createPiece(86, 'LIÊN', 'ccb', 'small', 'ccb'),
  createPiece(87, 'THẮM (nữ)', 'ccb', 'small', 'ccb'),
  createPiece(88, 'HÙNG', 'ccb', 'small', 'ccb'),
  createPiece(89, 'SƠN', 'ccb', 'small', 'ccb'),
  createPiece(90, 'YẾN', 'ccb', 'small', 'ccb'),
  createPiece(91, 'HẠNH', 'ccb', 'small', 'ccb'),
];

// Đợt quân cờ gốc màu xanh da trời (Hội Phụ nữ - 15 người: 7 nhỡ, 8 bé)
export const PHUNU_STAFF_HOME_PIECES: PersonnelPiece[] = [
  createPiece(92, 'HẠNH', 'phunu', 'medium', 'phunu'),
  createPiece(93, 'HƯNG', 'phunu', 'medium', 'phunu'),
  createPiece(94, 'PHƯƠNG', 'phunu', 'medium', 'phunu'),
  createPiece(95, 'LOAN', 'phunu', 'medium', 'phunu'),
  createPiece(96, 'LIÊN', 'phunu', 'medium', 'phunu'),
  createPiece(97, 'DUYÊN', 'phunu', 'medium', 'phunu'),
  createPiece(98, 'HUẾ', 'phunu', 'medium', 'phunu'),
  createPiece(99, 'THÙY', 'phunu', 'small', 'phunu'),
  createPiece(100, 'DUNG', 'phunu', 'small', 'phunu'),
  createPiece(101, 'GIANG', 'phunu', 'small', 'phunu'),
  createPiece(102, 'THU', 'phunu', 'small', 'phunu'),
  createPiece(103, 'HẬU', 'phunu', 'small', 'phunu'),
  createPiece(104, 'HẰNG', 'phunu', 'small', 'phunu'),
  createPiece(105, 'TRANG', 'phunu', 'small', 'phunu'),
  createPiece(106, 'THẢO ANH', 'phunu', 'small', 'phunu'),
];

// Đợt quân cờ gốc màu nâu (Hội Nông dân - 15 người: 6 nhỡ, 9 bé)
export const NONGDAN_STAFF_HOME_PIECES: PersonnelPiece[] = [
  createPiece(107, 'QUYÊN', 'nongdan', 'medium', 'nongdan'),
  createPiece(108, 'HIỀN', 'nongdan', 'medium', 'nongdan'),
  createPiece(109, 'ĐANG', 'nongdan', 'medium', 'nongdan'),
  createPiece(110, 'SƠN', 'nongdan', 'medium', 'nongdan'),
  createPiece(111, 'LÂN', 'nongdan', 'medium', 'nongdan'),
  createPiece(112, 'THU HÀ', 'nongdan', 'medium', 'nongdan'),
  createPiece(113, 'NHẬT', 'nongdan', 'small', 'nongdan'),
  createPiece(114, 'HÒA', 'nongdan', 'small', 'nongdan'),
  createPiece(115, 'TUYẾN', 'nongdan', 'small', 'nongdan'),
  createPiece(116, 'HÀ', 'nongdan', 'small', 'nongdan'),
  createPiece(117, 'VỊ', 'nongdan', 'small', 'nongdan'),
  createPiece(118, 'DŨNG', 'nongdan', 'small', 'nongdan'),
  createPiece(119, 'TÙNG', 'nongdan', 'small', 'nongdan'),
  createPiece(120, 'TÂM', 'nongdan', 'small', 'nongdan'),
  createPiece(121, 'LIÊN', 'nongdan', 'small', 'nongdan'),
];

// Đợt quân cờ gốc màu xanh nước biển bổ sung (Đoàn Thanh niên - 12 chuyên viên cỡ bé)
export const DOAN_STAFF_HOME_PIECES: PersonnelPiece[] = [
  createPiece(122, 'LAN', 'doan', 'small', 'doan'),
  createPiece(123, 'QUYỀN', 'doan', 'small', 'doan'),
  createPiece(124, 'CHIẾN', 'doan', 'small', 'doan'),
  createPiece(125, 'NHUNG', 'doan', 'small', 'doan'),
  createPiece(126, 'OANH', 'doan', 'small', 'doan'),
  createPiece(127, 'LINH', 'doan', 'small', 'doan'),
  createPiece(128, 'PHƯƠNG', 'doan', 'small', 'doan'),
  createPiece(129, 'BÍCH', 'doan', 'small', 'doan'),
  createPiece(130, 'THẢO', 'doan', 'small', 'doan'),
  createPiece(131, 'PHÚC', 'doan', 'small', 'doan'),
  createPiece(132, 'LONG', 'doan', 'small', 'doan'),
  createPiece(133, 'HỮU LONG', 'doan', 'small', 'doan'),
];

// Đợt quân cờ gốc màu cam (Liên đoàn Lao động - 40 lãnh đạo cấp phòng cỡ nhỡ)
export const CONGDOAN_MEDIUM_HOME_PIECES: PersonnelPiece[] = [
  createPiece(134, 'THÊM', 'congdoan', 'medium', 'congdoan'),
  createPiece(135, 'KIÊN', 'congdoan', 'medium', 'congdoan'),
  createPiece(136, 'ĐIỆP', 'congdoan', 'medium', 'congdoan'),
  createPiece(137, 'TRUNG', 'congdoan', 'medium', 'congdoan'),
  createPiece(138, 'P. HẰNG', 'congdoan', 'medium', 'congdoan'),
  createPiece(139, 'H. NAM', 'congdoan', 'medium', 'congdoan'),
  createPiece(140, 'NGỌC', 'congdoan', 'medium', 'congdoan'),
  createPiece(141, 'HIỀN (BG)', 'congdoan', 'medium', 'congdoan'),
  createPiece(142, 'THẮNG (TP)', 'congdoan', 'medium', 'congdoan'),
  createPiece(143, 'NINH (YD)', 'congdoan', 'medium', 'congdoan'),
  createPiece(144, 'LIÊN (ĐM)', 'congdoan', 'medium', 'congdoan'),
  createPiece(145, 'VĨ (Nếnh)', 'congdoan', 'medium', 'congdoan'),
  createPiece(146, 'TUẤN (HT)', 'congdoan', 'medium', 'congdoan'),
  createPiece(147, 'TRỌNG (XC)', 'congdoan', 'medium', 'congdoan'),
  createPiece(148, 'HẾN (HH)', 'congdoan', 'medium', 'congdoan'),
  createPiece(149, 'NẾT (LN)', 'congdoan', 'medium', 'congdoan'),
  createPiece(150, 'SÂM (LG)', 'congdoan', 'medium', 'congdoan'),
  createPiece(151, 'DƯƠNG (TD)', 'congdoan', 'medium', 'congdoan'),
  createPiece(152, 'PHƯƠNG (TY)', 'congdoan', 'medium', 'congdoan'),
  createPiece(153, 'NHÀN (VN)', 'congdoan', 'medium', 'congdoan'),
  createPiece(154, 'LINH (KB)', 'congdoan', 'medium', 'congdoan'),
  createPiece(155, 'VÂN (VC)', 'congdoan', 'medium', 'congdoan'),
  createPiece(156, 'TRƯỜNG (HL)', 'congdoan', 'medium', 'congdoan'),
  createPiece(157, 'HẢI (NS)', 'congdoan', 'medium', 'congdoan'),
  createPiece(158, 'LIÊN (TS)', 'congdoan', 'medium', 'congdoan'),
  createPiece(159, 'THỦY (ĐN)', 'congdoan', 'medium', 'congdoan'),
  createPiece(160, 'SÂM (TD)', 'congdoan', 'medium', 'congdoan'),
  createPiece(161, 'HÙNG (TT)', 'congdoan', 'medium', 'congdoan'),
  createPiece(162, 'GẤM (QV)', 'congdoan', 'medium', 'congdoan'),
  createPiece(163, 'HIỂU (PL)', 'congdoan', 'medium', 'congdoan'),
  createPiece(164, 'VIỆT (LT)', 'congdoan', 'medium', 'congdoan'),
  createPiece(165, 'NGUYÊN (YP)', 'congdoan', 'medium', 'congdoan'),
  createPiece(166, 'TÌNH', 'congdoan', 'medium', 'congdoan'),
  createPiece(167, 'HIỆU', 'congdoan', 'medium', 'congdoan'),
  createPiece(168, 'ĐIỀU', 'congdoan', 'medium', 'congdoan'),
  createPiece(169, 'THƯỜNG', 'congdoan', 'medium', 'congdoan'),
  createPiece(170, 'MINH', 'congdoan', 'medium', 'congdoan'),
  createPiece(171, 'GIÁP', 'congdoan', 'medium', 'congdoan'),
  createPiece(172, 'KHANH', 'congdoan', 'medium', 'congdoan'),
  createPiece(173, 'THẮNG', 'congdoan', 'medium', 'congdoan'),
];

// Đợt quân cờ gốc màu cam (Liên đoàn Lao động - 33 chuyên viên cỡ bé)
export const CONGDOAN_SMALL_HOME_PIECES: PersonnelPiece[] = [
  createPiece(174, 'THU HIỀN', 'congdoan', 'small', 'congdoan'),
  createPiece(175, 'M. ANH', 'congdoan', 'small', 'congdoan'),
  createPiece(176, 'CHI', 'congdoan', 'small', 'congdoan'),
  createPiece(177, 'T. HUYỀN', 'congdoan', 'small', 'congdoan'),
  createPiece(178, 'HIỂN (BG)', 'congdoan', 'small', 'congdoan'),
  createPiece(179, 'NĂM (TP)', 'congdoan', 'small', 'congdoan'),
  createPiece(180, 'ĐẠT (YD)', 'congdoan', 'small', 'congdoan'),
  createPiece(181, 'HƯỜNG (ĐM)', 'congdoan', 'small', 'congdoan'),
  createPiece(182, 'THU (Nếnh)', 'congdoan', 'small', 'congdoan'),
  createPiece(183, 'T. ANH (HT)', 'congdoan', 'small', 'congdoan'),
  createPiece(184, 'A. TUẤN (XC)', 'congdoan', 'small', 'congdoan'),
  createPiece(185, 'THĂNG (LN)', 'congdoan', 'small', 'congdoan'),
  createPiece(186, 'THỦY (LG)', 'congdoan', 'small', 'congdoan'),
  createPiece(187, 'HƯỜNG (TD)', 'congdoan', 'small', 'congdoan'),
  createPiece(188, 'HẠNH (TD)', 'congdoan', 'small', 'congdoan'),
  createPiece(189, 'HẰNG (TY)', 'congdoan', 'small', 'congdoan'),
  createPiece(190, 'KHUYÊN (KB)', 'congdoan', 'small', 'congdoan'),
  createPiece(191, 'THỦY (VC)', 'congdoan', 'small', 'congdoan'),
  createPiece(192, 'GIANG (HL)', 'congdoan', 'small', 'congdoan'),
  createPiece(193, 'NGUYỆT (TS)', 'congdoan', 'small', 'congdoan'),
  createPiece(194, 'M. HUYỀN (ĐN)', 'congdoan', 'small', 'congdoan'),
  createPiece(195, 'HIỀN (TD)', 'congdoan', 'small', 'congdoan'),
  createPiece(196, 'HỒNG (QV)', 'congdoan', 'small', 'congdoan'),
  createPiece(197, 'LOAN (YP)', 'congdoan', 'small', 'congdoan'),
  createPiece(198, 'HẢI', 'congdoan', 'small', 'congdoan'),
  createPiece(199, 'QUYÊN', 'congdoan', 'small', 'congdoan'),
  createPiece(200, 'HẰNG', 'congdoan', 'small', 'congdoan'),
  createPiece(201, 'CHIẾN', 'congdoan', 'small', 'congdoan'),
  createPiece(202, 'NHUNG', 'congdoan', 'small', 'congdoan'),
  createPiece(203, 'TRANG', 'congdoan', 'small', 'congdoan'),
  createPiece(204, 'QUYÊN', 'congdoan', 'small', 'congdoan'),
  createPiece(205, 'MẠNH', 'congdoan', 'small', 'congdoan'),
  createPiece(206, 'CƯỜNG', 'congdoan', 'small', 'congdoan'),
];

// Exact roster provided by the user
export const INITIAL_PIECES: PersonnelPiece[] = [
  createPiece(1, 'HUYỀN', 'phunu', 'medium'),
  createPiece(2, 'HƯƠNG', 'phunu', 'medium'),
  createPiece(3, 'THÚY', 'phunu', 'medium'),
  createPiece(4, 'HIỀN', 'phunu', 'medium'),
  createPiece(5, 'TRINH', 'phunu', 'medium'),
  createPiece(6, 'LOAN', 'congdoan', 'small'),
  createPiece(7, 'CÚC', 'congdoan', 'small'),
  NGA_PIECE,
  createPiece(9, 'MƠ', 'congdoan', 'small'),
  createPiece(10, 'HOÀI', 'congdoan', 'small'),
  createPiece(11, 'QUÝ', 'congdoan', 'small'),
  createPiece(12, 'HUYỀN', 'congdoan', 'medium'),
  createPiece(13, 'THÚY', 'phunu', 'medium'),
  createPiece(14, 'VÂN', 'phunu', 'medium'),
  createPiece(15, 'KIM ANH', 'phunu', 'medium'),
  createPiece(16, 'TÔ ĐỨC', 'phunu', 'medium'),
  createPiece(17, 'TUYẾT', 'phunu', 'small'),
  createPiece(18, 'NGỌC', 'phunu', 'medium'),
  createPiece(19, 'ĐĂNG', 'nongdan', 'medium'),
  createPiece(20, 'HIỀN', 'nongdan', 'small'),
  createPiece(21, 'LINH', 'nongdan', 'medium'),
  ...MTTQ_LEADERSHIP_PIECES,
  ...BASELINE_BATCH_1_PIECES,
  ...DOAN_BATCH_PIECES,
  ...PHUNU_LEADERSHIP_PIECES,
  ...CONGDOAN_NONGDAN_HOME_PIECES,
  ...CCB_HOME_PIECES,
  ...PHUNU_STAFF_HOME_PIECES,
  ...NONGDAN_STAFF_HOME_PIECES,
  ...DOAN_STAFF_HOME_PIECES,
  ...CONGDOAN_MEDIUM_HOME_PIECES,
  ...CONGDOAN_SMALL_HOME_PIECES,
];
