import React, { useEffect, useState } from 'react';
import HeadSidebar from '../Head_sidebar';
import HeadTopbar from '../Head_topbar';
import { useLocation } from 'react-router-dom';
import { FaFileAlt, FaFilePdf, FaPlus, FaShare, FaDownload, FaEnvelope, FaPhoneAlt, FaTimes, FaSearch, FaSortUp, FaSortDown, FaWhatsapp, } from 'react-icons/fa';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx'
import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';


export default function HeadLeadDataList() {
  const location = useLocation();
  const userId = localStorage.getItem("user_id");
  console.log('userId',userId)
  const leadCategoryId = location.state?.leadCategoryId;
  const selectedLead = location.state?.selectedLead;
  console.log('leadCategoryId',leadCategoryId)
  console.log('selectedLead',selectedLead)
  const [allLeads, setAllLeads] = useState([]);
  const [leads, setLeads] = useState([]);
  const clientName = leads[0]?.client_name || '';
  const clientLeadCount = leads.filter((lead) => lead.client_name === clientName);
  const [addField,setAddField] = useState(null)
  const [bulkAction, setBulkAction] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pendingStatusFilter, setPendingStatusFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dayReport, setDayReport] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [ modalOpen, setModalOpen] = useState(false)
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [leadFields,setLeadFields] = useState([])
  const [employeeList,setEmployeeList] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedLeads, setSelectedLeads] = useState(null)
  const [ openModals, setOpenModals] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailIds, setEmailIds] = useState("");
  const [description, setDescription] = useState("");
  const [sortConfig, setSortConfig] = useState({key:null, direction:'asc'})
  const [search, setSearch] = useState('')

  const [formData, setFormData] = useState({
    name:'',
    contact: '',
    email:'',
    source:'',
  })
  const [errors, setErrors] = useState({
    email:'',
    contact:'',
  })

  const validateField = (name, value) => {
    let errorMsg = "";

    if (name === "email") {
      if (!value) {
        errorMsg = "Email is required";
      } else if (!value.includes("@")) {
        errorMsg = "Email must contain '@'";
      } else {
        const parts = value.split("@");
        if (parts.length !== 2 || !parts[1]) {
          errorMsg = "Email must have a domain after '@'";
        } else if (!parts[1].includes(".")) {
          errorMsg = "Email domain must contain '.'";
        }
      }
    }

    if (name === "contact") {
      if (!value) {
        errorMsg = "Contact number is required";
      } else if (!/^\d{10}$/.test(value)) {
        errorMsg = "Must be a 10-digit number";
      }
    }

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  const fetchLeads = async () => {
    try {
      const { data, status } = await axios.get(
        `${config.baseurl}get_all_leads/?leadCategory_id=${leadCategoryId}`
      );

      if (status === 200 && data.data) {
        setAllLeads(data.data); // ✅ store full list
        setLeads(data.data);    // ✅ initial displayed list
      } else {
        toast.info('No leads found for this category.');
        setAllLeads([]); // keep both in sync
        setLeads([]);
      }
    } catch {
      toast.error('Failed to fetch leads data.');
      setAllLeads([]); // ✅ also clear here
      setLeads([]);
    }
  };

  // Fetch leads on category change
  useEffect(() => {
    if (!leadCategoryId) return
    fetchLeads();
  }, [leadCategoryId]);

  useEffect(() => {
    console.log('leads',leads)
  })

  // Toggle a single lead selection
  const toggleSelectLead = (id) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((leadId) => leadId !== id) : [...prev, id]
    );
  };

  // Toggle select/deselect all leads
  const toggleSelectAll = () => {
    setSelectedLeadIds((prev) =>
      prev.length === leads.length ? [] : leads.map((lead) => lead.id)
    );
  };

  // Perform bulk action on selected leads
  const handleBulkAction = async () => {
    if (!bulkAction) {
      toast.warn('Please select an action.');
      return;
    }

    if (selectedLeadIds.length === 0) {
      toast.warn('Please select at least one lead.');
      return;
    }

    try {
      const { status } = await axios.post(`${config.baseurl}upload_head_leads_status/`, {
        lead_ids: selectedLeadIds,
        action: bulkAction,
      });

      if (status === 200) {
        toast.success('Leads updated successfully.');
        // Refresh leads after update
        const refreshed = await axios.get(
          `${config.baseurl}get_all_leads/?leadCategory_id=${leadCategoryId}`
        );
        setLeads(refreshed.data.data);
        setSelectedLeadIds([]);
        setBulkAction('');
      }
    } catch {
      toast.error('Failed to update leads.');
    }
  };

  // Format date and time as "DD-MM-YYYY | HH.mm.ss"
  const formatDateTime = (dateStr, timeStr) => {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-');
    const formattedDate = `${day}-${month}-${year}`;
    const formattedTime = timeStr ? timeStr.slice(0, 8).replace(/:/g, '.') : '';
    return `${formattedDate} | ${formattedTime}`;
  };

  const handleDownload = () => {
    if (!leads || leads.length === 0) {
      alert('No leads to export.');
      return;
    }

    // Filter leads collected by the current Head
    // const headLeads = leads.filter(lead => lead.collected_by === currentHeadId);

    if (leads.length === 0) {
      alert('No leads uploaded by you to export.');
      return;
    }

    // Collect all dynamic field names from headLeads
    const dynamicFieldSet = new Set();
    leads.forEach(lead => {
      if (lead.details && Array.isArray(lead.details)) {
        lead.details.forEach(detail => {
          if (detail.field_name) {
            dynamicFieldSet.add(detail.field_name.trim());
          }
        });
      }
    });
    const dynamicFields = Array.from(dynamicFieldSet);

    // Prepare export data from filtered leads
    const dataToExport = leads.map((lead) => {
      const baseData = {
        'Name': lead.name || '',
        'Email': lead.email || '',
        'Contact Number': lead.contact || '',
        'Source': lead.source || '',
      };

      dynamicFields.forEach(field => {
        const found = lead.details?.find(d => d.field_name === field);
        baseData[field] = found ? found.field_data : '';
      });

      return baseData;
    });

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');

    // Use client_name of first lead from filtered array or fallback
    const safeClientName = leads[0]?.client_name?.replace(/[^a-zA-Z0-9-_]/g, '_') || 'my_leads';

    // Trigger download
    XLSX.writeFile(workbook, `${safeClientName}_leads.xlsx`);
  };
  
  const handleSendEmail = async () => {
    if (!emailIds) {
      toast.error("Please enter at least one email ID");
      return;
    }

    try {
      const pdfBlob = exportPDF(); // must return Blob
      if (!pdfBlob) {
        toast.error("PDF export failed");
        return;
      }

      const formData = new FormData();
      const emails = emailIds.split(",").map((e) => e.trim());

      emails.forEach((email) => formData.append("emails", email)); // append individually
      formData.append("description", description);
      formData.append("file", new File([pdfBlob], "Leads Data Report.pdf", { type: "application/pdf" }));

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

  const handleSubmit = async(e) => {
    e.preventDefault();

    Object.keys(formData).forEach((field) => {
      validateField(field, formData[field]);
    });

    if (!errors.email && !errors.contact) {
      console.log("Form submitted:", formData);
    }

    if(!leadCategoryId){
      toast.error("Lead Category Id is missing")
      return
    }    

    try {
      const execludedFields = ['email', 'contact', 'full name', 'source']
      const detail = leadFields
        .filter((field) => {
          const name = field.field_name?.toLowerCase() || '';
          const desc = field.field_discription?.toLowerCase() || '';
          return !execludedFields.some((keyword) => name.includes(keyword) || desc.includes(keyword))
        })
        .map((field) => ({
          field_name: field.field_name,
          field_data: formData[field.field_name] || ''
        }))
      
        const payload = {
          task_id:selectedLead.task_assign,
          lead_category_id: leadCategoryId,
          name: formData.name,
          contact:formData.contact,
          email:formData.email,
          source:formData.source,
          detail,
        }
        console.log('Payload to send:', payload)
      
      await axios.post(`${config.baseurl}add_head_leads/?user_id=${userId}`,payload)
      await fetchLeads()
      setIsModalOpen(false)
      toast.success('Lead added Successfulyy')
    }catch(error){
      console.log('Error while adding leads:', error)
      toast.error('Failed to add leads.')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value); // live validation
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0])
  }

  useEffect(() => {
    if(leads[0]?.details?.length > 0){
      setLeadFields(leads[0].details)
    }
  },[leads])

  useEffect(() => {
    console.log('leadFeilds',leadFields)
  },[leadFields])

  useEffect(() => {
    if(leadFields.length > 0){
      setFormData((prev) => {
        const updated = {...prev };
        leadFields.forEach((field) => {
          if(!(field.field_name in updated)){
            updated[field.field_name] = ''
          }
        })
        return updated
      })
    }
  },[leadFields])

  const generateInitialFormData = (leadFields) => {
    const baseFields = {
      name:'',
      contact:'',
      email:'',
      source:'',
    }

    leadFields?.forEach((field) => {
      baseFields[field.field_name] = ''
    })
    return baseFields
  }

  useEffect(() => {
    if(isModalOpen){
      setFormData(generateInitialFormData(leadFields))
    }
  },[isModalOpen,leadFields])

  const handleUpload = async(e) => {
    e.preventDefault()

    if(!selectedFile){
      toast.error("Please select a file")
      return
    }
    if(!selectedLead?.task_assign || !leadCategoryId){
      toast.error('Missing required IDs: task,or lead category')
      return
    }
    const formData = new FormData()
    formData.append('file',selectedFile)
    formData.append('task_id',selectedLead.task_assign)
    formData.append('lead_category',leadCategoryId)

    try {
      const res = await axios.post(`${config.baseurl}upload_head_lead_file/?user_id=${userId}`,formData,{
        headers:{
          'Content-Type':'multipart/form-data'
        },
        onUploadProgress:(progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          console.log(`Upload Progress: ${percentCompleted}%`)
        }
      })
      toast.success(res.data?.message || 'File uploaded successfully!')
      setIsModalOpen(false)
      setSelectedFile(null)
      await fetchLeads()
    }catch(error){
      console.error('Upload failed:', error)
      toast.error(error.response?.data?.error || 'Error uploading file') 
    }
  }

  const fetchDayReport = async () => {
    try {
      const res = await axios.get(`${config.baseurl}day_report/`)
      console.log('fetchDayReport res',res.data)
      setDayReport(res.data)
    }catch(error){
      console.error('Error while fetching the day report',error)
    }
  }

  useEffect(() => (
    console.log('dayReport',dayReport)
  ))

  const openModal = () => {
    setModalOpen(true)
    fetchDayReport()
  }

  const getLeadStatus = (lead) => {
    if (lead.status === 0) return 'Unverified'
    if (lead.status === 1) return 'Verified'
    if (lead.waste_data === 1) return 'Waste'
    if (lead.transfer_status === 1) return 'Transferred'
    if (lead.repeated_status === 1) return 'Repeated'
    if (lead.incomplete_status === 0) return 'incomplete'
  }

  const handlePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Leads Report', 14, 15);

    const columns = ['#', 'Collected By', 'Created On', 'Name', 'Source', 'Email', 'Contact', 'Status'];

    const dataToExport = 
      statusFilter === ''
        ? filteredData.filter((lead) => lead.status === 0)
        : filteredData

    const rows = dataToExport.map((lead, index) => [
      index + 1,
      lead.collected_by_name || '',
      lead.added_date || '',
      // lead.added_time || '',
      lead.name || '',
      lead.source || '',
      lead.email || '',
      lead.contact || '',
      getLeadStatus(lead)
    ]);

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 25,
      styles: { fontSize: 10, overflow: 'linebreak', cellWidth:'wrap' },
      headStyles: { fillColor: [41, 128, 185] },
      tableWidth: 'auto',
    });

    doc.save('Leads_daily_report.pdf');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Leads Daily Report', 14, 15);
  
    const column = ['No','Collected By', 'Created On', 'Name', 'Source', 'Email', 'Contact', 'Status'];
    const rows = [];

    const dataToExport = 
      statusFilter === ''
        ? filteredData.filter((lead) => lead.status === 0)
        : filteredData
  
    dataToExport.forEach((lead, index) => {
      rows.push([
        index + 1,
        lead.collected_by_name,
        `${lead.added_date} ${lead.added_time}`,
        lead.name,
        lead.source,
        lead.email || 'N/A',
        lead.contact || 'N/A',
        getLeadStatus(lead)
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
    console.log('employee List',employeeList)
  })

  const handleApplyFilters = () => {

    let filtered = allLeads; // Start with all leads
    console.log("Initial count:", filtered.length, filtered);

    // --- Status filter ---
    if (pendingStatusFilter === "") {
      filtered = filtered.filter((lead) => lead.status === 0);
    } else {
      filtered = filtered.filter((lead) => {
        switch (pendingStatusFilter) {
          case "verified": return lead.status === 1;
          case "unverified": return lead.status === 0;
          case "incomplete": return lead.incomplete_status === 0;
          case "waste": return lead.waste_data === 1;
          case "transferred": return lead.transfer_status === 1;
          case "repeated": return lead.repeated_status === 1;
          default: return true;
        }
      });
    }
    setStatusFilter(pendingStatusFilter)

    // --- Employee filter (exact match, case-insensitive) ---
    if (employeeFilter) {
      const empName = employeeFilter.trim().toLowerCase();
      filtered = filtered.filter(
        (lead) =>
          lead.collected_by_name &&
          lead.collected_by_name.trim().toLowerCase() === empName
      );
      console.log("After employee filter:", filtered.length, filtered);
    }

    // --- Date range filter ---
    if (startDate) {
      const start = new Date(`${(startDate)}T00:00:00`);
      filtered = filtered.filter((lead) => {
        const leadDateStr = lead.transfer_status === 1 ? lead.transfer_date : lead.added_date;
        const leadDate = new Date(`${leadDateStr}T00:00:00`);
        return leadDate >= start;
      });
      console.log("After start date filter:", filtered.length, filtered);
    }

    if (endDate) {
      const end = new Date(`${(endDate)}T23:59:59`);
      filtered = filtered.filter((lead) => {
        const leadDateStr = lead.transfer_status === 1 ? lead.transfer_date : lead.added_date;
        const leadDate = new Date(`${leadDateStr}T00:00:00`);
        return leadDate <= end;
      });
      console.log("After end date filter:", filtered.length, filtered);
    }


    console.log("Final filtered count:", filtered.length, filtered);
    setLeads(filtered);
  };

  // compute the length to show
  const displayedLeadCount = statusFilter === '' 
    ? leads.filter((lead) => lead.status === 0).length // unverified only
    : clientLeadCount.length;

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const [today, setToday] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setToday(new Date())
    },60000)

    return () => clearInterval(interval)
  },[])

  const formattedDate = today.toLocaleDateString('en-GB',{
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }) 

  const sortedData = [...leads].sort((a,b) => {
    if(!sortConfig.key) return 0
    const aValue = a[sortConfig.key] || ''
    const bValue = b[sortConfig.key] || ''
    if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const filteredData = sortedData.filter((items) =>
    Object.values(items).some((item) =>
      String(item).toLowerCase().includes(search.toLowerCase())
    )
  )

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <HeadSidebar />
      </div>

      {/* Main content */}
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <HeadTopbar />

        {/* Content container */}
        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-white mb-3 md:mb-0">
                {clientName || 'Leads'}{' '}
                <span className="text-gray-400">— Lead List ({displayedLeadCount})</span>
              </h2>

              <div className="flex flex-wrap gap-2">
                <button type="button" aria-label="Generate Day Report" onClick={openModal}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors">
                  <FaFileAlt className="text-sm text-violet-400" />
                  Day Report
                </button>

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
                  type="button" aria-label="Export to PDF" onClick={handlePDF}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors">
                  <FaFilePdf className="text-sm text-red-400" />
                  PDF
                </button>
              </div>
            </header>

            {/* Controls */}
            <div className="border-b border-gray-700 pb-4 mb-6">
              <div className="flex flex-wrap items-center gap-3">

                {/* Download & Add Leads */}
                <button
                  type="button"
                  aria-label="Download File Format"
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg bg-gray-800 text-white border border-gray-700 hover:bg-gray-700 transition-colors shadow-sm"
                >
                  <FaDownload size={18} />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  aria-label="Add New Leads"
                  onClick={() => {
                    setAddField(null);
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm"
                >
                  <FaPlus size={18} />
                  <span>Add Leads</span>
                </button>

                {/* Bulk Actions */}
                <div className="flex items-center gap-2">
                  <div className="font-semibold border border-gray-600 rounded px-2 py-1 text-blue-400 min-w-[40px] text-center">
                    {selectedLeadIds.length}
                  </div>
                  <select
                    value={bulkAction}
                    onChange={(e) => setBulkAction(e.target.value)}
                    className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring focus:ring-blue-500/50"
                  >
                    <option value="">Select Action</option>
                    <option value="verify">Verify</option>
                    <option value="unverify">Unverify</option>
                    <option value="incomplete">Mark as Incomplete</option>
                    <option value="waste">Mark as Waste</option>
                    <option value="unwaste">Unmark Waste</option>
                    <option value="delete">Delete</option>
                  </select>
                  <button
                    type="button"
                    aria-label="Apply Bulk Action"
                    onClick={handleBulkAction}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white text-sm shadow-sm"
                  >
                    OK
                  </button>
                </div>

                {/* Status Filter */}
                <select
                  value={pendingStatusFilter}
                  onChange={(e) => setPendingStatusFilter(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring focus:ring-blue-500/50 w-full md:w-36"
                >
                  <option value="">Status</option>
                  <option value="verified">Verified</option>
                  <option value="unverified">Unverified</option>
                  <option value="incomplete">Incomplete Lead</option>
                  <option value="waste">Waste</option>
                  <option value="transferred">Transferred Lead</option>
                  <option value="repeated">Repeated</option>
                </select>

                {/* Employee Filter */}
                <select
                  value={employeeFilter}
                  onChange={(e) => setEmployeeFilter(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring focus:ring-blue-500/50 w-full md:w-36"
                >
                  <option value="">Select Employee</option>
                  {employeeList.map((emp) => (
                    <option key={emp.id} value={emp.emp_name}>
                      {emp.emp_name}
                    </option>
                  ))}
                </select>

                {/* Date Filters */}
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring focus:ring-blue-500/50 w-full md:w-36"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring focus:ring-blue-500/50 w-full md:w-36"
                />

                {/* Search Button */}
                <button
                  type="button"
                  onClick={handleApplyFilters}
                  className="bg-blue-500 hover:bg-blue-600 px-2 py-1 rounded text-white text-sm flex items-center justify-center shadow-sm"
                >
                  <FaSearch size={16} />
                </button>

              </div>
            </div>

            {/* Leads Table */}
            {(statusFilter === '') && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Unverified Leads</h3>

                {filteredData.filter(lead => lead.status === 0).length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={
                              selectedLeadIds.length === 
                                filteredData.filter(lead => lead.status === 0).length && 
                                filteredData.filter(lead => lead.status === 0).length > 0
                            }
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
                      {filteredData
                        .filter(lead => lead.status === 0)
                        .map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span className={
                                lead.status === 1
                                  ? 'text-green-700 px-2 py-1 rounded-full font-semibold'
                                  :lead.status === 0
                                  ? 'text-red-700 px-2 py-1 rounded-full font-semibold'
                                  : 'text-gray-700 px-2 py-1 rounded-full font-semibold'
                              }>
                                {lead.status === 1
                                  ? 'Verified'
                                  : lead.status === 0
                                  ? 'Unverified'
                                  : 'Unknown'}

                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {statusFilter === 'unverified' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Unverified Leads</h3>

                {filteredData.filter(lead => lead.status === 0).length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={
                              selectedLeadIds.length === 
                                filteredData.filter(lead => lead.status === 0).length && 
                                filteredData.filter(lead => lead.status === 0).length > 0
                            }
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
                      {filteredData
                        .filter(lead => lead.status === 0)
                        .map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span className={
                                lead.status === 1
                                  ? 'text-green-700 px-2 py-1 rounded-full font-semibold'
                                  :lead.status === 0
                                  ? 'text-red-700 px-2 py-1 rounded-full font-semibold'
                                  : 'text-gray-700 px-2 py-1 rounded-full font-semibold'
                              }>
                                {lead.status === 1
                                  ? 'Verified'
                                  : lead.status === 0
                                  ? 'Unverified'
                                  : 'Unknown'}

                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {statusFilter === 'verified' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Verified Leads</h3>

                {filteredData.filter(lead => lead.status === 1).length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.length === filteredData.length && filteredData.length > 0}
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
                              Name (Source)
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
                              Contact{''}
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
                      {filteredData.map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span className={
                                lead.status === 1
                                  ? 'text-green-700 px-2 py-1 rounded-full font-semibold'
                                  :lead.status === 0
                                  ? 'text-red-700 px-2 py-1 rounded-full font-semibold'
                                  : 'text-gray-700 px-2 py-1 rounded-full font-semibold'
                              }>
                                {lead.status === 1
                                  ? 'Verified'
                                  : lead.status === 0
                                  ? 'Unverified'
                                  : 'Unknown'}

                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {statusFilter === 'incomplete' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Incompleted Leads</h3>

                {filteredData.filter(lead => lead.incomplete_status === 0).length === 0 ?.length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.length === filteredData.length && filteredData.length > 0}
                            onChange={toggleSelectAll}
                            aria-label="Select All Leads"
                          />
                        </th>
                        <th className="px-3 py-2 whitespace-nowrap">No</th>
                        <th className="px-3 py-2 whitespace-nowrap"
                          onClick={() => handleSort('collected_by_name')}>
                            <div className='flex justify-center items-center gap-1'>
                              Collected By | Created On{"collected_by_name"}
                              {sortConfig.key === '' ? (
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
                      {filteredData.map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span
                                className={
                                  lead.incomplete_status === 1
                                    ? "text-blue-700 px-2 py-1 rounded-full font-semibold"
                                    : lead.incomplete_status === 0
                                    ? "text-yellow-700 px-2 py-1 rounded-full font-semibold"
                                    : "text-gray-700 px-2 py-1 rounded-full font-semibold"
                                }
                              >
                                {lead.incomplete_status === 1
                                  ? "Completed"
                                  : lead.incomplete_status === 0
                                  ? "Incompleted"
                                  : "Unknown"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}  

            {statusFilter === 'waste' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Waste Leads</h3>

                {filteredData.filter(lead => lead.waste_data === 1).length === 0 ?.length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.length === filteredData.length && filteredData.length > 0}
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
                      {filteredData.map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span
                                className={
                                  lead.waste_data === 1
                                    ? "text-purple-700 px-2 py-1 rounded-full font-semibold"
                                    : "text-gray-700 px-2 py-1 rounded-full font-semibold"
                                }
                              >
                                {lead.waste_data === 1 ? "Waste" : "Unknown"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {statusFilter === 'transferred' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Transferred Leads</h3>

                {filteredData.filter(lead => lead.transfer_status === 1).length === 0 ?(
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 text-left">
                        <th className="px-3 py-2 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.length === filteredData.length && filteredData.length > 0}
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
                      {filteredData.map((lead, index) => {
                        const isSelected = selectedLeadIds.includes(lead.id);
                        return (
                          <tr
                            key={lead.id}
                            className={`border-t border-gray-700 hover:bg-gray-800 ${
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
                              <div className="flex items-center gap-2">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span
                                className={
                                  lead.transfer_status === 1
                                    ? "text-indigo-700 px-2 py-1 rounded-full font-semibold"
                                    : "text-gray-700 px-2 py-1 rounded-full font-semibold"
                                }
                              >
                                {lead.transfer_status === 1 ? "Transferred" : "Unknown"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {statusFilter === 'repeated' && (
              <div className="border rounded border-gray-800 overflow-y-auto ">
                <h3 className="text-white m-5 font-semibold border-b border-gray-700">Waste Leads</h3>

                {filteredData.filter(lead => lead.transfer_status === 1).length === 0 ? (
                  <p className="text-gray-400 p-4">No leads found for this category.</p>
                ) : (
                  <table className="min-w-full text-white table-auto">
                    <thead>
                      <tr className="bg-gray-900 justify-between items-center text-center">
                        <th className="px-3 py-2 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.length === filteredData.length && filteredData.length > 0}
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
                      {filteredData
                        .filter(lead => lead.repeated_status === 0)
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
                            <td className="px-3 py-2 whitespace-nowrap ">
                              {lead.collected_by_name} ({formatDateTime(lead.added_date, lead.added_time)})
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <div className="flex items-center justify-center mr-0">
                                <div>
                                  {lead.name}
                                  <br />
                                  <small className="text-gray-400">Source: {lead.source}</small>
                                </div>
                                <FaPlus className="text-blue-500" onClick={() => {setSelectedLeads([lead]); setOpenModals(true);}}/>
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
                              <span
                                className={
                                  lead.repeated_status === 0
                                    ? "text-pink-700 px-2 py-1 rounded-full font-semibold"
                                    : lead.repeated_status === 1
                                    ? "text-orange-700 px-2 py-1 rounded-full font-semibold"
                                    : "text-gray-700 px-2 py-1 rounded-full font-semibold"
                                }
                              >
                                {lead.repeated_status === 0
                                  ? "Repeated"
                                  : lead.repeated_status === 1
                                  ? "Not Repeated"
                                  : "Unknown"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-6 overflow-y-auto">
          <div className="bg-[#191c24] rounded-xl w-full max-w-5xl p-4 m-auto ">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Lead Details Entry</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-red-500 hover:text-red-600 text-2xl transition-colors"
                aria-label="Close modal"
              >
                <FaTimes />
              </button>
            </div>

            
            {!addField && (
              <div className="flex flex-col items-center text-center space-y-3 mb-6">
                <h3 className="font-medium text-white">
                  *You can add leads here
                </h3>
                <div className="flex gap-4">
                  <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    addField === 'single'
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-800 text-white hover:bg-gray-700'
                  }`}
                    onClick={() => setAddField('single')}>
                    Single Entry
                  </button>
                  <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    addField === 'excel'
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      :'bg-gray-800 text-gray-200 hover:bg-gray-700'
                  }`}
                    onClick={() => setAddField('excel')}>
                    Excel File
                  </button>
                </div>
              </div>              
            )}

            {/* Single Entry Form */}
            {addField === "single" &&  (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className='flex flex-col'>
                      <label className="mb-1 font-semibold text-gray-200">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Full Name"
                        className="p-2 rounded bg-gray-800 w-full text-white"
                      />
                    </div>

                    {/* Contact */}
                    <div className='flex flex-col'>
                      <label className="mb-1 font-semibold text-gray-200 mr-2">Contact Number</label>
                      <input
                        type="tel"
                        name="contact"
                        value={formData.contact}
                        onChange={handleChange}
                        placeholder="Contact Number"
                        className="p-2 rounded bg-gray-800 w-full text-white"
                      />
                      {errors.contact && (
                        <p className="text-red-500 text-sm mt-1">{errors.contact}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div className='flex flex-col'>
                      <label className="mb-1 font-semibold text-gray-200 mr-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email"
                        className="p-2 rounded bg-gray-800 w-full text-white"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                      )}
                    </div>

                    {/* Lead Source */}
                    <div className='flex flex-col'>
                      <label className="mb-1 font-semibold text-gray-200 mr-2">Lead Source</label>
                      <select
                        name="source"
                        value={formData.source}
                        onChange={handleChange}
                        className="p-2 rounded bg-gray-800 w-full text-white"
                      >
                        <option value="">Select Lead Source</option>
                        {selectedLead?.leadCategories
                          ?.find((cat) => cat.id === leadCategoryId) // ✅ filter using id
                          ?.social_media_platforms?.map((platform, index) => (
                            <option key={index} value={platform.platform_name}>
                              {platform.platform_name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {leadFields.filter(f => {
                      const name = f.field_name?.toLowerCase().trim();
                      const fieldsToExclude = ['email', 'contact', 'contact number', 'full name', 'name', 'source'];
                      return name && !fieldsToExclude.includes(name);
                  }).length > 0 && (
                    <div className='mt-4 grid grid-cols-1 md:grid-cols-2 gap-4'>
                      {leadFields.filter(f => {
                        const name = f.field_name?.toLowerCase().trim();
                        const fieldsToExclude = ['email', 'contact', 'contact number', 'full name', 'name', 'source'];
                        return name && !fieldsToExclude.includes(name);
                      }).map((field, idx) => (
                        <div key={idx} className='flex flex-col'>
                          <label className='mb-1 text-gray-300'>{field.field_name}</label>
                          <input
                            name={field.field_name}
                            value={formData[field.field_name]}
                            onChange={handleChange}
                            placeholder={field.field_name}
                            className='p-2 rounded bg-gray-800 text-white w-full'
                            required
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    Submit
                  </button>
                </form>

            )}

            {addField === 'excel' && (
                <form onSubmit={handleUpload} className='space-y-5'>
                  <input type="file" onChange={handleFileChange} className='w-full p-2 rounded-lg text-gray-200' />
                  <button type='submit' className='px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded border'>Upload</button>
                </form>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className='fixed inset-0 flex items-center justify-center z-50'>
          <div className='absolute inset-0 bg-black/50' 
            onClick={() => setModalOpen(false)}></div>

            <div className='relative bg-white rounded-lg shadow-lg w-full max-w-xl p-6 z-10'>
              <h2 className='text-lg font-semibold mb-4'>Daily Lead Report - {formattedDate}</h2>

              {dayReport ? (
                <div className='space-y-3'>
                  {/* Total Leads */}
                  <div className='flex justify-between border-b pb-1'>
                    <span>Total Leads</span>
                    <span>{dayReport.total_leads}</span>
                  </div>

                  {/* Unverified Leads */}
                  <div className='flex justify-between border-b pd-1'>
                    <span>Unverified Leads</span>
                    <span>{dayReport.unverified_leads}</span>
                  </div>
                  <div className='ml-4 space-y-1 text-sm text-gray-600'>
                    <div className='flex justify-between'>
                      <span>Repeated</span>
                      <span>{dayReport.repeated_leads}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span>Waste</span>
                      <span>{dayReport.waste_leads}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span>Unverified (Exc. Repeated & Waste)</span>
                      <span>{dayReport.unverified_excl_rep_wast}</span>
                    </div>
                  </div>

                  {/* Verified Leads */}
                  <div className='flex justify-between border-b pd-1'>
                    <span>Verified Leads</span>
                    <span>{dayReport.verified_leads}</span>
                  </div>
                  <div className='ml-4 space-y-1 text-gray-600'>
                    <div className='flex justify-between'>
                      <span>Transferred</span>
                      <span>{dayReport.transferred_leads}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span>Pending to Transferred</span>
                      <span>{dayReport.pending_to_transfer}</span>
                    </div>                
                  </div>
                </div>
              ) : (
                <p className='text-gray-500'>No data available</p>
              )}

              <div className='border-t pt-3 mt-4'>
                <h2 className='text-red-500 font-semibold'>Click for note * =&gt;</h2>
                <ul className='list-disc list-inside text-gray-700 text-sm space-y-1'>
                  <li>Total Leads - Total leads collected on today</li>
                  <li>Unverified Leads - Total unverified leads collected today. It include both repeated and waste leads</li>
                  <li>Unverify Leads - Total unverified leads collected on today. It exclude both repeated and waste leads</li>
                  <li>Repeated Leads - Total number of repeated leads collected on today</li>
                  <li>Waste Leads - Total number of wast leads collected today</li>
                  <li>Verified Leads - Include both transferred leads and pending leads to transfer</li>
                  <li>Transfered Leads - Total transfered leads on today</li>
                  <li>Pending to Transfer - The count of today  collected leads where not be transfered</li>
                </ul>
              </div>

              {/* close button */}
              <div className='mt-6 flex justify-end'>
                <button onClick={()=>setModalOpen(false)}
                  className='px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700'>Close</button>
              </div>
            </div>
        </div>
      )}

      {openModals && Array.isArray(selectedLeads) && selectedLeads.length > 0 && (
        <div className="fixed top-24 right-6 z-50 w-[50rem] bg-[#191c24] rounded-xl shadow-2xl border border-gray-700 p-6 animate-fadeIn">
          
          {/* Header */}
          <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
            <h2 className="text-lg font-semibold text-white tracking-wide">
              Field Details
            </h2>
            <button
              onClick={() => setOpenModals(false)}
              className="text-red-400 hover:text-red-500 transition-colors duration-200"
              aria-label="Close"
            >
              <FaTimes size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="max-h-[65vh] overflow-y-auto space-y-5 pr-2 custom-scrollbar">
            {selectedLeads.map((item, id) => (
              <div
                key={id}
                className="p-4 border border-gray-700 rounded-lg bg-[#1e212a] hover:border-blue-500 transition-all duration-200 space-y-4"
              >
                {/* Basic Details */}
                <section>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3 border-b border-gray-700 pb-1">
                    Basic Details
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                    <div>
                      <label className="block text-xs text-gray-500">Name</label>
                      <p className="text-sm text-gray-300">{item.name || "N/A"}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">Email</label>
                      <p className="text-sm text-gray-300">{item.email || "N/A"}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">Contact</label>
                      <p className="text-sm text-gray-300">{item.contact || "N/A"}</p>
                    </div>
                  </div>
                </section>

                {/* Status Info */}
                <section className="bg-[#15171d] rounded-lg p-3">
                  <div className="grid grid-cols-3 gap-x-6 gap-y-2">
                    <p className={`text-sm font-semibold ${item.status === 0 ? "text-gray-400" : "text-green-400"}`}>
                      {item.status === 0 ? "Lead Not Verified" : "Lead Verified"}
                    </p>
                    <p className={`text-sm ${item.waste_data === 0 ? "text-gray-400" : "text-red-400"}`}>
                      {item.waste_data === 0 ? "Lead Not Waste" : "Lead Waste"}
                    </p>
                    <p className={`text-sm ${item.incomplete_status === 0 ? "text-gray-400" : "text-pink-400"}`}>
                      {item.incomplete_status === 0 ? "Not Marked as Incomplete" : "Lead is InComplete"}
                    </p>
                  </div>
                </section>

                {/* More Details */}
                <section>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3 border-b border-gray-700 pb-1">
                    More Details
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                    {/* Source */}
                    <div>
                      <label className="block text-xs text-gray-500">Source</label>
                      <p className="text-sm text-gray-300">{item.source || "N/A"}</p>
                    </div>

                    {/* Details */}
                    {item.details?.length > 0 &&
                      item.details.map((field, idx) => (
                        <div key={idx}>
                          <label className="block text-xs text-gray-500">{field.field_name}</label>
                          <p className="text-sm text-gray-300">{field.field_data || "N/A"}</p>
                        </div>
                      ))}
                  </div>
                </section>

              </div>
            ))}
          </div>
        </div>
      )}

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
  );
}

