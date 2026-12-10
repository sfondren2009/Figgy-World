import { useId } from 'react';
import { parseAccessoryIds } from '../lib/accessories';

export interface CharacterRig {
  width: number;
  height: number;
  crown: { x: number; y: number; tiltDeg: number; scale: number };
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  eyesTiltDeg: number;
  leftCheek: { x: number; y: number };
  rightCheek: { x: number; y: number };
  earClip: { x: number; y: number; tiltDeg: number };
  neck: { x: number; y: number; width: number; tiltDeg: number };
  torso: {
    cx: number;
    topY: number;
    bottomY: number;
    shoulderHalfW: number;
    hipHalfW: number;
    tiltDeg: number;
    leftPaw: { x: number; y: number; r: number };
    rightPaw: { x: number; y: number; r: number };
  };
  toy: { x: number; y: number; scale: number; tiltDeg: number };
}

export const REFERENCE_FIG_CONFIG: Record<
  'pip_bunny' | 'sakura_kitsune',
  {
    src: string;
    rig: CharacterRig;
  }
> = {
  pip_bunny: {
    src: '/assets/aistudio/FF2A88CE-3C25-4EA5-827B-8F9221DC7B05_26d119c3.png',
    rig: {
      width: 1310,
      height: 1201,
      crown: { x: 612, y: 162, tiltDeg: -10.5, scale: 1.0 },
      leftEye: { x: 503, y: 638 },
      rightEye: { x: 861, y: 565 },
      eyesTiltDeg: -11.5,
      leftCheek: { x: 416, y: 696 },
      rightCheek: { x: 916, y: 614 },
      earClip: { x: 888, y: 274, tiltDeg: 18 },
      neck: { x: 724, y: 804, width: 268, tiltDeg: -5.5 },
      torso: {
        cx: 730,
        topY: 794,
        bottomY: 1022,
        shoulderHalfW: 132,
        hipHalfW: 146,
        tiltDeg: -2.0,
        leftPaw: { x: 660, y: 956, r: 58 },
        rightPaw: { x: 808, y: 944, r: 58 },
      },
      toy: { x: 1052, y: 924, scale: 1.0, tiltDeg: 6 },
    },
  },
  sakura_kitsune: {
    src: '/assets/aistudio/38E0F141-BFFF-4A3C-BE7F-E4CF5386A35D_026065b1.png',
    rig: {
      width: 1242,
      height: 1266,
      crown: { x: 628, y: 224, tiltDeg: -2.2, scale: 1.0 },
      leftEye: { x: 456, y: 657 },
      rightEye: { x: 816, y: 639 },
      eyesTiltDeg: -2.9,
      leftCheek: { x: 345, y: 724 },
      rightCheek: { x: 912, y: 712 },
      earClip: { x: 826, y: 348, tiltDeg: 16 },
      neck: { x: 636, y: 874, width: 280, tiltDeg: -1.0 },
      torso: {
        cx: 636,
        topY: 862,
        bottomY: 1084,
        shoulderHalfW: 128,
        hipHalfW: 142,
        tiltDeg: 0,
        leftPaw: { x: 562, y: 996, r: 56 },
        rightPaw: { x: 714, y: 996, r: 56 },
      },
      toy: { x: 948, y: 952, scale: 0.94, tiltDeg: 5 },
    },
  },
};

export interface FigOverlayProps {
  speciesId: 'pip_bunny' | 'sakura_kitsune';
  alt: string;
  equippedOutfitId?: string;
  equippedHatId?: string;
  equippedAccessoryId?: string;
  equippedToyId?: string;
  locked?: boolean;
}

/**
 * Renders the immutable base character image inside an exact pixel-locked coordinate frame,
 * attaching modular shaded 3D-styled clothing, hats, glasses, neckwear, decals, and props
 * strictly at fixed anatomical anchors without altering a single pixel of the base Fig.
 */
export function PermanentReferenceFig({
  speciesId,
  alt,
  equippedOutfitId = '',
  equippedHatId = '',
  equippedAccessoryId = '',
  equippedToyId = '',
  locked = false,
}: FigOverlayProps) {
  const uid = useId().replace(/:/g, '');
  const { src, rig } = REFERENCE_FIG_CONFIG[speciesId];
  const { width, height, crown, leftEye, rightEye, eyesTiltDeg, leftCheek, rightCheek, earClip, neck, torso, toy } = rig;
  const equippedAccessories = parseAccessoryIds(equippedAccessoryId);

  const shadowId = `fig_sh_${uid}`;
  const goldGradId = `fig_gold_${uid}`;
  const eyeCenter = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
  };
  const eyeSpan = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);

  const renderOutfitLayer = () => {
    if (!equippedOutfitId) return null;

    const cx = torso.cx;
    const topY = torso.topY;
    const botY = torso.bottomY;
    const sw = torso.shoulderHalfW;
    const hw = torso.hipHalfW;
    const midY = (topY + botY) / 2;

    // Fitted torso silhouette wrapping smoothly around chest/tummy while leaving hind paws & face clear
    const bodyShellD = `
      M ${cx - sw * 0.78} ${topY + 12}
      C ${cx - sw * 1.12} ${topY + 40}, ${cx - hw * 1.04} ${midY + 10}, ${cx - hw * 0.72} ${botY - 12}
      Q ${cx - hw * 0.36} ${botY + 10}, ${cx} ${botY + 6}
      Q ${cx + hw * 0.36} ${botY + 10}, ${cx + hw * 0.72} ${botY - 12}
      C ${cx + hw * 1.04} ${midY + 10}, ${cx + sw * 1.12} ${topY + 40}, ${cx + sw * 0.78} ${topY + 12}
      Q ${cx} ${topY + 34}, ${cx - sw * 0.78} ${topY + 12}
      Z
    `;

    // Cozy rounded cardigan/sweater wrap with center seam
    const getPalette = () => {
      switch (equippedOutfitId) {
        case 'outfit_strawberry_cardigan':
          return { main: '#F499B2', dark: '#D67190', trim: '#FFF6F8', accent: '#FFF6F8' };
        case 'outfit_sky_overalls':
          return { main: '#95C7EA', dark: '#6BA2CC', trim: '#FFF8F1', accent: '#F4C554' };
        case 'outfit_matcha_hoodie':
          return { main: '#9BCC96', dark: '#72A66E', trim: '#F4FAF2', accent: '#F4FAF2' };
        case 'outfit_cherry_pinafore':
          return { main: '#F17D9C', dark: '#CE5879', trim: '#FFF7F9', accent: '#FCE0E8' };
        case 'outfit_lavender_cape':
          return { main: '#C4B1EE', dark: '#9B84CF', trim: '#FFFFFF', accent: '#F3D0DF' };
        case 'outfit_butter_raincoat':
          return { main: '#F7D673', dark: '#DDA93E', trim: '#FFF3CA', accent: '#A87039' };
        case 'outfit_cloud_pajamas':
          return { main: '#A8D4F4', dark: '#7FB2DB', trim: '#FFF8DA', accent: '#FFE68C' };
        case 'outfit_cozy_kimono':
          return { main: '#F599B1', dark: '#D36D89', trim: '#FFF5EB', accent: '#F2CA66' };
        case 'outfit_starlight_cloak':
          return { main: '#6E538D', dark: '#4B3466', trim: '#F3CA66', accent: '#FFF2B8' };
        case 'outfit_peachy_sweater':
        default:
          return { main: '#F8B9A7', dark: '#DF917B', trim: '#FFF6F0', accent: '#F48CA4' };
      }
    };

    const pal = getPalette();
    const gradId = `out_g_${uid}`;
    const clipId = `out_clip_${uid}`;

    return (
      <g
        transform={`rotate(${torso.tiltDeg} ${cx} ${midY})`}
        filter={`url(#${shadowId})`}
      >
        <defs>
          <radialGradient id={gradId} cx="42%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="35%" stopColor={pal.main} stopOpacity="1" />
            <stop offset="100%" stopColor={pal.dark} stopOpacity="1" />
          </radialGradient>
          <clipPath id={clipId}>
            <path d={bodyShellD} />
          </clipPath>
        </defs>

        {equippedOutfitId === 'outfit_sky_overalls' ? (
          <g>
            {/* Soft cream tee underneath so torso neck/arm openings look tailored */}
            <path
              d={`
                M ${cx - sw * 0.72} ${topY + 10}
                C ${cx - sw * 1.12} ${topY + 42}, ${cx - hw * 1.05} ${midY - 8}, ${cx - hw * 0.85} ${midY + 40}
                L ${cx + hw * 0.85} ${midY + 40}
                C ${cx + hw * 1.05} ${midY - 8}, ${cx + sw * 1.12} ${topY + 42}, ${cx + sw * 0.72} ${topY + 10}
                Q ${cx} ${topY + 34}, ${cx - sw * 0.72} ${topY + 10} Z
              `}
              fill="#FFF8F2"
              stroke="#E9D6CD"
              strokeWidth="4"
            />
            {/* Blue denim overalls shorts & bib */}
            <path
              d={`
                M ${cx - sw * 0.6} ${topY + 58}
                L ${cx + sw * 0.6} ${topY + 58}
                L ${cx + sw * 0.65} ${midY + 6}
                C ${cx + hw * 0.96} ${midY + 18}, ${cx + hw * 0.84} ${botY - 14}, ${cx + hw * 0.68} ${botY - 10}
                Q ${cx + 42} ${botY + 6}, ${cx + 10} ${botY - 14}
                L ${cx} ${botY - 22}
                L ${cx - 10} ${botY - 14}
                Q ${cx - 42} ${botY + 6}, ${cx - hw * 0.68} ${botY - 10}
                C ${cx - hw * 0.84} ${botY - 14}, ${cx - hw * 0.96} ${midY + 18}, ${cx - sw * 0.65} ${midY + 6}
                Z
              `}
              fill={pal.main}
              stroke="#6C9EC4"
              strokeWidth="4"
            />
            <path
              d={`
                M ${cx - sw * 0.6} ${topY + 58}
                L ${cx + sw * 0.6} ${topY + 58}
                L ${cx + sw * 0.65} ${midY + 6}
                C ${cx + hw * 0.96} ${midY + 18}, ${cx + hw * 0.84} ${botY - 14}, ${cx + hw * 0.68} ${botY - 10}
                Q ${cx + 42} ${botY + 6}, ${cx + 10} ${botY - 14}
                L ${cx} ${botY - 22}
                L ${cx - 10} ${botY - 14}
                Q ${cx - 42} ${botY + 6}, ${cx - hw * 0.68} ${botY - 10}
                C ${cx - hw * 0.84} ${botY - 14}, ${cx - hw * 0.96} ${midY + 18}, ${cx - sw * 0.65} ${midY + 6}
                Z
              `}
              fill={`url(#${gradId})`}
              opacity="0.72"
            />
            {/* Shoulder straps hugging existing collar */}
            <path
              d={`M ${cx - sw * 0.62} ${topY + 16} L ${cx - sw * 0.34} ${topY + 18} L ${cx - sw * 0.36} ${topY + 72} L ${cx - sw * 0.64} ${topY + 72} Z`}
              fill={pal.main}
              stroke="#6C9EC4"
              strokeWidth="3.5"
            />
            <path
              d={`M ${cx + sw * 0.34} ${topY + 18} L ${cx + sw * 0.62} ${topY + 16} L ${cx + sw * 0.64} ${topY + 72} L ${cx + sw * 0.36} ${topY + 72} Z`}
              fill={pal.main}
              stroke="#6C9EC4"
              strokeWidth="3.5"
            />
            {/* Stitched front pocket + brass button clasps */}
            <rect
              x={cx - 46}
              y={topY + 84}
              width="92"
              height="62"
              rx="18"
              fill={pal.dark}
              fillOpacity="0.28"
              stroke="#DCEEFB"
              strokeWidth="3"
              strokeDasharray="7 5"
            />
            <circle cx={cx - sw * 0.49} cy={topY + 68} r="13" fill={`url(#${goldGradId})`} stroke="#AD781C" strokeWidth="2.5" />
            <circle cx={cx + sw * 0.49} cy={topY + 68} r="13" fill={`url(#${goldGradId})`} stroke="#AD781C" strokeWidth="2.5" />
          </g>
        ) : (
          <g>
            {/* Main plush fitted garment */}
            <path d={bodyShellD} fill={pal.main} stroke={pal.dark} strokeWidth="4" />
            <path d={bodyShellD} fill={`url(#${gradId})`} opacity="0.78" />

            {/* Collar detail hugging neck line */}
            <path
              d={`M ${cx - sw * 0.66} ${topY + 14} Q ${cx - sw * 0.25} ${topY + 52}, ${cx} ${topY + 34} Q ${cx + sw * 0.25} ${topY + 52}, ${cx + sw * 0.66} ${topY + 14}`}
              fill="none"
              stroke={pal.trim}
              strokeWidth="18"
              strokeLinecap="round"
            />

            {/* Outfit-specific signature trim */}
            {equippedOutfitId === 'outfit_cherry_pinafore' && (
              <g clipPath={`url(#${clipId})`}>
                <rect x={cx - hw} y={botY - 46} width={hw * 2} height="52" fill={pal.trim} fillOpacity="0.92" />
                <circle cx={cx - 42} cy={midY + 14} r="12" fill="#E54D78" />
                <circle cx={cx + 42} cy={midY + 14} r="12" fill="#E54D78" />
              </g>
            )}

            {equippedOutfitId === 'outfit_cloud_pajamas' && (
              <g fill={pal.accent} opacity="0.92">
                <path d={`M ${cx - 64} ${midY + 8} A 16 16 0 1 0 ${cx - 44} ${midY + 28} A 13 13 0 1 1 ${cx - 64} ${midY + 8} Z`} />
                <path d={`M ${cx + 56} ${midY - 8} A 15 15 0 1 0 ${cx + 74} ${midY + 10} A 12 12 0 1 1 ${cx + 56} ${midY - 8} Z`} />
                <circle cx={cx + 12} cy={midY + 32} r="7" />
              </g>
            )}

            {equippedOutfitId === 'outfit_cozy_kimono' && (
              <g>
                <path
                  d={`M ${cx - sw * 0.56} ${topY + 14} L ${cx + 28} ${midY + 26} L ${cx + sw * 0.56} ${topY + 14}`}
                  fill="none"
                  stroke={pal.trim}
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <rect x={cx - hw * 0.92} y={midY + 16} width={hw * 1.84} height="34" rx="14" fill={pal.accent} stroke="#D5A63E" strokeWidth="3" />
              </g>
            )}

            {equippedOutfitId === 'outfit_lavender_cape' && (
              <g>
                <path
                  d={`M ${cx - hw * 0.9} ${botY - 28} Q ${cx} ${botY - 4}, ${cx + hw * 0.9} ${botY - 28}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path d={`M ${cx} ${topY + 42} L ${cx - 26} ${topY + 62} L ${cx - 26} ${topY + 28} Z`} fill={pal.accent} />
                <path d={`M ${cx} ${topY + 42} L ${cx + 26} ${topY + 62} L ${cx + 26} ${topY + 28} Z`} fill={pal.accent} />
              </g>
            )}

            {equippedOutfitId === 'outfit_starlight_cloak' && (
              <g>
                <polygon
                  points={`${cx},${topY + 24} ${cx + 8},${topY + 40} ${cx + 25},${topY + 42} ${cx + 12},${topY + 54} ${cx + 16},${topY + 70} ${cx},${topY + 61} ${cx - 16},${topY + 70} ${cx - 12},${topY + 54} ${cx - 25},${topY + 42} ${cx - 8},${topY + 40}`}
                  fill={`url(#${goldGradId})`}
                  stroke="#A8741B"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {(equippedOutfitId === 'outfit_strawberry_cardigan' ||
              equippedOutfitId === 'outfit_peachy_sweater' ||
              equippedOutfitId === 'outfit_butter_raincoat' ||
              equippedOutfitId === 'outfit_matcha_hoodie') && (
              <g>
                {equippedOutfitId === 'outfit_matcha_hoodie' ? (
                  <path
                    d={`M ${cx - 62} ${midY + 4} L ${cx + 62} ${midY + 4} L ${cx + 76} ${botY - 26} L ${cx - 76} ${botY - 26} Z`}
                    fill={pal.trim}
                    fillOpacity="0.65"
                    stroke={pal.dark}
                    strokeWidth="3"
                  />
                ) : (
                  <>
                    <circle cx={cx} cy={topY + 68} r="10" fill={pal.accent} stroke={pal.dark} strokeWidth="2" />
                    <circle cx={cx} cy={topY + 114} r="10" fill={pal.accent} stroke={pal.dark} strokeWidth="2" />
                    <circle cx={cx} cy={topY + 160} r="10" fill={pal.accent} stroke={pal.dark} strokeWidth="2" />
                  </>
                )}
              </g>
            )}
          </g>
        )}

        {/* Short shoulder sleeve trims framing upper arms while leaving real paws untouched */}
        <ellipse
          cx={cx - sw * 0.88}
          cy={topY + 46}
          rx="26"
          ry="34"
          transform={`rotate(24 ${cx - sw * 0.88} ${topY + 46})`}
          fill={equippedOutfitId === 'outfit_sky_overalls' ? '#FFF8F2' : pal.main}
          stroke={equippedOutfitId === 'outfit_sky_overalls' ? '#E4D2C9' : pal.dark}
          strokeWidth="3.5"
        />
        <ellipse
          cx={cx + sw * 0.88}
          cy={topY + 46}
          rx="26"
          ry="34"
          transform={`rotate(-24 ${cx + sw * 0.88} ${topY + 46})`}
          fill={equippedOutfitId === 'outfit_sky_overalls' ? '#FFF8F2' : pal.main}
          stroke={equippedOutfitId === 'outfit_sky_overalls' ? '#E4D2C9' : pal.dark}
          strokeWidth="3.5"
        />
      </g>
    );
  };

  const renderNeckAccessory = () => {
    const neckItems = equippedAccessories.filter(
      (id) =>
        id === 'acc_satin_bow' ||
        id === 'acc_lavender_scarf' ||
        id === 'acc_pearl_necklace'
    );
    if (neckItems.length === 0) return null;

    const cx = neck.x;
    const cy = neck.y;
    const hw = neck.width / 2;

    return (
      <g
        transform={`rotate(${neck.tiltDeg} ${cx} ${cy})`}
        filter={`url(#${shadowId})`}
      >
        {neckItems.includes('acc_satin_bow') && (
          <g>
            <path
              d={`M ${cx - hw} ${cy - 10} Q ${cx} ${cy + 36}, ${cx + hw} ${cy - 10}`}
              fill="none"
              stroke="#F7A894"
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path d={`M ${cx} ${cy + 14} L ${cx - 64} ${cy - 20} Q ${cx - 72} ${cy + 16}, ${cx - 58} ${cy + 48} Z`} fill="#F7A894" stroke="#DA816D" strokeWidth="3.5" />
            <path d={`M ${cx} ${cy + 14} L ${cx + 64} ${cy - 20} Q ${cx + 72} ${cy + 16}, ${cx + 58} ${cy + 48} Z`} fill="#F7A894" stroke="#DA816D" strokeWidth="3.5" />
            <circle cx={cx} cy={cy + 14} r="22" fill="#FFD6CA" stroke="#DA816D" strokeWidth="3.5" />
          </g>
        )}

        {neckItems.includes('acc_lavender_scarf') && (
          <g>
            <path
              d={`M ${cx - hw * 1.04} ${cy - 12} Q ${cx} ${cy + 44}, ${cx + hw * 1.04} ${cy - 12}`}
              fill="none"
              stroke="#C5B3EE"
              strokeWidth="44"
              strokeLinecap="round"
            />
            <path
              d={`M ${cx - hw * 1.04} ${cy - 12} Q ${cx} ${cy + 44}, ${cx + hw * 1.04} ${cy - 12}`}
              fill="none"
              stroke="#EFE9FB"
              strokeWidth="8"
              strokeDasharray="16 14"
              strokeLinecap="round"
            />
            <rect
              x={cx + 26}
              y={cy + 8}
              width="48"
              height="108"
              rx="22"
              transform={`rotate(-12 ${cx + 48} ${cy + 40})`}
              fill="#B9A3E8"
              stroke="#8F78C4"
              strokeWidth="3.5"
            />
          </g>
        )}

        {neckItems.includes('acc_pearl_necklace') && (
          <g>
            {[-3, -2, -1, 0, 1, 2, 3].map((idx) => {
              const t = idx / 3;
              const px = cx + t * hw * 0.92;
              const py = cy + (1 - t * t) * 26;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r="16"
                  fill="#FFF9F4"
                  stroke="#E3D2C9"
                  strokeWidth="2.5"
                />
              );
            })}
            <polygon
              points={`${cx},${cy + 24} ${cx + 9},${cy + 42} ${cx + 28},${cy + 45} ${cx + 14},${cy + 58} ${cx + 18},${cy + 78} ${cx},${cy + 68} ${cx - 18},${cy + 78} ${cx - 14},${cy + 58} ${cx - 28},${cy + 45} ${cx - 9},${cy + 42}`}
              fill={`url(#${goldGradId})`}
              stroke="#B5801E"
              strokeWidth="3"
            />
          </g>
        )}
      </g>
    );
  };

  const renderFaceAndHeadAccessories = () => {
    if (equippedAccessories.length === 0) return null;
    const r = Math.max(82, eyeSpan * 0.255);
    const haloCx = crown.x;
    const haloCy = crown.y + 26;

    return (
      <>
        {equippedAccessories.includes('acc_round_glasses') && (
          <g filter={`url(#${shadowId})`}>
            {/* Translucent subtle rosy lenses that keep 100% of sparkling eyes crisp */}
            <circle
              cx={leftEye.x}
              cy={leftEye.y}
              r={r}
              fill="#FCE8EE"
              fillOpacity="0.16"
              stroke="#D98E73"
              strokeWidth="12"
            />
            <circle
              cx={rightEye.x}
              cy={rightEye.y}
              r={r}
              fill="#FCE8EE"
              fillOpacity="0.16"
              stroke="#D98E73"
              strokeWidth="12"
            />
            <path
              d={`M ${leftEye.x - r * 0.45} ${leftEye.y - r * 0.45} L ${leftEye.x - r * 0.15} ${leftEye.y - r * 0.65}`}
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M ${rightEye.x - r * 0.45} ${rightEye.y - r * 0.45} L ${rightEye.x - r * 0.15} ${rightEye.y - r * 0.65}`}
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M ${leftEye.x + r * 0.96} ${leftEye.y - 8} Q ${eyeCenter.x} ${eyeCenter.y - 26}, ${rightEye.x - r * 0.96} ${rightEye.y - 8}`}
              fill="none"
              stroke="#D98E73"
              strokeWidth="11"
              strokeLinecap="round"
            />
          </g>
        )}

        {equippedAccessories.includes('acc_cheek_hearts') && (
          <g transform={`rotate(${eyesTiltDeg} ${eyeCenter.x} ${eyeCenter.y})`}>
            {[leftCheek, rightCheek].map((pt, idx) => (
              <path
                key={idx}
                d={`M ${pt.x} ${pt.y + 18} C ${pt.x - 28} ${pt.y - 2}, ${pt.x - 24} ${pt.y - 28}, ${pt.x - 4} ${pt.y - 16} C ${pt.x} ${pt.y - 12}, ${pt.x} ${pt.y - 12}, ${pt.x + 4} ${pt.y - 16} C ${pt.x + 24} ${pt.y - 28}, ${pt.x + 28} ${pt.y - 2}, ${pt.x} ${pt.y + 18} Z`}
                fill="#F26C95"
                stroke="#FFE3ED"
                strokeWidth="3.5"
              />
            ))}
          </g>
        )}

        {equippedAccessories.includes('acc_berry_hairclip') && (
          <g
            transform={`translate(${earClip.x} ${earClip.y}) rotate(${earClip.tiltDeg})`}
            filter={`url(#${shadowId})`}
          >
            <path
              d="M 0 -22 C 26 -22 34 8 18 32 C 10 44 -10 44 -18 32 C -34 8 -26 -22 0 -22 Z"
              fill="#EB6D8C"
              stroke="#FFF4F7"
              strokeWidth="4"
            />
            <path d="M -22 -18 Q 0 -4 22 -18 Q 8 -34 0 -24 Q -8 -34 -22 -18 Z" fill="#86B88D" stroke="#5E9165" strokeWidth="2.5" />
            <circle cx="-8" cy="4" r="3" fill="#FFF2B2" />
            <circle cx="9" cy="8" r="3" fill="#FFF2B2" />
            <circle cx="0" cy="20" r="3" fill="#FFF2B2" />
          </g>
        )}

        {equippedAccessories.includes('acc_flower_crown') && (
          <g
            transform={`translate(${haloCx} ${haloCy}) rotate(${crown.tiltDeg})`}
            filter={`url(#${shadowId})`}
          >
            <path
              d="M -185 48 Q 0 -18 185 48"
              fill="none"
              stroke="#88BD82"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {[-145, -75, 0, 75, 145].map((fx, i) => {
              const fy = (fx * fx) / 680 - 2;
              const petalColor = i % 2 === 0 ? '#FFF8EC' : '#FFD3E2';
              return (
                <g key={i} transform={`translate(${fx} ${fy})`}>
                  {[0, 1, 2, 3, 4].map((p) => {
                    const a = (p / 5) * Math.PI * 2;
                    return (
                      <circle
                        key={p}
                        cx={Math.cos(a) * 18}
                        cy={Math.sin(a) * 18}
                        r="14"
                        fill={petalColor}
                        stroke="#F1D6DF"
                        strokeWidth="2"
                      />
                    );
                  })}
                  <circle cx="0" cy="0" r="12" fill="#F7C948" stroke="#D9A321" strokeWidth="2" />
                </g>
              );
            })}
          </g>
        )}
      </>
    );
  };

  const renderHatLayer = () => {
    if (!equippedHatId) return null;
    const { x, y, tiltDeg, scale } = crown;

    return (
      <g
        transform={`translate(${x} ${y}) rotate(${tiltDeg}) scale(${scale})`}
        filter={`url(#${shadowId})`}
      >
        {equippedHatId === 'hat_cream_beret' && (
          <g>
            <ellipse cx="0" cy="18" rx="145" ry="26" fill="#DECAB5" stroke="#B7987B" strokeWidth="4" />
            <path
              d="M -165 10 C -172 -88, 172 -88, 165 10 C 120 34, -120 34, -165 10 Z"
              fill="#F4E6D4"
              stroke="#C8A58B"
              strokeWidth="4.5"
            />
            <ellipse cx="-52" cy="-26" rx="52" ry="18" fill="#FFFFFF" fillOpacity="0.45" transform="rotate(-10 -52 -26)" />
            <path d="M 0 -58 Q 6 -82 14 -88" fill="none" stroke="#B58D6F" strokeWidth="10" strokeLinecap="round" />
          </g>
        )}

        {equippedHatId === 'hat_sprout_cap' && (
          <g>
            <path d="M 0 18 Q 2 -32 8 -68" fill="none" stroke="#76B07A" strokeWidth="14" strokeLinecap="round" />
            <path
              d="M 6 -62 C -26 -112, -96 -96, -84 -54 C -74 -26, -18 -34, 6 -62 Z"
              fill="#8BC48E"
              stroke="#5A965E"
              strokeWidth="4"
            />
            <path
              d="M 8 -62 C 42 -112, 108 -94, 94 -52 C 82 -26, 26 -34, 8 -62 Z"
              fill="#9FD4A1"
              stroke="#5A965E"
              strokeWidth="4"
            />
          </g>
        )}

        {equippedHatId === 'hat_baker_toque' && (
          <g>
            <rect x="-112" y="-32" width="224" height="58" rx="18" fill="#FFFDFB" stroke="#E5D1C1" strokeWidth="4.5" />
            <path
              d="M -126 -24 C -156 -110, -54 -146, 0 -122 C 54 -146, 156 -110, 126 -24 Z"
              fill="#FFFFFF"
              stroke="#E5D1C1"
              strokeWidth="4.5"
            />
            <line x1="-45" y1="-26" x2="-45" y2="20" stroke="#F0E2D6" strokeWidth="4" />
            <line x1="0" y1="-26" x2="0" y2="20" stroke="#F0E2D6" strokeWidth="4" />
            <line x1="45" y1="-26" x2="45" y2="20" stroke="#F0E2D6" strokeWidth="4" />
          </g>
        )}

        {equippedHatId === 'hat_royal_crown' && (
          <g>
            <path
              d="M -98 16 L -112 -64 L -52 -24 L 0 -86 L 52 -24 L 112 -64 L 98 16 Z"
              fill={`url(#${goldGradId})`}
              stroke="#B47A18"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <rect x="-102" y="2" width="204" height="24" rx="10" fill={`url(#${goldGradId})`} stroke="#B47A18" strokeWidth="4" />
            <circle cx="0" cy="-16" r="14" fill="#F285A2" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="-112" cy="-66" r="10" fill="#FFE680" stroke="#B47A18" strokeWidth="2.5" />
            <circle cx="0" cy="-88" r="12" fill="#FFE680" stroke="#B47A18" strokeWidth="2.5" />
            <circle cx="112" cy="-66" r="10" fill="#FFE680" stroke="#B47A18" strokeWidth="2.5" />
          </g>
        )}

        {equippedHatId === 'hat_bunny_headband' && (
          <g>
            <path d="M -140 24 Q 0 -30 140 24" fill="none" stroke="#F9BED0" strokeWidth="18" strokeLinecap="round" />
            <ellipse cx="-66" cy="-58" rx="34" ry="82" transform="rotate(-14 -66 -58)" fill="#F9BED0" stroke="#DF96AD" strokeWidth="4" />
            <ellipse cx="-66" cy="-54" rx="18" ry="54" transform="rotate(-14 -66 -54)" fill="#FFEBF1" />
            <ellipse cx="66" cy="-58" rx="34" ry="82" transform="rotate(14 66 -58)" fill="#F9BED0" stroke="#DF96AD" strokeWidth="4" />
            <ellipse cx="66" cy="-54" rx="18" ry="54" transform="rotate(14 66 -54)" fill="#FFEBF1" />
          </g>
        )}
      </g>
    );
  };

  const renderToyLayer = () => {
    if (!equippedToyId) return null;
    const { x, y, scale, tiltDeg } = toy;

    return (
      <g
        transform={`translate(${x} ${y}) rotate(${tiltDeg}) scale(${scale})`}
        filter={`url(#${shadowId})`}
      >
        {equippedToyId === 'toy_ribbon_wand' && (
          <g>
            <line x1="-18" y1="96" x2="18" y2="-48" stroke="#EBC489" strokeWidth="14" strokeLinecap="round" />
            <polygon
              points="24,-108 38,-68 80,-64 48,-38 56,4 24,-18 -8,4 0,-38 -32,-64 10,-68"
              fill="#F69DC0"
              stroke="#FFF6F9"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="-50" r="14" fill="#F5CE62" />
          </g>
        )}

        {equippedToyId === 'toy_vinyl_camera' && (
          <g>
            <rect x="-78" y="-52" width="156" height="106" rx="28" fill="#9FD4EE" stroke="#FFFFFF" strokeWidth="4.5" />
            <rect x="-26" y="-68" width="52" height="20" rx="8" fill="#FFF6E9" stroke="#78B0CE" strokeWidth="3.5" />
            <circle cx="0" cy="2" r="34" fill="#FFF6E9" stroke="#78B0CE" strokeWidth="5" />
            <circle cx="0" cy="2" r="20" fill="#465874" />
            <circle cx="-7" cy="-5" r="6" fill="#FFFFFF" fillOpacity="0.8" />
            <circle cx="48" cy="-24" r="9" fill="#F7A7BF" />
          </g>
        )}

        {equippedToyId === 'toy_tambourine' && (
          <g>
            <circle cx="0" cy="0" r="68" fill="#FFF6E6" stroke="#F4CA64" strokeWidth="18" />
            <circle cx="0" cy="0" r="48" fill="#FFFDF9" stroke="#F497B6" strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={Math.cos(rad) * 68}
                  cy={Math.sin(rad) * 68}
                  r="11"
                  fill="#FDE89D"
                  stroke="#BA8624"
                  strokeWidth="2.5"
                />
              );
            })}
          </g>
        )}

        {equippedToyId === 'toy_plush_bear' && (
          <g>
            <circle cx="-38" cy="-70" r="22" fill="#E5B28E" stroke="#C58B65" strokeWidth="3.5" />
            <circle cx="38" cy="-70" r="22" fill="#E5B28E" stroke="#C58B65" strokeWidth="3.5" />
            <ellipse cx="0" cy="36" rx="54" ry="60" fill="#E5B28E" stroke="#C58B65" strokeWidth="3.5" />
            <ellipse cx="0" cy="40" rx="30" ry="34" fill="#FFF0E3" />
            <circle cx="0" cy="-34" r="52" fill="#E5B28E" stroke="#C58B65" strokeWidth="3.5" />
            <ellipse cx="0" cy="-22" rx="22" ry="16" fill="#FFF0E3" />
            <circle cx="-18" cy="-40" r="7" fill="#3B231F" />
            <circle cx="18" cy="-40" r="7" fill="#3B231F" />
            <circle cx="0" cy="-26" r="5.5" fill="#F08A9F" />
          </g>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full h-full overflow-visible ${locked ? 'opacity-65 saturate-50' : ''}`}
      role="img"
      aria-label={alt}
    >
      <defs>
        <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#5C324A" floodOpacity="0.24" />
        </filter>
        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5B8" />
          <stop offset="48%" stopColor="#F3C558" />
          <stop offset="100%" stopColor="#C98D22" />
        </linearGradient>
      </defs>

      {/* PERMANENT IMMUTABLE BASE CHARACTER — NEVER REPLACED OR RESHAPED */}
      <image
        href={src}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      />

      {/* MODULAR ANATOMICALLY-ALIGNED CLOTHING & ACCESSORIES */}
      {renderOutfitLayer()}
      {renderNeckAccessory()}
      {renderFaceAndHeadAccessories()}
      {renderHatLayer()}
      {renderToyLayer()}
    </svg>
  );
}
