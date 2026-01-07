import axios from 'axios'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import React, { useEffect, useRef, useState } from 'react'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import Head_sidebar from '../Head_sidebar'
import Head_topbar from '../Head_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaEnvelope, FaFileExcel, FaFilePdf, FaPhoneAlt, FaPlus, FaPrint, FaSearch, FaShare, FaSortDown, FaSortUp, FaTimes, FaWhatsapp } from 'react-icons/fa'
import autoTable from 'jspdf-autotable'

export default function HeadLeadsTransfer() {
  const userId = localStorage.getItem('user_id')
  console.log('userId',userId)
  const [search, setSearch] = useState('')
  const [verifiedLeads, setVerifiedLeads] = useState([])
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeList,setEmployeeList] = useState([])
  const [clientList,setClientList] = useState([])
  const [categoryList,setCategoryList] = useState([])
  const [allLeads, setAllLeads] = useState([]);
  const [leads, setLeads] = useState([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [itemPerPage, setItemPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailIds, setEmailIds] = useState("");
  const [description, setDescription] = useState("");

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }
  // Toggle a single lead selection
  const toggleSelectLead = (id) => {
      setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((leadId) => leadId !== id) : [...prev, id]
      );
  };

    // Toggle select/deselect all leads
    const toggleSelectAll = () => {
        setSelectedLeadIds((prev) =>
        prev.length === verifiedLeads.length ? [] : verifiedLeads.map((lead) => lead.id)
        );
    };

    const formatDateTime = (dateStr, timeStr) => {
        if (!dateStr) return '-';
        const [year, month, day] = dateStr.split('-');
        const formattedDate = `${day}-${month}-${year}`;
        const formattedTime = timeStr ? timeStr.slice(0, 8).replace(/:/g, '.') : '';
        return `${formattedDate} | ${formattedTime}`;
    };

    useEffect(() => { 
      const fetchVerifiedLeads = async () => {
        try {
          const res = await axios.get(`${config.baseurl}get_verified_leads/`);
          console.log('verified leads res', res.data);

          if (res.status === 200 && Array.isArray(res.data.data)) {
            setAllLeads(res.data.data)
            setVerifiedLeads(res.data.data); // ✅ actual array
          } else {
              toast.error('No data found');
          }
        } catch (error) {
          console.error('Error fetching leads and categories:', error);
          toast.error('Failed to fetch data');
        }
      };
      fetchVerifiedLeads();
    }, []);

    useEffect(() => (
      console.log('Verified Leads',verifiedLeads)
    ))

    useEffect(() => {
      const fetchClient = async () => {
        try {
          const clientRes = await axios.get(`${config.baseurl}/get_clients/?user_id=${userId}`);
          if (clientRes.status === 200) {
            setClientList(clientRes.data.data);
          }
        } catch (error) {
          console.error('Failed to fetch error:', error);
          toast.error("Failed to fetch error");
        }
      };

      if (userId) {
        fetchClient();
      }
    }, []);   // run once, no dependency warning

    useEffect(() => {
      const fetchCategories = async () => {
        try {
          if(clientFilter){
            const categoryRes = await axios.get(`${config.baseurl}/get_lead_category/?client_id=${clientFilter}`)
            console.log('category res', categoryRes.data)
            setCategoryList(categoryRes.data.data)
          }else{
            setCategoryList([])
          }
        }catch(error){
          console.error('Failed to fetch categories:', error)
          toast.error('Failed to fetch category')
        }
      }
      fetchCategories()
    },[clientFilter])

    useEffect(() => {
      const fetchEmployees = async () => {
        try {
          const employeeRes = await axios.get(`${config.baseurl}/get_all_employees/`, {
            params: {user_id:userId}
          });
          if (employeeRes.status === 200) {
            setEmployeeList(employeeRes.data.data); // already filtered
          }
        } catch (error) {
          console.error('Failed to fetch error:', error);
          toast.error("Failed to fetch error");
        }
      };
      fetchEmployees();
    }, []);

    useEffect(() => {
      console.log('Client List',clientList)
      console.log('employee List',employeeList)
    })

    const handleApplyFilters = () => {
      let filtered = allLeads; // Start with all leads
      console.log("Initial count:", filtered.length, filtered);

      // --- Client filter (fix: use client_id instead of lead.id) ---
      if (clientFilter) {
        filtered = filtered.filter((lead) => 
          String(lead.client_id) === String(clientFilter)
        );
        console.log("After client filter:", filtered.length, filtered);
      }

      console.log('categoryFilter',categoryFilter)
      // --- Category filter (fix: use category_id instead of lead.lead_category) ---
      if (categoryFilter) {
        filtered = filtered.filter((lead) => 
          String(lead.lead_category) === String(categoryFilter)
        );
        console.log("After category filter:", filtered.length, filtered);
      }

      console.log('employeeFilter',employeeFilter)
      // --- Employee filter ---
      if (employeeFilter) {
        filtered = filtered.filter((lead) => 
          String(lead.collected_by_name) === String(employeeFilter)
        );
        console.log("After employee filter:", filtered.length, filtered);
      }

      // --- Start date filter ---
      if (startDate) {
        filtered = filtered.filter((lead) => new Date(lead.added_date) >= new Date(startDate));
        console.log("After start date filter:", filtered.length, filtered);
      }

      // --- End date filter ---
      if (endDate) {
        filtered = filtered.filter((lead) => new Date(lead.added_date) <= new Date(endDate));
        console.log("After end date filter:", filtered.length, filtered);
      }

      console.log("Final filtered count:", filtered.length, filtered);
      setVerifiedLeads(filtered);
      setCurrentPage(1)
    };


    const sortedData = [...verifiedLeads].sort((a,b) => {
      if(!sortConfig.key) return 0
      const aValue = a[sortConfig.key] || ''
      const bValue = b[sortConfig.key] || ''
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    })

    const filteredData = sortedData.filter((items) => 
      items.transfer_status === 0 &&
      Object.values(items).some((item) =>
        String(item).toLowerCase().includes(search.toLowerCase())
      )
    )

    useEffect(() => {
      console.log('filteredData',filteredData)
    })

    const startIndex = (currentPage - 1) * itemPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
    const totalPages = Math.ceil(filteredData.length/itemPerPage)

    // Excel
    const exportExcel = () => {
      const worksheet = XLSX.utils.json_to_sheet(
        filteredData.map((lead,index) => ({
          No: index+1,
          "Collected By": lead.collected_by_name,
          'Created on':`${lead.added_date} ${lead.added_time}`,
          Name:lead.name,
          Source:lead.source,
          Email:lead.email || 'N/A',
          Contact:lead.contact || 'N/A',
          Status:
            lead.status === 1
              ? 'Verified'
              : 'Unknown',
        }))
      )
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook,worksheet,'Verified Lead')

      const excelBuffer = XLSX.write(workbook, {bookType:'xlsx', type:'array',})

      const data = new Blob([excelBuffer], {type:'application/octet-stream'})
      saveAs(data,'Verified_leads.xlsx')
    }

    // PDF
    const exportPDF = () => {
      const doc = new jsPDF
      doc.text('Verified Leads Report', 14, 15)

      const column = ['No','Collected By', 'Created On', 'Name', 'Source', 'Email', 'Contact', 'Status']
      const rows = []

      filteredData.forEach((lead,index) => {
        rows.push([
          index+1,
          lead.collected_by_name,
          `${lead.added_date} ${lead.added_time}`,
          lead.name,
          lead.source,
          lead.email || 'N/A',
          lead.contact || 'N/A',
          lead.status === 1
            ? 'Verified'
            : 'Unknown'
        ])
      })
      autoTable(doc,{
        head:[column],
        body: rows,
        startY: 20,
        style: {fontSize:10, overflow:'linebreak', cellWidth:'wrap'},
        tableWidth: 'auto',
      })
      doc.save("Verified_Leads.pdf")
    }

    const handlePDF = () => {
      const doc = new jsPDF();
      doc.text('Verified Leads Report', 14, 15);

      const column = ['No','Collected By', 'Created On', 'Name', 'Source', 'Email', 'Contact', 'Status'];
      const rows = [];

      filteredData.forEach((lead, index) => {
        rows.push([
          index + 1,
          lead.collected_by_name,
          `${lead.added_date} ${lead.added_time}`,
          lead.name,
          lead.source,
          lead.email || 'N/A',
          lead.contact || 'N/A',
          lead.status === 1 ? 'Verified' : 'Unknown'
        ]);
      });

      autoTable(doc, {
        head: [column],
        body: rows,
        startY: 20,
        style: { fontSize: 10, overflow: 'linebreak', cellWidth: 'wrap' },
        tableWidth: 'auto',
      });

      // Instead of saving, return a Blob
      return doc.output('blob'); // <-- this allows sending via FormData
    };

    // Print
    const handlePrint = () => {
      const printContent = `
        <html>
          <head>
            <title>Verified Leads Report</title>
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
            <h2>Verified Leads Report</h2>
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Client Name</th>
                  <th>Collected By</th>
                  <th>Created On</th>
                  <th>Name</th>
                  <th>Source</th>
                  <th>Email</th>
                  <th>Contact</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filteredData.map((lead, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${lead.client_name || "N/A"}</td>
                    <td>${lead.collected_by_name || "N/A"}</td>
                    <td>${lead.added_date} ${lead.added_time}</td>
                    <td>${lead.name || "N/A"}</td>
                    <td>${lead.source || "N/A"}</td>
                    <td>${lead.email || "N/A"}</td>
                    <td>${lead.contact || "N/A"}</td>
                    <td>${lead.status === 1 ? "Verified" : "Unknown"}</td>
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
    };

    const handletransfer = async() => {
      if(selectedLeadIds.length === 0){
        toast.warning('Please select at least one lead to transfer')
        return
      }

      try {
        const res = await axios.post(`${config.baseurl}transfer_leads/`,{
          lead_ids:selectedLeadIds
        })

        if(res.status === 200){
          toast.success('Leads transferred successfully')
          setSelectedLeadIds([])
          const refreshed = await axios.get(`${config.baseurl}get_verified_leads/`)
          if(Array.isArray(refreshed.data.data)){
            setAllLeads(refreshed.data.data)
            setVerifiedLeads(refreshed.data.data)
          }
        }
      }catch(error){
        console.log('Error transferring leads:', error)
        toast.error('Failed to transfer leads')
      }
    }
    
    const handleSendEmail = async () => {
      if (!emailIds) {
        toast.error("Please enter at least one email ID");
        return;
      }

      try {
        const pdfBlob = handlePDF();
        if (!pdfBlob) {
          toast.error("PDF export failed");
          return;
        }

        const formData = new FormData();
        const emails = emailIds.split(",").map((e) => e.trim());
        emails.forEach((email) => formData.append("emails", email)); // append individually
        formData.append("description", description);
        formData.append("file", new File([pdfBlob], "Verified_Leads.pdf", { type: "application/pdf" }));

        const res = await axios.post(`${config.baseurl}share_leads_email/`, formData);
        console.log("email response", res.data);

        toast.success("Leads shared successfully via Email");
        setShowEmailModal(false);
        setEmailIds("");
        setDescription("");
      } catch (error) {
        console.error("Error sharing leads:", error.response?.data || error.message);
        toast.error("Failed to share leads");
      }
    };

  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800 shadow-lg'>
        <Head_sidebar/>
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-[#191c24] flex flex-col'>
        <Head_topbar/>
        <Breadcrumb
            items={[
                {label:'Dashboard', path: '/digital_marketing_head_dashboard'},
                {label:'Lead Transfer', path: '/head_leads_transfer'}
            ]}
        />

        <div className='p-6'>
          <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
            {/* Header with Search */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-gray-700 pb-4 ">
              <h2 className="text-2xl font-semibold text-white mb-3 md:mb-0">
                Verified Leads to Transfer ({filteredData.filter(lead => lead.transfer_status === 0).length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-label="Share Leads"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 
                            hover:bg-gray-700 active:scale-95 transition-all duration-200 shadow-sm"
                >
                  <FaShare className="text-base text-green-400" />
                  <span className="text-sm font-medium">Share</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute mt-2 w-44 bg-white shadow-lg rounded-lg border border-gray-200 z-20 animate-fadeIn">
                    <button
                      onClick={() => {
                        setShowEmailModal(true);
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg transition-colors"
                    >
                      <FaEnvelope className="text-blue-500" />
                      Share via Email
                    </button>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        toast.info('WhatsApp sharing available soon');
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg transition-colors"
                    >
                      <FaWhatsapp className="text-green-500" />
                      Share via WhatsApp
                    </button>
                  </div>
                )}

                <button
                  type="button" aria-label="Export to PDF" 
                  onClick={exportPDF}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors">
                  <FaFilePdf className="text-sm text-red-400" />
                  PDF
                </button>
                <button type="button" aria-label="Generate Day Report" 
                  onClick={exportExcel}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors">
                  <FaFileExcel className="text-sm text-violet-400" />
                  Excel
                </button>
                <button type="button" aria-label="Generate Day Report" 
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors">
                  <FaPrint className="text-sm text-violet-400" />
                  Print
                </button>
              </div>
            </div>

            <div className="mb-6">
              {/* Filters Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 items-center gap-3 p-4 rounded-lg shadow-lg">
                
                <div>
                  <select value={itemPerPage}
                    onChange={(e) => setItemPerPage(Number(e.target.value))}
                    className='px-2 py-1 rounded bg-gray-800 border border-gray-700 text-white w-full'>
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                </div>

                {/* Client Select */}
                <select
                  value={clientFilter}
                  onChange={(e) => {
                    setClientFilter(e.target.value);
                    setCategoryFilter(""); // reset category when client changes
                  }}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full"
                >
                  <option value="">Select Client</option>
                  {clientList.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.client_name}
                    </option>
                  ))}
                </select>

                {/* Category Select */}
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full disabled:opacity-50"
                  disabled={!clientFilter}
                >
                  <option value="">Select Category</option>
                  {categoryList.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.lead_collection_for}
                    </option>
                  ))}
                </select>

                {/* Employee Filter */}
                <select
                  value={employeeFilter}
                  onChange={(e) => setEmployeeFilter(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full"
                >
                  <option value="">Select Employee</option>
                  {employeeList.map((emp) => (
                    <option key={emp.id} value={emp.emp_name}>
                      {emp.emp_name}
                    </option>
                  ))}
                </select>

                {/* Start Date */}
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full"
                />

                {/* End Date */}
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full"
                  />
                  <button
                    type="button"
                    onClick={handleApplyFilters}
                    className="bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md"
                  >
                    <FaSearch size={16} />
                  </button>
                </div>
              </div>

              {/* Actions Section */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Left: Count + Transfer */}
                <div className="flex items-center gap-3">
                  <div className="font-semibold border border-blue-500 rounded-lg px-3 py-2 text-blue-500 min-w-[40px] text-center shadow-sm">
                    {selectedLeadIds.length}
                  </div>
                  <button 
                    onClick={handletransfer}
                    disabled={selectedLeadIds.length === 0}
                    className="border border-green-500 text-green-500 hover:bg-green-600 hover:text-white rounded-lg px-3 py-2 text-sm shadow-sm transition">
                    Transfer Lead
                  </button>
                </div>

                {/* Right: Search Box */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-2 top-2 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close cursor-pointer"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="border rounded border-gray-800 overflow-y-auto ">
              <h3 className="text-white m-5 font-semibold border-b border-gray-700">Verified Leads</h3>

              {pagination.length === 0 ? (
                <p className="text-gray-400 p-4">No leads found for this category.</p>
              ) : (
                <table className="min-w-full text-white table-auto">
                  <thead>
                    <tr className="bg-gray-900 text-left">
                      <th className="px-3 py-2 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.length === pagination.length && pagination.length > 0}
                          onChange={toggleSelectAll}
                          aria-label="Select All Leads"
                        />
                      </th>
                      <th className="px-3 py-2 whitespace-nowrap">No</th>
                      <th className="px-3 py-2 whitespace-nowrap"
                        onClick={() => handleSort('collected_by_name')}>
                          <div className='flex justify-center items-center gap-1'>
                            Collected By | Created On{""}
                            {sortConfig.key === 'collected_by_name' ? (
                              sortConfig.direction === 'asc' ? (
                                <FaSortUp size={15}/>
                              ) : (
                                <FaSortDown size={15}/>
                              )
                            ) : (
                              <FaSortDown size={15}/>
                            )}
                          </div>
                      </th>
                      <th className="px-3 py-2 whitespace-nowrap"
                        onClick={() => handleSort('name')}>
                          <div className='flex justify-center items-center gap-1'>
                            Name (Source){""}
                            {sortConfig.key === 'name' ? (
                              sortConfig.direction === 'asc' ? (
                                <FaSortUp size={15}/>
                              ) : (
                                <FaSortDown size={15}/>
                              )
                            ) : (
                              <FaSortDown size={15}/>
                            )}
                          </div>
                      </th>
                      <th className="px-3 py-2 whitespace-nowrap"
                        onClick={() => handleSort('contact')}>
                          <div className='flex justify-center items-center gap-1'>
                            Contact{""}
                            {sortConfig.key === 'contact' ? (
                              sortConfig.direction === 'asc' ? (
                                <FaSortUp size={15}/>
                              ) : (
                                <FaSortDown size={15}/>
                              )
                            ) : (
                              <FaSortDown size={15}/>
                            )}
                          </div>
                      </th>
                      <th className="px-3 py-2 whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination
                      .filter(lead => lead.transfer_status !== 1)
                      .map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 justify-between items-center text-center ${
                              isSelected ? 'bg-gray-700' : ''
                            }`}
                          >
                            <td className="px-3 py-2 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectLead(lead.id)}
                                aria-label={`Select lead ${lead.name}`}
                              />
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">{index + 1}</td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {lead.collected_by_name} ({formatDateTime(lead.added_date, lead.added_time)})
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <div className="items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <div className="flex flex-col gap-1">
                                <span>
                                  <FaEnvelope className="inline mr-2" />
                                  {lead.email || 'N/A'}
                                </span>
                                <span>
                                  <FaPhoneAlt className="inline mr-2" />
                                  {lead.contact || 'N/A'}
                                </span>
                              </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              {lead.status === 1
                                ? 'Verified'
                                : lead.status === 0
                                ? 'Unverified'
                                : 'Unknown'}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className='flex justify-between items-center mt-4 text-white text-sm'>
              <button
                disabled={currentPage === 1}
                className='px-3 py-1 bg-gray-700 rounded disabled:opacity-50'
                onClick={() => setCurrentPage((p) => p - 1)}>
                  Prev
              </button>
              <span className='p-2'>Page {currentPage} of {totalPages}</span>
              <button 
                disabled={currentPage === totalPages}
                className='px-3 py-1 bg-gray-700 rounded disabled:opacity-50'
                onClick={() => setCurrentPage((p) => p + 1)}>
                  Next
                </button>
            </div>
          </div>
        </div>
      </div>
      {showEmailModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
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
  )
}



