export type DueItem = {
  id: string;

  dueType: "Receivable" | "Payable";

  module:
    | "Personal"
    | "Business"
    | "Investment"
    | "Liability"
    | "Other";

  linkedAssetId: string;
  linkedAssetName: string;

  linkedLiabilityId: string;
  linkedLiabilityName: string;

  partyName: string;
  title: string;

  amountType: "Fixed" | "Percentage";

  amount: number;
  percentage: number;
  baseAmount: number;

  frequency:
    | "One Time"
    | "Monthly"
    | "Quarterly"
    | "Yearly";

  dueDay: number;
  dueDate: string;
  startDate: string;
  endDate: string;

  reminderDaysBefore: number;

  status: "Active" | "Closed";

  lastGeneratedMonth: string;
  lastSettledDueDate: string;
  lastSettlementTransactionId: string;

  remarks: string;

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};
