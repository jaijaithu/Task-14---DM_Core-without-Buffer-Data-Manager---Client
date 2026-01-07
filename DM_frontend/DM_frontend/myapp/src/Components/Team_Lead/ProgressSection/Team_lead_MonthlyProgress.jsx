import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../utils/config";
import { toast } from "react-toastify";
import { FaRegFile } from "react-icons/fa6";
import { FiDownload } from "react-icons/fi";
import { MdClose, MdOutlineCheck } from "react-icons/md";
import Team_lead_sidebar from "../Team_lead_sidebar";
import Team_lead_topbar from "../Team_lead_topbar";
import Breadcrumb from "../Schedule/Common/BreadCrumb";
import ProgressModal from "./ProgressModal";
import Team_Lead_WeekMonth_Upload from "./Team_Lead_WeekMonth_Upload";

export default function Team_lead_MonthlyProgress() {
  const [employees, setEmployees] = useState([]);
  const [allMonthlyData, setAllMonthlyData] = useState([]);
  const [filteredMonthlyData, setFilteredMonthlyData] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState(null);
  const [selectedDates, setSelectedDates] = useState({
    from_date: "",
    to_date: "",
  });
  const [newProgress, setNewProgress] = useState(0);
  const [formData, setFormData] = useState({
    emp_id: "",
    fDate: "",
    toDate: "",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const userId = localStorage.getItem("user_id");

        const response = await axios.get(
          `${config.baseurl}getemployeelist/${userId}/`
        );

        if (response.data) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch employees:", error);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      fetchMonthlyData();
    }
  }, [employees]);

  const fetchMonthlyData = async () => {
    try {
      const progressType = "monthly";
      const empIDs = employees.map((emp) => emp.id);
      const response = await axios.post(
        `${config.baseurl}get_executive_progress_reports/`,
        {
          emp_ids: empIDs,
          progressType: progressType,
        }
      );
      setAllMonthlyData(response.data);
      setFilteredMonthlyData(response.data);
    } catch (error) {
      console.error("Failed to fetch monthly progress:", error);
      toast.error("Failed to fetch monthly progress");
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmitform = (e) => {
    e.preventDefault();
    const { emp_id, fDate, toDate } = formData;

    if (!emp_id) {
      toast.warn("Please select an employee");
      return;
    }

    const selectedEmp = employees.find((emp) => emp.id === parseInt(emp_id));
    const empName = selectedEmp ? selectedEmp.emp_name : "";

    const filtered = allMonthlyData.filter((entry) => {
      const matchesEmployee = entry.employee__emp_name === empName;
      const fromDateMatch =
        !fDate || new Date(entry.from_date) >= new Date(fDate);
      const toDateMatch =
        !toDate || new Date(entry.to_date) <= new Date(toDate);

      return matchesEmployee && fromDateMatch && toDateMatch;
    });

    setFilteredMonthlyData(filtered);
  };

  const handleDownload = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();

      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      a.click();

      // Clean up
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Team_lead_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Team_lead_topbar />
        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/team_lead_dashboard" },
            { label: "Progress", path: "/teamlead_progresssection" },
            {
              label: "Monthly Progress",
              path: "/teamlead_monthly_progress",
              disabled: true,
            },
          ]}
        />

        <div className="p-4">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-1">
              List Of Monthly Progress
            </h2>

            <p className="text-sm text-gray-400 my-6">
              A list of monthly progress that employees work on for different
              clients
            </p>

            <button
              onClick={() => setModalOpen(true)}
              className="mb-6 w-[10rem] flex items-center gap-1 border cursor-pointer border-yellow-500 hover:bg-yellow-400 px-3 py-2 rounded group"
            >
              <FaRegFile className="text-yellow-500 group-hover:text-black" />
              <span className="text-sm text-amber-500 group-hover:text-black">
                Monthly Upload
              </span>
            </button>

            <form
              onSubmit={handleSubmitform}
              className="w-full flex justify-center px-4"
            >
              <div className="w-full max-w-5xl flex flex-wrap gap-4">
                <div className="w-full md:w-2/5">
                  <label className="block text-sm font-medium mb-1">
                    Select Employee
                  </label>
                  <select
                    name="emp_id"
                    className="w-full p-2 rounded-md bg-gray-800 text-white focus:outline-none text-sm"
                    onChange={handleChange}
                    value={formData.emp_id}
                  >
                    <option value="">----select employee----</option>
                    {employees?.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.emp_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-full md:w-[20%]">
                  <label className="block text-sm font-medium mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    name="fDate"
                    className="w-full bg-gray-800 rounded px-3 py-2 text-sm text-white"
                    onChange={handleChange}
                    value={formData.fDate}
                  />
                </div>
                <div className="w-full md:w-[20%]">
                  <label className="block text-sm font-medium mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    name="toDate"
                    className="w-full bg-gray-800 rounded px-3 py-2 text-sm text-white"
                    onChange={handleChange}
                    value={formData.toDate}
                  />
                </div>
                <div className="w-full md:w-[10%] flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer text-sm"
                  >
                    <i className="mdi mdi-magnify text-sm" />
                  </button>
                </div>
              </div>
            </form>

            <div className="overflow-x-auto mt-6 flex flex-col gap-4">
              {filteredMonthlyData?.length > 0 ? (
                filteredMonthlyData.map((entry, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border border-blue-500 rounded-md p-4 w-full min-w-[1000px] bg-[#191c24] text-white"
                  >
                    <div className="w-[45%] pl-6">
                      <p className="text-sm font-semibold flex items-center gap-1">
                        <FaRegFile />
                        <span className="italic">
                          {entry.employee__emp_name}
                        </span>
                      </p>
                      <p className="text-xs text-gray-300">
                        {new Date(entry.from_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}{" "}
                        to{" "}
                        {new Date(entry.to_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 italic">
                        {entry.description || "No description"}
                      </p>
                    </div>
                    <div className="w-[50%] flex items-center gap-25 pl-8">
                      <button className="flex flex-col items-center gap-2">
                        <div className="w-32 h-3 bg-gray-700 relative overflow-hidden">
                          <div
                            className={`h-full ${
                              entry.progress < 10
                                ? "bg-red-500"
                                : entry.progress < 80
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            } progress-bar-striped`}
                            style={{ width: `${entry.progress}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-xs text-white font-semibold">
                            {entry.progress}%
                          </span>
                        </div>
                      </button>

                      <div className="flex flex-col items-center justify-center gap-2 min-w-[32px]">
                        {entry.file && entry.file.length > 0 ? (
                          entry.file.map((filePath, index) => {
                            const fullUrl = `${config.baseurl}/media/${filePath}`;
                            const fileName = filePath.split("/").pop();

                            return (
                              <button
                                key={index}
                                onClick={() =>
                                  handleDownload(fullUrl, fileName)
                                }
                                className="text-blue-400 hover:text-blue-300 text-lg"
                              >
                                <FiDownload />
                              </button>
                            );
                          })
                        ) : (
                          <div className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex flex-col items-center gap-2 min-w-[90px]">
                        {entry.status === 1 ? (
                          <button className="text-xs flex items-center gap-1 px-2 py-1 rounded border border-green-500 text-green-500 hover:bg-green-400 hover:text-white whitespace-nowrap">
                            <MdOutlineCheck size={14} />
                            Verified
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              const matchedEmp = employees.find(
                                (emp) =>
                                  emp.emp_name === entry.employee__emp_name
                              );
                              if (matchedEmp) {
                                setSelectedEmpId(matchedEmp.id);
                              }
                              setSelectedDates({
                                from_date: entry.from_date,
                                to_date: entry.to_date,
                              });
                              setProgress(entry.progress || 0);
                              setNewProgress(entry.progress || 0);
                              setIsModalOpen(true);
                            }}
                            className="text-xs flex items-center gap-1 px-2 py-1 rounded border border-red-500 text-red-500 hover:bg-red-400 hover:text-white whitespace-nowrap"
                          >
                            <MdClose size={14} />
                            Verify
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 mt-4">
                  No progress entries found.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <Team_Lead_WeekMonth_Upload
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        progressType="monthly"
      />
      <ProgressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        progress={progress}
        newprogress={newProgress}
        setNewProgress={setNewProgress}
        empId={selectedEmpId}
        dateRange={selectedDates}
        fetchMonthlyData={fetchMonthlyData}
      />
    </div>
  );
}
