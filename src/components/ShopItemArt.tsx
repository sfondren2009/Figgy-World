import { useId, useState } from 'react';
import type { ShopItem } from '../types/app';

export function IllustratedRoomBackdrop({
  item,
  compact = false,
}: {
  item: ShopItem;
  compact?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const style = item.roomThemeStyle || 'cottage';
  const wall = item.swatchColor || '#F9CFD9';
  const floor = item.secondaryColor || '#FFF5EB';
  const wallGradId = `wall_${item.id}_${uid}`;

  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      aria-label={item.name}
    >
      <defs>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wall} />
          <stop offset="100%" stopColor="#FFF7FA" />
        </linearGradient>
      </defs>
      <rect width="800" height="310" fill={`url(#${wallGradId})`} />
      <rect y="235" width="800" height="75" fill="#FFFFFF" fillOpacity="0.5" />
      <line x1="0" y1="235" x2="800" y2="235" stroke="#332732" strokeOpacity="0.08" strokeWidth="3" />

      <rect y="310" width="800" height="140" fill={floor} />
      <line x1="0" y1="310" x2="800" y2="310" stroke="#332732" strokeOpacity="0.1" strokeWidth="2" />

      <ellipse cx="400" cy="382" rx="185" ry="38" fill="#FFFFFF" fillOpacity="0.82" />
      <ellipse cx="400" cy="382" rx="165" ry="30" fill={wall} fillOpacity="0.35" />

      {style === 'loft' && (
        <g>
          <path d="M 270 210 A 130 130 0 0 1 530 210 Z" fill="#463D6E" />
          <circle cx="440" cy="145" r="22" fill="#FFF7D6" />
          <circle cx="448" cy="140" r="18" fill="#463D6E" />
          <circle cx="340" cy="130" r="3" fill="#FFF7D6" />
          <circle cx="375" cy="108" r="2.5" fill="#FFF7D6" />
          <circle cx="485" cy="165" r="2.5" fill="#FFF7D6" />
          <path d="M 270 210 A 130 130 0 0 1 530 210 Z" fill="none" stroke="#FFF8F4" strokeWidth="10" />
        </g>
      )}

      {style === 'cottage' && (
        <g>
          <rect x="290" y="65" width="220" height="145" rx="18" fill="#EAF5FF" stroke="#FFF9F6" strokeWidth="10" />
          <line x1="400" y1="65" x2="400" y2="210" stroke="#FFF9F6" strokeWidth="6" />
          <line x1="290" y1="138" x2="510" y2="138" stroke="#FFF9F6" strokeWidth="6" />
          <path d="M 290 65 Q 325 140 290 210 Z" fill="#F27D9B" fillOpacity="0.58" />
          <path d="M 510 65 Q 475 140 510 210 Z" fill="#F27D9B" fillOpacity="0.58" />
          {/* Gentle blossom sprig */}
          <circle cx="332" cy="96" r="7" fill="#FFB8D0" />
          <circle cx="468" cy="108" r="6" fill="#FFB8D0" />
        </g>
      )}

      {style === 'sunroom' && (
        <g>
          <rect x="140" y="55" width="140" height="175" rx="70" fill="#E6F7FF" stroke="#FFFFFF" strokeWidth="8" />
          <rect x="330" y="55" width="140" height="175" rx="70" fill="#E6F7FF" stroke="#FFFFFF" strokeWidth="8" />
          <rect x="520" y="55" width="140" height="175" rx="70" fill="#E6F7FF" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M 140 185 Q 400 175 660 185" stroke="#85C7D4" strokeWidth="3" fill="none" />
        </g>
      )}

      {style === 'library' && (
        <g>
          <rect x="135" y="75" width="130" height="165" rx="8" fill="#D49B6A" />
          <rect x="535" y="75" width="130" height="165" rx="8" fill="#D49B6A" />
          {!compact && (
            <>
              <rect x="150" y="95" width="18" height="35" rx="2" fill="#F285A2" />
              <rect x="172" y="100" width="16" height="30" rx="2" fill="#9FCC9A" />
              <rect x="192" y="92" width="20" height="38" rx="2" fill="#C5B3EE" />
              <rect x="550" y="95" width="20" height="35" rx="2" fill="#97C8EB" />
              <rect x="574" y="102" width="16" height="28" rx="2" fill="#F7D774" />
            </>
          )}
          <path d="M 325 235 L 325 130 A 75 75 0 0 1 475 130 L 475 235 Z" fill="#FFF2DC" stroke="#D49B6A" strokeWidth="8" />
        </g>
      )}
    </svg>
  );
}

export function ShopItemArt({ item, size = 48 }: { item: ShopItem; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const [imgError, setImgError] = useState(false);

  if (item.category === 'background') {
    if (item.roomImageUrl && !imgError) {
      return (
        <img
          src={item.roomImageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover rounded-xl"
        />
      );
    }
    return (
      <div className="w-full h-full rounded-xl overflow-hidden">
        <IllustratedRoomBackdrop item={item} compact />
      </div>
    );
  }

  const gradId = `item_g_${item.id}_${uid}`;
  const bgId = `item_bg_${item.id}_${uid}`;

  return (
    <svg viewBox="0 0 72 72" width={size} height={size} className="shrink-0 drop-shadow-sm" aria-hidden="true">
      <defs>
        <radialGradient id={bgId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor={item.secondaryColor || '#FDE7F0'} />
        </radialGradient>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
          <stop offset="55%" stopColor={item.swatchColor} />
          <stop offset="100%" stopColor={item.swatchColor} />
        </linearGradient>
      </defs>

      <circle cx="36" cy="37" r="28" fill={`url(#${bgId})`} stroke="#F4DAE4" strokeWidth="1.5" />
      <ellipse cx="36" cy="57" rx="14" ry="3.5" fill="#5E3548" fillOpacity="0.12" />

      {item.category === 'clothing' && (
        <g>
          <path
            d="M 20 24 L 29 18 Q 36 22 43 18 L 52 24 L 56 35 L 49 38 L 47 30 L 47 52 L 25 52 L 25 30 L 23 38 L 16 35 Z"
            fill={item.swatchColor}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <path
            d="M 20 24 L 29 18 Q 36 22 43 18 L 52 24 L 56 35 L 49 38 L 47 30 L 47 52 L 25 52 L 25 30 L 23 38 L 16 35 Z"
            fill={`url(#${gradId})`}
            opacity="0.6"
          />
          <path d="M 29 19 Q 36 25 43 19" fill="none" stroke={item.secondaryColor || '#FFF'} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="36" cy="31" r="2" fill={item.secondaryColor || '#FFF'} />
          <circle cx="36" cy="39" r="2" fill={item.secondaryColor || '#FFF'} />
          <circle cx="36" cy="47" r="2" fill={item.secondaryColor || '#FFF'} />
        </g>
      )}

      {item.category === 'hat' && (
        <g>
          <ellipse cx="36" cy="44" rx="20" ry="7" fill={item.swatchColor} stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M 20 43 C 20 22 52 22 52 43 Z" fill={item.swatchColor} stroke="#FFFFFF" strokeWidth="1.4" />
          <ellipse cx="30" cy="31" rx="6" ry="3" fill="#FFFFFF" fillOpacity="0.35" transform="rotate(-18 30 31)" />
          <circle cx="36" cy="24" r="3.5" fill={item.secondaryColor || '#FFF'} />
        </g>
      )}

      {item.category === 'accessory' && item.id.includes('glasses') && (
        <g>
          <circle
            cx="24"
            cy="37"
            r="10"
            fill={item.secondaryColor || '#FCE8EE'}
            fillOpacity="0.45"
            stroke={item.swatchColor}
            strokeWidth="3.2"
          />
          <circle
            cx="48"
            cy="37"
            r="10"
            fill={item.secondaryColor || '#FCE8EE'}
            fillOpacity="0.45"
            stroke={item.swatchColor}
            strokeWidth="3.2"
          />
          <path d="M 34 36 Q 36 33 38 36" fill="none" stroke={item.swatchColor} strokeWidth="3" strokeLinecap="round" />
          <line x1="12" y1="34" x2="15" y2="36" stroke={item.swatchColor} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="60" y1="34" x2="57" y2="36" stroke={item.swatchColor} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {item.category === 'accessory' && !item.id.includes('glasses') && (
        <g>
          <path d="M 36 36 L 17 24 Q 14 36 17 48 Z" fill={item.swatchColor} stroke="#FFF" strokeWidth="1.3" />
          <path d="M 36 36 L 55 24 Q 58 36 55 48 Z" fill={item.swatchColor} stroke="#FFF" strokeWidth="1.3" />
          <circle cx="36" cy="36" r="7" fill={item.secondaryColor || '#FFF'} stroke={item.swatchColor} strokeWidth="2.5" />
          <circle cx="34" cy="34" r="2" fill="#FFFFFF" fillOpacity="0.7" />
        </g>
      )}

      {item.category === 'food' && (
        <g>
          <path d="M 21 39 L 51 39 L 47 52 L 25 52 Z" fill={item.swatchColor} stroke="#FFF" strokeWidth="1.3" />
          <path d="M 19 39 Q 36 25 53 39 Z" fill="#FFFDFB" stroke={item.swatchColor} strokeWidth="2" />
          <circle cx="36" cy="25" r="5" fill="#E86084" />
          <circle cx="34.5" cy="23.5" r="1.5" fill="#FFFFFF" fillOpacity="0.75" />
        </g>
      )}

      {item.category === 'toy' && (
        <g>
          <line x1="36" y1="36" x2="36" y2="56" stroke={item.secondaryColor || '#E5C390'} strokeWidth="3.5" strokeLinecap="round" />
          <polygon
            points="36,16 40.5,27 52,28 43,36 46,48 36,41 26,48 29,36 20,28 31.5,27"
            fill={item.swatchColor}
            stroke="#FFF"
            strokeWidth="1.5"
          />
        </g>
      )}

      {item.category === 'furniture' && (
        <g>
          <rect x="23" y="37" width="26" height="17" rx="6" fill={item.swatchColor} stroke="#FFF" strokeWidth="1.3" />
          <ellipse cx="29" cy="26" rx="8" ry="11" transform="rotate(-15 29 26)" fill={item.swatchColor} fillOpacity="0.88" />
          <ellipse cx="43" cy="26" rx="8" ry="11" transform="rotate(15 43 26)" fill={item.swatchColor} />
        </g>
      )}

      {item.category === 'animation' && (
        <path
          d="M 36 53 C 18 41 16 25 26 21 C 32 19 36 24 36 24 C 36 24 40 19 46 21 C 56 25 54 41 36 53 Z"
          fill={item.swatchColor}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}
