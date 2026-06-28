import { Business } from "../types/business";

export const addBusiness = (
  businesses: Business[],
  business: Business,
): Business[] => {
  return [...businesses, business];
};

export const updateBusiness = (
  businesses: Business[],
  updatedBusiness: Business,
): Business[] => {
  return businesses.map((business) =>
    business.id === updatedBusiness.id ? updatedBusiness : business,
  );
};

export const deleteBusiness = (
  businesses: Business[],
  id: string,
): Business[] => {
  return businesses.filter((business) => business.id !== id);
};

export const searchBusinesses = (
  businesses: Business[],
  searchTerm: string,
): Business[] => {
  return businesses.filter(
    (business) =>
      business.businessName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      business.businessType
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );
};