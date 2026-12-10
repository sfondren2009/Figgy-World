export type AccessoryZone = 'eyes' | 'cheeks' | 'neck' | 'ear' | 'halo';

const ACCESSORY_ZONE_MAP: Record<string, AccessoryZone> = {
  acc_round_glasses: 'eyes',
  acc_heart_glasses: 'eyes',
  acc_star_glasses: 'eyes',
  acc_cheek_hearts: 'cheeks',
  acc_satin_bow: 'neck',
  acc_lavender_scarf: 'neck',
  acc_pearl_necklace: 'neck',
  acc_berry_hairclip: 'ear',
  acc_flower_crown: 'halo',
};

export function getAccessoryZone(itemId: string): AccessoryZone {
  return ACCESSORY_ZONE_MAP[itemId] || 'neck';
}

export function parseAccessoryIds(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Toggles an accessory item while allowing non-overlapping anatomical zones
 * (eyes, cheeks, neck, ear, halo) to be worn together, staying <= 64 chars for Firestore rules.
 */
export function toggleAccessorySelection(currentRaw: string, targetId: string): string {
  const current = parseAccessoryIds(currentRaw);
  if (current.includes(targetId)) {
    return current.filter((id) => id !== targetId).join(',');
  }

  const targetZone = getAccessoryZone(targetId);
  const next = current.filter((id) => getAccessoryZone(id) !== targetZone);
  next.push(targetId);

  // Enforce Firestore 64-char limit cleanly by trimming oldest entries if needed
  while (next.join(',').length > 64 && next.length > 1) {
    next.shift();
  }
  return next.join(',');
}
