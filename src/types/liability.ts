export type Liability = {
  id: string;

  liabilityGroup: "Personal" | "Business" | "Other";

  liabilityType:
    | "Credit Card"
    | "Personal Loan"
    | "Vehicle Loan"
    | "Home Loan"
    | "Business Loan"
    | "Chit Payable"
    | "Other Liability";

  liabilityName: string;
  lenderName: string;
  openingDate: string;
  openingBalance: number;
  currentBalance: number;
  interestRate: number;
  emiAmount: number;
  dueDate: string;
  remarks: string;

  status: "Active" | "Closed";

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};