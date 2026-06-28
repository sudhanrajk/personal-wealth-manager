"use client";

import { useMemo, useState } from "react";
import { Business } from "../../types/business";

type Props = {
  businesses: Business[];
  onEdit: (business: Business) => void;
  onDelete: (id: string) => void;
};

export default function BusinessTable({ businesses, onEdit, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("name");

  const filteredBusinesses = useMemo(() => {
    const data = [...businesses].filter((business) => {
      const matchesSearch =
        business.businessName.toLowerCase().includes(search.toLowerCase()) ||
        business.businessType.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" || business.businessType === typeFilter;

      return matchesSearch && matchesType;
    });

    switch (sortBy) {
      case "type":
        data.sort((a, b) => a.businessType.localeCompare(b.businessType));
        break;

      case "date":
        data.sort((a, b) => a.startDate.localeCompare(b.startDate));
        break;

      default:
        data.sort((a, b) => a.businessName.localeCompare(b.businessName));
    }

    return data;
  }, [businesses, search, typeFilter, sortBy]);

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="text-4xl font-bold mb-4">Businesses</h2>

      <div className="grid md:grid-cols-3 gap-3 mb-5">
        <input
          className="border rounded p-2"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border rounded p-2"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option>All</option>
          <option>Finance</option>
          <option>Solar</option>
          <option>Real Estate</option>
        </select>

        <select
          className="border rounded p-2"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name">Sort : Name</option>
          <option value="type">Sort : Type</option>
          <option value="date">Sort : Start Date</option>
        </select>
      </div>

      <table className="w-full border-collapse border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Business</th>
            <th className="border p-2">Type</th>
            <th className="border p-2">Start Date</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredBusinesses.map((business) => (
            <tr key={business.id}>
              <td className="border p-2">{business.businessName}</td>

              <td className="border p-2">{business.businessType}</td>

              <td className="border p-2">{business.startDate}</td>

              <td className="border p-2">{business.status}</td>

              <td className="border p-2 flex gap-2">
                <button
                  onClick={() => onEdit(business)}
                  className="rounded bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700"
                >
                  Edit
                </button>

                <button
                  onClick={() => onDelete(business.id)}
                  className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {filteredBusinesses.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center p-5 text-gray-500">
                No businesses found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-3 text-sm text-gray-500">
        Showing {filteredBusinesses.length} business
        {filteredBusinesses.length !== 1 ? "es" : ""}
      </div>
    </div>
  );
}
