export const CARD_VARIANTS = ['classic', 'gallery', 'editorial'] as const;

export type CardVariant = (typeof CARD_VARIANTS)[number];
