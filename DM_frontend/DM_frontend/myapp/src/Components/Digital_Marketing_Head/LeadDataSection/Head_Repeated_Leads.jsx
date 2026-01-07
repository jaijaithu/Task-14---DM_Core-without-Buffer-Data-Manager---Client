import React, { useEffect, useState } from "react";
import Head_sidebar from "../Head_sidebar";
import Head_topbar from "../Head_topbar";
import Breadcrumb from "../../Team_Lead/Schedule/Common/BreadCrumb";
import {
  FaCheckCircle,
  FaEnvelope,
  FaFileAlt,
  FaFileExcel,
  FaFilePdf,
  FaPhoneAlt,
  FaPrint,
  FaSearch,
  FaShare,
  FaSortDown,
  FaSortUp,
  FaWhatsapp,
} from "react-icons/fa";
import axios from "axios";
import config from "../../../utils/config";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import RepeatedLeadDetails from "./RepeatedLeadDetails";
import autoTable from "jspdf-autotable";
import * as XLSX from 'xlsx'

export default function Head_Repeated_Leads() {
  const userId = localStorage.getItem("user_id");
  const [search, setSearch] = useState('');
  const [action, setAction] = useState("");
  const [repeatedLeads, setRepeatedLeads] = useState([]);
  const [allRepeat, setAllRepeat] = useState([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  const [clientList, setClientList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [employeeList, setEmployeeList] = useState([]);
  const [telecallerList, setTelecallerList] = useState([]);

  const [employeeFilter, setEmployeeFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [empStartDate, setEmpStartDate] = useState("");
  const [empEndDate, setEmpEndDate] = useState("");
  const [teleStartDate, setTeleStartDate] = useState("");
  const [teleEndDate, setTeleEndDate] = useState("");
  const [telecallerFilter, setTelecallerFilter] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedLead, setSelectedLead] = useState('')
  const [openModal, setOpenModal] = useState(false)

  const [shareOpen, setShareOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailIds, setEmailIds] = useState("");
  const [description, setDescription] = useState("");
  

  // Fetch repeated leads
  useEffect(() => {
const fetchRepeatedLeads = async () => {
  try {
    const res = await axios.get(`${config.baseurl}get_all_leads/`);
    if (res.status === 200) {
      const resData = Array.isArray(res.data) ? res.data : res.data.data;
      console.log('API data:', resData); // <--- check the API response
      const repeated = resData.filter(item => String(item.repeated_status) === "1");
      console.log('Repeated leads:', repeated);
      setRepeatedLeads(repeated);
      setAllRepeat(repeated);
    }
  } catch (error) {
    console.error("Failed to fetch data", error);
    toast.error("Failed to fetch repeated leads");
  }
};
    fetchRepeatedLeads();
  }, []);
  console.log('RepeatedLeads',repeatedLeads)

  // Fetch clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await axios.get(`${config.baseurl}/get_clients/`, {
          params: { user_id: userId },
        });
        if (res.status === 200) setClientList(res.data.data);
      } catch (error) {
        toast.error("Failed to fetch clients");
      }
    };
    if (userId) fetchClients();
  }, [userId]);

  // Fetch categories based on client
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (clientFilter) {
          const res = await axios.get(
            `${config.baseurl}/get_lead_category/?client_id=${clientFilter}`
          );
          setCategoryList(res.data.data);
        } else setCategoryList([]);
      } catch (error) {
        toast.error("Failed to fetch categories");
      }
    };
    fetchCategories();
  }, [clientFilter]);

  // Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${config.baseurl}/get_all_employees/`, {
          params: { user_id: userId },
        });
        if (res.status === 200) setEmployeeList(res.data.data);
      } catch (error) {
        toast.error("Failed to fetch employees");
      }
    };
    if (userId) fetchEmployees();
  }, [userId]);

  // Fetch telecallers
  // useEffect(() => {
  //   const fetchTelecallers = async () => {
  //     try {
  //       const res = await axios.get(
  //         `${config.baseurl}get_all_hr_executives/?user_id=${userId}`
  //       );
  //       if (res.status === 200) setTelecallerList(res.data.data);
  //     } catch (error) {
  //       toast.error("Failed to fetch telecallers");
  //     }
  //   };
  //   if (userId) fetchTelecallers();
  // }, [userId]);

  const handleFilter = () => {
    let filtered = [...allRepeat];
    console.log('Initial Count:', filtered.length, filtered)

    // Client Filter
    console.log('Client Filter', clientFilter)
    if (clientFilter){
      filtered = filtered.filter((client)  =>
         String(client.client_id) === String(clientFilter)
      );
      console.log('After Client Filter:', filtered.length, filtered)
    }

    console.log('Category Filter', categoryFilter)
    if (categoryFilter){
      filtered = filtered.filter(
        (ctgy) => String(ctgy.lead_category) === String(categoryFilter)
      );
    console.log('After Category Filter:', filtered.length,filtered)
    }

    // Employee Filter
    console.log('employee filter', employeeFilter)
    if (employeeFilter) {
      filtered = filtered.filter(
        (e) => String(e.collected_by_name) === String(employeeFilter)
      );
      console.log('After employee filter:', filtered.length,filtered)

    }

    // Start Date
    console.log('startDate filter:', empStartDate)
    if (empStartDate) {
      filtered = filtered.filter(
        (e) => new Date(e.added_date) >= new Date(empStartDate)
      );
      console.log('After start date filter:', filtered.length,filtered)
    }

    // endDate
    console.log('endDate Filter:', empEndDate)
    if (empEndDate) {
      filtered = filtered.filter(
        (e) => new Date(e.added_date) <= new Date(empEndDate)
      );
      console.log('After End Date filter:', filtered.length,filtered)
    }

    setRepeatedLeads(filtered);
    setCurrentPage(1);
  };

  const toggleSelectLead = (id) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const selectable = filteredData.map(item => item.id).filter(Boolean)
    setSelectedLeadIds(prev => prev.length === selectable.length ? [] : selectable)
  }

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const sortedData = [...repeatedLeads].sort((a,b) => {
    if(!sortConfig.key) return 0

    let aValue = ''
    let bValue = ''

    switch (sortConfig.key) {
      case 'transfer_date':
        aValue = a.transfer_date || ''
        bValue = b.transfer_date || ''
        break
      case 'name':
        aValue = a.name || ''
        bValue = b.name || ''
        break
      case 'email':
        aValue = a.email || ''
        bValue = b.email || ''
        break
      case 'contact':
        aValue = a.contact || ''
        bValue = b.contact || ''
        break
      default:
        aValue = a[sortConfig.key] || ''
        bValue = b[sortConfig.key] || ''
    }
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
  })

  const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase()
    return (
      (item.transfer_date || '').toLowerCase().includes(searchLower) ||
      (item.assign_date || '').toLowerCase().includes(searchLower) ||
      (item.name || '').toLowerCase().includes(searchLower) ||
      (item.email || '').toLowerCase().includes(searchLower) ||
      (item.contact || '').toLowerCase().includes(searchLower) ||
      (item.client_name || '').toLowerCase().includes(searchLower) ||
      (item.lead_category_name || '').toLowerCase().includes(searchLower)
    )
  })

  const startIndex = (currentPage - 1) * itemsPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemsPerPage)
  const totalPage = Math.ceil(filteredData.length / itemsPerPage)

  const handleAction = async () => {
    if (!action) {
        toast.warning("Please select an action");
        return;
    }

    if (selectedLeadIds.length === 0) {
        toast.warning("Please select at least one lead");
        return;
    }

    try {
        // Bulk delete request (POST body with IDs)
        const res = await axios.delete(`${config.baseurl}delete_leads/`, {
          data: {lead_ids: selectedLeadIds},  // array of IDs
        });

        if (res.status === 200) {
        toast.success("Selected lead(s) deleted successfully");

        // Remove deleted leads from UI
        setRepeatedLeads((prev) =>
            prev.filter((lead) => !selectedLeadIds.includes(lead.id))
        );

        // Clear selection
        setSelectedLeadIds([]);
        }
    } catch (error) {
        console.error("Error deleting leads:", error);
        toast.error("Failed to delete leads. Please try again.");
    }
  };


  const exportPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Repeated Leads Report', 14, 15)

    const columns = ['No','Marked Date','Lead Collected Date','Lead Name','Client Name','Category Name','Email','Contact']

    const rows = filteredData.map((item, index) => [
      index + 1,
      item.transfer_date,
      item.added_date, item.added_time?.slice(0,5),
      item.name,
      item.client_name,item.lead_category_name,
      item.email,
      item.contact,
    ])

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 20,
      theme:'grid',
      styles: {
        overflow:"linebreak",
        cellWidth: 'wrap'
      }
    })
    return doc.output('blob')
  }

  const handleSendEmail = async () => {
    if (!emailIds) {
      toast.error('Please enter atleast one email id')
      return
    }

    try {
      const pdfBlob = exportPdf()
      if (!pdfBlob) {
        toast.error('PDF export failed')
        return
      }

      const formData = new FormData()
      const emails = emailIds.split(',').map((e) => e.trim())
      emails.forEach((email) => formData.append('emails', email))
      formData.append('description', description)
      formData.append(
        'file',
        new File([pdfBlob], 'Repeated_Leads_Report.pdf', { type: "application/pdf" })
      )

      const res = await axios.postForm(`${config.baseurl}share_leads_email/`, formData)
      console.log('email response', res.data)

      toast.success('Repeated Leads shared successfully via Email')
      setShowEmailModal(false)
      setEmailIds('')
      setDescription('')
    } catch (error) {
      console.error('Error sharing leads:', error.response?.data || error.message)
      toast.error('Failed to share leads')
    }
  }

  const handlePdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Repeated Leads Report', 14, 15)

    const columns = ['No','Marked Date','Lead Name','Contact Details']

    const rows = filteredData.map((item, index) => [
      index + 1,
      `${item.transfer_date || "N/A"} | ${item.added_date || "N/A"} ${item.added_time.slice(0,5) || ""}`,
      `${item.name},  \n 'client name:'${item.client_name},  \n 'Lead Category'${item.lead_category_name}`,
      `${item.email}  \n ${item.contact}`,
      item.email,
      item.contact,
    ])

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 20,
      theme:'grid',
      styles: {
        overflow:"linebreak",
        cellWidth: 'wrap'
      }
    })
    doc.save('Repeated_Leads_Report.pdf')
  }

  const handleExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredData.map((items,index) => ({
        No:index + 1,
        'Transfer Date | Collected On': `${items.transfer_date || ''} | ${items.added_date || ''}`,
        'Lead Name': `${items.name || ''},  \n 'Client Name' ${items.client_name || ''},  \n 'Lead Category' ${items.collected_by_name || ''}`,
        "Contact Details":`${items.email || ''},  \n ${items.contact || ''}`,
        Status: items.repeated_status === 1 ? 'Repeated' : '' || ''
      }))
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook,worksheet, 'Repeated Lead Report')

    const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type: 'array'})
    const data = new Blob([excelBuffer], {type: 'application/octet-stream'})
    saveAs(data, 'Repeated Leads.xlsx')
  }

  const handlePrint = () => {
    const printContent = `
        <html>
          <head>
            <title>Repeated Leads Report</title>
            <style>
              body {
                font-family: "Times New Roman", Times, serif;
                padding: 30px;
                color: #333;
                background: #fff;
              }
              h2 {
                text-align: center;
                font-size: 22px;
                margin-bottom: 20px;
                color: #222;
                text-transform: uppercase;
                letter-spacing: 1px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
                font-size: 13px;
              }
              thead {
                background: #f4f6f8;
              }
              th, td {
                border: 1px solid #ccc;
                padding: 8px 10px;
                text-align: left;
                vertical-align: middle;
                white-space: nowrap;
              }
              th {
                font-weight: 600;
                color: #111;
                text-align: center;
              }
              tr:nth-child(even) {
                background: #fafafa;
              }
              tr:hover {
                background: #f1f1f1;
              }
            </style>
          </head>
          <body>
            <h2>Repeated Leads Report</h2>
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Transfer Date | Collected On</th>
                  <th>Lead Info</th>
                  <th>Contact Details</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filteredData.map((lead, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>
                      ${lead.transfer_date} | ${lead.added_date} ${lead.added_time} 
                    </td>
                    <td>
                      Name: ${lead.name || "N/A"} <br>
                      Client Name: ${lead.client_name || "N/A"} <br> 
                      Lead Category ${lead.collected_by_name || "N/A"}
                    </td>
                    <td>${lead.email || "N/A"} <br> Ph: ${lead.contact || "N/A"}</td>
                    <td>${lead.status === 1 ? "Repeated" : ""}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const printWindow = window.open("", "_blank");
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
  }

  console.log('selectedLead', selectedLead)

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800 shadow-lg">
        <Head_sidebar />
      </div>

      {/* Main Section */}
      <div className="md:ml-52 w-full min-h-screen bg-[#191c24] flex flex-col">
        <Head_topbar />
        <Breadcrumb
          items={[
            { label: "Dashboard", path: "/digital_marketing_head_dashboard" },
            { label: "Repeated Leads", path: "/head_repeated_leads" },
          ]}
        />

        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#1f2330] shadow-lg border border-gray-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b border-gray-700 pb-3 text-white">
              <h2 className="text-2xl font-semibold mb-3">Repeated Leads</h2>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  aria-label="Share Repeated Leads"
                  onClick={() => setShareOpen(!shareOpen)}
                >
                  <FaShare size={16}
                    className="cursor-pointer text-green-500" 
                  />
                </button>

                {shareOpen && (
                  <div className="absolute mt-2 w-44 bg-white shadow-lg rounded-lg border border-gray-200 z-20 animate-fadeIn">
                    <button
                      onClick={() => {
                        setShowEmailModal(true);
                        setShareOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg transition-colors"
                    >
                      <FaEnvelope className="text-blue-500" />
                      Share via Email
                    </button>
                    <button
                      onClick={() => {
                        setShareOpen(false);
                        toast.info('WhatsApp sharing available soon');
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg transition-colors"
                    >
                      <FaWhatsapp className="text-green-500" />
                      Share via WhatsApp
                    </button>
                  </div>
                )}
                <FaFileExcel size={16}
                  onClick={handleExcel}
                  className="cursor-pointer text-gray-400" />
                <FaFilePdf size={16}
                  onClick={handlePdf}
                  className="cursor-pointer text-red-500" />
                <FaPrint size={16}
                  onClick={handlePrint}
                  className="cursor-pointer text-blue-500" />
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-10 gap-3 text-white">
              {/* Selected Count */}
              <div className="flex items-center justify-center font-semibold border border-gray-600 rounded px-3 py-2 text-blue-400">
                {selectedLeadIds.length}
              </div>

              {/* Action Dropdown */}
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              >
                <option value="">Select Action</option>
                <option value="delete">Delete</option>
              </select>

              {/* Apply Action */}
              <button
                type="button"
                onClick={handleAction}
                className="flex items-center justify-center text-green-500 hover:text-green-400"
              >
                <FaCheckCircle size={20} />
              </button>

              {/* Items per page */}
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              >
                {[10, 25, 50, 100].map((pages) => (
                  <option key={pages} value={pages}>
                    {pages}
                  </option>
                ))}
              </select>

              {/* Filters */}
              <select
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              >
                <option value="">Select Client</option>
                {clientList.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.client_name}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
                disabled={!clientFilter}
              >
                <option value="">Select Category</option>
                {categoryList.map((ct) => (
                  <option key={ct.id} value={ct.id}>
                    {ct.lead_collection_for}
                  </option>
                ))}
              </select>

              <select
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              >
                <option value="">Select Employee</option>
                {employeeList.map((emp) => (
                  <option key={emp.id} value={emp.emp_name}>
                    {emp.emp_name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={empStartDate}
                onChange={(e) => setEmpStartDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              />

              <input
                type="date"
                value={empEndDate}
                onChange={(e) => setEmpEndDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              />

              <button
                type="button"
                onClick={handleFilter}
                className="bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white flex items-center justify-center shadow-md"
              >
                <FaSearch size={16} />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="mb-6 mt-3">
            <input type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="px-2 py-1 text-sm text-whitebg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close"
              />
            )}
          </div>

          <div className="overflow-x-auto rounded-xl shadow-md border border-gray-700">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="bg-gray-800 text-gray-400 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={filteredData.length > 0 && selectedLeadIds.length === filteredData.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">No</th>
                  <th className="px-4 py-3 whitespace-nowrap">History</th>
                  <th
                    className="px-4 py-3 cursor-pointer whitespace-nowrap"
                    onClick={() => handleSort("transfer_date")}
                  >
                    <div className="flex items-center gap-1">
                      Marked Date
                      {sortConfig.key === "transfer_date" ? (
                        sortConfig.direction === "asc" ? (
                          <FaSortUp />
                        ) : (
                          <FaSortDown />
                        )
                      ) : (
                        <FaSortDown className="opacity-40" />
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1">
                      Lead Info
                      {sortConfig.key === 'name' ? (
                        sortConfig.direction === 'asc' ? (
                          <FaSortUp/>
                        ) : (
                          <FaSortDown/>
                        )
                      ) : (
                        <FaSortDown/>
                      )}
                    </div>
                    </th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1"
                      onClick={() => handleSort('contact')}
                    >
                      Contact Details
                      {sortConfig.key === 'contact' ? (
                        sortConfig.direction === 'asc' ? (
                          <FaSortUp/>
                        ) : (
                          <FaSortDown/>
                        )
                      ) : (
                        <FaSortDown/>
                      )}
                    </div>
                    </th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {pagination.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No repeated leads found
                    </td>
                  </tr>
                ) : (
                  pagination.map((item, index) => (
                    <tr
                      key={item.id}
                      className="bg-gray-800 border-b border-gray-700"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.includes(item.id)}
                          onChange={() => toggleSelectLead(item.id)}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium whitespace-nowrap">{index + 1}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedLead(item);
                            setOpenModal(true);
                          }}
                          className="p-2 rounded-lg border border-gray-600 hover:bg-gray-700 transition"
                        >
                          <FaFileAlt className="text-blue-400" size={18} />
                        </button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="block font-semibold">{item.transfer_date}</span>
                        <span className="block text-xs text-gray-400">
                          Collected: {item.added_date} {item.added_time?.slice(0, 5)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div><span className="font-semibold">Lead:</span> {item.name}</div>
                        <div><span className="font-semibold">Client:</span> {item.client_name}</div>
                        <div><span className="font-semibold">Category:</span> {item.lead_category_name}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2"><FaEnvelope /> {item.email}</div>
                        <div className="flex items-center gap-2"><FaPhoneAlt /> {item.contact}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {item.repeated_status === 1 && (
                          <span className="px-2 py-1 text-xs font-semibold border border-red-500 text-red-500 rounded">
                            Repeated
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

            {/* Pagination */}
            <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
              {/* Left Side */}
              <div>
                Showing{" "}
                {(startIndex + 1)}{" "} to{" "}{startIndex + pagination.length}{" "} of {pagination.length} entries
              </div>

              {/* Right Side - pagination */}
              {itemsPerPage !== '100' && (
                <div className='flex items-center gap-2'>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'>
                      Prev
                  </button>
                  <span className='text-gray-300 px-3 py-1'>{currentPage}</span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, 1))}
                    disabled={currentPage === totalPage}
                    className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'>
                      Next
                  </button>
                </div>
              )}
            </div>

        </div>
      </div>

      <RepeatedLeadDetails
        isOpen = {openModal}
        onClose = {() => setOpenModal(false)}
        task = {selectedLead}
        taskData = {repeatedLeads}
        leadId = {selectedLead.id}
      />

      {showEmailModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Share Leads via Email</h3>
            
            <input
              type="text"
              placeholder="Enter emails separated by comma"
              value={emailIds}
              onChange={(e) => setEmailIds(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
            />

            <textarea
              placeholder="Add a description or message..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4 resize-none"
              rows={4}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEmailModal(false)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
