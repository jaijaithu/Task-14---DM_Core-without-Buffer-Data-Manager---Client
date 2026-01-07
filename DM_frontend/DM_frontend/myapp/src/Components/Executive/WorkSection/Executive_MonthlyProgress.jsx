import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../utils/config";
import { FiDownload } from "react-icons/fi";
import { MdClose, MdCheck } from "react-icons/md";
import { FaRegFile } from "react-icons/fa6";
import Executive_sidebar from "../Executive_sidebar";
import Executive_topbar from "../Executive_topbar";
import Breadcrumb from "../../Team_Lead/Schedule/Common/BreadCrumb";
import { useEffect, useState } from "react";
import Executive_WeekMonth_Upload from "./Executive_WeekMonth_Upload";

export default function Executive_MonthlyProgress() {
  const [formData, setFormData] = useState({
    fDate: "",
    toDate: "",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [allMonthlyData, setAllMonthlyData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const fetchMonthlyData = async () => {
    try {
      const progressType = "monthly";
      const userId = localStorage.getItem("user_id");
      const response = await axios.get(
        `${config.baseurl}getweekmonthprogress/${userId}/?type=${progressType}`
      );
      setAllMonthlyData(response.data);
    } catch {
      toast.error("Failed to fetch monthly progress");
    }
  };

  useEffect(() => {
    const { fDate, toDate } = formData;

    if (fDate && toDate) {
      const fromDate = new Date(fDate);
      const toDateVal = new Date(toDate);

      const filtered = allMonthlyData.filter((item) => {
        const itemFrom = new Date(item.from_date);
        const itemTo = new Date(item.to_date);
        return itemFrom >= fromDate && itemTo <= toDateVal;
      });

      setFilteredData(filtered);
    } else {
      setFilteredData(allMonthlyData);
    }
  }, [formData, allMonthlyData]);

  useEffect(() => {
    fetchMonthlyData();
  }, []);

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
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Executive_sidebar />
      </div>

      {/* Main Content */}
      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Executive_topbar />
        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/executive_dashboard" },
            { label: "Work Section", path: "/executive_worksection" },
            {
              label: "Monthly Progress",
              path: "/executive_monthly_progress",
              disabled: true,
            },
          ]}
        />

        <div className="p-4">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
              <h2 className="text-xl font-semibold text-white">
                List Of Monthly Progress
              </h2>
              <button
                onClick={() => setModalOpen(true)}
                className="w-[10rem] flex items-center gap-1 border cursor-pointer border-yellow-500 hover:bg-yellow-400 px-3 py-2 rounded group"
              >
                <FaRegFile className="text-yellow-500 group-hover:text-black" />
                <span className="text-sm text-amber-500 group-hover:text-black">
                  Monthly Upload
                </span>
              </button>
            </div>

            <p className="text-sm text-gray-400 mb-10">
              A list of monthly progress that employees work on for different
              clients
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div>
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
              <div>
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
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="py-2 px-3">No</th>
                    <th className="py-2 px-3">From Date</th>
                    <th className="py-2 px-3">To Date</th>
                    <th className="py-2 px-3">Description</th>
                    <th className="py-2 px-3">Files</th>
                    <th className="py-2 px-3">Progress</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr key={index} className="border-b border-gray-700">
                        <td className="py-2 px-3">{index + 1}</td>
                        <td className="py-2 px-3">{item.from_date}</td>
                        <td className="py-2 px-3">{item.to_date}</td>
                        <td className="py-2 px-3">{item.description}</td>
                        <td className="py-2 px-3">
                          {item.file?.length > 0 ? (
                            item.file.map((fileUrl, idx) => {
                              const filename = fileUrl.split("/").pop();
                              return (
                                <div key={idx} className="mb-1">
                                  <button
                                    onClick={() =>
                                      handleDownload(fileUrl, filename)
                                    }
                                    className="inline-block text-xs text-blue-500 border border-blue-500 px-2 py-1 rounded hover:bg-blue-400 hover:text-black transition"
                                  >
                                    Download File {idx + 1}
                                  </button>
                                </div>
                              );
                            })
                          ) : (
                            <span className="text-blue-500">No files</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <div className="w-full bg-gray-700 rounded h-4 relative overflow-hidden">
                            <div
                              className="bg-green-500 h-full progress-bar-striped"
                              style={{ width: `${item.progress}%` }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                              {item.progress}%
                            </div>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          {item.status === 1 ? (
                            <span className="text-xs flex items-center max-w-[70px] px-2 py-1 rounded border border-green-500 text-green-500">
                              Verified
                            </span>
                          ) : (
                            <span className="text-xs flex items-center max-w-[70px] px-2 py-1 rounded border border-yellow-500 text-yellow-500">
                              Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center text-gray-500 py-4"
                      >
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <Executive_WeekMonth_Upload
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        progressType="monthly"
        onUploadSuccess={fetchMonthlyData}
      />
    </div>
  );
}
