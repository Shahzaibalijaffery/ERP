export const featureFlags = {
  sales: true,
  inventory: true,
} as const

export type FeatureFlag = keyof typeof featureFlags
