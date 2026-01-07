import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../utils/config";
import { FiDownload } from "react-icons/fi";
import { MdClose, MdCheck } from "react-icons/md";
import { FaRegFile } from "react-icons/fa6";
import Head_sidebar from "../Head_sidebar";
import Head_topbar from "../Head_topbar";
import Breadcrumb from "../../Team_Lead/Schedule/Common/BreadCrumb";
import { useEffect, useState } from "react";
import ProgressModal from "./ProgressModal";

export default function Head_MonthlyProgress() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    emp_id: "",
    fDate: "",
    toDate: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("edit");
  const [selectedEmpId, setSelectedEmpId] = useState(null);
  const [selectedDates, setSelectedDates] = useState({
    from_date: "",
    to_date: "",
  });
  const [newProgress, setNewProgress] = useState(0);
  const [progress, setProgress] = useState(0);
  const [allMonthlyData, setAllMonthlyData] = useState([]);
  const [filteredMonthlyData, setFilteredMonthlyData] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const userId = localStorage.getItem("user_id");
        const response = await axios.get(
          `${config.baseurl}get_department_staff/${userId}/`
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

  const fetchMonthlyData = async () => {
    try {
      const progressType = "monthly";
      const headId = localStorage.getItem("user_id");

      const response = await axios.post(
        `${config.baseurl}get_department_employees/`,
        {
          head_id: headId,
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

  useEffect(() => {
    if (employees.length > 0) {
      fetchMonthlyData();
    }
  }, [employees]);

  const handleSubmit = (e) => {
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

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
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
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Head_sidebar />
      </div>

      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Head_topbar />
        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/digital_marketing_head_dashboard" },
            { label: "Monthly Progress", path: "/head_monthly_progress" },
          ]}
        />

        <div className="p-4">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="bg-white shadow rounded-lg p-6"
          >
            {/* Title */}
            <div className="flex flex-col justify-between items-start mb-4">
              <h2 className="text-xl font-semibold text-white">
                List Of Monthly Progress
              </h2>
              <p className="pt-5 pb-6 text-sm text-gray-500">
                A list of monthly progress that employees work on for different
                clients
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="col-span-2">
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

                <div className="col-span-2 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      From Date
                    </label>
                    <input
                      type="date"
                      name="fDate"
                      className="w-full bg-gray-800 rounded px-3 py-2 text-sm"
                      onChange={handleChange}
                      value={formData.fDate}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      To Date
                    </label>
                    <input
                      type="date"
                      name="toDate"
                      className="w-full bg-gray-800 rounded px-3 py-2 text-sm"
                      onChange={handleChange}
                      value={formData.toDate}
                    />
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer text-sm"
                  >
                    <i className="mdi mdi-magnify text-sm" />
                  </button>
                </div>
              </div>
            </form>

            <div className="overflow-x-auto mt-6 flex flex-col gap-4">
              {filteredMonthlyData.length > 0 ? (
                filteredMonthlyData.map((report, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border border-blue-500 rounded-md min-w-[1000px] p-4 w-full bg-[#191c24] text-white mb-4"
                  >
                    <div className="w-[45%] pl-6">
                      <p className="text-sm font-semibold flex items-center gap-1">
                        <FaRegFile />{" "}
                        <span className="text-sm italic">
                          {report.employee__emp_name}
                        </span>
                      </p>
                      <p className="text-xs text-gray-300">
                        {new Date(report.from_date).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}{" "}
                        to{" "}
                        {new Date(report.to_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>

                      <p className="text-xs text-gray-400 mt-1 italic">
                        {report.description || "No description"}
                      </p>
                    </div>
                    <div className="w-[50%] flex items-center gap-25 pl-8">
                      <div
                        className="flex flex-col items-center gap-2 cursor-pointer"
                        onClick={() => {
                          const matchedEmp = employees.find(
                            (emp) => emp.emp_name === report.employee__emp_name
                          );
                          if (matchedEmp) {
                            setSelectedEmpId(matchedEmp.id);
                          }
                          setSelectedDates({
                            from_date: report.from_date,
                            to_date: report.to_date,
                          });
                          setProgress(report.progress || 0);
                          setNewProgress(report.progress || 0);
                          setModalMode("edit");
                          setIsModalOpen(true);
                        }}
                      >
                        <p className="text-sm font-bold text-gray-300">
                          Progress
                        </p>
                        <div className="w-32 h-3 bg-gray-700">
                          <div
                            className="h-full progress-bar-striped bg-green-500"
                            style={{ width: `${report.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-sm font-bold text-gray-300">Files</p>
                        {report.file && report.file.length > 0 ? (
                          report.file.map((filePath, index) => {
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
                        <p className="text-sm font-bold text-gray-300">
                          Status
                        </p>
                        {report.status === 1 ? (
                          <button className="text-xs flex items-center gap-1 px-2 py-0.5 rounded border border-green-500 text-green-500 hover:bg-green-500 hover:text-white">
                            <MdCheck size={14} /> Verified
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              const matchedEmp = employees.find(
                                (emp) =>
                                  emp.emp_name === report.employee__emp_name
                              );
                              if (matchedEmp) {
                                setSelectedEmpId(matchedEmp.id);
                              }
                              setSelectedDates({
                                from_date: report.from_date,
                                to_date: report.to_date,
                              });
                              setProgress(report.progress || 0);
                              setNewProgress(report.progress || 0);
                              setModalMode("verify");
                              setIsModalOpen(true);
                            }}
                            className="text-xs flex items-center gap-1 px-2 py-0.5 rounded border border-red-500 text-red-500 hover:bg-red-500 hover:text-white whitespace-nowrap"
                          >
                            <MdClose size={14} /> Unverified
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 py-4">
                  No weekly reports found.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <ProgressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        progress={progress}
        setProgress={setProgress}
        newprogress={newProgress}
        setNewProgress={setNewProgress}
        empId={selectedEmpId}
        dateRange={selectedDates}
        fetchData={fetchMonthlyData}
      />
    </div>
  );
}
