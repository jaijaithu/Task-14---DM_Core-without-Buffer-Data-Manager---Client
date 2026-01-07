import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../../utils/config";
import { toast } from "react-toastify";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import OngoingTaskDetails from "./OngoingTaskDetails";
import { useNavigate } from "react-router-dom";
import { FaSortUp, FaSortDown, FaTimes } from "react-icons/fa";
import CompletedTaskDetails from "./CompletedTaskDetails";

export default function Team_Lead_OngoingWork() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [ongoingWork, setOngoingWork] = useState([]);
  const [selectedWork, setSelectedWork] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  useEffect(() => {
    const fetchOngoingWork = async () => {
      try {
        const userId = localStorage.getItem("user_id");

        const response = await axios.get(
          `${config.baseurl}getcompletedworks/${userId}/`
        );
        if (response.data) {
          setOngoingWork(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch completed work:", error);
        toast.error("Failed to fetch completed work");
      }
    };

    fetchOngoingWork();
  }, []);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedData = [...ongoingWork].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key] || "";
    const bVal = b[sortConfig.key] || "";
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    return 0;
  });

  const filteredData = sortedData.filter((item) =>
    Object.values(item).some((val) =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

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
            { label: "Completed Work", path: "/tlcompleted_work", disabled: true },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">
              Task Details
            </h2>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search here.."
                className="w-full px-4 py-2 text-white bg-gray-800 rounded-md mb-4 focus:outline-none"
              />
              {searchTerm && (
                <FaTimes
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 top-3 text-white cursor-pointer"
                />
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="py-2 px-3 cursor-pointer">No</th>
                    <th
                      onClick={() => handleSort("task_name")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Task Name{" "}
                        {sortConfig.key === "task_name" ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp size={15} />
                          ) : (
                            <FaSortDown size={15} />
                          )
                        ) : (
                          <FaSortDown size={15} />
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("start_date")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Start Date{" "}
                        {sortConfig.key === "start_date" ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp size={15} />
                          ) : (
                            <FaSortDown size={15} />
                          )
                        ) : (
                          <FaSortDown size={15} />
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("end_date")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        End Date{" "}
                        {sortConfig.key === "end_date" ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp size={15} />
                          ) : (
                            <FaSortDown size={15} />
                          )
                        ) : (
                          <FaSortDown size={15} />
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("accepted_date")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Accepted Date{" "}
                        {sortConfig.key === "accepted_date" ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp size={15} />
                          ) : (
                            <FaSortDown size={15} />
                          )
                        ) : (
                          <FaSortDown size={15} />
                        )}
                      </div>
                    </th>
                    <th className="py-2 px-3">Task Details</th>
                    <th className="py-2 px-3">Daily Work</th>
                    <th className="py-2 px-3">Progress</th>
                    <th className="py-2 px-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, index) => (
                    <tr
                      key={index}
                      className="text-gray-400 border-b border-gray-700"
                    >
                      <td className="py-2 px-3">{index + 1}</td>
                      <td className="py-2 px-3">
                        {item.category ? (
                          <div>
                            <p className="font-medium">{item.task_name}</p>
                            <ul className="list-disc pl-5 text-xs text-gray-300 mt-1">
                              <li>{item.category}</li>
                            </ul>
                          </div>
                        ) : (
                          item.task_name
                        )}
                      </td>
                      <td className="py-2 px-3">{item.start_date}</td>
                      <td className="py-2 px-3">{item.end_date}</td>
                      <td className="py-2 px-3">{item.accepted_date}</td>
                      <td className="py-2 px-3">
                        <button
                          onClick={() => {
                            setSelectedWork(item);
                            setModalOpen(true);
                          }}
                          className="text-sm flex items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                      <td className="py-2 px-3">
                        <button
                          onClick={() =>
                            navigate("/tlcomlptviewdailywork", { state: item })
                          }
                          className="text-sm flex items-center px-2 py-1 cursor-pointer rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                        >
                          View
                        </button>
                      </td>
                      <td className="py-2 px-3">
                        <div className="w-full bg-gray-700 h-4 relative rounded overflow-hidden">
                          <div
                            className="h-full progress-bar-striped bg-green-500 flex items-center justify-center text-white text-xs font-semibold"
                            style={{ width: `${item.progress}%` }}
                          >
                            {item.progress}%
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-3">
                        <button
                          disabled
                          className="px-2 py-1 rounded border border-green-500 text-green-500 opacity-50 cursor-not-allowed"
                        >
                          Completed
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <CompletedTaskDetails
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        work={selectedWork}
      />
    </div>
  );
}
