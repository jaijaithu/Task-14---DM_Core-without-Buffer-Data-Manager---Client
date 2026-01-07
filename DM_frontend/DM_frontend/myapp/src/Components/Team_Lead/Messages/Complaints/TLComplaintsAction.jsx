import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "../../../../utils/config";

const TLComplaintsAction = () => {
  const userId = localStorage.getItem("user_id");
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [formData, setFormData] = useState({
    user_id: userId,
    complaint_id: "",
    act_action: "",
  });

  // Fetch complaints for the TL
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await axios.get(`${config.baseurl}list_complaints_by_tl/${userId}/`);
        setComplaints(response.data || []);
      } catch (error) {
        console.error("Error fetching complaints:", error);
      }
    };

    fetchComplaints();
  }, [userId]);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit action
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${config.baseurl}tl_complaint_action/`, formData);
      toast.success("Action taken successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
      setFormData({
        user_id: userId,
        complaint_id: "",
        act_action: "",
      });
    } catch (error) {
      console.error("Error submitting action:", error);
    }
  };

  return (
    <div className="bg-[#191c24] text-white rounded-xl shadow p-6 mb-4">
      <h2 className="text-xl font-semibold mb-4">Complaint Action</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Select Complaint */}
        <div>
          <label className="block text-sm mb-1">Select Complaint</label>
          <select
            name="complaint_id"
            value={formData.complaint_id}
            onChange={handleChange}
            required
            className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
          >
            <option value="">-- Select Complaint --</option>
            {complaints.map((com) => (
              <option key={com.complaint_id} value={com.complaint_id}>
                {com.act_head || `Complaint #${com.id}`}
              </option>
            ))}
          </select>
        </div>

        {/* Action Taken Textarea */}
        <div>
          <label className="block text-sm mb-1">Action Taken</label>
          <textarea
            name="act_action"
            value={formData.act_action}
            onChange={handleChange}
            rows={3}
            placeholder="Describe the action taken..."
            required
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
          />
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md"
          >
            <i className="mdi mdi-file-check mr-1"></i> Submit Action
          </button>
        </div>
      </form>
    </div>
  );
};

export default TLComplaintsAction;
