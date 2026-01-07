import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../utils/config";

const ActionTaken = () => {
  const userId = localStorage.getItem("user_id"); // ✅ Move this above (to avoid errors)

  const [formData, setFormData] = useState({
    user_id: userId,
    employee: "", // ✅ Added employee inside formData
    act_date: "",
    act_reason: "",
    act_head: "",
    act_content: "",
  });

  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}employees-under-tl/${userId}/`);
        setEmployees(response.data.employees || []);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${config.baseurl}action_taken_by_tl/`, formData);
      toast.success("Action taken successfully!", {
        position: "top-right",
        autoClose: 3000,
      });

      // Reset form
      setFormData({
        user_id: userId,
        employee: "",
        act_date: "",
        act_reason: "",
        act_head: "",
        act_content: "",
      });
    } catch (error) {
      console.error("Error submitting action:", error);
    }
  };

  return (
    <div className="bg-[#191c24] text-white rounded-xl shadow p-6 mb-4">
      <h2 className="text-xl font-semibold mb-4">Take Actions</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Select Employee & Action Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Select Employee</label>
            <select
              name="employee"
              value={formData.employee}
              onChange={handleChange}
              required
              className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-1">Action Date</label>
            <input
              type="date"
              name="act_date"
              value={formData.act_date}
              onChange={handleChange}
              required
              className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
            />
          </div>
        </div>

        {/* Reason (Input Text) */}
        <div>
          <label className="block text-sm mb-1">Reason</label>
          <input
            type="text"
            name="act_reason"
            value={formData.act_reason}
            onChange={handleChange}
            required
            placeholder="Enter reason..."
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
          />
        </div>

        {/* Reason for Action (Textarea) */}
        <div>
          <label className="block text-sm mb-1">Reason for Action</label>
          <textarea
            name="act_head"
            value={formData.act_head}
            onChange={handleChange}
            rows={3}
            placeholder="Enter reason for action..."
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
            required
          />
        </div>

        {/* What Action Taken (Textarea) */}
        <div>
          <label className="block text-sm mb-1">What Action Taken</label>
          <textarea
            name="act_content"
            value={formData.act_content}
            onChange={handleChange}
            rows={3}
            placeholder="Describe what action was taken..."
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
            required
          />
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md"
          >
            <i className="mdi mdi-file-check mr-1"></i>Action
          </button>
        </div>
      </form>
    </div>
  );
};

export default ActionTaken;
