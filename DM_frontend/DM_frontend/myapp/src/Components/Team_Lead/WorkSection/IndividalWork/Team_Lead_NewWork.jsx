import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../../utils/config";
import { toast } from "react-toastify";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import NewWorkModal from "./NewWorkModal";
import { FaSortUp, FaSortDown, FaTimes } from "react-icons/fa";

export default function Team_Lead_NewWork() {
  const [modalOpen, setModalOpen] = useState(false);
  const [assignedWork, setAssignedWork] = useState([]);
  const [selectedWork, setSelectedWork] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  useEffect(() => {
    const fetchWorkAssigned = async () => {
      try {
        const userId = localStorage.getItem("user_id");

        const response = await axios.get(
          `${config.baseurl}getworkassigned/${userId}/`
        );
        if (response.data) {
          setAssignedWork(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch assigned work:", error);
        toast.error("Failed to fetch work");
      }
    };

    fetchWorkAssigned();
  }, []);

  const handleAccept = async (id) => {
    try {
      await axios.patch(`${config.baseurl}acceptwork/${id}/`, {
        status: 1,
      });
      toast.success("Task accepted!");
      setAssignedWork((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 1 } : item))
      );
    } catch {
      toast.error("Failed to accept task");
    }
  };

  const filteredWork = assignedWork.filter((item, index) => {
    const term = searchTerm.toLowerCase();

    return (
      (item.task_name && item.task_name.toLowerCase().includes(term)) ||
      (item.category && item.category.toLowerCase().includes(term)) ||
      (item.start_date && item.start_date.toLowerCase().includes(term)) ||
      (item.end_date && item.end_date.toLowerCase().includes(term)) ||
      (item.allocated_date &&
        item.allocated_date.toLowerCase().includes(term)) ||
      String(index + 1).includes(term)
    );
  });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedWork = [...filteredWork].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const valA = a[sortConfig.key] ?? "";
    const valB = b[sortConfig.key] ?? "";

    if (sortConfig.direction === "asc") {
      return valA.toString().localeCompare(valB.toString());
    } else {
      return valB.toString().localeCompare(valA.toString());
    }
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
            { label: "New Work", path: "/tlnew_work" },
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
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search here.."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 text-white bg-gray-800 rounded-md focus:outline-none"
              />
              {searchTerm && (
                <FaTimes
                  className="absolute top-3 right-4 text-white cursor-pointer"
                  onClick={() => setSearchTerm("")}
                />
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="py-2 px-3 cursor-pointer">No</th>
                    <th
                      className="py-2 px-3 cursor-pointer"
                      onClick={() => handleSort("task_name")}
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
                      className="py-2 px-3 cursor-pointer"
                      onClick={() => handleSort("start_date")}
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
                      className="py-2 px-3 cursor-pointer"
                      onClick={() => handleSort("end_date")}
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
                      className="py-2 px-3 cursor-pointer"
                      onClick={() => handleSort("allocated_date")}
                    >
                      <div className="flex items-center gap-1">
                        Allocated Date{" "}
                        {sortConfig.key === "allocated_date" ? (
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
                    <th className="py-2 px-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedWork.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center text-gray-400 py-4"
                      >
                        No tasks found.
                      </td>
                    </tr>
                  ) : (
                    sortedWork.map((item, index) => (
                      <tr
                        key={item.id}
                        className="text-gray-400 border-b border-gray-700"
                      >
                        <td className="py-2 px-3">{index + 1}</td>
                        <td className="py-2 px-3">
                          <div>{item.task_name}</div>
                          {item.category && (
                            <ul className="list-disc pl-5 text-xs text-gray-300 mt-1">
                              <li>{item.category}</li>
                            </ul>
                          )}
                        </td>
                        <td className="py-2 px-3">{item.start_date || "-"}</td>
                        <td className="py-2 px-3">{item.end_date || "-"}</td>
                        <td className="py-2 px-3">
                          {item.allocated_date || "-"}
                        </td>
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
                          {item.status === 0 ? (
                            <button
                              onClick={() => handleAccept(item.id)}
                              className="text-sm flex items-center px-2 py-1 rounded border border-green-500 text-green-500 hover:bg-green-500 hover:text-white cursor-pointer"
                            >
                              Accept
                            </button>
                          ) : (
                            <span className="text-green-400 text-sm cursor-not-allowed select-none">
                              Accepted
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <NewWorkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        work={selectedWork}
      />
    </div>
  );
}
