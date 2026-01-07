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

function HR_actiontaken() {
    const userId = localStorage.getItem('user_id');
    const [actions, setActions] = useState([]);
    
      const fetchActions = async () => {
        try {
          const response = await axios.get(`${config.baseurl}hr_action/`,{
            params: { user_id: userId },
          });
          setActions(response.data);
        } catch (err) {
          console.error("Failed to fetch actions:", err);
          toast.error("Error loading actions", {
            position: 'top-right',
            autoClose: 3000,
          });
        }
      };

      useEffect(() => {
        if (userId) {
          fetchActions();
        }
      }, []);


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
              {/* actions Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Actions Received</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  View actions against to you. 
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold">Actions Received</h4>
                  </div>
                  
                  {actions.length > 0 ? (
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full min-w-max">
                        <thead>
                          <tr className="bg-gray-800 text-white">
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Date
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Reason for action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {actions.map((act, index) => (
                            <tr key={act.id} className="text-gray-300">
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {act.action_date}
                              </td>
                            <td className="py-2 px-2 sm:px-4">
                            <div className=" rounded-lg p-4">
                              <div className="flex items-start gap-4 border-b border-gray-700 pb-3 mb-3">
                                <div className="bg-red-600 p-2 rounded-full">
                                  <i className="mdi mdi-file-document text-white"></i>
                                </div>
                                <div>
                                  <h6 className="font-semibold">
                                    {act.act_head} ({act.employee_name || 'N/A'})
                                  </h6>
                                  <p className="text-gray-400 text-sm mt-1">
                                    {act.act_reason}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <p className="text-sm mt-2">
                                  Action Taken by <span className="font-semibold">{act.from_name || 'N/A'}</span> on ({act.action_date || 'N/A'})
                                </p>
                                <p className="text-gray-400 text-sm mt-2">
                                  {act.act_content}
                                </p>
                              </div>
                            </div>
                            </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">No actions found.</p>
                  )}
                </div>
              
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default HR_actiontaken;
