export type BusinessType = "Finance" | "Solar" | "Real Estate";

export type BusinessStatus = "Active" | "Closed";

export interface Business {
  id: string;

  businessName: string;

  businessType: BusinessType;

  startDate: string;

  status: BusinessStatus;

  description: string;

  createdAt: string;
}