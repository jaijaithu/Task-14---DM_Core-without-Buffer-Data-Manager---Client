import React, { useState, useEffect } from "react";
import axios from "axios";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";
import "react-toastify/dist/ReactToastify.css";

function Head_complaints() {
    const [activeTab, setActiveTab] = useState("complaint"); // Default view

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const Listcomplaints = async () => {
          try {
            const response = await axios.get(`${config.baseurl}list_complaints/`);
            setComplaints(response.data.data || []); 
          } catch (error) {
            console.error('Failed to fetch complaints:', error);
            setError('Failed to fetch complaints. Please try again later.');
          } finally {
            setLoading(false);
          }
        };

        Listcomplaints();
      }, []);



      const [complaint, setComplaint] = useState([]);
      const [formData, setFormData] = useState({
        complaint_id: '',
        action: '',
      });
    
      const fetchComplaints = async () => {
        try {
          const response = await axios.get(`${config.baseurl}head_complaint/`); 
          setComplaint(response.data.data);
        } catch (err) {
          console.error("Failed to fetch complaints:", err);
          toast.error("Error loading complaints", {
            position: 'top-right',
            autoClose: 3000,
          });
        }
      };

      useEffect(() => {
        fetchComplaints();
      }, []);

      
    
      const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
      };
    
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
          const response = await axios.post(`${config.baseurl}head_complaint/`, submissionData); 
          toast.success('Complaint resolved and action updated successfully', {
            position: 'top-right',
            autoClose: 3000,
          });
    
          setFormData({
            complaint_id: '',
            action: '',
          });
    
          // Optionally re-fetch complaints list
          fetchComplaints();  // If you want to immediately refresh
    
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
          <Head_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Head_topbar />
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
                  List out all complaints 
                </p>
              </div>

              {/* Add complaint Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Complaints Action</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("add_complaint")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  What action was taken in response to the complaint?
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
              {activeTab === "complaint" ? (
                // complaint List
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold">Complaints View </h4>
                    <button
                        className="btn border border-blue-500 text-blue-500 rounded-md flex px-3 py-1"
                        onClick={() => setActiveTab("add_complaint")}
                    >
                        <i className="mdi mdi-checkbox-multiple-marked-outline mdi-18px"></i>
                        <span className="small">Add Response</span>
                    </button>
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
                              complainant
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              complaints
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {complaint.map((comp, index) => (
                            <tr key={comp.id} className="text-gray-300">
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {comp.complaint_date}
                                <p className="mt-2">
                                  {comp.status === 'resolved' ? (
                                    <span className="mdi mdi-check-all mdi-18px text-green-400 mb-0">Checked</span>
                                  ) : (
                                    <span className="mdi mdi-alert-octagon mdi-18px text-yellow-400 mb-0">Pending</span>
                                  )}
                                </p>
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {comp.employee_name}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                              <div className="preview-list">
                                <div className="preview-item border-bottom">
                                  <div className="preview-thumbnail">
                                    {comp.status === 'pending' ? (
                                      <div className="preview-icon text-yellow-400">
                                        <i className="mdi mdi-file-document mdi-24px"></i>
                                      </div>
                                    ) : (
                                      <div className="preview-icon text-green-400">
                                        <i className="mdi mdi-file-document mdi-24px"></i>
                                      </div>
                                    )}
                                  </div>
                                  <div className="preview-item-content d-sm-flex flex-grow">
                                    <div className="flex-grow">
                                      <h6 className="preview-subject">{comp.compaint_head}</h6>
                                      <p className="text-muted mb-0">{comp.compaint_content}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="#"> 
                                <h6 className="mt-2">Response ({comp.action_date || ''})</h6>
                                <p className="mt-2">{comp.action}</p>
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
                    Complaints Action
                  </h4>
                  <br></br>

                  {/* Input & Button Wrapper */}
                  <label className="text-white text-sm block mb-1">select complaint</label>
                  <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                    <select
                      required
                      name="complaint_id"
                      value={formData.complaint_id}
                      onChange={handleChange}
                      className="flex-1 p-2 bg-gray-700 text-white rounded-sm focus:outline-none"
                    >
                      <option value="">-- Select --</option>
                      {complaints && complaints.map(com => (
                          <option key={com.id} value={com.id}>{com.compaint_head}</option>
                      ))}
                    </select>
                  </div>

                  <label className="text-white text-sm block mb-1">Action Taken</label>
                  <textarea
                    placeholder="enter text.."
                    name="action"              
                    required
                    value={formData.action}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                    rows="5"
                  />
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={handleSubmit}
                      className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-sm flex-shrink-0"
                    >
                      Action
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Head_complaints;
