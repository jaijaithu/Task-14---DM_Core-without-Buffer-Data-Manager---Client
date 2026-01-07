import React from "react";
import { MdClose } from "react-icons/md";

export default function QuickAction({ isOpen, onClose, selectedLead }) {
  if (!isOpen || !selectedLead) return null;

  const dynamicFields = selectedLead.dynamic_fields || [];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-transparent" onClick={onClose}></div>

      <div className="ml-auto h-full w-96 bg-[#191c24] text-white shadow-lg p-5 overflow-y-auto z-50">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
          <button onClick={onClose} className="text-red-500 hover:text-red-400">
            <MdClose size={22} />
          </button>
        </div>

        <hr className="border-gray-700 my-4" />

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-300">Name</span>
            <span>{selectedLead.name || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-300">Contact Number</span>
            <span>{selectedLead.contact || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-300">Email</span>
            <span>{selectedLead.email || "N/A"}</span>
          </div>
        </div>

        <div className="text-center mt-6">
          <div className="text-xs flex flex-wrap justify-center gap-2">
            <span
              className={`px-3 py-1 rounded-xl border ${
                selectedLead.status === 0
                  ? "border-red-500 text-red-500"
                  : "border-red-500 text-red-500"
              }`}
            >
              {selectedLead.status === 0 ? "Unverified" : "Verified"}
            </span>

            <span
              className={`px-3 py-1 rounded-xl border ${
                selectedLead.waste
                  ? "border-gray-500 text-gray-500"
                  : "border-gray-500 text-gray-500"
              }`}
            >
              {selectedLead.waste ? "Marked as Waste" : "Not a Waste"}
            </span>

            <span
              className={`px-3 py-1 rounded-xl border ${
                selectedLead.incomplete
                  ? "border-green-500 text-green-500"
                  : "border-green-500 text-green-500"
              }`}
            >
              {selectedLead.incomplete
                ? "Marked Incomplete"
                : "Not Marked Incomplete"}
            </span>
          </div>
        </div>

        <hr className="border-gray-700 my-5" />

        <h3 className="text-lg font-semibold mb-4">More Details</h3>
        {dynamicFields.length === 0 ? (
          <p className="text-sm text-gray-400">
            No additional details available.
          </p>
        ) : (
          dynamicFields.map((field, index) => (
            <div key={index} className="flex justify-between text-sm mt-2">
              <span className="text-gray-300">{field.field_name}</span>
              <span>{field.field_data || "N/A"}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
