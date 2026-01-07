import React from "react";
import { MdClose } from "react-icons/md";
import axios from "axios";
import config from "../../../utils/config";
import { toast } from "react-toastify";

export default function ProgressModal({
  isOpen,
  onClose,
  progress,
  newprogress,
  setNewProgress,
  empId,
  dateRange,
  fetchWeeklyData,
  fetchMonthlyData,
}) {
  if (!isOpen) return null;


  const handleSubmit = async () => {
    try {
      await axios.patch(`${config.baseurl}update_progress/`, {
        emp_id: empId,
        from_date: dateRange.from_date,
        to_date: dateRange.to_date,
        progress: newprogress,
        status: 1,
      });
      if (fetchWeeklyData) {
        await fetchWeeklyData();
      }
      if (fetchMonthlyData) {
        await fetchMonthlyData();
      }
      onClose();
    } catch (error) {
      console.error("Error updating progress:", error);
      toast.error("Error while verifying");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 bg-opacity-50 flex justify-center items-start pt-10">
      <div className="bg-[#191c24] text-white rounded-lg p-6 w-full max-w-md relative shadow-lg">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-red-500 hover:text-red-400"
        >
          <MdClose size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-4">Update Progress</h2>
        <p className="text-[12px] mb-2">
          *Update the progress if there is any change after verification.
        </p>

        <label className="block text-xs mb-1">Current Progress</label>
        <input
          type="number"
          value={progress}
          disabled
          className="w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-4"
        />

        <label className="block text-xs mb-1">Verified Progress</label>
        <input
          type="number"
          value={newprogress}
          onChange={(e) => setNewProgress(e.target.value)}
          className="w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-4"
        />

        <button
          onClick={handleSubmit}
          className="flex items-center justify-center text-sm py-1 px-2 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white mx-auto"
        >
          Verify
        </button>
      </div>
    </div>
  );
}
