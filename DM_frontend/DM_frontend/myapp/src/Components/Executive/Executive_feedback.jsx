import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import config from "../../utils/config";
import axios from "axios";


function Executive_Feedback() {
     const userId = localStorage.getItem("user_id");
     const [activeTab, setActiveTab] = useState("feedback");
     const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
     const [feedbackText, setFeedbackText] = useState("");
    const [feedback, setFeedback] = useState(true); 
    const [employeeList, setEmployeeList] = useState([]);
    const [feedbackList, setFeedbackList] = useState([]);
    const [feedbackType, setFeedbackType] = useState("given"); // default to "given"


    const fetchfeedback = () => {
        axios.get(`${config.baseurl}get_employees/`, {
          params: { user_id: userId }
        })
        .then((res) => {
          setEmployeeList(res.data);
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to load employee list");
        });
      };
      
      
      useEffect(() => {
     
        fetchfeedback();
      }, []);

      const handleSubmitFeedback = () => {
        if (!selectedEmployeeId || !feedbackText.trim()) {
          toast.error("Please fill all fields.");
          return;
        }
      
        const payload = {
          user_id: userId, // from localStorage
          employee_id: selectedEmployeeId,
          feedback_content: feedbackText
        };
      
        axios.post(`${config.baseurl}add_feedback/`, payload)
          .then((res) => {
            toast.success("Feedback submitted successfully.");
            setFeedbackText("");
            setSelectedEmployeeId("");
          })
          .catch((err) => {
            console.error(err);
            toast.error("Failed to submit feedback.");
          });
      };

      const fetchFeedbackList = (type = "given") => {
        console.log("Fetching feedbacks with", userId, type);
        axios.get(`${config.baseurl}get_feedbacks/`, {
          params: {
            user_id: userId,
            type: type
          }
        })
        .then(res => {
          setFeedbackList(res.data);
        })
        .catch(err => {
          console.error(err);
          toast.error("Failed to load feedbacks.");
        });
      };
      useEffect(() => {
        if (activeTab === "allfeedback") {
          fetchFeedbackList(feedbackType);
        }
      }, [activeTab, feedbackType]);
      
  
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
                        <span className="text-gray-200">Feedback</span>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 text-white">
    
                                {/* Left Side - Options */}
                                <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
                               
                                <div className="bg-gray-800 w-full sm:w-[18rem] h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto" style={{ backgroundColor: "#191c24" }}>
    
                                    <div className="flex items-center justify-between w-full">
                                      <p className="text-md font-bold text-white">Add Feedback</p>
                                      <div
                                        className="bg-green-300 p-2 rounded-lg"
                                        onClick={() => {
                                            setActiveTab("feedback");  
                                            setFeedback(true); 
                                          }}
                                      >
                                        <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-4">
                                   Apply your feedbacks here
                                    </p>
                                  </div>
                    
                               
                                  <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                                    <div className="flex items-center justify-between w-full">
                                      <p className="text-md font-bold text-white">View Feedback</p>
                                      <div
                                        className="bg-green-300 p-2 rounded-lg"
                                        onClick={() => {
                                            setFeedback(false); 
                                            setActiveTab("allfeedback"); 
                                          }}
                                      >
                                        <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-4">
                                      View all feedbacks
                                    </p>
                                  </div>
                                </div>
                    
                                {/* Right Side - Content */}
                                <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
                                {activeTab === "feedback" ? (
                                <div>
                                    {feedback && (
                                    <>
                                        <h2 className="text-md font-semibold mb-4">Feedback Add</h2>
                                        
                                        <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                                                
                                        <select
                                        name="employee"
                                          value={selectedEmployeeId}
                                          onChange={(e) => setSelectedEmployeeId(e.target.value)}
                                        className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                                        required
                                        >
                                         <option hidden>Select </option>
                                        {employeeList.map(emp => (
                                            <option key={emp.id} value={emp.id}>
                                            {emp.emp_name}
                                            </option>
                                        ))}
                                                                                
                                        </select>
                 
                                        <button
                                          onClick={handleSubmitFeedback}
                                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-sm flex-shrink-0"
                                        >
                                        Add
                                        </button>
                                    </div>

                                    <textarea
                                        placeholder="Enter feedback"
                                        value={feedbackText}
                                        onChange={(e) => setFeedbackText(e.target.value)}
                                        className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                                        rows="5"
                                    /> 
                                    </>
                                  
                                )}
                                </div>
                                ) : (
    
                                   
                                    <div>
                                   <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
                                    <h2 className="text-md font-semibold">Feedback View</h2>

                                    <select
                                    className="p-2 bg-gray-700 text-white rounded-md text-xs focus:outline-none"
                                    value={feedbackType}
                                    onChange={(e) => {
                                        const selectedType = e.target.value;
                                        setFeedbackType(selectedType);
                                        fetchFeedbackList(selectedType);
                                    }}
                                    >
                                    <option value="given">Feedback Given</option>
                                    <option value="received">Feedback Received</option>
                                    </select>
                                </div>
                                         
                                      <div className="overflow-x-auto">
                                      <table className="w-full text-left text-xs text-gray-400">
                                            <thead>
                                            <tr className="text-gray-400">
                                        <th className="border-b border-gray-700 px-4 py-2">Date</th>
                                        <th className="border-b border-gray-700 px-4 py-2">Feedback by</th>
                                        <th className="border-b border-gray-700 px-4 py-2">Feedback To</th>
                                        <th className="border-b border-gray-700 px-4 py-2">Feedback</th>
                                     
                                    </tr>
                                            </thead>
                                            <tbody>
                                            {feedbackList.length === 0 ? (
                                            <tr>
                                              <td colSpan="4" className="text-center py-4 text-gray-500">No feedbacks found.</td>
                                            </tr>
                                          ) : (
                                            feedbackList.map((fb, index) => (
                                              <tr key={index}>
                                                <td className="border-b border-gray-700 px-4 py-2">{fb.date}</td>
                                                <td className="border-b border-gray-700 px-4 py-2">{fb.from_name}</td>
                                                <td className="border-b border-gray-700 px-4 py-2">{fb.to_name}</td>
                                                <td className="border-b border-gray-700 px-4 py-2">{fb.content}</td>
                                              </tr>
                                            ))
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
    
    


export default Executive_Feedback;
