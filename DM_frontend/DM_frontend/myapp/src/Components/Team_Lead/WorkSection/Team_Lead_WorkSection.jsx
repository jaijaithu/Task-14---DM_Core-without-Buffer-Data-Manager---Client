import React from "react";
import { FaCalendarCheck } from "react-icons/fa6";
import { LuCalendarCheck2, LuCalendarClock } from "react-icons/lu";
import { MdOutlineShowChart } from "react-icons/md";
import Team_lead_topbar from "../Team_lead_topbar";
import Team_lead_sidebar from "../Team_lead_sidebar";
import Breadcrumb from "../../Team_Lead/Schedule/Common/BreadCrumb";
import { useNavigate } from "react-router-dom";

export default function Team_Lead_WorkSection() {
  const navigate = useNavigate();
  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Team_lead_topbar />

        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/team_lead_dashboard" },
            { label: "Work Section", path: "/team_lead_worksection" },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* work allocate */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/tlwork_allocate")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Work Allocate</h2>
                <LuCalendarCheck2 size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Assign tasks or projects to specific individuals
              </p>
            </div>

            {/* Pending Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlpending_work")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Pending Works</h2>
                <LuCalendarClock size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Works that are yet to be require further attention
              </p>
            </div>

            {/* Work Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlwork_progress")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Work Progress</h2>
                <MdOutlineShowChart size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Track and monitor the development of tasks
              </p>
            </div>

            {/* Completed Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlcompleted_works")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Completed Works</h2>
                <FaCalendarCheck size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Access works that have been suv=cessfully finished
              </p>
            </div>

            {/* Individual Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlindividual_work")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Individual Works</h2>
                <FaCalendarCheck size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Access works that have been successfully finished
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
