import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../../utils/config";
import { toast } from "react-toastify";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import { useLocation } from "react-router-dom";
import { FaSortUp, FaSortDown, FaTimes } from "react-icons/fa";
import ViewSocialMedia from "./ViewSocialMedia";

export default function Viewcompleteddailywork() {
  const location = useLocation();
  const [getDailyWork, setDailyWork] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fDate, setFDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [modalOpen, setModalOpen] = useState(false);
  const [selecteddaily, setSelectedDaily] = useState(null);
  const [selectedWork, setSelectedWork] = useState(() => {
    const fromState = location.state?.selectedWork || location.state;
    const fromStorage = localStorage.getItem("selectedWork");
    return fromState || (fromStorage ? JSON.parse(fromStorage) : null);
  });

  useEffect(() => {
    if (selectedWork) {
      localStorage.setItem("selectedWork", JSON.stringify(selectedWork));
    }
  }, [selectedWork]);

  useEffect(() => {
    if (!selectedWork) {
      toast.error("No selected work found.");
      return;
    }

    const fetchDailyWork = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}getdailyworks/${selectedWork.id}/`
        );

        if (response.data) {
          setDailyWork(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch daily work:", error);
        toast.error("Failed to fetch daily work");
      }
    };

    fetchDailyWork();
  }, [selectedWork]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const filteredData = getDailyWork.filter((item) => {
    const matchText =
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const itemDate = new Date(item.collect_date);
    const from = fDate ? new Date(fDate) : null;
    const to = toDate ? new Date(toDate) : null;

    const matchDate = (!from || itemDate >= from) && (!to || itemDate <= to);

    return matchText && matchDate;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key] || "";
    const bVal = b[sortConfig.key] || "";
    return sortConfig.direction === "asc"
      ? aVal.localeCompare(bVal)
      : bVal.localeCompare(aVal);
  });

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
            { label: "Completed Work", path: "/tlcompleted_work" },
            {
              label: "Daily Work",
              path: "/tlcomlptviewdailywork",
              disabled: true,
            },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4 text-gray-500">
              Task Details -{" "}
              <span className="text-white">
                {selectedWork.task_name}
                {selectedWork.category ? ` (${selectedWork.category})` : ""}
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1 text-white">
                  From Date
                </label>
                <input
                  type="date"
                  name="fDate"
                  value={fDate}
                  onChange={(e) => setFDate(e.target.value)}
                  className="w-full bg-gray-800 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-white">
                  To Date
                </label>
                <input
                  type="date"
                  name="toDate"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-gray-800 rounded px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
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
                    <th className="py-2 px-3">No</th>
                    <th
                      onClick={() => handleSort("Date")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Date{" "}
                        {sortConfig.key === "Date" ? (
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
                      onClick={() => handleSort("title")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Title{" "}
                        {sortConfig.key === "title" ? (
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
                      onClick={() => handleSort("description")}
                      className="py-2 px-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-1">
                        Daily Work{" "}
                        {sortConfig.key === "description" ? (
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
                    <th className="py-2 px-3">File</th>
                    <th className="py-2 px-3">Target Achieved</th>
                    <th className="py-2 px-3">View</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedData.length > 0 ? (
                    sortedData.map((task, index) => (
                      <tr
                        key={index}
                        className="text-gray-400 border-b border-gray-700"
                      >
                        <td className="py-2 px-3">{index + 1}</td>
                        <td className="py-2 px-3">
                          {task.collect_date || "-"}
                        </td>
                        <td className="py-2 px-3">{task.title}</td>
                        <td className="py-2 px-3">{task.description || "-"}</td>
                        <td className="py-2 px-3">
                          {task.file ? (
                            <button
                              onClick={() => {
                                const url = `${config.imgurl}${task.file}`;
                                const filename = task.file.split("/").pop();

                                fetch(url)
                                  .then((response) => response.blob())
                                  .then((blob) => {
                                    const blobUrl =
                                      window.URL.createObjectURL(blob);
                                    const a = document.createElement("a");
                                    a.href = blobUrl;
                                    a.download = filename;
                                    a.click();
                                    window.URL.revokeObjectURL(blobUrl);
                                  })
                                  .catch((error) => {
                                    console.error("Download failed:", error);
                                  });
                              }}
                              className="px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-sm cursor-pointer"
                            >
                              Download File
                            </button>
                          ) : (
                            <span className="text-sm text-blue-500">
                              No file
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <p className="px-3 py-1 rounded-md border border-blue-500 text-blue-500 text-center w-fit">
                            {task.achieved_target || 0}
                          </p>
                        </td>
                        <td className="py-2 px-3">
                          <button
                            onClick={() => {
                              setSelectedDaily(task);
                              setModalOpen(true);
                            }}
                            className="text-sm flex items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                        <td className="py-2 px-3">
                          {task.status === "Verified" ? (
                            <div className="text-sm px-2 py-1 rounded border border-green-500 text-green-500 w-fit">
                              Verified
                            </div>
                          ) : (
                            <div className="text-sm px-2 py-1 rounded border border-yellow-500 text-yellow-500 w-fit">
                              Pending
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center text-gray-400 py-4"
                      >
                        No matching daily work found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <ViewSocialMedia isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        work={selecteddaily}/>
    </div>
  );
}
