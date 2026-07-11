import { Asset } from "../types/asset";

export const ASSET_GROUPS = [
  "Personal",
  "Business",
  "Investment",
  "Other",
] as const;

export const ASSET_TYPES: Record<string, readonly string[]> = {
  Personal: [
  "Cash",
  "Bank Account",
  "Real Estate",
  "Vehicle",
  "Gold / Jewellery",
  "Household Asset",
  "Other Personal Asset",
],

  Business: ["Finance", "Real Estate", "Solar", "Rental", "Transport", "Retail", "Mining", "Others"],

  Investment: [
    "Chit",
    "Mutual Fund",
    "SIP",
    "Stocks",
    "Fixed Deposit",
    "Gold ETF",
  ],

  Other: ["Other Asset"],
} as const;

export const ASSET_STATUS = ["Active", "Closed"] as const;

export const DEFAULT_ASSET: Asset = {
  id: "",
  assetName: "",
  assetGroup: "Personal",
  assetType: "Cash",
  openingValue: 0,
  currentValue: 0,
  openingDate: new Date().toISOString().split("T")[0],
  remarks: "",

  status: "Active",

  createdAt: "",

  updatedAt: "",

  deletedAt: "",
};
