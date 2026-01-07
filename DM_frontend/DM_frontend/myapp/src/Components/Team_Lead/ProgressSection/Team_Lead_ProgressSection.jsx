import { useNavigate } from "react-router-dom";
import { IoBagCheck } from "react-icons/io5";
import { PiClockCountdownFill } from "react-icons/pi";
import Team_lead_sidebar from "../Team_lead_sidebar";
import Team_lead_topbar from "../Team_lead_topbar";
import Breadcrumb from "../Schedule/Common/BreadCrumb";

export default function Team_Lead_ProgressSection() {
  const navigate = useNavigate();
  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Team_lead_topbar />

        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/team_lead_dashboard" },
            { label: "Progress", path: "/teamlead_progresssection" },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Weekly Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/teamlead_weekly_progress")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">
                  Weekly Progress
                </h2>
                <IoBagCheck size={30} className="text-green-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Analysis of the weekly progress, and achievements pertaining to
                the ongoing projects and activities.
              </p>
            </div>

            {/* Montly Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[22rem] h-40 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:opacity-90"
              onClick={() => navigate("/teamlead_monthly_progress")}
            >
              <div className="flex items-center justify-between w-full">
                <h2 className="text-md font-bold text-white">
                  Monthly Progress
                </h2>
                <PiClockCountdownFill size={30} className="text-yellow-500" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Analysis of the monthly progress, and achievements pertaining to
                the ongoing projects and activities.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
