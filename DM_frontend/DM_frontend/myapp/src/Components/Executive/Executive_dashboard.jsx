import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { MdGroups, MdOutlineWork } from "react-icons/md";
import { FaUsers, FaTags, FaClipboardList } from "react-icons/fa";
import { BiSolidMessageAltError } from "react-icons/bi";
import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";

function Executive_dashboard() {
  const navigate = useNavigate();
  function handleNavigation(destination) {
    navigate(destination);
  }

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Executive_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Executive_topbar />
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {/* Works */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Works</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-xs font-bold text-green-500">This Month</p>
                  <MdOutlineWork size={40} className="text-green-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">Total Works</p>
              </div>

              {/* Leave */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Leave</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-xs font-bold text-blue-500">This Month</p>
                  <FaClipboardList size={40} className="text-blue-500" />
                </div>
                <p className="text-xs text-gray-500 mt-2">Total Leave</p>
              </div>

              {/* Complaints */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-72 h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <h2 className="text-md font-bold text-white">Complaints</h2>
                <div className="flex items-center justify-between w-full">
                  <p className="text-xs font-bold text-orange-500">
                    This Month
                  </p>
                  <BiSolidMessageAltError
                    size={40}
                    className="text-orange-500"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Total Complaints</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Executive_dashboard;
