import { Asset } from "../constants/asset";

export function calculateTotalAssets(
  assets: Asset[]
) {
  return assets.reduce(
    (sum, asset) => sum + asset.openingBalance,
    0
  );
}

export function calculatePersonalAssets(
  assets: Asset[]
) {
  return assets
    .filter((asset) => asset.assetGroup === "Personal")
    .reduce((sum, asset) => sum + asset.openingBalance, 0);
}

export function calculateBusinessAssets(
  assets: Asset[]
) {
  return assets
    .filter((asset) => asset.assetGroup === "Business")
    .reduce((sum, asset) => sum + asset.openingBalance, 0);
}

export function calculateInvestmentAssets(
  assets: Asset[]
) {
  return assets
    .filter((asset) => asset.assetGroup === "Investment")
    .reduce((sum, asset) => sum + asset.openingBalance, 0);
}

export function calculateOtherAssets(
  assets: Asset[]
) {
  return assets
    .filter((asset) => asset.assetGroup === "Other")
    .reduce((sum, asset) => sum + asset.openingBalance, 0);
}

export function calculateAssetCount(
  assets: Asset[]
) {
  return assets.length;
}

export function calculateNetWorth(
  assets: Asset[],
  liabilities: number
) {
  const totalAssets = calculateTotalAssets(assets);

  return totalAssets - liabilities;
}