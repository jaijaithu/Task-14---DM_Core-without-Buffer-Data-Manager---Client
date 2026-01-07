import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../utils/config";
import { MdClose } from "react-icons/md";
import { FiRefreshCw } from "react-icons/fi";

export default function ProgressModal({
  isOpen,
  onClose,
  mode,
  progress,
  empId,
  dateRange,
  setProgress,
  newprogress,
  setNewProgress,
  fetchData,
}) {
  if (!isOpen) return null;

  const handlePatch = async () => {
    const isEdit = mode === "edit";
    const payload = {
      emp_id: empId,
      from_date: dateRange.from_date,
      to_date: dateRange.to_date,
      progress: isEdit ? progress : newprogress,
      ...(isEdit ? {} : { status: 1 }),
    };

    const endpoint = isEdit
      ? `${config.baseurl}update_only_progress/`
      : `${config.baseurl}update_progress/`;

    try {
      await axios.patch(endpoint, payload);
      toast.success(isEdit ? "Progress updated" : "Progress verified");
      fetchData();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update progress");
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

        <h2 className="text-lg font-semibold mb-4">
          {mode === "edit" ? "Update Progress" : "Verify Progress"}
        </h2>

        {mode === "edit" ? (
          <>
            <label className="block text-sm mb-1">Progress</label>
            <input
              type="number"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none mb-4"
            />

            <button
              onClick={handlePatch}
              className="flex items-center justify-center gap-2 px-4 py-1.5 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white mx-auto"
            >
              <FiRefreshCw size={14} />
              Change
            </button>
          </>
        ) : (
          <>
            <p className="text-[12px] mb-2">
              *Update the progress if there is any change after verification.
            </p>

            <label className="block text-xs mb-1">Current Progress</label>
            <input
              type="number"
              value={progress}
              disabled
              className="w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 mb-4"
            />

            <label className="block text-xs mb-1">Verified Progress</label>
            <input
              type="number"
              value={newprogress}
              onChange={(e) => setNewProgress(e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 mb-4"
            />

            <button
              onClick={handlePatch}
              className="flex items-center justify-center gap-2 px-4 py-1.5 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white mx-auto"
            >
              Verify
            </button>
          </>
        )}
      </div>
    </div>
  );
}
