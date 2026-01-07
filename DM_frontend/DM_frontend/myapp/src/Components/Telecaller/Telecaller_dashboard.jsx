import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { MdGroups, MdOutlineWork } from "react-icons/md";
import { FaUsers, FaTags } from "react-icons/fa";
import Telecaller_sidebar from "./Telecaller_sidebar";
import Telecaller_topbar from "./Telecaller_topbar";

function Telecaller_dashboard() {
  const navigate = useNavigate();
  function handleNavigation(destination) {
    navigate(destination);
  }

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
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {/* Clients */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Clients</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">2</p>
                  <MdGroups size={40} className="text-red-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Count who are doing business with us
                </p>
              </div>

              {/* Works */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Works</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">2</p>
                  <MdOutlineWork size={40} className="text-blue-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Number of work registered with us
                </p>
              </div>

              {/* Employees */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Employees</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white">5</p>
                  <FaUsers size={40} className="text-green-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Employees who are working for us
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Telecaller_dashboard;
