import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import config from "../../utils/config";
import axios from "axios";

function Executive_Leave() {
   
 const [activeTab, setActiveTab] = useState("leave");
 const [allLeaves, setAllLeaves] = useState([]);      
const [filteredLeaves, setFilteredLeaves] = useState([])
 const [showLeaveForm, setShowLeaveForm] = useState(true); 
 const [myLeaves, setMyLeaves] = useState([]);
 const userId = localStorage.getItem("user_id");
 const [formData, setFormData] = useState({
    start_date: "",
    end_date: "",
    leave_type: "",
    reason: "",
    request_file: null,
  });


  
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  
  const handleFileChange = (e) => {
    setFormData({ ...formData, request_file: e.target.files[0] });
  };
    

  const handleSubmit = async (e) => {
    e.preventDefault();
  
   
    if (!formData.start_date || !formData.end_date || !formData.leave_type || !formData.reason || !formData.request_file) {
      toast.error("Please fill in all required fields.");
      return;
    }
  
    const data = new FormData();
    data.append("user_id", userId);
    data.append("start_date", formData.start_date);
    data.append("end_date", formData.end_date);
    data.append("leave_type", formData.leave_type);
    data.append("reason", formData.reason);
    data.append("request_file", formData.request_file);
  
    try {
      const res = await axios.post(`${config.baseurl}Createemployeeleave/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
  
      toast.success("Leave request submitted!");
  
   
      setFormData({
        start_date: "",
        end_date: "",
        leave_type: "",
        reason: "",
        request_file: null,
      });
  
     
      document.getElementById("request_file_input").value = "";
  
     
      fetchLeaves();
  
    } catch (err) {
      toast.error("Failed to submit leave request");
      console.error(err);
    }
  };
  
 
  const fetchLeaves = () => {
    axios.get(`${config.baseurl}get_employee_leaves/${userId}/`)
      .then((res) => {
        setAllLeaves(res.data);
        setFilteredLeaves(res.data);
        setMyLeaves(res.data); 
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load leave records");
      });
  };
  
  useEffect(() => {
 
    fetchLeaves();
  }, []); 



const [filterDates, setFilterDates] = useState({
  from: "",
  to: "",
});

const handleFilterChange = (e) => {
  const { name, value } = e.target;
  setFilterDates({ ...filterDates, [name]: value });
};

const filterLeaves = () => {
  if (!filterDates.from || !filterDates.to) {
    toast.error("Please select both from and to dates");
    return;
  }

  const filtered = allLeaves.filter((leave) => {

    return (
      new Date(leave.start_date) >= new Date(filterDates.from) &&
      new Date(leave.end_date) <= new Date(filterDates.to)
    );
  });

  setMyLeaves(filtered);
};


  
    return (
        <div className="flex">
            <div className="md:w-52 md:fixed h-screen bg-gray-800">
                <Executive_sidebar />
            </div>
            <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden">
                <Executive_topbar />
                <div className="flex items-center text-sm text-white mb-4 mt-4 m-3">
                    <Link to="/executive_dashboard" className="text-gray-400">Dashboard</Link>
                    <span className="mx-1">/</span>
                    <span className="text-gray-200">Leave</span>
                </div>
                <div className="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 text-white">

                            {/* Left Side - Options */}
                            <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
                           
                            <div className="bg-gray-800 w-full sm:w-[18rem] h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto" style={{ backgroundColor: "#191c24" }}>

                                <div className="flex items-center justify-between w-full">
                                  <p className="text-md font-bold text-white">Apply Leave</p>
                                  <div
                                    className="bg-green-300 p-2 rounded-lg"
                                    onClick={() => {
                                        setActiveTab("leave");  
                                        setShowLeaveForm(true); 
                                      }}
                                  >
                                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                  </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-4">
                               Apply here for leaves
                                </p>
                              </div>
                
                           
                              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                                <div className="flex items-center justify-between w-full">
                                  <p className="text-md font-bold text-white">View Leave</p>
                                  <div
                                    className="bg-green-300 p-2 rounded-lg"
                                    onClick={() => {
                                        setShowLeaveForm(false); 
                                        setActiveTab("myLeaves"); 
                                      }}
                                  >
                                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                  </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-4">
                                  View your all leave status
                                </p>
                              </div>
                            </div>
                
                            {/* Right Side - Content */}
                            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
                            {activeTab === "leave" ? (
                            <div>
                                {showLeaveForm && (
                                <>
                                    <h2 className="text-md font-semibold mb-4">Leave Apply</h2>
                                    <form className="space-y-4 text-xs" onSubmit={handleSubmit}>
                                    <div className="flex flex-col md:flex-row gap-4">
                                        <div className="flex-1">
                                        <div className="mb-2">
                                        <label>From Date</label>
                                        </div>
                                        <input type="date" className="w-full p-2 bg-gray-700 text-white rounded" 
                                          name="start_date"
                                         value={formData.start_date}
                                         onChange={handleChange}
                                        />
                                        </div>
                                        <div className="flex-1 ">
                                        <div className="mb-2">
                                        <label >To Date</label>
                                        </div>
                                        <input type="date" className="w-full p-2 bg-gray-700 text-white rounded" 
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleChange}
                                        />
                                        </div>
                                    </div>
                                    <div className="mb-2">
                                    <label >Leave Type</label>
                                    </div>
                                    <div className="flex gap-4">
                                   
                                        <label className="flex items-center gap-2">
                                        <input type="radio"  
                                        name="leave_type"
                                        value="half"
                                        checked={formData.leave_type === "half"}
                                        onChange={handleChange}
                                        /> Half Day
                                        </label>
                                        <label className="flex items-center gap-2">
                                        <input type="radio"
                                        name="leave_type"
                                        value="full"
                                        checked={formData.leave_type === "full"}
                                        onChange={handleChange}
                                        
                                        /> Full Day
                                        </label>
                                    </div>

                                    <div>
                                    <div className="mb-2">
                                        <label>Reason</label>
                                        </div>

                                        <textarea placeholder="Enter reason.." className="w-full p-2 bg-gray-700 text-white rounded resize-none" rows="4" 
                                        name="reason"
                                        value={formData.reason}
                                        onChange={handleChange}
                                        />
                                    </div>

                                    <div>
                                    <div className="mb-2">
                                        <label>Leave Request File</label>
                                        </div>
                                        <input type="file" className="w-full p-2 bg-gray-700 text-white rounded" 
                                         id="request_file_input"
                                         name="request_file"
                                         onChange={handleFileChange}
                                        />
                                    </div>

                                    <div className="flex justify-center mt-4">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
                                    >
                                        <FaArrowUpRightFromSquare className="w-4 h-4" /> Leave Request
                                    </button>
                                    </div>

                                    </form>
                                </>
                              
                            )}
                            </div>
                            ) : (

                               
                                <div>
                                  <h2 className="text-md font-semibold mb-4">
                                   My Leaves
                                  </h2>
                                      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                        <div>
                                            <label className="text-white block mb-1">From Date</label>
                                            <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md"
                                              name="from"
                                              value={filterDates.from}
                                              onChange={handleFilterChange}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-white block mb-1">To Date</label>
                                            <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md"
                                              name="to"
                                              value={filterDates.to}
                                              onChange={handleFilterChange}
                                            />
                                        </div>
                                        <div className="flex items-end">
                                            <button className="px-4 py-3 bg-blue-600 rounded-md text-white"
                                              onClick={filterLeaves}
                                            >
                                                <FiSearch />
                                            </button>
                                        </div>
                                        </div>
                                  <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs text-gray-400">
                                        <thead>
                                        <tr className="text-gray-400">
                                    <th className="border-b border-gray-700 px-4 py-2">Sl No.</th>
                                    <th className="border-b border-gray-700 px-4 py-2">From Date</th>
                                    <th className="border-b border-gray-700 px-4 py-2">To Date</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Leave Type</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Reason</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Action</th>
                                </tr>
                                        </thead>
                                        <tbody>
                                        {myLeaves.length > 0 ? (
                                            myLeaves.map((leave, index) => (
                                              <tr key={leave.id} className="border-b border-gray-700">
                                                <td className="px-4 py-4">{index + 1}</td>
                                                <td className="px-4 py-4">{leave.start_date}</td>
                                                <td className="px-4 py-4">{leave.end_date}</td>
                                                <td className="px-4 py-4 capitalize">{leave.leave_type} Day</td>
                                                <td className="px-4 py-4">{leave.reason}</td>
                                                <td className="px-4 py-4">
                                              <span
                                                className={`px-4 py-1 rounded text-center w-28 inline-flex items-center justify-center ${
                                                  leave.status.toLowerCase() === "approved"
                                                    ? "text-green-600 hover:bg-green-700 border border-green-600 hover:text-white"
                                                    : leave.status.toLowerCase() === "rejected"
                                                    ? "text-red-600 hover:bg-red-700 border border-red-600 hover:text-white"
                                                    : "text-yellow-600 hover:bg-yellow-700 border border-yellow-600 hover:text-white"
                                                }`}
                                              >
                                                {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                                              </span>
                                            </td>


                                              </tr>
                                            ))
                                          ) : (
                                            <tr>
                                              <td className="px-4 py-2 text-center text-gray-500" colSpan="6">
                                                No leave records found.
                                              </td>
                                            </tr>
                                          )}  
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                              )}
                            </div>
                          </div>
                       

                
               
            </div>
        </div>
    );
}

export default Executive_Leave;
