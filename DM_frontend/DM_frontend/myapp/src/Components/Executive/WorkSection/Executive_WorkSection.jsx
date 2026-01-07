import { useNavigate } from "react-router-dom";
import { IoBagAddSharp } from "react-icons/io5";
import { IoBagCheck } from "react-icons/io5";
import { GoGraph } from "react-icons/go";
import { FaRegChartBar } from "react-icons/fa";
import { PiClockCountdownFill } from "react-icons/pi";
import Executive_sidebar from "../Executive_sidebar";
import Executive_topbar from "../Executive_topbar";
import Breadcrumb from "../../Team_Lead/Schedule/Common/BreadCrumb";

export default function Executive_WorkSection() {
  const navigate = useNavigate();
  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Executive_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Executive_topbar />

        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/executive_dashboard" },
            { label: "Work Section", path: "/executive_worksection" },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* New Work */}
            <div
              className="bg-[#191c24] w-full max-w-[26rem] h-40 cursor-pointer rounded-sm flex items-center justify-between px-6 hover:opacity-90"
              onClick={() => navigate("/executive_new_work")}
            >
              <div className="flex flex-col justify-center max-w-[240px]">
                <h2 className="text-lg font-bold text-white">New Work</h2>
                <p className="text-sm text-gray-500 mt-2">
                  View all your new assigned works and accept them to start
                </p>
              </div>
              <div>
                <IoBagAddSharp size={50} className="text-red-500" />
              </div>
            </div>

            {/* Ongoing Works */}
            <div
              className="bg-[#191c24] w-full max-w-[26rem] h-40 cursor-pointer rounded-sm flex items-center justify-between px-6 hover:opacity-90"
              onClick={() => navigate("/executive_ongoing_work")}
            >
              <div className="flex flex-col justify-center max-w-[240px]">
                <h2 className="text-lg font-bold text-white">Ongoing Works</h2>
                <p className="text-sm text-gray-500 mt-2">
                  Add daily works and view progress, details of your ongoing works
                </p>
              </div>
              <div>
                <PiClockCountdownFill size={50} className="text-yellow-500" />
              </div>
            </div>

            {/* Completed Works */}
            <div
              className="bg-[#191c24] w-full max-w-[26rem] h-40 cursor-pointer rounded-sm flex items-center justify-between px-6 hover:opacity-90"
              onClick={() => navigate("/executive_completed_work")}
            >
              <div className="flex flex-col justify-center max-w-[240px]">
                <h2 className="text-lg font-bold text-white">Completed Works</h2>
                <p className="text-sm text-gray-500 mt-2">
                  View details and status of your completed works
                </p>
              </div>
              <div>
                <IoBagCheck size={50} className="text-green-500" />
              </div>
            </div>
            
            {/* Weekly Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[26rem] h-40 cursor-pointer rounded-sm flex items-center justify-between px-6 hover:opacity-90"
              onClick={() => navigate("/executive_weekly_progress")}
            >
              <div className="flex flex-col justify-center max-w-[240px]">
                <h2 className="text-lg font-bold text-white">Weekly Progress</h2>
                <p className="text-sm text-gray-500 mt-2">
                  Add your Weekly work progress report and view the details and
                status
                </p>
              </div>
              <div>
                <GoGraph size={50} className="text-purple-500" />
              </div>
            </div>

            {/* Montly Progress */}
            <div
              className="bg-[#191c24] w-full max-w-[26rem] h-40 cursor-pointer rounded-sm flex items-center justify-between px-6 hover:opacity-90"
              onClick={() => navigate("/executive_monthly_progress")}
            >
              <div className="flex flex-col justify-center max-w-[240px]">
                <h2 className="text-lg font-bold text-white">Montly Progress</h2>
                <p className="text-sm text-gray-500 mt-2">
                  Add your Monthly work progress report and view the details and
                status
                </p>
              </div>
              <div>
                <FaRegChartBar size={50} className="text-blue-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
