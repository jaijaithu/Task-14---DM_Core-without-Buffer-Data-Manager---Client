import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import config from "../../utils/config";
import axios from "axios";
import Image from '../../assets/doc.jpg';

function Executive_Complaints() {
     const userId = localStorage.getItem("user_id");
     const [activeTab, setActiveTab] = useState("complaints");
     const [complainname, setComplaintName] = useState(""); 
     const [complaintsText, setComplaintsText] = useState("");
    const [complaints, setComplaints] = useState(true); 
    const [complaintsList, setComplaintsList] = useState([]);
    const handleSubmit = () => {
        if (!complainname || !complaintsText.trim()) {
          toast.error("Please fill all fields.");
          return;
        }
      
        const payload = {
          user_id: userId, 
          compaint_head: complainname,
          compaint_content: complaintsText
        };
      
        axios.post(`${config.baseurl}add_complaint/`, payload)
          .then((res) => {
            toast.success("Complaint submitted successfully.");
            setComplaintsText("");
            setComplaintName("");
          })
          .catch((err) => {
            console.error(err);
            toast.error("Failed to submit Complaint.");
          });
      };

      

      useEffect(() => {
        if (activeTab === "allcomplaints") {
          axios
            .get(`${config.baseurl}get_all_complaints/${userId}/`)
            .then((res) => {
              setComplaintsList(res.data);
            })
            .catch((err) => {
              console.error(err);
              toast.error("Failed to fetch complaints.");
            });
        }
      }, [activeTab]);
      
      
      
  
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
                        <span className="text-gray-200">Complaints</span>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 text-white">
    
                                {/* Left Side - Options */}
                                <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
                               
                                <div className="bg-gray-800 w-full sm:w-[18rem] h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto" style={{ backgroundColor: "#191c24" }}>
    
                                    <div className="flex items-center justify-between w-full">
                                      <p className="text-md font-bold text-white">Add Complaints</p>
                                      <div
                                        className="bg-green-300 p-2 rounded-lg"
                                        onClick={() => {
                                            setActiveTab("complaints");  
                                            setComplaints(true); 
                                          }}
                                      >
                                        <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-4">
                                   Register your all complaints here.
                                    </p>
                                  </div>
                    
                               
                                  <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                                    <div className="flex items-center justify-between w-full">
                                      <p className="text-md font-bold text-white">View Complaints</p>
                                      <div
                                        className="bg-green-300 p-2 rounded-lg"
                                        onClick={() => {
                                            setComplaints(false); 
                                            setActiveTab("allcomplaints"); 
                                          }}
                                      >
                                        <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-4">
                                      View all your registered complaints status.
                                    </p>
                                  </div>
                                </div>
                    
                                {/* Right Side - Content */}
                                <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
                                {activeTab === "complaints" ? (
                                <div>
                                    {complaints && (
                                    <>
                                        <h2 className="text-md font-semibold mb-4">Complaints Add</h2>
                                        
                                        <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                                                
                                        <input
                                        name="complaints"
                                        placeholder="complaints regarding..."
                                        className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                                        required
                                        value={complainname}
                                        onChange={(e) => setComplaintName(e.target.value)}
                                        />
                                       
                                       
                                    </div>

                                    <textarea
                                        placeholder="Enter details..."
                                        value={complaintsText}
                                        onChange={(e) => setComplaintsText(e.target.value)}
                                        className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                                        rows="5"
                                    /> 
                                     <div className="flex justify-center mt-4 text-xs">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-2 rounded flex items-center gap-2"
                                        onClick={handleSubmit}
                                    >
                                        <FaArrowUpRightFromSquare className="w-4 h-4" /> Complaint Register
                                    </button>
                                    </div>
                                    </>
                                  
                                )}
                                </div>
                                ) : (
    
                                   
                                    <div>
                                   <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
                                    <h2 className="text-md font-semibold">Complaints View</h2>

                                  
                                </div>
                                         
                                      <div className="overflow-x-auto">
                                      <table className="w-full text-left text-xs text-gray-400">
                                            <thead>
                                            <tr className="text-gray-400">
                                        <th className="border-b border-gray-700 px-4 py-2">Date</th>
                                        <th className="border-b border-gray-700 px-4 py-2">Complaints</th>
                                      
                                     
                                    </tr>
                                            </thead>
                                            <tbody>
                                            {complaintsList.length > 0 ? (
                                            complaintsList.map((item, index) => (
                                            <tr key={index} >
                                                <td className="border-b border-gray-700 px-4 py-2">{new Date(item.complaint_date).toLocaleDateString("en-US", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric"
                                                    })}
                                                    </td>
                                                 <td className="border-b border-gray-700 px-4 py-2">
                                                <div className="flex items-start gap-3">
                                                <img
                                                src={Image}
                                                className="w-8 h-8 "
                                                alt="Profile"
                                                />
                                                <div>
                                                <div className="text-white font-medium">{item.compaint_head}</div>
                                                <div className="text-gray-400 text-xs">{item.compaint_content}</div>
                                                </div>
                                            </div>
                                            <hr className="my-3 border-gray-700" />
                                            {item.status?.toLowerCase() === "pending" && (
                                            <div className=" text-gray-300 text-xs mt-2">
                                                 Pending
                                            </div>
                                            )}

                                            {item.status?.toLowerCase() === "resolved" && (
                                            <div className="italic text-gray-500 text-xs mt-2">
                                                Action Taken - <strong className="text-white">{item.action}</strong>{" "}
                                                on{" "}
                                                {item.action_date ? new Date(item.action_date).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                                }) : "N/A"}
                                            </div>
                                            )}

                                            {item.status?.toLowerCase() === "rejected" && (
                                            <div className=" text-gray-300 text-xs mt-2">
                                                Rejected
                                            </div>
                                            )}





                                            </td>
                                            </tr>
                                            ))
                                        ) : (
                                            <tr>
                                            <td colSpan="2" className="text-center py-4 text-gray-500">
                                                No complaints found.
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
    
    


export default Executive_Complaints;
