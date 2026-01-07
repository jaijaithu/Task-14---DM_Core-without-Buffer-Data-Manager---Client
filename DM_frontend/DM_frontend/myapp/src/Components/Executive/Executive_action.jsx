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

function Executive_actiontaken() {

    const [allActions, setAllActions] = useState([]);      
  
    const userId = localStorage.getItem("user_id");
    console.log("User ID:", userId);

   

    const fetchActions = () => {
        axios.get(`${config.baseurl}get_actions_for_employee/${userId}/`)
          .then((res) => {
            setAllActions(res.data);
           
          })
          .catch((err) => {
            console.error(err);
            toast.error("Failed to load leave records");
          });
      };
      
      useEffect(() => {
     
        fetchActions();
      }, []);

      
      
  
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
                        <span className="text-gray-200">Action Taken</span>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 text-white">
    
                                {/* Left Side - Options */}
                                <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
                               
                                <div className="bg-gray-800 w-full sm:w-[18rem] h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto" style={{ backgroundColor: "#191c24" }}>
    
                                    <div className="flex items-center justify-between w-full">
                                      <p className="text-md font-bold text-white">Actions Taken</p>
                                      <div
                                        className="bg-green-300 p-2 rounded-lg"
                                     
                                      >
                                        <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-4">
                                All action details taken against you
                                    </p>
                                  </div>
                    
                               </div>
                    
                                {/* Right Side - Content */}
                                <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
                             
                                <div>
                                      <h2 className="text-md font-semibold mb-4">
                                      View Actions
                                      </h2>
                                         
                                          
                                      <div className="overflow-x-auto">
                                      <table className="w-full text-left text-xs text-gray-400">
                                            <thead>
                                            <tr className="text-gray-400">
                                        <th className="border-b border-gray-700 px-4 py-2">Date</th>
                                        <th className="border-b border-gray-700 px-4 py-2">Reason for action</th>
                                       
                                    </tr>
                                            </thead>
                                            <tbody>
                                            {allActions.length > 0 ? (
                                            allActions.map((action, index) => (
                                            <tr key={index}>
                                                <td className="border-b border-gray-700 px-4 py-2">{new Date(action.action_date).toLocaleDateString("en-US", {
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
                                                <div className="text-white font-medium">{action.act_head}</div>
                                                <div className="text-gray-400 text-xs">{action.act_reason}</div>
                                                </div>
                                            </div>

                                            <div className="italic text-gray-500 text-xs mt-2">
                                                Action Taken by <strong className="text-white">{action.from_name}</strong> on{" "}
                                                <span>
                                                ({new Date(action.action_date).toLocaleDateString("en-US", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                })})
                                                </span>
                                            </div>

                                            <div className="text-gray-400 text-xs mt-1">{action.act_content}</div>
                                            </td>
                                            </tr>
                                            ))
                                        ) : (
                                            <tr>
                                            <td colSpan="2" className="text-center text-gray-500 py-4">No actions found</td>
                                            </tr>
                                        )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                
                                </div>
                              </div>
                           
    
                    
                   
                </div>
            </div>
    );
}

export default Executive_actiontaken;
