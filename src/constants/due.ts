import { DueItem } from "../types/due";

export const DUE_TYPES = [
  "Receivable",
  "Payable",
] as const;

export const DUE_MODULES = [
  "Personal",
  "Business",
  "Investment",
  "Liability",
  "Other",
] as const;

export const DUE_AMOUNT_TYPES = [
  "Fixed",
  "Percentage",
] as const;

export const DUE_FREQUENCIES = [
  "One Time",
  "Monthly",
  "Quarterly",
  "Yearly",
] as const;

export const DUE_STATUS = [
  "Active",
  "Closed",
] as const;

export const DEFAULT_DUE: DueItem = {
  id: "",

  dueType: "Receivable",
  module: "Business",

  linkedAssetId: "",
  linkedAssetName: "",

  linkedLiabilityId: "",
  linkedLiabilityName: "",

  partyName: "",
  title: "",

  amountType: "Fixed",

  amount: 0,
  percentage: 0,
  baseAmount: 0,

  frequency: "Monthly",

  dueDay: new Date().getDate(),

  dueDate: new Date()
    .toISOString()
    .slice(0, 10),

  startDate: new Date()
    .toISOString()
    .slice(0, 10),

  endDate: "",

  reminderDaysBefore: 5,

  status: "Active",

  lastGeneratedMonth: "",
  lastSettledDueDate: "",
  lastSettlementTransactionId: "",

  remarks: "",

  createdAt: "",
  updatedAt: "",
  deletedAt: "",
};
