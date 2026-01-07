import React from "react";
import { useNavigate } from "react-router-dom";
import { MdGroups, MdOutlineWork, MdOutlineShowChart, MdCalendarMonth } from "react-icons/md";
import { BsPlus } from "react-icons/bs";
import { FaUsers,FaPlus } from "react-icons/fa";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { LuCalendarCheck2, LuCalendarClock } from "react-icons/lu";
import { GrCompliance } from "react-icons/gr";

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

            {/* Pending Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/pending_work")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Pending Works</h2>
             
                <LuCalendarClock size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Works that are yet to be require further attention within the application
              </p>
            </div>
            {/* Work Progress */}

            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/work_progress")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Work Progress</h2>
             
                <MdOutlineShowChart  size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Track and monitor the ongoing status and development of tasks or works
              </p>
            </div>
            {/* Weekly Progress */}

            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/head_weekly_progress")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Weekly Progress</h2>
             
                <MdOutlineShowChart size={30} className="text-blue-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Track and monitor the ongoing status and development of tasks or works
              </p>
            </div>

            {/* Montly Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/head_monthly_progress")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Montly Progress</h2>
             
                <MdCalendarMonth size={30} className="text-white" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Track and monitor the ongoing status and development of tasks or works
              </p>
            </div>

            {/* Completed Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("..")}
            >
               <div className="flex items-center justify-between w-full">
              <h2 className="text-md font-bold text-white">Completed Works</h2>
             
                <GrCompliance size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Access tasks, works that have been successfully finished
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Head_work;
