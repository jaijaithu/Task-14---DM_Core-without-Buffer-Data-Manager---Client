import axios from "axios";
import { useState } from "react";
import { IoClose } from "react-icons/io5";
import config from "../../../utils/config";
import { toast } from "react-toastify";

export default function Remove_Allocation({ onClose, leadAssigned, setLeadAssigned }) {
  const [selectedLead, setSelectedLead] = useState([]);

  const handleSingleCheckbox = (id) => {
    setSelectedLead((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  console.log('selectedLead',selectedLead)

  const handleRemove = async () => {
    if (!selectedLead.length) {
      toast.error('No leads selected');
      return;
    }

    try {
      await axios.delete(`${config.baseurl}delete_followup/${selectedLead}`);
      toast.success('Lead assignment deleted successfully!');

      // ✅ update parent state directly
      setLeadAssigned((prev) => prev.filter((item) => !selectedLead.includes(item.id)));

      setSelectedLead([]);
    } catch (error) {
      console.error('Failed to delete:', error);
      toast.error('Failed to delete leads');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center p-4 overflow-y-auto z-50">
      <div className="bg-[#191c24] text-white rounded-2xl p-6 w-full max-w-3xl shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">
            Remove Allocated Leads ({leadAssigned.length})
          </h2>
          <button onClick={onClose} type="button" className="text-red-500 hover:text-red-600 transition">
            <IoClose size={28} />
          </button>
        </div>

        {/* Lead List */}
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {leadAssigned.length === 0 ? (
            <div className="text-gray-400 text-center py-6">No lead data found</div>
          ) : (
            leadAssigned.map((lead) => (
              <div key={lead.id} className="bg-[#252934] rounded-lg p-4 flex items-start gap-3 shadow-sm">
                <input
                  type="checkbox"
                  checked={selectedLead.includes(lead.id)}
                  onChange={() => handleSingleCheckbox(lead.id)}
                  className="w-5 h-5 accent-blue-500 mt-1"
                />
                <div className="flex flex-row gap-4 text-sm sm:text-base text-gray-200">
                  <p><strong>Name:</strong> {lead.databank?.lead?.name}</p>
                  <p><strong>Email:</strong> {lead.databank?.lead?.email}</p>
                  <p><strong>Contact:</strong> {lead.databank?.lead?.contact}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Action Buttons */}
        {leadAssigned.length > 0 && (
          <div className="flex gap-3 justify-center items-center mt-6">
            <button
              onClick={() => setSelectedLead([])}
              className="px-4 py-2 text-gray-400 border border-gray-600 rounded-lg hover:bg-gray-600 hover:text-white transition"
            >
              Clear
            </button>
            <button
              onClick={handleRemove}
              className="px-4 py-2 text-red-500 border border-red-600 rounded-lg hover:bg-red-600 hover:text-white transition"
            >
              Remove
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-blue-400 border border-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
