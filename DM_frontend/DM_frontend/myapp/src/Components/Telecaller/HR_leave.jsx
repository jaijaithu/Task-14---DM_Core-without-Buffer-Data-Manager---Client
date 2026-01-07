import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../utils/config";
import { FiCheckCircle } from "react-icons/fi";
import { MdCancel } from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import { MdClose } from "react-icons/md";
import { MdCalendarToday, MdEventAvailable } from "react-icons/md";
import Telecaller_sidebar from "./Telecaller_sidebar";
import Telecaller_topbar from "./Telecaller_topbar";
import { toast } from "react-toastify";
import {  MdRefresh, MdCheck } from "react-icons/md";


function HR_leave() {
  const userId = localStorage.getItem('user_id');
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);
  
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    leave_type: '',
    reason: '',
    request_file: null,
  });

  // Handle input changes for text fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle file input separately
  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      request_file: e.target.files[0],
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append('user_id', userId);
    formDataToSend.append('start_date', formData.start_date);
    formDataToSend.append('end_date', formData.end_date);
    formDataToSend.append('leave_type', formData.leave_type);
    formDataToSend.append('reason', formData.reason);

    if (formData.request_file) {
      formDataToSend.append('request_file', formData.request_file);
    }

    try {
      const response = await axios.post(`${config.baseurl}hr-leave/`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // setMessage('Leave request submitted successfully!');
      toast.success('Leave request submitted successfully!', {
        position: 'top-right',
        autoClose: 3000,
      });
      setIsOpen(false);

      setFormData({
        start_date: '',
        end_date: '',
        leave_type: '',
        reason: '',
        request_file: null,
      });

      fetchLeaveData(); // If you want to immediately refresh
    } catch (err) {
      // setMessage('Failed to apply for leave.');
      toast.error('Failed to submit leave request.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };



  const [leaveData, setLeaveData] = useState([]);

  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [filteredLeaveData, setFilteredLeaveData] = useState([]);


    const fetchLeaveData = async () => {
      try {
        const response = await axios.get(`${config.baseurl}hr-leave/`, {
          params: { user_id: userId },
        });
        setLeaveData(response.data);
        setFilteredLeaveData(response.data);
      } catch (error) {
        console.error('Failed to fetch leave data:', error);
      }
    };

    useEffect(() => {
      if (userId) {
        fetchLeaveData();
      }
    }, []);


  const handleSearch = () => {
    if (!filterFromDate || !filterToDate) {
      toast.error('Please select both From and To dates.');
      return;
    }
    const from = new Date(filterFromDate);
    const to = new Date(filterToDate);
  
    const filtered = leaveData.filter(item => {
      const itemDate = new Date(item.start_date); // Assuming start_date is the date to filter by
      return itemDate >= from && itemDate <= to;
    });
  
    setFilteredLeaveData(filtered);
  };
  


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
          <Telecaller_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Telecaller_topbar />
          <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3 items-center">
              <h5 className="text-white text-lg font-semibold">My Applied Leave List</h5>
              {/* Buttons aligned to the end */}
              <div className="col-span-2 flex justify-end space-x-2">
                <a href="/hr_leave" className="btn border border-blue-500 text-blue-500 rounded-md flex items-center px-3 py-1">
                  <MdCalendarToday className="mr-1" size={18} />
                  <span className="small">All Leave</span>
                </a>

                <button className="btn border border-green-500 text-green-500 rounded-md flex items-center px-3 py-1" onClick={openModal}>
                  <MdEventAvailable className="mr-1" size={18} />
                  <span className="small">Apply Leave</span>
                </button>
              </div>
              {/* Search input aligned to the end */}
              <div className="flex justify-end">
                <div className="flex items-center border border-gray-500 rounded-md px-2 py-1 w-full md:w-auto">
                  <input
                    type="text"
                    className="bg-transparent text-white outline-none w-full"
                    id="search"
                    autoComplete="off"
                    onKeyUp={searchTable}
                  />
                  <MdClose className="text-red-500 cursor-pointer" onClick={clearSearch} />
                </div>
              </div>
            </div>


            

        <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0 mb-4">
          <input
            type="date"
            value={filterFromDate}
            onChange={(e) => setFilterFromDate(e.target.value)}
            className="p-2 bg-gray-700 text-white rounded-md w-full sm:w-auto"
          />
          <input
            type="date"
            value={filterToDate}
            onChange={(e) => setFilterToDate(e.target.value)}
            className="p-2 bg-gray-700 text-white rounded-md w-full sm:w-auto"
          />
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md w-full sm:w-auto flex items-center justify-center"
          >
            <FiSearch className="mr-1" /> Search
          </button>
        </div>



            <div className="overflow-x-auto text-xs">
              <table className="w-full min-w-max" id="LeaveTable">
                <thead>
                  <tr className=" text-white">
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Status
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      From Date
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      To Date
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
                  {filteredLeaveData.length > 0 ? (
                    filteredLeaveData.map((leave, index) => (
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
                          ) : leave.status === 'pending' ? (
                            <span className="px-3 py-1 rounded-full text-yellow-600 border border-yellow-600 text-sm">
                              Pending
                            </span>
                          ) : null}
                        </td>
                        <td className="py-2 px-2">{leave.start_date}</td>
                        <td className="py-2 px-2">{leave.end_date}</td>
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
                        colSpan="7"
                        className="py-2 px-4 text-center text-gray-400"
                      >
                        No pending login requests
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>


      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-[#191c24] rounded-lg shadow-xl w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
              <h4 className="text-white text-lg font-semibold">Leave Apply Form</h4>
              {/* {message && <p className="text-green-600 mb-3">{message}</p>} */}
              <MdClose
                className="text-red-500 cursor-pointer"
                size={24}
                onClick={closeModal}
              />
            </div>

            <form method="post" onSubmit={handleSubmit} encType="multipart/form-data" className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-white text-sm block mb-1">From Date *</label>
                  <input
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-white text-sm block mb-1">To Date *</label>
                  <input
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="text-white text-sm block mb-2">Leave Type</label>
                <div className="flex gap-4">
                    <label className="text-white flex items-center gap-2">
                    <input
                        type="radio"
                        name="leave_type"
                        value="Half Day"
                        checked={formData.leave_type === 'Half Day'}
                        onChange={handleChange}
                    />
                    Half Day
                    </label>
                    <label className="text-white flex items-center gap-2">
                    <input
                        type="radio"
                        name="leave_type"
                        value="Full Day"
                        checked={formData.leave_type === 'Full Day'}
                        onChange={handleChange}
                    />
                    Full Day
                    </label>
                </div>
                </div>

              <div className="mb-4">
                <label className="text-white text-sm block mb-1">Leave for?</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none"
                  placeholder="Enter reason for leave"
                />
              </div>

              <div className="mb-6">
                <label className="text-white text-sm block mb-1">Request Form</label>
                <input
                  type="file"
                  name="request_file" 
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded-md"
                />
              </div>

              <div className="flex justify-center gap-4">
                <button
                  type="reset"
                  className="flex items-center gap-1 px-4 py-2 text-white border border-gray-500 rounded hover:bg-gray-700"
                >
                  <MdRefresh size={18} />
                  <span className="text-sm">Clear</span>
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1 px-4 py-2 text-green-500 border border-green-500 rounded hover:bg-green-600 hover:text-white"
                >
                  <MdCheck size={18} />
                  <span className="text-sm">Apply Leave</span>
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex items-center gap-1 px-4 py-2 text-red-500 border border-red-500 rounded hover:bg-red-600 hover:text-white"
                >
                  <MdClose size={18} />
                  <span className="text-sm">Close</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
    
    </>
  );
}

export default HR_leave;
