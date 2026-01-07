import React from "react";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import { useNavigate } from "react-router-dom";
import { FaCalendarCheck } from "react-icons/fa6";
import { LuCalendarCheck2, LuCalendarClock } from "react-icons/lu";

export default function Team_Lead_IndividualWork() {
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
            { label: "Work", path: "/team_lead_worksection" },
            { label: "Work Section", path: "/tlindividual_work" },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* New Work */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto"
              onClick={() => navigate("/tlnew_work")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">New Work</h2>
                <LuCalendarCheck2 size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Assign tasks or projects to specific individuals
              </p>
            </div>

            {/* Ongoing Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlongoing_work")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Ongoing Works</h2>
                <LuCalendarClock size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Works that are yet to be require further attention
              </p>
            </div>

            {/* Completed Works */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/tlcompleted_work")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">Completed Works</h2>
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
