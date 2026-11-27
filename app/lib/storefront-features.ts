export const storefrontFeatures = {
  flashDeals: true,
} as const;

export type StorefrontFeatureKey = keyof typeof storefrontFeatures;

export function isFeatureEnabled(feature: StorefrontFeatureKey): boolean {
  return storefrontFeatures[feature];
}