import React, { useState, useEffect } from "react";
import axios from "axios";
import Telecaller_sidebar from "./Telecaller_sidebar";
import Telecaller_topbar from "./Telecaller_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";
import "react-toastify/dist/ReactToastify.css";

function HR_complaints() {
    const [activeTab, setActiveTab] = useState("complaint"); // Default view

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchemployees = async () => {
          try {
            const response = await axios.get(`${config.baseurl}list_employee/`);
            setEmployees(response.data.data || []); 
            console.log("Employees set:", response.data.data);
          } catch (error) {
            console.error('Failed to fetch employees:', error);
            setError('Failed to fetch employees. Please try again later.');
          } finally {
            setLoading(false);
          }
        };

    fetchemployees();
      }, []);


  const [complaint, setComplaint] = useState([]);
  const [formData, setFormData] = useState({
    employee: '',
    compaint_head:'',
    compaint_content:'',
  });

  
    const fetchComplaint = async () => {
      try {
        const response = await axios.get(`${config.baseurl}hr_complaints/`);
        setComplaint(response.data.data);
      } catch (err) {
        console.error("Failed to fetch complaint:", err);
        setError("Error loading complaint");
      }
    };
      
    useEffect(() => {
        fetchComplaint();
    }, []);

    
    
    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    };
    
    // Submit form
    const handleSubmit = async (e) => {
      e.preventDefault();
      const userId = localStorage.getItem('user_id');
      if (!userId) {
        alert('User ID not found in localStorage');
        return;
      }
    
      const submissionData = {
        ...formData,
        user_id: userId,
      };
    
      try {
        const response = await axios.post(`${config.baseurl}hr_complaints/`, submissionData); 
        toast.success('complaint created successfully', {
          position: 'top-right',
          autoClose: 3000,
        });
    
        setFormData({
          employee: '',
          compaint_head:'',
          compaint_content:'',
        });

        fetchComplaint(); // If you want to immediately refresh
    
      } catch (err) {
        console.error('Submission error:', err);
        toast.error('Failed to submit complaint.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    };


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
          <div className="flex flex-wrap p-6 text-white gap-4 md:gap-0">
            {/* Left Side - Options */}
            <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
              {/* complaint Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">View Complaints</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("complaint")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                   To view complaints
                </p>
              </div>

              {/* Add complaint Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Add Complaints</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("add_complaint")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  To Add complaints for employees
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
              {activeTab === "complaint" ? (
                // complaint List
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold">Complaints View</h4>
                  </div>

                  
                  {complaint.length > 0 ? (
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full min-w-max">
                        <thead>
                          <tr className="bg-gray-800 text-white">
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Date
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              complaints
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {complaint.map((com, index) => (
                            <tr key={com.id} className="text-gray-300">
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {com.complaint_date}
                              </td>
                              <td className="py-2 px-2 sm:px-4">
                                <div className=" rounded-lg p-4">
                                    <div className="flex items-start gap-4 border-b border-gray-700 pb-3 mb-3">
                                        <div className="bg-yellow-600 p-2 rounded-full">
                                        <i className="mdi mdi-file-document text-white"></i>
                                        </div>
                                        <div>
                                        <h6 className="font-semibold">
                                            {com.compaint_head}
                                        </h6>
                                        <p className="text-gray-400 text-sm mt-1">
                                            {com.compaint_content}
                                        </p>
                                        </div>
                                    </div>

                                    <div>
                                        {com.action ? (
                                        <h6 className="mt-2">{com.action}</h6>
                                        ) : (
                                        <h6 className="mt-2">No Action Taken</h6>
                                        )}
                                    </div>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">No complaints found.</p>
                  )}
                </div>
              ) : (
                // Add Department Form
                <div>
                  <h4 className="text-lg font-semibold">
                    complaint Add
                  </h4>
                  <br></br>

                  {/* Input & Button Wrapper */}
                  <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                    <select
                      required
                      name="employee"
                      value={formData.employee}
                      onChange={handleChange}
                      className="flex-1 p-2 bg-gray-700 text-white rounded-sm focus:outline-none"
                    >
                      <option value="">-- Select --</option>
                      {employees && employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.emp_name}</option>
                      ))}
                    </select>
                    <button
                      onClick={handleSubmit}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-sm flex-shrink-0"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                  <input
                    placeholder="enter complaint head"
                    name="compaint_head"              
                    required
                    value={formData.compaint_head}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                    rows="5"
                  />
                  </div>

                  <textarea
                    placeholder="enter complaint..."
                    name="compaint_content"              
                    required
                    value={formData.compaint_content}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                    rows="5"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default HR_complaints;
