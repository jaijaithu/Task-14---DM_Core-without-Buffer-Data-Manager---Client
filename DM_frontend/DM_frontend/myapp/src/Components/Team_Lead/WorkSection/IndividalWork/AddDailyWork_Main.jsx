import React, { useState } from "react";
import axios from "axios";
import config from "../../../../utils/config";
import { toast } from "react-toastify";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function AddDailyWork_Main() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedWork =
    location.state?.selectedWork ||
    location.state ||
    JSON.parse(localStorage.getItem("selectedWork"));

  const [leadDetails, setLeadDetails] = useState({
    client_name: "",
    from_date: "",
    due_date: "",
    progress: 0,
    field_names: [],
    source_options: [],
  });

  useEffect(() => {
    if (selectedWork) {
      localStorage.setItem("selectedWork", JSON.stringify(selectedWork));
    }
  }, [selectedWork]);

  useEffect(() => {
    const fetchCategoryLeads = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}getleadfields/${selectedWork.id}/`
        );

        if (response.data) {
          setLeadDetails(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch lead details:", error);
        toast.error("Failed to fetch lead details");
      }
    };
    fetchCategoryLeads();
  }, [selectedWork]);

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Team_lead_topbar />

        <Breadcrumb
          items={[
            { label: "Individual Work", path: "/tlindividual_work" },
            { label: "Ongoing Work", path: "/tlongoing_work" },
            {
              label: "Add Daily Work",
              path: "/tladddailywork_main",
              disabled: true,
            },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">
              Lead Collection - Daily Work
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="py-2 px-3">No</th>
                    <th className="py-2 px-3">Client Name</th>
                    <th className="py-2 px-3">Start Date</th>
                    <th className="py-2 px-3">End Date</th>
                    <th className="py-2 px-3">Progress</th>
                    <th className="py-2 px-3">Required Field</th>
                    <th className="py-2 px-3">Leads</th>
                    <th className="py-2 px-3">Add Daily Work</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <td className="py-2 px-3">1</td>
                    <td className="py-2 px-3">
                      {leadDetails.client_name || "-"}
                    </td>
                    <td className="py-2 px-3">
                      {leadDetails.from_date || "-"}
                    </td>
                    <td className="py-2 px-3">{leadDetails.due_date || "-"}</td>
                    <td className="py-2 px-3">
                      <div className="w-full bg-gray-700 rounded h-4 relative overflow-hidden">
                        <div
                          className="bg-green-500 h-full progress-bar-striped"
                          style={{ width: `${leadDetails.progress || 0}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <ol className="list-decimal pl-5 text-sm text-gray-300 space-y-1">
                        {leadDetails.field_names?.map((field, index) => (
                          <li key={index}>{field}</li>
                        ))}
                      </ol>
                    </td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => {
                          localStorage.setItem(
                            "leadDetails",
                            JSON.stringify(leadDetails)
                          );
                          navigate("/tladd_leads", {
                            state: { leadDetails, selectedWork },
                          });
                        }}
                        className="text-sm flex items-center px-2 py-1 rounded border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white cursor-pointer"
                      >
                        Add Leads
                      </button>
                    </td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() =>
                          navigate("/tladddailywork", { state: selectedWork })
                        }
                        className="text-sm flex items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer"
                      >
                        Add Report
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
