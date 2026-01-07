import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../../utils/config";

const TLAddFeedback = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [feedback, setFeedback] = useState("");
  const userId = localStorage.getItem("user_id");

  // Fetch employees on component mount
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

  const handleEmployeeChange = (e) => {
    setSelectedEmployee(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee || !feedback.trim()) {
      alert("Please select an employee and enter feedback.");
      return;
    }

    const data = {
      employee: selectedEmployee,
      feedback_content: feedback,
      from_id : userId,
    };

    try {
      const response = await axios.post(`${config.baseurl}tl_add_feedback/`, data);
      toast.success("Feedback added successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
      setSelectedEmployee("");
      setFeedback("");
    } catch (error) {
      console.error("Error submitting feedback:", error);
    }
  };

  return (
    <div className="bg-[#191c24] text-white rounded-xl shadow p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Add Feedback</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Employee Dropdown */}
        <div>
          <label className="block text-sm mb-1">Select Employee</label>
          <select
            value={selectedEmployee}
            onChange={handleEmployeeChange}
            required
            className="w-full p-2 bg-gray-800 text-white rounded-md border border-gray-600"
          >
            <option value="">-- Select an Employee --</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>

        {/* Feedback Textarea */}
        <div>
          <label className="block text-sm mb-1">Enter Feedback</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Type feedback here..."
            rows={5}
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
            <i className="mdi mdi-content-save mr-1"></i>Submit Feedback
          </button>
        </div>
      </form>
    </div>
  );
};

export default TLAddFeedback;
