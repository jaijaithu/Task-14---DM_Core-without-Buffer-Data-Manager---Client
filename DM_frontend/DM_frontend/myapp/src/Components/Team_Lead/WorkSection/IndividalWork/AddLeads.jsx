import React, { useRef, useState, useEffect, useCallback } from "react";
import axios from "axios";
import config from "../../../../utils/config";
import {
  FaPlus,
  FaSortUp,
  FaSortDown,
  FaTimes,
  FaAngleLeft,
  FaAngleRight,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";
import AddLeadModal from "./AddLeadModal";
import QuickAction from "./QuickAction";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";

export default function AddLeads() {
  const location = useLocation();
  const { leadDetails, selectedWork } = location.state || {};
  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuick, setModalQuick] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [leadData, setLeadData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const fileInputRef = useRef(null);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchLeads = useCallback(async () => {
    try {
      const user_id = localStorage.getItem("user_id");
      const response = await axios.post(`${config.baseurl}getfilteredleads/`, {
        user_id,
        category: selectedWork?.category || "",
      });
      setLeadData(response.data.leads || []);
    } catch (error) {
      console.error("Failed to fetch lead data", error);
      toast.error("Failed to fetch lead data. Please try again.");
    }
  }, [selectedWork?.category]);

  console.log("lead details", leadData);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortedData = [...leadData].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key]?.toString().toLowerCase() || "";
    const bVal = b[sortConfig.key]?.toString().toLowerCase() || "";
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const filteredData = sortedData.filter((item) =>
    [item.name, item.email, item.contact].some((val) =>
      val?.toLowerCase().includes(searchText.toLowerCase())
    )
  );

  const totalPages = Math.ceil(filteredData.length / entriesPerPage);
  const startEntry = (currentPage - 1) * entriesPerPage + 1;
  const endEntry = Math.min(currentPage * entriesPerPage, filteredData.length);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  const handleEntriesChange = (e) => {
    const value = parseInt(e.target.value, 10);
    setEntriesPerPage(value);
    setCurrentPage(1);
  };

  const handlePageChange = (direction) => {
    if (direction === "prev" && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    } else if (direction === "next" && currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handleUploadClick = () => fileInputRef.current.click();

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      const fixedFields = ["name", "email", "contact", "source"];
      const validData = [];

      jsonData.forEach((row) => {
        if (row.name && row.email && row.contact) {
          const lead = {
            name: row.name || "",
            email: row.email || "",
            contact: row.contact || "",
            source: row.source || "",
            dynamic_fields: [],
          };

          Object.keys(row).forEach((key) => {
            if (!fixedFields.includes(key)) {
              lead.dynamic_fields.push({
                field_name: key,
                field_data: row[key],
              });
            }
          });

          validData.push(lead);
        }
      });

      if (validData.length === 0) {
        toast.error("No valid leads found in the uploaded file.");
        return;
      }

      try {
        await axios.post(`${config.baseurl}uploadleads/`, {
          lead_category: leadData[0]?.lead_category || selectedWork?.category,
          leads: validData,
        });

        toast.success("Leads uploaded successfully");
        fetchLeads();
      } catch (error) {
        console.error("Upload failed", error);
        toast.error("Upload failed. Please try again.");
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleDownload = () => {
    const dynamicFieldSet = new Set();
    leadData.forEach((lead) => {
      lead.dynamic_fields?.forEach((field) => {
        dynamicFieldSet.add(field.field_name);
      });
    });
    const dynamicFields = Array.from(dynamicFieldSet);
    const fixedFields = ["name", "email", "contact", "source"];
    const allFields = [...fixedFields, ...dynamicFields];
    const data = leadData.map((lead) => {
      const row = {
        name: lead.name || "",
        email: lead.email || "",
        contact: lead.contact || "",
        source: lead.source || "",
      };

      dynamicFields.forEach((fieldName) => {
        const fieldObj = lead.dynamic_fields?.find(
          (f) => f.field_name === fieldName
        );
        row[fieldName] = fieldObj?.field_data || "";
      });

      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const file = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(file, `${selectedWork?.client_name || "Leads"}.xlsx`);
  };

  const handleAddLeadSuccess = () => {
    fetchLeads();
    setModalOpen(false);
  };

  const tableHeaders = [
    { key: "date", label: "Collected On" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "contact", label: "Contact" },
    { key: "status", label: "Status" },
    { key: "repeated", label: "Repeated" },
    { key: "action", label: "Quick Action" },
  ];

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
            { label: "Add Daily Work", path: "/tladddailywork_main" },
            { label: "Add Leads", path: "/tladd_leads", disabled: true },
          ]}
        />

        <div className="p-4 sm:p-6">
          <div
            style={{ backgroundColor: "#191c24" }}
            className="rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">
              {selectedWork?.client_name || "Client"} - Lead Management (
              {selectedWork?.category || "Category"} - {leadData.length})
            </h2>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-2 mb-4">
              <button
                onClick={() => setModalOpen(true)}
                className="rounded border border-green-500 text-green-500 hover:bg-green-600 hover:text-white px-4 py-2 text-sm"
              >
                Data Form
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={handleUploadClick}
                className="rounded border border-red-500 text-red-500 hover:bg-red-600 hover:text-white px-4 py-2 text-sm"
              >
                Upload Leads
              </button>
              <button
                onClick={handleDownload}
                className="rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white px-4 py-2 text-sm"
              >
                Download Leads
              </button>
            </div>

            <div className="flex flex-row justify-between items-center mb-4 gap-4 flex-wrap sm:flex-nowrap">
              <div className="text-white">
                <select
                  className="px-4 py-2 text-white bg-gray-800 rounded-md focus:outline-none"
                  value={entriesPerPage}
                  onChange={handleEntriesChange}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value="All">All</option>
                </select>
              </div>
              <div className="relative flex-1 max-w-sm">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search here..."
                  className="w-full px-4 py-2 text-white bg-gray-800 rounded-md pr-10 focus:outline-none"
                />
                {searchText && (
                  <FaTimes
                    onClick={() => setSearchText("")}
                    className="absolute right-3 top-3 text-white cursor-pointer"
                  />
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="py-2 px-3 text-center">
                      <div
                        className="flex items-center gap-1 cursor-pointer justify-center"
                        onClick={() => handleSort("date")}
                      >
                        Collected On{" "}
                        {sortConfig.key === "date" ? (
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

                    <th className="py-2 px-3 text-center">
                      <div
                        className="flex items-center gap-1 cursor-pointer justify-center"
                        onClick={() => handleSort("name")}
                      >
                        Name{" "}
                        {sortConfig.key === "name" ? (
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

                    <th className="py-2 px-3 text-center">
                      <div
                        className="flex items-center gap-1 cursor-pointer justify-center"
                        onClick={() => handleSort("email")}
                      >
                        Email{" "}
                        {sortConfig.key === "email" ? (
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

                    <th className="py-2 px-3 text-center">
                      <div
                        className="flex items-center gap-1 cursor-pointer justify-center"
                        onClick={() => handleSort("contact")}
                      >
                        Contact{" "}
                        {sortConfig.key === "contact" ? (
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

                    <th className="py-2 px-3 text-center">Status</th>
                    <th className="py-2 px-3 text-center">Repeated</th>
                    <th className="py-2 px-3 text-center">Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.length > 0 ? (
                    paginatedData.map((item, index) => (
                      <tr
                        key={index}
                        className="text-gray-400 border-b border-gray-700"
                      >
                        <td className="py-2 px-3 text-center">
                          {item.collected_on_date} |{" "}
                          {item.collected_on_time?.slice(0, 8)}
                        </td>
                        <td className="py-2 px-3 text-center">{item.name}</td>
                        <td className="py-2 px-3 text-center">{item.email}</td>
                        <td className="py-2 px-3 text-center">
                          {item.contact}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="rounded-xl bg-violet-500 px-3 py-1 text-white">
                            {item.status === 0 ? "New" : "Verified"}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="rounded-xl bg-violet-500 px-3 py-1 text-white">
                            {item.repeated === 1 ? "Yes" : "No"}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            onClick={() => {
                              setSelectedLead(item);
                              setModalQuick(true);
                            }}
                            className="text-sm flex items-center justify-center mx-auto px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                          >
                            <FaPlus />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={tableHeaders.length}
                        className="py-4 text-center text-gray-400"
                      >
                        No leads found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {entriesPerPage !== "All" && filteredData.length > 0 && (
              <div className="flex justify-between items-center mt-4 text-white text-sm">
                <span>
                  Showing {startEntry} to {endEntry} of {filteredData.length}{" "}
                  entries
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange("prev")}
                    disabled={currentPage === 1}
                    className={`p-1 ${
                      currentPage === 1
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-gray-700"
                    }`}
                  >
                    <FaAngleLeft size={20} className="text-gray-400" />
                  </button>
                  <span className="rounded px-3 py-1 bg-gray-700">
                    {currentPage}
                  </span>
                  <button
                    onClick={() => handlePageChange("next")}
                    disabled={currentPage === totalPages}
                    className={`p-1 ${
                      currentPage === totalPages
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-gray-700"
                    }`}
                  >
                    <FaAngleRight size={20} className="text-gray-400" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AddLeadModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleAddLeadSuccess}
        fieldNames={leadDetails?.field_names || []}
        clientname={selectedWork?.client_name || ""}
        taskname={selectedWork?.task_name || ""}
        category={selectedWork?.category || ""}
      />

      <QuickAction
        isOpen={modalQuick}
        onClose={() => setModalQuick(false)}
        selectedLead={selectedLead}
      />
    </div>
  );
}
