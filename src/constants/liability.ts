import { Liability } from "../types/liability";

export const LIABILITY_GROUPS = [
  "Personal",
  "Business",
  "Other",
] as const;

export const LIABILITY_TYPES = [
  "Credit Card",
  "Personal Loan",
  "Vehicle Loan",
  "Home Loan",
  "Business Loan",
  "Chit Payable",
  "Other Liability",
] as const;

export const LIABILITY_STATUS = [
  "Active",
  "Closed",
] as const;

export const DEFAULT_LIABILITY: Liability = {
  id: "",
  liabilityGroup: "Personal",
  liabilityType: "Credit Card",
  liabilityName: "",
  lenderName: "",
  openingDate: new Date().toISOString().slice(0, 10),
  openingBalance: 0,
  currentBalance: 0,
  interestRate: 0,
  emiAmount: 0,
  dueDate: new Date().toISOString().slice(0, 10),
  remarks: "",
  status: "Active",
  createdAt: "",
  updatedAt: "",
  deletedAt: "",
};