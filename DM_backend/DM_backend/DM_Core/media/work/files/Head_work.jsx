import React from "react";
import { useNavigate } from "react-router-dom";
import { MdGroups, MdOutlineWork, } from "react-icons/md";
import { BsPlus } from "react-icons/bs";
import { FaUsers,FaPlus } from "react-icons/fa";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";

function Head_work() {
  const navigate = useNavigate();

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Head_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Head_topbar />

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Task We Provide */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/work_task")}
            >
              <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Task We Provide</h2>
              <MdGroups size={30} className="text-red-500" />
            </div>
              <p className="text-xs text-gray-500 mt-2">
                List of services or assignments that we offer to our client
              </p>
            </div>

            {/* Register Client */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/register_client")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Register Client</h2>
             
                <FaUsers size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                To add a client or customer to our system or platform
              </p>
            </div>

            {/* Registered Work */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/work_register")}
            >
                <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Registered Work</h2>
            
                <BsPlus size={30} className="text-green-500 " />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Setup a new task, project or place of work within the system
              </p>
            </div>
          </div>
        </div>


        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* work allocate */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/work_allocate")}
            >
              <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Work Allocate</h2>
              <LuCalendarCheck2 size={30} className="text-green-500" />
            </div>
              <p className="text-xs text-gray-500 mt-2">
                Assign tasks or projects to specific individuals or teams
              </p>
            </div>

            

            
          </div>
        </div>



      </div>
    </div>
  );
}

export default Head_work;
