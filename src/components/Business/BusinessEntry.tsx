"use client";

import { useState } from "react";
import { Business } from "../../types/business";
import { BUSINESS_TYPES, BUSINESS_STATUS } from "../../constants/business";

import BusinessTable from "./BusinessTable";
import BusinessSummary from "./BusinessSummary";

type Props = {
  businesses: Business[];
  setBusinesses: React.Dispatch<React.SetStateAction<Business[]>>;
};

export default function BusinessEntry({ businesses, setBusinesses }: Props) {
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] =
    useState<(typeof BUSINESS_TYPES)[number]>("Finance");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [status, setStatus] =
    useState<(typeof BUSINESS_STATUS)[number]>("Active");
  const [description, setDescription] = useState("");

  const [editId, setEditId] = useState<string | null>(null);

  const saveBusiness = () => {
    if (!businessName.trim()) {
      alert("Business Name is required.");
      return;
    }

    const duplicate = businesses.some(
      (b) =>
        b.id !== editId &&
        b.businessName.toLowerCase() === businessName.toLowerCase(),
    );

    if (duplicate) {
      alert("Business already exists.");
      return;
    }

    const business: Business = {
      id: editId ?? crypto.randomUUID(),
      businessName,
      businessType,
      startDate,
      status,
      description,
      createdAt: new Date().toISOString(),
    };

    const updatedBusinesses = editId
      ? businesses.map((b) => (b.id === editId ? business : b))
      : [...businesses, business];

    setBusinesses(updatedBusinesses);

    resetForm();
  };

  const editBusiness = (business: Business) => {
    setEditId(business.id);
    setBusinessName(business.businessName);
    setBusinessType(business.businessType);
    setStartDate(business.startDate);
    setStatus(business.status);
    setDescription(business.description);
  };

  const deleteBusiness = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this business?",
    );

    if (!confirmed) return;

    setBusinesses(businesses.filter((b) => b.id !== id));
  };

  const resetForm = () => {
    setEditId(null);
    setBusinessName("");
    setBusinessType("Finance");
    setStartDate(new Date().toISOString().split("T")[0]);
    setStatus("Active");
    setDescription("");
  };

  return (
    <div className="rounded-lg border p-5 mt-6">
      <h2 className="text-4xl font-bold mb-5">Business Entry</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1">Business Name</label>

          <input
            className="w-full border rounded p-2"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-1">Business Type</label>

          <select
            className="w-full border rounded p-2"
            value={businessType}
            onChange={(e) =>
              setBusinessType(e.target.value as (typeof BUSINESS_TYPES)[number])
            }
          >
            {BUSINESS_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1">Start Date</label>

          <input
            type="date"
            className="w-full border rounded p-2"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-1">Status</label>

          <select
            className="w-full border rounded p-2"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as (typeof BUSINESS_STATUS)[number])
            }
          >
            {BUSINESS_STATUS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-1">Description</label>

          <textarea
            rows={3}
            className="w-full border rounded p-2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <button
          onClick={saveBusiness}
          className="rounded bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700"
        >
          {editId ? "Update Business" : "Add Business"}
        </button>

        <button
          onClick={resetForm}
          className="rounded bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700"
        >
          Clear
        </button>
      </div>

      <BusinessSummary businesses={businesses} />

      <BusinessTable
        businesses={businesses}
        onEdit={editBusiness}
        onDelete={deleteBusiness}
      />
    </div>
  );
}
