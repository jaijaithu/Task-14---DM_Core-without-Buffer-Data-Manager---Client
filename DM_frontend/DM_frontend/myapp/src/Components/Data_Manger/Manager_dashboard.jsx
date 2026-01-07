import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Manager_topbar from "./Manager_topbar";
import Manager_sidebar from "./Manager_sidebar";
import { BsDatabaseAdd } from "react-icons/bs";
import { MdLeaderboard, MdOutlineNotificationsActive } from "react-icons/md";
import { RiChatFollowUpFill } from "react-icons/ri";
import { BiSolidReport } from "react-icons/bi";
import { FaUserFriends, FaCalendarCheck } from "react-icons/fa";
import { IoTrashBinSharp } from "react-icons/io5";

function Manager_dashboard() {
  const navigate = useNavigate();
  function handleNavigation(destination) {
    navigate(destination);
  }

  return (
    <>
      <div className="flex ">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Manager_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Manager_topbar />
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Data Bank */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_data_bank")}>
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Data Bank</p>
                  <div className="bg-gray-300 p-2 rounded-lg ">
                    <BsDatabaseAdd className="text-gray-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data Bank providing you with real-time insights and seamless
                  information retreival
                </p>
              </div>

              {/* Allocation Leads */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_allocation_leads")}>
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">
                    Allocation Leads
                  </p>
                  <div className="bg-blue-300 p-2 rounded-lg ">
                    <MdLeaderboard className="text-blue-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data Bank providing you with real-time insights and seamless
                  information retreival
                </p>
              </div>

              {/* Follow Up */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_follow_up")}>
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Follow Up</p>
                  <div className="bg-yellow-300 p-2 rounded-lg ">
                    <RiChatFollowUpFill className="text-yellow-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data Bank providing you with real-time insights and seamless
                  information retreival
                </p>
              </div>

              {/* Reports */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_reports")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Reports</p>
                  <div className="bg-violet-300 p-2 rounded-lg ">
                    <BiSolidReport className="text-violet-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Reports providing the datas of allocated, joined and waste
                  lead counts
                </p>
              </div>

              {/* Notification */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_notifications")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Notifications</p>
                  <div className="bg-green-300 p-2 rounded-lg ">
                    <MdOutlineNotificationsActive className="text-green-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Stay informed with timely updates and notification on new
                  leads, facilitating efficient follow-up processes
                </p>
              </div>

              {/* Employees */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_employees")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Employees</p>
                  <div className="bg-gray-300 p-2 rounded-lg ">
                    <FaUserFriends className="text-gray-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Track and manage allocated lead data of different client to
                  employees
                </p>
              </div>

              {/* Clients */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_clients")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Clients</p>
                  <div className="bg-blue-300 p-2 rounded-lg ">
                    <FaUserFriends className="text-blue-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data Bank providing you with real-time insights and seamless
                  information retreival
                </p>
              </div>

              {/* Platform Management */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/data_manager_platform_management")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">
                    Platform Management
                  </p>
                  <div className="bg-green-300 p-2 rounded-lg ">
                    <FaCalendarCheck className="text-green-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data management strategy, involving the oversight and
                  maintenance
                </p>
              </div>

              {/* Wasted Datas */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
                onClick={() => navigate("/wasted_data_mgnt")}
              >
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Wasted Datas</p>
                  <div className="bg-red-300 p-2 rounded-lg ">
                    <IoTrashBinSharp className="text-red-600 w-5 h-5" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Track and manage wasted data with the different strategies
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Manager_dashboard;
