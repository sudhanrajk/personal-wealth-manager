import { Asset } from "../types/asset";
import {
  createRecord,
  updateRecord,
  softDeleteRecord,
} from "../core/crud";

export function saveAssetMaster(
  asset: Asset,
  assets: Asset[],
): Asset[] {
  const now = new Date().toISOString();

  if (!asset.id) {
    return createRecord(assets, {
      ...asset,
      id: crypto.randomUUID(),
      currentValue: asset.openingValue,
      status: "Active",
      createdAt: now,
      updatedAt: now,
      deletedAt: "",
    });
  }

  return updateRecord(assets, {
    ...asset,
    updatedAt: now,
  });
}

export function deleteAsset(
  id: string,
  assets: Asset[],
): Asset[] {
  return softDeleteRecord(assets, id, "Closed");
}