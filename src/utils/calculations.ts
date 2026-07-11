import { Asset } from "../types/asset";

function getActiveAssets(assets: Asset[]) {
  return assets.filter((asset) => asset.status === "Active");
}

export function calculateTotalAssets(assets: Asset[]) {
  return getActiveAssets(assets).reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );
}

export function calculatePersonalAssets(assets: Asset[]) {
  return getActiveAssets(assets)
    .filter((asset) => asset.assetGroup === "Personal")
    .reduce((sum, asset) => sum + asset.currentValue, 0);
}

export function calculateBusinessAssets(assets: Asset[]) {
  return getActiveAssets(assets)
    .filter((asset) => asset.assetGroup === "Business")
    .reduce((sum, asset) => sum + asset.currentValue, 0);
}

export function calculateInvestmentAssets(assets: Asset[]) {
  return getActiveAssets(assets)
    .filter((asset) => asset.assetGroup === "Investment")
    .reduce((sum, asset) => sum + asset.currentValue, 0);
}

export function calculateOtherAssets(assets: Asset[]) {
  return getActiveAssets(assets)
    .filter((asset) => asset.assetGroup === "Other")
    .reduce((sum, asset) => sum + asset.currentValue, 0);
}

export function calculateAssetCount(assets: Asset[]) {
  return getActiveAssets(assets).length;
}

export function calculateNetWorth(assets: Asset[], liabilities: number) {
  return calculateTotalAssets(assets) - liabilities;
}
