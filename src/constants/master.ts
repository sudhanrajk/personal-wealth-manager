export const ASSET_GROUPS = [
  "Personal",
  "Business",
  "Investment",
  "Other",
] as const;

export type AssetGroup = (typeof ASSET_GROUPS)[number];
