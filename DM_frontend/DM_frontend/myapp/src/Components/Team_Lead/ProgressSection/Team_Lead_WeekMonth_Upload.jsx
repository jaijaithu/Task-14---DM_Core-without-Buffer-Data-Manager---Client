import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { MdOutlineFileUpload } from "react-icons/md";
import axios from "axios";
import config from "../../../utils/config";

export default function Team_Lead_WeekMonth_Upload({
  isOpen,
  onClose,
  progressType,
}) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [progress, setProgress] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [selectedType, setSelectedType] = useState(progressType || "weekly");
  const [tlinfo, setTlinfo] = useState([]);

  useEffect(() => {
    const fetchTLDetails = async () => {
      try {
        const logregId = localStorage.getItem("user_id");
        const res = await axios.get(`${config.baseurl}gettlinfo/${logregId}/`);
        if (res.data?.id) {
          setTlinfo(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch TL info", err);
      }
    };

    fetchTLDetails();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const user_id = tlinfo?.id;

    if (!user_id) {
      toast.error("User not logged in!");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("employee", user_id);
      formData.append("from_date", fromDate);
      formData.append("to_date", toDate);
      formData.append("description", description);
      formData.append("progress_type", selectedType);
      formData.append("progress", progress);
      formData.append("status", 0);

      for (let i = 0; i < files.length; i++) {
        formData.append("file", files[i]);
      }

      await axios.post(`${config.baseurl}upload_weekmonthprogress/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Progress uploaded successfully!");
      setFromDate("");
      setToDate("");
      setProgress("");
      setDescription("");
      setFiles([]);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Upload failed!");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 bg-opacity-60 flex justify-center items-center p-4 overflow-y-auto">
      <div className=" bg-[#191c24] rounded-xl w-full max-w-md p-6 relative max-md:mt-35 mt-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">
            Upload{" "}
            {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} Data
          </h2>
          <button
            onClick={onClose}
            className="text-xl font-bold text-red-600 hover:text-red-500"
          >
            ×
          </button>
        </div>
        <p className="text-white text-sm pt-10 pb-3">
          *Update the progress if there is any change after verification.
        </p>

        <p className="mb-4 text-sm text-white">Check progress type</p>
        <div className="mb-4 flex gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="radio"
              name="progressType"
              value="weekly"
              checked={selectedType === "weekly"}
              onChange={() => setSelectedType("weekly")}
              disabled={selectedType === "monthly"}
            />
            Weekly Progress
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="radio"
              name="progressType"
              value="monthly"
              checked={selectedType === "monthly"}
              onChange={() => setSelectedType("monthly")}
              disabled={selectedType === "weekly"}
            />
            Monthly Progress
          </label>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm text-white">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
              className="w-full outline-none text-sm rounded px-3 py-2 text-gray-300 bg-[#2c2f3a] placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              required
              className="w-full outline-none text-sm rounded px-3 py-2 text-gray-300 bg-[#2c2f3a] placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white">Progress</label>
            <input
              type="number"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              required
              placeholder="Enter progress title"
              className="w-full outline-none text-sm rounded px-3 py-2 text-gray-300 bg-[#2c2f3a] placeholder-gray-400"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white">
              More About{" "}
              {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}{" "}
              Progress
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Enter more details..."
              className="w-full outline-none text-sm rounded px-3 py-2 text-gray-300 bg-[#2c2f3a] placeholder-gray-400"
              rows={4}
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white">Attach File</label>
            <div className="relative w-full">
              <input
                type="file"
                onChange={(e) => setFiles([...e.target.files])}
                className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-gray-200 bg-[#2c2f3a] rounded text-sm"
              />
            </div>
          </div>
          <div className="flex justify-center pt-2">
            <button
              type="submit"
              className="group border border-blue-500 text-blue-500 px-1 py-1 rounded hover:bg-blue-700 hover:text-white flex text-[12px] items-center gap-2"
            >
              <MdOutlineFileUpload
                size={20}
                className="text-blue-500 group-hover:text-white"
              />
              Upload
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
