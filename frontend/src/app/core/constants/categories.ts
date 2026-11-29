/**
 * Icon, color and Spanish label for the seeded default categories.
 * User-created categories fall back to DEFAULT_CATEGORY_META.
 */
export interface CategoryMeta {
  icon: string;
  color: string;
  label: string;
}

export const DEFAULT_CATEGORY_META: CategoryMeta = {
  icon: 'pricetag-outline',
  color: '#64748b',
  label: '',
};

export const CATEGORY_META: Record<string, CategoryMeta> = {
  SUELDO: { icon: 'cash-outline', color: '#059669', label: 'Sueldo' },
  INVERSIONES: { icon: 'trending-up-outline', color: '#0ea5e9', label: 'Inversiones' },
  ALOJAMIENTO: { icon: 'home-outline', color: '#7c3aed', label: 'Alojamiento' },
  ENTRETENIMIENTO: { icon: 'game-controller-outline', color: '#a855f7', label: 'Entretenimiento' },
  TRANSPORTE: { icon: 'car-outline', color: '#f59e0b', label: 'Transporte' },
  GTS_PERSONALES: { icon: 'person-outline', color: '#ec4899', label: 'Gastos personales' },
  SEGUROS: { icon: 'shield-checkmark-outline', color: '#14b8a6', label: 'Seguros' },
  CREDITO: { icon: 'card-outline', color: '#f97316', label: 'Crédito' },
  COMIDA: { icon: 'restaurant-outline', color: '#e11d48', label: 'Comida' },
  AHORRO: { icon: 'wallet-outline', color: '#16a34a', label: 'Ahorro' },
  APRENDIZAJE: { icon: 'school-outline', color: '#6366f1', label: 'Aprendizaje' },
  REGALOS: { icon: 'gift-outline', color: '#d946ef', label: 'Regalos' },
  CUIDADO_PERSONAL: { icon: 'heart-outline', color: '#fb7185', label: 'Cuidado personal' },
  METAS: { icon: 'flag-outline', color: '#84cc16', label: 'Metas' },
  OTROS: { icon: 'ellipsis-horizontal-outline', color: '#64748b', label: 'Otros' },
};

export function categoryMeta(name?: string | null): CategoryMeta {
  const meta = name ? CATEGORY_META[name.toUpperCase()] : undefined;
  return meta ?? { ...DEFAULT_CATEGORY_META, label: name || 'Sin categoría' };
}
