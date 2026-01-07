import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../utils/config";
import { FiCheckCircle } from "react-icons/fi";
import { MdCancel } from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import { MdClose } from "react-icons/md";
import { MdCalendarToday, MdEventAvailable } from "react-icons/md";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { toast } from "react-toastify";
import {  MdRefresh, MdCheck } from "react-icons/md";


function Leave_request() {
  const [leaveData, setLeaveData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("pending");

  // Handle filter change
  const handleFilterChange = (event) => {
    setFilterStatus(event.target.value);
  };

    const fetchLeaveData = async () => {
      try {
        // Include the filter status in the API request
        const response = await axios.get(`${config.baseurl}head-leave-requests/`, {
          params: { status: filterStatus } // Send filter status as a query parameter
        });
        setLeaveData(response.data.pending_leave_requests);
      } catch (error) {
        console.error('Failed to fetch leave data:', error);
        setError('Failed to fetch leave data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchLeaveData();
    }, [filterStatus]);



  // Approve leave request
  const handleApproval = async (leaveId, action) => {
    try {
      const response = await axios.post(`${config.baseurl}head-leave-approval/${leaveId}/`, { action });
      // alert(response.data.message); 
      toast.success(response.data.message, {
        position: 'top-right',
        autoClose: 3000,
      });
      setLeaveData((prevData) => prevData.filter((leave) => leave.id !== leaveId)); // Remove the approved/rejected leave from the list
      fetchLeaveData(); // If you want to immediately refresh
    } catch (error) {
      console.error('Error updating leave status:', error);
      setError('Failed to update leave status. Please try again later.');
    }
  };

  // Render loading state, error state, or leave data
  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }


  function searchTable(){
    var rows = document.querySelectorAll('#LeaveTable tbody tr');
    var val = document.getElementById('search').value.trim().replace(/ +/g, ' ').toLowerCase();
    rows.forEach(function(row) {
      var text = row.textContent.replace(/\s+/g, ' ').toLowerCase();
      row.style.display = text.includes(val) ? '' : 'none';
    });
  }

  function clearSearch() {
    document.getElementById('search').value = '';
    searchTable(); // This will show all rows again
  }

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Head_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Head_topbar />
          <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3 items-center">
              <h5 className="text-white text-lg font-semibold">Leave Request List</h5>
              <div className="col-span-2 flex justify-end space-x-2">
  
              </div>
              {/* Search input aligned to the end */}
              <div className="flex justify-end">
                <div className="flex items-center border border-gray-500 rounded-md px-2 py-1 w-full md:w-auto">
                  <input
                    type="text"
                    className="bg-transparent text-white outline-none w-full"
                    placeholder="Search here.."
                    id="search"
                    autoComplete="off"
                    onKeyUp={searchTable}
                  />
                  <MdClose className="text-red-500 cursor-pointer" onClick={clearSearch} />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-2 mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 w-full sm:w-auto">
                <select
                  className="form-select bg-gray-700 text-white border border-gray-600 rounded-md p-2 w-full sm:w-48"
                  name="leave_status_change"
                  id="leave_status_change"
                  value={filterStatus} // Bind selected value to the state
                  onChange={handleFilterChange} // Call handleFilterChange on change
                  required
                >
                  <option value="pending">Requested leaves</option>
                  <option value="approved">Approved leaves</option>
                  <option value="rejected">Rejected leaves</option>
                  <option value="all">All leaves</option>
                </select>
                {/* <button
                  type="submit"
                  className="mt-2 sm:mt-0 px-4 py-2 border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white rounded-md flex items-center justify-center"
                >
                  <span className="material-icons">search</span>
                </button> */}
              </div>
            </div>



            <div className="overflow-x-auto text-xs">
              <table className="w-full min-w-max" id="LeaveTable">
                <thead>
                  <tr className=" text-white">
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Status
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Apply Date
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Employee
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      From Date
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      To Date
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Days
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Leave Type
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Reason
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Approved/Rejected Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaveData.length > 0 ? (
                    leaveData.map((leave, index) => (
                      <tr
                        key={leave.id}
                        className="text-gray-300 text-center"
                      >
                        <td className="py-2 px-2">
                          {leave.status === 'Approved' ? (
                            <span className="px-3 py-1 rounded-full text-green-600 border border-green-600 text-sm">
                              Approved
                            </span>
                          ) : leave.status === 'Rejected' ? (
                            <span className="px-3 py-1 rounded-full text-red-600 border border-red-600 text-sm">
                              Rejected
                            </span>
                          ) : (
                            <div className="flex gap-2 justify-center">
                              <button
                                onClick={() => handleApproval(leave.id, 'approve')}
                                className="px-3 py-1 rounded bg-green-600 text-white text-sm hover:bg-green-700 transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleApproval(leave.id, 'reject')}
                                className="px-3 py-1 rounded bg-red-600 text-white text-sm hover:bg-red-700 transition"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-2">{leave.applied_date}</td>
                        <td className="py-2 px-2">{leave.employee_name}</td>
                        <td className="py-2 px-2">{leave.start_date}</td>
                        <td className="py-2 px-2">{leave.end_date}</td>
                        <td className="py-2 px-2">{leave.number_of_days}</td>
                        <td className="py-2 px-2">{leave.leave_type}</td>
                        <td className="py-2 px-2">
                        {leave.reason}
                        <br></br>
                        {leave.request_file ? (
                          <a
                          href={leave.request_file}
                          className="mt-3 inline-block border border-blue-500 text-blue-500 px-4 py-2 rounded-md hover:bg-blue-500 hover:text-white transition-colors"
                          download
                        >
                          <span className="mdi mdi-arrow-collapse-down"></span>
                        </a>
                        ) : (
                          <p className="text-sm mt-3 text-sky-400">Leave Request file Pending</p>
                        )}
                        </td>
                        <td className="py-2 px-2">{leave.status_changed_date}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="9"
                        className="py-2 px-4 text-center text-gray-400"
                      >
                        No pending leave requests
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}

export default Leave_request;
