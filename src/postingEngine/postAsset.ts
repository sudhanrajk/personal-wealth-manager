import { Asset } from "../constants/asset";

export function debitAsset(
  assets: Asset[],
  assetName: string,
  amount: number,
) {
  const asset = assets.find((a) => a.assetName === assetName);

  if (!asset) return;

  asset.currentBalance -= amount;
}

export function creditAsset(
  assets: Asset[],
  assetName: string,
  amount: number,
) {
  const asset = assets.find((a) => a.assetName === assetName);

  if (!asset) return;

  asset.currentBalance += amount;
}