import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import axios from 'axios';
import config from "../../../utils/config";

const EmployeeLeaveList = forwardRef((props, ref) => {
  const [leaveList, setLeaveList] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const userId = localStorage.getItem("user_id");

  const getCurrentDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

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

  const fetchLeaves = async (fdate, edate, empId) => {
    try {
      const requestBody = {
        fdate: fdate || '',
        edate: edate || '',
      };
      
      if (empId && empId !== '') {
        requestBody.empId = parseInt(empId);
      }
      

      const response = await fetch(`${config.baseurl}fetch_employee_leaves_under_TL/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      setLeaveList(data);
    } catch (error) {
      console.error("Error fetching leave data:", error);
    }
  };

  useImperativeHandle(ref, () => ({
    refreshLeaveList: () => {
      fetchLeaves(fromDate, toDate, selectedEmployee);
    }
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchLeaves(fromDate, toDate, selectedEmployee);
  };

  useEffect(() => {
    fetchLeaves('', '', '');
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="col-span-1 xl:col-span-2">
      <div style={{ backgroundColor: "#191c24" }} className="text-white rounded-lg shadow p-4">
        <h4 className="font-semibold mb-4">Employee Leave Records</h4>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label>Select Employee</label>
              <select
                name="employee"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="w-full p-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
              >
                <option value="">All Employees</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label>From</label>
              <input
                type="date"
                className="form-input w-full h-10 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div>
              <label>To</label>
              <input
                type="date"
                className="form-input w-full h-10 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <div className="flex items-end pb-1">
              <button type="submit" className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                <i className="mdi mdi-magnify"></i>
              </button>
            </div>
          </div>
        </form>

        {leaveList.length === 0 ? (
          <p className="text-center text-gray-400">No leave records found.</p>
        ) : (
          <div className="overflow-auto">
            <table className="min-w-full text-sm text-left text-white">
              <thead className="bg-[#2a2e3d] text-white">
                <tr>
                  <th className="px-4 py-2">S.No</th>
                  <th className="px-4 py-2">Employee Name</th>
                  <th className="px-4 py-2">From Date</th>
                  <th className="px-4 py-2">To Date</th>
                  <th className="px-4 py-2">No.of Days</th>
                  <th className="px-4 py-2">Leave Type</th>
                  <th className="px-4 py-2">Reason</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaveList.map((leave,index) => (
                  <tr key={leave.id} className="">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td className="px-4 py-2">{leave.leave_employee_name}</td>
                    <td className="px-4 py-2">{formatDate(leave.leave_start_date)}</td>
                    <td className="px-4 py-2">{formatDate(leave.leave_end_date)}</td>
                    <td className="px-4 py-2">{leave.no_of_days}</td>
                    <td className="px-4 py-2">{leave.leave_type}</td>
                    <td className="px-4 py-2">{leave.leave_reason}</td>
                    <td className="px-4 py-2 capitalize">{leave.leave_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
});

export default EmployeeLeaveList;
