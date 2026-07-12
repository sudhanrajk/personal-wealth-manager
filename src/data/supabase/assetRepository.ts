import { createClient } from "@/lib/supabase/client";
import type { Asset } from "@/types/asset";

type AssetRow = {
  id: string;
  asset_group: string;
  asset_type: string;
  asset_name: string;
  opening_date: string;
  opening_value: number | string;
  current_value: number | string;
  remarks: string | null;
  status: "Active" | "Closed";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

const ASSET_COLUMNS = `
  id,
  asset_group,
  asset_type,
  asset_name,
  opening_date,
  opening_value,
  current_value,
  remarks,
  status,
  created_at,
  updated_at,
  deleted_at
`;

function mapAssetRow(row: AssetRow): Asset {
  return {
    id: row.id,
    assetGroup: row.asset_group,
    assetType: row.asset_type,
    assetName: row.asset_name,
    openingDate: row.opening_date,
    openingValue: Number(row.opening_value),
    currentValue: Number(row.current_value),
    remarks: row.remarks ?? "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? "",
  };
}

export async function getAssetsFromSupabase(): Promise<Asset[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("assets")
    .select(ASSET_COLUMNS)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Unable to load assets: ${error.message}`);
  }

  return ((data ?? []) as AssetRow[]).map(mapAssetRow);
}

export async function saveAssetToSupabase(asset: Asset): Promise<Asset> {
  const supabase = createClient();

  const assetName = asset.assetName.trim();

  if (!assetName) {
    throw new Error("Asset name is required.");
  }

  if (!asset.assetGroup) {
    throw new Error("Asset group is required.");
  }

  if (!asset.assetType) {
    throw new Error("Asset type is required.");
  }

  if (!asset.openingDate) {
    throw new Error("Opening date is required.");
  }

  /*
   * New Asset
   *
   * Do not send id or user_id.
   * PostgreSQL generates the UUID.
   * user_id defaults to auth.uid().
   */
  if (!asset.id) {
    const { data, error } = await supabase
      .from("assets")
      .insert({
        asset_group: asset.assetGroup,
        asset_type: asset.assetType,
        asset_name: assetName,
        opening_date: asset.openingDate,
        opening_value: asset.openingValue,
        current_value: asset.openingValue,
        remarks: asset.remarks.trim() || null,
        status: "Active",
        deleted_at: null,
      })
      .select(ASSET_COLUMNS)
      .single();

    if (error) {
      throw new Error(`Unable to create asset: ${error.message}`);
    }

    return mapAssetRow(data as AssetRow);
  }

  /*
   * Existing Asset
   *
   * Asset group, type, opening date, opening value and current value
   * are not changed here.
   *
   * This follows the current PWM screen, where opening information
   * is locked after the Asset is created.
   */
  const { data, error } = await supabase
    .from("assets")
    .update({
      asset_name: assetName,
      remarks: asset.remarks.trim() || null,
      status: asset.status,
      deleted_at:
        asset.status === "Closed"
          ? asset.deletedAt || new Date().toISOString()
          : null,
    })
    .eq("id", asset.id)
    .select(ASSET_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to update asset: ${error.message}`);
  }

  return mapAssetRow(data as AssetRow);
}

export async function closeAssetInSupabase(id: string): Promise<Asset> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("assets")
    .update({
      status: "Closed",
      deleted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(ASSET_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Unable to close asset: ${error.message}`);
  }

  return mapAssetRow(data as AssetRow);
}
