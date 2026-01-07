import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { MdGroups, MdOutlineWork } from "react-icons/md";
import { FaUsers, FaTags } from "react-icons/fa";
import Team_lead_sidebar from "./Team_lead_sidebar";
import Team_lead_topbar from "./Team_lead_topbar";

function Team_lead_dashboard() {
  const navigate = useNavigate();
  function handleNavigation(destination) {
    navigate(destination);
  }

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Team_lead_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Team_lead_topbar />
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {/* Works */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white mb-5">Works</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white flex items-center justify-center">
                    0{" "}
                    <span className="font-bold text-green-600 text-xs ml-2">
                      Work Assigns
                    </span>
                  </p>
                  <MdOutlineWork size={40} className="text-blue-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">% work progress</p>
              </div>

              {/* Clients */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white mb-5">Clients</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white flex items-center justify-center">
                    0{" "}
                    <span className="font-bold text-green-600 text-xs ml-2">
                      Clients
                    </span>
                  </p>
                  <MdGroups size={40} className="text-red-500" />
                </div>
              </div>

              {/* Employees */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white mb-5">Employees</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-2xl font-bold text-white flex items-center justify-center">
                    0{" "}
                    <span className="font-bold text-green-600 text-xs ml-2">
                      Active Employees
                    </span>
                  </p>

                  <FaUsers size={40} className="text-green-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Team_lead_dashboard;
