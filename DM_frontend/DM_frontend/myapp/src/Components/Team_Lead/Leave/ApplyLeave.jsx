import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../utils/config";

const ApplyLeave = () => {
  const userId = localStorage.getItem("user_id");
  const [formData, setFormData] = useState({
    employee: userId,
    start_date: "",
    end_date: "",
    leave_type: "",
    reason: "",
  });

  const [requestFile, setRequestFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setRequestFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = new FormData();
    form.append("employee", formData.employee);
    form.append("start_date", formData.start_date);
    form.append("end_date", formData.end_date);
    form.append("leave_type", formData.leave_type);
    form.append("reason", formData.reason);
    if (requestFile) {
      form.append("request_file", requestFile);
    }

    try {
      const response = await axios.post(`${config.baseurl}tl_leave_apply/`, form, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("Leave applied:", response.data);
      // Reset form
      setFormData({
        employee: userId,
        start_date: "",
        end_date: "",
        leave_type: "",
        reason: "",
      });
      setRequestFile(null);
      toast.success("Leave applied successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
    } catch (error) {
      console.error("Error applying leave:", error);
    }
  };

  return (
    <div className="bg-[#191c24] text-white rounded-xl shadow p-6 mb-4">
      <h2 className="text-xl font-semibold mb-4">Apply for Leave</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Date Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">From Date</label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              required
              className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">To Date</label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              required
              className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
            />
          </div>
        </div>

        {/* Leave Type */}
        <div>
          <label className="block text-sm mb-1">Leave Type</label>
          <div className="flex items-center gap-4 mt-1">
            <label className="flex items-center">
              <input
                type="radio"
                name="leave_type"
                value="Half Day"
                checked={formData.leave_type === "Half Day"}
                onChange={handleChange}
                className="mr-2"
              />
              Half Day
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="leave_type"
                value="Full Day"
                checked={formData.leave_type === "Full Day"}
                onChange={handleChange}
                className="mr-2"
              />
              Full Day
            </label>
          </div>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm mb-1">Reason</label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Enter your reason..."
            rows={3}
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
          />
        </div>

        {/* Optional File Upload */}
        <div>
          <label className="block text-sm mb-1">File Upload (Optional)</label>
          <input
            type="file"
            name="request_file"
            onChange={handleFileChange}
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
          />
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md"
          >
            <i className="mdi mdi-file-check mr-1"></i>Leave Request
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplyLeave;
