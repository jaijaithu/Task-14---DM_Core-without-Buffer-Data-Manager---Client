import React, { useEffect, useState } from 'react'; 
import Executive_sidebar from '../Executive_sidebar';
import Executive_topbar from '../Executive_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { useLocation } from 'react-router-dom';
import { FaTimes, FaTrash, FaPlus, FaSort } from 'react-icons/fa';
import axios from 'axios';
import config from '../../../utils/config';
import {toast} from 'react-toastify'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'

export default function Executive_AddLead() {
  const location = useLocation();
  const userId = localStorage.getItem("user_id");
  console.log('userId', userId)
    const { task, leadCategory } = location.state || {}
  
    // Log once to debug
    useEffect(() => {
      console.log('Received task:', task);
      console.log('Lead Categories:', leadCategory);
    }, [task, leadCategory]);
  
  const [search, setSearch] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [clients, setClients] = useState([]);
  const [leads, setLeads] = useState([]);
  const [leadFields, setLeadFields] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    email: '',
    source: '',
  });
  const [selectedLead, setSelectedLead] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [sortConfig, setSortConfig] = useState({key:null,direction:'asc'})
  
  const fieldsToExclude = ['email', 'contact', 'contact number', 'full name', 'name', 'source'];

  const generateExcel = () => {
    if (!leads || leads.length === 0) {
      alert('No leads to export.');
      return;
    }

    // ✅ Exclude index column & clean header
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

    // ✅ Prepare export data
    const dataToExport = leads.map((lead) => {
      const baseData = {
        'Name': lead.name,
        'Email': lead.email,
        'Contact Number': lead.contact,
        'Source': lead.source,
      };

      // Append dynamic fields
      dynamicFields.forEach(field => {
        const found = lead.details.find(d => d.field_name === field);
        baseData[field] = found ? found.field_data : '';
      });

      return baseData;
    });

    // ✅ Create workbook
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');

    // ✅ Replace special characters in file name
    const safeClientName = task.client_name.replace(/[^a-zA-Z0-9-_]/g, '_');
    const fileName = `${safeClientName}_leads.xlsx`;

    // ✅ Trigger download
    XLSX.writeFile(workbook, fileName);
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "email") {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!emailValid && value !== "") {
        toast.error("Invalid email format");
        // Optionally: return here if you want to prevent updating formData on invalid input
      }
    }

    if (name === "contact") {
      if (!/^\d{0,10}$/.test(value)) {
        toast.error("Phone number must be digits only and max 10 digits");
        return; // ignore invalid input (don’t update formData)
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      toast.error("Please select a file.");
      return;
    }

    if (!task?.executive || !task?.id || !leadCategory?.fields?.length) {
      toast.error("Missing required IDs: executive, task, or lead category.");
      return;
    }
    const leadCategoryId = leadCategory.fields[0].field_lead_category

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('executive_id', task.executive);
    formData.append('task_id', task.id);
    formData.append('lead_category', leadCategoryId);

    try {
      const res = await axios.post(
        `${config.baseurl}upload_lead_file/`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            console.log(`Upload progress: ${percentCompleted}%`);
          }
        }
      );

      toast.success(res.data?.message || "File uploaded successfully!");
      setIsUploadModalOpen(false);
      setSelectedFile(null);
      await fetchExecutiveAndLeads();
    } catch (err) {
      console.error('Upload failed:', err);
      toast.error(err.response?.data?.error || "Error uploading file.");
    }
  };

  const fetchExecutiveAndLeads = async () => {
    try {
      const clientId = task?.id;
      // const userId = localStorage.getItem('user_id'); // 👈 this is LogRegister_Details.id

      if (!clientId || !userId) {
        console.error('Missing clientId or userId!');
        return;
      }

      console.log('Fetching leads for client_id:', clientId, 'user_id:', userId);

      const leadsRes = await axios.get(
        `${config.baseurl}get_leads/?client_id=${clientId}&user_id=${userId}`
      );

      console.log('leadRes', leadsRes);

      if (leadsRes.status === 200 && Array.isArray(leadsRes.data?.data)) {
        setLeads(leadsRes.data.data);
      } else {
        console.error('Leads API returned unexpected data:', leadsRes.data);
        setLeads([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    if (task && leadCategory) {
      fetchExecutiveAndLeads();
    }
  }, [task, leadCategory]);

  useEffect(() => { 
    console.log('leads', leads); 
  }, [leads]);

  // ✅ Fetch dynamic lead fields
  useEffect(() => {
    if (leadCategory?.fields?.length > 0) {
      setLeadFields(leadCategory.fields);
    }
  }, [leadCategory]);

  // ✅ Initialize form data with dynamic fields
  useEffect(() => {
    if (leadFields.length > 0) {
      setFormData((prev) => {
        const updated = { ...prev };
        leadFields.forEach((field) => {
          if (!(field.field_name in updated)) {
            updated[field.field_name] = '';
          }
        });
        return updated;
      });
    }
  }, [leadFields]);

  // ✅ Submit with final validation
  const handleSubmit = async (e) => { 
    e.preventDefault();

    // Basic validations
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email address (must include @).");
      return;
    }

    if (!/^\d{10}$/.test(formData.contact)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    // Ensure we have a lead category ID
    const leadCategoryId = leadCategory?.fields?.[0]?.field_lead_category || null;
    if (!leadCategoryId) {
      toast.error("Lead category ID is missing!");
      return;
    }

    try {
      const excludedKeywords = ['email', 'contact', 'full name', 'source'];

      const details = leadFields
        .filter((field) => {
          const name = field.field_name?.toLowerCase() || '';
          const desc = field.field_discription?.toLowerCase() || '';
          return !excludedKeywords.some((keyword) => name.includes(keyword) || desc.includes(keyword));
        })
        .map((field) => ({
          field_name: field.field_name,
          field_data: formData[field.field_name] || '',
        }));

      const payload = {
        task_id: task?.id,
        executive_id: task?.executive,
        lead_category_id: leadCategoryId, // ✅ Always set
        name: formData.name,
        contact: formData.contact,
        email: formData.email,
        source: formData.source,
        details,
      };

      console.log('Payload to send:', payload);

      await axios.post(`${config.baseurl}add_leads/`, payload);
      await fetchExecutiveAndLeads();
      setIsAddModalOpen(false);
      toast.success("Lead added successfully!");
    } catch (error) {
      console.error('Error adding lead:', error);
      toast.error("Failed to add lead. Please try again.");
    }
  };

  const handleRemoveDuplicates = async () => {
    const seen = new Set();
    const filteredLeads = [];
    const removedLeads = [];

    for (const lead of leads) {
      const key = `${lead.email}-${lead.contact}`;
      if (seen.has(key)) {
        removedLeads.push(lead);
      } else {
        seen.add(key);
        filteredLeads.push(lead);
      }
    }

    console.log('Removed lead IDs to delete:', removedLeads.map(l => l.id));

    setLeads(filteredLeads);

    const removedLeadIds = removedLeads.map((lead) => lead.id);

    if (removedLeadIds.length === 0) {
      toast.info("No duplicates found!");
      return;
    }

    try {
      await axios.delete(`${config.baseurl}delete_duplicate_leads/`, {
        data: { lead_ids: removedLeadIds },
      });
      toast.success("Removed duplicates from backend too!");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Failed to remove duplicates from backend.");
    }
  };

  const handleDelete = async(leadId) => {
    try{
      if(!window.confirm('Are you sure you want to delete this lead?')){
        return;
      }
        
      const deleteRes = await axios.delete(`${config.baseurl}delete_lead/${leadId}`)
      setLeads(prev => prev.filter(lead => lead.id !== leadId))
      toast.success('Lead deleted Successfully')
    }catch(error){
      console.error('Failed to delete:',error)
      toast.error('Failed to delete lead')
    }
  }

  const handleSort = (key) => {
    setSortConfig((prev) =>({
      key,
      direction : prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const sortedData = [...leads].sort((a,b) => {
    if(!sortConfig.key) return 0;
    const aValue = a[sortConfig.key] || '';
    const bValue = b[sortConfig.key] || '';
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0    
  })

  const filteredItems = sortedData.filter((items) => 
    Object.values(items).some((item) => 
      String(item).toLowerCase().includes(search.toLowerCase())
    )
  )
  console.log('filtered Data',filteredItems)
  const totalPages = itemsPerPage === 'all' ? 1 : Math.ceil(filteredItems.length/itemsPerPage)
  
  const pagination = itemsPerPage === 'all' 
    ? filteredItems
    :filteredItems.slice((currentPage - 1)* itemsPerPage, currentPage * itemsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [search,itemsPerPage])

  const generateInitialFormData = (leadFields) => {
    const baseFields = {
      name: '',
      contact: '',
      email: '',
      source: '',
    };

    // Add dynamic fields from leadFields
    leadFields?.forEach((field) => {
      baseFields[field.field_name] = '';
    });

    return baseFields;
  };

  useEffect(() => {
    if (isAddModalOpen) {
      setFormData(generateInitialFormData(leadFields));
    }
  }, [isAddModalOpen, leadFields]);


  return (
    <div className='flex'>
      <div className='md:52 md:fixed h-screen bg-gray-800'>
        <Executive_sidebar />
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Executive_topbar />
        <Breadcrumb
          items={[
            { label: "Work Section", path: "/executive_worksection" },
            { label: "Ongoing Works", path: "/executive_ongoing_work" },
            { label: "Add Daily Works", path: "/executive_add_lead_dailywork" },
          ]}
        />

        <div className='p-4'>
          <div className='rounded-lg p-4 bg-[#191c24] mb-4'>
            <div className='flex justify-between mb-3'>
              <h2 className='text-2xl font-semibold text-white'>
                {task ? `${task.client_name} - Lead List` : 'Lead List'}
              </h2>
            </div>

            <div className='flex flex-wrap gap-2 mb-3'>
              <button className='text-sm px-2 py-1 rounded border border-violet-500 text-violet-500 hover:bg-violet-600 hover:text-white'>
                Lead - {leads.length}
              </button>
              <button className='text-sm px-2 py-1 rounded border border-gray-200 text-gray-200 hover:bg-gray-400 hover:text-white'
                onClick={() => setIsAddModalOpen(true)}>
                Data Form
              </button>
              <button className='text-sm px-2 py-1 rounded border border-green-500 text-green-500 hover:bg-green-600 hover:text-white'
                onClick={handleRemoveDuplicates}
              >
                Remove Duplication
              </button>
              <button className='text-sm px-2 py-1 rounded border border-red-500 text-red-500 hover:bg-red-600 hover:text-white'
                onClick={generateExcel}>
                File Download
              </button>
              <button className='text-sm px-2 py-1 rounded border border-blue-600 text-blue-500 hover:bg-blue-600 hover:text-white'
                onClick={() => setIsUploadModalOpen(true)}>
                File Upload
              </button>
            </div>

            <div className='flex flex-row gap-2 justify-between mb-2'>
              <select value={itemsPerPage} onChange={e => setItemsPerPage(e.target.value === 'all' ? 'all' : Number(e.target.value))} className='bg-gray-800 text-white p-2 rounded'>
                <option value="10">10</option>
                <option value="50">50</option>
                <option value="all">All</option>
              </select>
              <div className='flex'>
                <input placeholder='Search...' value={search} onChange={e => setSearch(e.target.value)} className='bg-gray-800 text-white p-2 rounded'/>
                {search && <button onClick={() => setSearch('')} aria-label="Clear search" className='bg-red-500 text-white px-2'><FaTimes/></button>}
              </div>
            </div>
          </div>
          {/* Table */}
          {Array.isArray(leads) && leads.length > 0 ? (
            <>
              <div className='overflow-x-auto'>
                <table className='min-w-max w-full text-sm text-center'>
                  <thead>
                    <tr className='text-gray-300 text-sm border-b border-gray-700'>
                      {[
                        { label: 'No' },
                        { label: 'Action' },
                        { label: 'Collected On', key: 'collected_by_name' },
                        { label: 'Name', key: 'name' },
                        { label: 'Email', key: 'email' },
                        { label: 'Contact', key: 'contact' },
                        { label: 'Lead Source', key: 'source' },
                        { label: 'Details' },
                        { label: 'Status', key: 'status' },
                        { label: 'Repeated', key: 'repeated_status' },
                      ].map((col, idx) => (
                        <th key={idx} className='px-3 py-2 whitespace-nowrap'>
                          <div
                            className={`flex items-center justify-center gap-1 ${col.key ? 'cursor-pointer hover:text-white transition-colors' : ''}`}
                            onClick={() => col.key && handleSort(col.key)}
                          >
                            <span>{col.label}</span>
                            {col.key && <FaSort className='text-xs opacity-70' />}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.map((lead, index) => (
                      <tr key={index} className='border-b border-gray-700 text-white'>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          {(currentPage - 1) * (itemsPerPage === 'all' ? filteredItems.length : itemsPerPage) + index + 1}
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <button onClick={() => handleDelete(lead.id)} className='text-red-500 hover:text-red-700'><FaTrash /></button>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.collected_by_name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.email}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.contact}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.source}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <button
                            onClick={() => setSelectedLead(lead)}
                            className='border border-blue-500 px-2 py-1 rounded-md hover:bg-blue-700'
                          >
                            Details
                          </button>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.status ? 'Verified' : 'Pending'}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{lead.repeated}</td>
                        {/* <td className='px-3 py-2 whitespace-nowrap'>{lead.repeated ? 'Yes' : 'No'}</td> */}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className='text-gray-400 text-xs mt-2 flex items-center justify-between flex-wrap gap-2'>
                Showing {(currentPage - 1) * (itemsPerPage === 'all' ? filteredItems.length : itemsPerPage) + 1}
                {/* to {(currentPage - 1) * (itemsPerPage === 'all' ? filteredItems.length : itemsPerPage) + pagination.length} */}
                of {filteredItems.length} entries

                {itemsPerPage !== 'all'  && (
                <div className='flex justify-center mt-4 gap-2'>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className='px-2 py-1 rounded bg-blue-700 text-white disabled:opacity-50'
                  >
                    Prev
                  </button>
                  <span className='text-gray-300 px-2'>{currentPage}</span>
                  {/* <span className='text-gray-300 px-2'>Page {currentPage} of {totalPages}</span> */}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className='px-2 py-1 rounded bg-red-700 text-white disabled:opacity-50'
                  >
                    Next
                  </button>
                </div>
              )}

              </div>

            </>
          ) : (
            <div className='flex justify-center items-center mt-6'>
              No Data found
            </div>
          )}
              </div>
            </div>

          {selectedLead && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
              <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 relative'>
                <div className='flex justify-between items-center mb-4'>
                  <h2 className='text-xl font-bold text-white'>Lead Details</h2>
                  <button
                    onClick={() => setSelectedLead(null)}
                    className='text-red-500 hover:text-red-600 text-xl'
                  >
                    <FaTimes />
                  </button>
                </div>
                <div className='space-y-2 text-gray-200'>
                  {selectedLead.details && selectedLead.details.length > 0 ? (
                    selectedLead.details.map((d, idx) => (
                      <div key={idx}>
                        <span className='font-semibold'>{d.field_name}:</span> {d.field_data}
                      </div>
                    ))
                  ) : (
                    <div>No details available.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ✅ Add Lead Modal */}
          {isAddModalOpen && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
              <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto'>
                <div className='flex justify-between items-center mb-4'>
                  <h2 className='text-xl font-bold text-white'>Lead Details Entry</h2>
                  <button onClick={() => setIsAddModalOpen(false)} className='text-red-500 hover:text-red-600 text-xl'>
                    <FaTimes />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className='space-y-6'>
                  {/* Static fields */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='mb-1 font-semibold text-gray-200'>Full Name</label>
                      <input name='name' value={formData.name} onChange={handleChange} placeholder='Full Name'
                        className='p-2 rounded bg-gray-800 text-white w-full' required />
                    </div>
                    <div>
                      <label className='mb-1 font-semibold text-gray-200'>Contact Number</label>
                      <input name='contact' value={formData.contact} onChange={handleChange} placeholder='Enter Contact Number'
                        className='p-2 rounded bg-gray-800 text-white w-full' required />
                    </div>
                    <div>
                      <label className='mb-1 font-semibold text-gray-200'>Email</label>
                      <input type='email' name='email' value={formData.email} onChange={handleChange} placeholder='Enter Email'
                        className='p-2 rounded bg-gray-800 text-white w-full' required />
                    </div>
                    <div>
                      <label className='mb-1 font-semibold text-gray-200'>Lead Source</label>
                      <select name='source' value={formData.source} onChange={handleChange}
                        className='p-2 rounded bg-gray-800 text-white w-full' required>
                        <option value="">Select Source</option>
                        {task?.social_media_targets?.map((item, id) => (
                          <option key={id} value={item.platform_name}>{item.platform_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Dynamic fields */}
                  {leadFields.filter(f => {
                      const name = f.field_name?.toLowerCase().trim();
                      return name && !fieldsToExclude.includes(name);
                  }).length > 0 && (
                    <div className='mt-4 grid grid-cols-1 md:grid-cols-2 gap-4'>
                      {leadFields.filter(f => {
                        const name = f.field_name?.toLowerCase().trim();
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
                  <div className='flex justify-end'>
                    <button type='submit' className='flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded'>
                      <FaPlus /> Submit
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ✅ File Upload Modal */}
          {isUploadModalOpen && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4'>
              <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 relative'>
                <div className='flex justify-between items-center mb-4'>
                  <h2 className='text-xl font-bold text-white'>Upload Lead File</h2>
                  <button onClick={() => setIsUploadModalOpen(false)} className='text-red-500 hover:text-red-600 text-xl'>
                    <FaTimes />
                  </button>
                </div>
                <form onSubmit={handleUpload}>
                  <input type='file' onChange={handleFileChange} className='w-full text-gray-200 mb-4' />
                  <button type='submit' className='px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded'>Upload</button>
                </form>
              </div>
            </div>
          )}      
    </div>
  );
}
