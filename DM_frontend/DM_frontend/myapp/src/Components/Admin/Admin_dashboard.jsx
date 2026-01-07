import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Admin_sidebar from "./Admin_sidebar";
import Admin_topbar from "./Admin_topbar";
import { useState } from "react";
import { MdGroups } from "react-icons/md";
import { FaUsers, FaTags } from "react-icons/fa";

function Admin_dashboard() {
  const navigate = useNavigate();
  function handleNavigation(destination) {
    navigate(destination);
  }

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Admin_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Admin_topbar />
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {/* Departments */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Departments</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">1</p>
                  <MdGroups size={40} className="text-blue-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Count of all active registered departments
                </p>
              </div>

              {/* Employees */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Employees</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">5</p>
                  <FaUsers size={40} className="text-red-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Count of all active registered employees
                </p>
              </div>

              {/* Clients */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Clients</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">2</p>
                  <MdGroups size={40} className="text-green-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Count of all active registered clients
                </p>
              </div>

              {/* Data Bank */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Data Bank</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">0</p>
                  <FaTags size={40} className="text-yellow-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Count of all leads collected by executives
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Admin_dashboard;
