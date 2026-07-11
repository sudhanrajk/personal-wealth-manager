export const ASSET_GROUPS = [
  "Personal",
  "Business",
  "Investment",
  "Other",
] as const;

export type AssetGroup = (typeof ASSET_GROUPS)[number];

export const APP_MODULES = [
  "Personal",
  "Business",
  "Investment",
  "Liability",
  "Other",
] as const;

export type AppModule = (typeof APP_MODULES)[number];
