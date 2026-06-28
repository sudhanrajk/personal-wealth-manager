"use client";

import { useState } from "react";
import { Asset } from "../../contsants/asset";
import { exportAssetsToCSV } from "../../utils/exportCsv";

type AssetEntryProps = {
  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
};

export default function AssetEntry({ assets, setAssets }: AssetEntryProps) {
  const assetTypes = {
    Personal: ["Cash", "Bank Account"],
    Business: ["Real Estate", "Solar", "Lending Business"],
    Investment: ["Gold", "FD", "SIP", "Mutual Fund", "Shares", "Chit"],
    Other: ["Receivable", "Advance", "Other"],
  };

  const assetCategories = {
    Personal: {
      Cash: ["Cash"],
      "Bank Account": ["Bank"],
    },

    Business: {
      "Real Estate": ["Project", "Plot"],
      Solar: ["Solar Plant"],
      "Lending Business": ["Borrower"],
    },

    Investment: {
      Gold: ["Gold"],
      FD: ["FD"],
      SIP: ["SIP"],
      "Mutual Fund": ["Mutual Fund"],
      Shares: ["Shares"],
      Chit: ["Chit"],
    },

    Other: {
      Receivable: ["Receivable"],
      Advance: ["Advance"],
      Other: ["Other"],
    },
  };

  const [assetGroup, setAssetGroup] = useState("Personal");
  const [assetType, setAssetType] = useState("Cash");
  const [assetName, setAssetName] = useState("");

  const [assetCategory, setAssetCategory] = useState("Cash");

  const [openingBalance, setOpeningBalance] = useState("");

  const [openingDate, setOpeningDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [status, setStatus] = useState<"Active" | "Inactive" | "Closed">(
    "Active",
  );

  const [notes, setNotes] = useState("");

  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGroup, setFilterGroup] = useState("All");
  const [sortBy, setSortBy] = useState("nameAsc");

  const addAsset = () => {
    if (assetName.trim() === "" || openingBalance.trim() === "") {
      return;
    }

    const exists = assets.some(
      (asset) =>
        asset.id !== editId &&
        asset.assetGroup === assetGroup &&
        asset.assetType === assetType &&
        asset.assetName.toLowerCase() === assetName.toLowerCase(),
    );

    if (exists) {
      alert("Asset already exists");
      return;
    }

    const newAsset: Asset = {
      id: editId ?? crypto.randomUUID(),

      assetGroup,

      assetType,

      assetCategory,

      assetName,

      openingBalance: Number(openingBalance),

      currentBalance: Number(openingBalance),

      openingDate,

      status,

      notes,
    };

    if (editId !== null) {
      const updatedAssets = assets.map((asset) =>
        asset.id === editId ? newAsset : asset,
      );

      setAssets(updatedAssets);

      setEditId(null);
    } else {
      setAssets([...assets, newAsset]);
    }

    setAssetGroup("Personal");
    setAssetType("Cash");
    setAssetName("");
    setOpeningBalance("");
  };

  const editAsset = (id: string) => {
    const asset = assets.find((a) => a.id === id);

    if (!asset) return;

    setAssetGroup(asset.assetGroup);
    setAssetType(asset.assetType);
    setAssetName(asset.assetName);
    setAssetCategory("Cash");
    setAssetCategory(asset.assetCategory);

    setOpeningBalance(asset.currentBalance.toString());

    setOpeningDate(asset.openingDate);

    setStatus(asset.status);

    setNotes(asset.notes);
    setOpeningBalance("");

    setOpeningDate(new Date().toISOString().split("T")[0]);

    setStatus("Active");

    setNotes("");

    setEditId(id);
  };

  const deleteAsset = (id: string) => {
    setAssets(assets.filter((asset) => asset.id !== id));
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.assetName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesGroup =
      filterGroup === "All" || asset.assetGroup === filterGroup;

    return matchesSearch && matchesGroup;
  });

  const sortedAssets = [...filteredAssets].sort((a, b) => {
    switch (sortBy) {
      case "nameAsc":
        return a.assetName.localeCompare(b.assetName);

      case "nameDesc":
        return b.assetName.localeCompare(a.assetName);

      case "valueHigh":
        return b.openingBalance - a.openingBalance;

      case "valueLow":
        return a.openingBalance - b.openingBalance;

      default:
        return 0;
    }
  });

  return (
    <div className="mt-8 rounded-lg border p-5">
      <h2 className="mb-4 text-2xl font-bold">Asset Entry</h2>

      {/* Asset Group */}
      <div className="mb-4">
        <label className="mb-1 block">Asset Group</label>

        <select
          value={assetGroup}
          onChange={(e) => {
            const group = e.target.value;

            setAssetGroup(group);

            setAssetType(assetTypes[group as keyof typeof assetTypes][0]);
          }}
          className="w-full rounded border p-2"
        >
          <option>Personal</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Other</option>
        </select>
      </div>

      {/* Asset Type */}
      <div className="mb-4">
        <label className="mb-1 block">Asset Type</label>

        <select
          value={assetType}
          onChange={(e) => setAssetType(e.target.value)}
          className="w-full rounded border p-2"
        >
          {assetTypes[assetGroup as keyof typeof assetTypes].map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Asset Name */}
      <div className="mb-4">
        <label className="mb-1 block">Asset Name</label>

        <input
          type="text"
          value={assetName}
          onChange={(e) => setAssetName(e.target.value)}
          placeholder="Enter Asset Name"
          className="w-full rounded border p-2"
        />
      </div>

      {/* Opening Balance */}
      <div className="mb-4">
        <label className="mb-1 block">Opening Balance</label>

        <input
          type="number"
          value={openingBalance}
          onChange={(e) => setOpeningBalance(e.target.value)}
          placeholder="Enter Opening Balance"
          className="w-full rounded border p-2"
        />
      </div>

      {/* Add Button */}
      <button
        onClick={addAsset}
        className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
      >
        {editId !== null ? "Update Asset" : "Add Asset"}
      </button>

      {/* Asset List */}
      <div className="mt-6">
        {assets.length === 0 ? (
          <p className="text-gray-500">No assets added yet.</p>
        ) : (
          <div className="mt-5">
            <h3 className="text-xl font-bold mb-3">Assets Added</h3>
            <input
              type="text"
              placeholder="Search Asset"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
            >
              <option>All</option>
              <option>Personal</option>
              <option>Business</option>
              <option>Investment</option>
              <option>Other</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="nameAsc">Name A-Z</option>
              <option value="nameDesc">Name Z-A</option>
              <option value="valueHigh">Value High-Low</option>
              <option value="valueLow">Value Low-High</option>
            </select>

            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Group</th>

                  <th className="border p-2">Type</th>

                  <th className="border p-2">Asset Name</th>

                  <th className="border p-2">Opening Balance</th>

                  <th className="border p-2">Current Balance</th>

                  <th className="border p-2">Status</th>

                  <th className="border p-2">Action</th>
                </tr>
              </thead>

              <tbody>
                {sortedAssets.map((asset) => (
                  <tr key={asset.id} className="odd:bg-white even:bg-gray-50">
                    <td className="border p-2">{asset.assetGroup}</td>

                    <td className="border p-2">{asset.assetType}</td>

                    <td className="border p-2">{asset.assetName}</td>

                    <td className="border p-2">₹{(asset.openingBalance ?? 0).toLocaleString("en-IN")}</td>

                    <td className="border p-2">₹{(asset.currentBalance ?? asset.openingBalance ?? 0).toLocaleString("en-IN")}</td>

                    <td className="border p-2">{asset.status}</td>

                    <td className="border p-2 align-middle">
                      <button
                        onClick={() => editAsset(asset.id)}
                        style={{
                          backgroundColor: "green",
                          color: "white",
                          border: "black",
                          padding: "5px 10px",
                          cursor: "pointer",
                          alignItems: "center",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteAsset(asset.id)}
                        style={{
                          backgroundColor: "red",
                          color: "white",
                          border: "black",
                          padding: "5px 10px",
                          cursor: "pointer",
                          alignItems: "center",
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mb-4">
              <button
                onClick={() => exportAssetsToCSV(assets)}
                className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
              >
                Export CSV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
