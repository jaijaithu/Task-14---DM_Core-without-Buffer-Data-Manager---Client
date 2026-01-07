import React, { useState, useEffect } from 'react';
import { FaPlusSquare, FaMinusSquare } from 'react-icons/fa';
import axios from 'axios';
import { toast } from "react-toastify";
import config from "../../../../../utils/config";

function EmployeeDaysList({ dayName, formattedDate, onScheduleAdded }) {
  const userId = localStorage.getItem("user_id"); 

  const [showForm, setShowForm] = useState(false);
  const [employees, setEmployees] = useState([]);

  const [formData, setFormData] = useState({
    employee: '',
    start_time: '',
    end_time: '',
    schedule_head: '',
    todo_content: '',
  });

  const toggleForm = () => {
    setShowForm(!showForm);
    if (!showForm) {
      setFormData({
        employee: '',
        start_time: '',
        end_time: '',
        schedule_head: '',
        todo_content: ''
      });
    }
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}employees-under-tl/${userId}/`);
        console.log(response.data);
        setEmployees(response.data.employees || []);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };

    fetchEmployees();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${config.baseurl}schedule_employee_task/`, {
        ...formData
      });
      toast.success("Schedule added successfully!", {
                    position: "top-right",
                    autoClose: 3000,
                  });
      toggleForm();
      if (onScheduleAdded) {
        onScheduleAdded();
      }
    } catch (error) {
      console.error('Error submitting task:', error);
    }
  };

  const formatTimeTo12Hour = (time24) => {
    if (!time24) return '';
    const [hoursStr, minutes] = time24.split(':');
    let hours = parseInt(hoursStr);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  return (
    <div
      style={{ backgroundColor: "#191c24" }}
      className="bg-white text-black rounded-lg shadow p-6 relative"
    >
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold text-white">Employee Days List</h4>
        <button onClick={toggleForm} className="text-white">
          {showForm ? (
            <FaMinusSquare className="text-red-500 w-6 h-6" />
          ) : (
            <FaPlusSquare className="text-green-500 w-6 h-6" />
          )}
        </button>
      </div>

      <div className="bg-gray-600 text-white p-3 rounded mb-4">
        <div className="flex justify-between text-sm font-semibold">
          <span>{dayName}</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      {showForm && (
        <div className="bg-[#191c24] border border-gray-700 rounded-xl p-4 text-white">
          <h2 className="text-lg font-semibold mb-4">Schedule your day</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Start Time */}
              <div>
                <label className="block text-sm mb-1">Start Time</label>
                <input
                  type="time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
                />
                <input
                  type="text"
                  readOnly
                  value={formatTimeTo12Hour(formData.start_time)}
                  className="w-full mt-1 p-2 rounded-md bg-gray-700 text-white border border-gray-600 text-sm"
                />
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm mb-1">End Time</label>
                <input
                  type="time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
                />
                <input
                  type="text"
                  readOnly
                  value={formatTimeTo12Hour(formData.end_time)}
                  className="w-full mt-1 p-2 rounded-md bg-gray-700 text-white border border-gray-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-1">Assign To</label>
              <select
                name="employee"
                value={formData.employee}
                onChange={handleChange}
                className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
              >
                <option value="">Select Employee</option>
                {Array.isArray(employees) && employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Task Head */}
            <div>
              <label className="block text-sm mb-1">Task Head</label>
              <input
                type="text"
                name="schedule_head"
                value={formData.schedule_head}
                onChange={handleChange}
                placeholder="Enter task head..."
                className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
              />
            </div>

            {/* Task Description */}
            <div>
              <label className="block text-sm mb-1">Task Description</label>
              <textarea
                name="todo_content"
                value={formData.todo_content}
                onChange={handleChange}
                placeholder="Enter task description..."
                rows={3}
                className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md transition"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default EmployeeDaysList;
