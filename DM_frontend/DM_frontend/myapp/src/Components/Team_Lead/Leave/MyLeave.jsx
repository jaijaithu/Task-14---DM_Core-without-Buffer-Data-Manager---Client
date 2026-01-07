import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import config from "../../../utils/config";

const MyLeavePage = forwardRef((props, ref) => {
  const [leaveList, setLeaveList] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const userId = localStorage.getItem("user_id");

  const fetchLeaves = async (fdate, edate) => {
    try {
      const requestBody = {
        fdate: fdate || '',
        edate: edate || '',
      };

      const response = await fetch(`${config.baseurl}fetch_employee_leaves/${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
      fetchLeaves(fromDate, toDate);
    }
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchLeaves(fromDate, toDate);
  };

  useEffect(() => {
    fetchLeaves('', '');
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="col-span-1 xl:col-span-2">
      <div style={{ backgroundColor: "#191c24" }} className="text-white rounded-lg shadow p-4">
        <h4 className="font-semibold mb-4">My Leave Records</h4>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label>From</label>
              <input
                type="date"
                className="form-input w-full h-9 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                name="fdate"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div>
              <label>To</label>
              <input
                type="date"
                className="form-input w-full h-9 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                name="edate"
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
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-white text-left">
              <thead className="bg-[#2a2e3d] text-xs uppercase">
                <tr>
                  <th className="px-4 py-2">S.No</th>
                  <th className="px-4 py-2">From Date</th>
                  <th className="px-4 py-2">To Date</th>
                  <th className="px-4 py-2">Leave Type</th>
                  <th className="px-4 py-2">Reason</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaveList.map((leave, index) => (
                  <tr key={leave.id} className="">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td className="px-4 py-2">{formatDate(leave.leave_start_date)}</td>
                    <td className="px-4 py-2">{formatDate(leave.leave_end_date)}</td>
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

export default MyLeavePage;
