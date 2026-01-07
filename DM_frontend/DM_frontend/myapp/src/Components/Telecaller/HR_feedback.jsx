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

function HR_feedback() {
    const [activeTab, setActiveTab] = useState("feedback"); // Default view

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


  const [feedback, setFeedback] = useState([]);
  const [formData, setFormData] = useState({
    employee: '',
    feedback_content: '',
  });

  
    const fetchFeedback = async () => {
      try {
        const response = await axios.get(`${config.baseurl}hr_feedback/`);
        setFeedback(response.data.data);
      } catch (err) {
        console.error("Failed to fetch feedback:", err);
        setError("Error loading feedback");
      }
    };
      
    useEffect(() => {
      fetchFeedback();
    }, []);


    const fetchFilteredFeedback = async (userId, value) => {
      try {
        const response = await axios.get(`${config.baseurl}hr_filter_feedback/`, {
          params: {
            user_id: userId,
            value: value,
          },
        });
        setFeedback(response.data.data); // update list after filter
      } catch (error) {
        console.error('Error fetching filtered feedback', error);
      }
    };

    
    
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
        const response = await axios.post(`${config.baseurl}hr_feedback/`, submissionData); 
        toast.success('feedback created successfully', {
          position: 'top-right',
          autoClose: 3000,
        });
    
        setFormData({
          employee: '',
          feedback_content: '',
        });

        fetchFeedback(); // If you want to immediately refresh
    
      } catch (err) {
        console.error('Submission error:', err);
        toast.error('Failed to submit feedback.', {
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
              {/* feedback Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Feedback View</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("feedback")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                   To view feedbacks
                </p>
              </div>

              {/* Add feedback Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Add Feedback</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("add_feedback")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  To add feedbacks to employees
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
              {activeTab === "feedback" ? (
                // Feedback List
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold">Feedback View</h4>
                    <div className="form-group">
                      <select
                        className="form-control text-white bg-gray-800 border border-gray-600 rounded px-3 py-2"
                        id="feedback-change"
                        onChange={(e) => {
                          const selectedValue = e.target.value;
                          const userId = localStorage.getItem('user_id');
                          if (userId && selectedValue !== '') {
                            fetchFilteredFeedback(userId, selectedValue);
                          }
                        }}
                        required
                      >
                        <option value="">--select type--</option>
                        <option value="1">Feedback Given</option>
                        <option value="0">Feedback Received</option>
                      </select>
                    </div>
                  </div>

                  
                  {feedback.length > 0 ? (
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full min-w-max">
                        <thead>
                          <tr className="bg-gray-800 text-white">
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Date
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Feedback By
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Feedback To
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Feedback 
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {feedback.map((feed, index) => (
                            <tr key={feed.id} className="text-gray-300">
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {feed.feedback_date}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {feed.from_name}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {feed.employee_name}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {feed.feedback_content}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">No feedbacks found.</p>
                  )}
                </div>
              ) : (
                // Add Department Form
                <div>
                  <h4 className="text-lg font-semibold">
                    Feedback Add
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

                  <textarea
                    placeholder="enter feedback.."
                    name="feedback_content"              
                    required
                    value={formData.feedback_content}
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

export default HR_feedback;
