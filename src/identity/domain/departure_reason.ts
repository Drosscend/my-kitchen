export const DEPARTURE_REASONS = ['unused', 'unfit', 'tedious', 'curious', 'other'] as const;

export type DepartureReason = (typeof DEPARTURE_REASONS)[number];
