import axios from 'axios';
import React, { useEffect, useState } from 'react';
import config from '../../../utils/config';
import Manager_sidebar from '../Manager_sidebar';
import Manager_topbar from '../Manager_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function Manager_Allocation_Leads() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('user_id');

  const [allDataBank, setAllDataBank] = useState([]);
  const [dataBank, setDataBank] = useState([]);
  const [search, setSearch] = useState('');
  const [bulkAction, setBulkAction] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  const [clientFilter, setClientFilter] = useState('');
  const [clientList, setClientList] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categoryList, setCategoryList] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [employeeList, setEmployeeList] = useState([]);
  const [hrFilter, setHrFilter] = useState('');
  const [hrList, setHrList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch clients
  useEffect(() => {
    if (!userId) return;
    axios.get(`${config.baseurl}/get_clients/?user_id=${userId}`)
      .then(res => setClientList(res.data.data || []))
      .catch(() => toast.error('Failed to fetch clients'));
  }, [userId]);

  // Fetch categories based on client
  useEffect(() => {
    if (!clientFilter) return setCategoryList([]);
    axios.get(`${config.baseurl}/get_lead_category/?client_id=${clientFilter}`)
      .then(res => setCategoryList(res.data.data || []))
      .catch(() => toast.error('Failed to fetch categories'));
  }, [clientFilter]);

  // Fetch employees
  useEffect(() => {
    axios.get(`${config.baseurl}/get_all_employees/`, { params: { user_id: userId } })
      .then(res => setEmployeeList(res.data.data || []))
      .catch(() => toast.error('Failed to fetch employees'));
  }, [userId]);

  // Fetch HR
  useEffect(() => {
    axios.get(`${config.baseurl}/get_all_hr/`, { params: { user_id: userId } })
      .then(res => setHrList(res.data.data || []))
      .catch(() => toast.error('Failed to fetch HR'));
  }, [userId]);

  // Fetch DataBank and enrich with HR info
useEffect(() => {
  const fetchDataBank = async () => {
    try {
      const [dataBankRes, hrRes] = await Promise.all([
        axios.get(`${config.baseurl}get_data_bank/`),
        axios.get(`${config.baseurl}/get_all_hr/`, { params: { user_id: userId } })
      ]);

      if (dataBankRes.status === 200) {
        const data = dataBankRes.data.data || [];
        const hrData = hrRes.data.data || [];

        console.log('data',data)
        console.log('hrData',hrData)

        const mergedData = data.map(item => ({
          ...item,
          hr_deatils:hrData
        }));

        // Default: only Not Attended
        const notAttended = mergedData.filter(item => item.lead_status === 'Not Attended');

        setAllDataBank(mergedData); // store all for filtering
        setDataBank(notAttended); // only Not Attended in table initially
      }
    } catch (error) {
      toast.error('Failed to fetch data bank');
    }
  };

  fetchDataBank();
}, [userId]);

console.log('dataBank', dataBank)

const handleFilters = () => {
  let filtered = [...allDataBank]; // start from all leads

  // Client Filter
  console.log('clientFilter',clientFilter)
  if (clientFilter) {
    filtered = filtered.filter(item =>
      String(item.lead.client_id) === String(clientFilter)
    );
  console.log('After clientFilter',filtered.length,filtered)

  }

  // Category Filter
  console.log('categoryFilter',categoryFilter)
  if (categoryFilter) {
    filtered = filtered.filter(item =>
      String(item.lead.lead_category) === String(categoryFilter)
    );
  console.log('After categoryFilter',filtered.length,filtered)
  }

  // Employee Filter
  console.log('employeeFilter',employeeFilter)
  if (employeeFilter) {
    filtered = filtered.filter(item =>
      String(item.lead.collected_by_name) === String(employeeFilter)
    );
  console.log('After employeeFilter',filtered.length,filtered)
  }

  // HR Filter
if (hrFilter) {
  filtered = filtered.filter(item =>
    item.hr_deatils?.some(hr => String(hr.id) === String(hrFilter))
  );
  console.log('hrFilter', hrFilter);
  console.log('After hrFilter', filtered.length, filtered);
}


  // Start Date Filter
  console.log('startDate',startDate)
  if (startDate) {
    filtered = filtered.filter(item =>
      new Date(item.allocated_date) >= new Date(startDate)
    );
  console.log('After startDate filter',startDate)
  }

  // End Date Filter
  console.log('End Date Filter',endDate)
  if (endDate) {
    filtered = filtered.filter(item =>
      new Date(item.allocated_date) <= new Date(endDate)
    );
  console.log('After endDate filter',endDate)
  }

  // Status Filter
  const statusMap = {
    not_attended: "Not Attended",
    allocated: "Allocated",
    opened: "Opened",
    closed: "Closed"
  };

  if (statusFilter) {
    filtered = filtered.filter(item => item.lead_status === statusMap[statusFilter]);
  }
  // Else: show all statuses (do nothing)

  setDataBank(filtered);
  setCurrentPage(1);
};

  // Toggle select lead
  const toggleSelectLead = id => setSelectedLeadIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const toggleSelectAll = () => {
    const selectable = dataBank.map(i => i.lead?.id).filter(Boolean);
    setSelectedLeadIds(prev => prev.length === selectable.length ? [] : selectable);
  };

  // Bulk Action
const handleAction = async () => {
  if (!bulkAction) return toast.warning('Select HR for allocation');
  if (!selectedLeadIds.length) return toast.warning('Select at least one lead');

  try {
    const res = await axios.post(`${config.baseurl}upload_manager_databank_status/`, {
      lead_ids: selectedLeadIds,
      hr_id: bulkAction
    });

    if (res.status === 200) {
      toast.success('Leads updated successfully');

      // ✅ Update allDataBank (keep everything updated)
      setAllDataBank(prev =>
        prev.map(item =>
          selectedLeadIds.includes(item.lead?.id)
            ? { ...item, lead_status: "Allocated", hr_id: bulkAction }
            : item
        )
      );

      // ✅ Update dataBank (hide allocated ones if filter = Not Attended)
      setDataBank(prev =>
        prev
          .map(item =>
            selectedLeadIds.includes(item.lead?.id)
              ? { ...item, lead_status: "Allocated", hr_id: bulkAction }
              : item
          )
          .filter(item => item.lead_status === "Not Attended") // remove allocated
      );

      setSelectedLeadIds([]);
      setBulkAction('');
    }
  } catch {
    toast.error('Failed to update leads');
  }
};

  // Sorting
  const handleSort = key => setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' }));
  const sortedData = [...dataBank].sort((a, b) => {
    if (!sortConfig.key) return 0;
    let aValue = ''
    let bValue = ''

    switch(sortConfig.key){
      case 'generated_data':
        aValue = a.generated_data || ''
        bValue = b.generated_data || ''
        break;
      case 'name':
        aValue = a.lead?.name || ''
        bValue = b.lead?.name || ''
        break;
      case 'email':
        aValue = a.lead?.email || ''
        bValue = b.lead?.email || ''
        break;
      case 'contact':
        aValue = a.lead?.contact || ''
        bValue = b.lead?.contact || ''
        break;
      default:
        aValue = a[sortConfig.key] || '';
        bValue = b[sortConfig.key] || '';
    }
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  console.log('Sorted Data', sortedData)

  // Search
  const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase()
    return (
      (item.generated_data || '').toLowerCase().includes(searchLower) ||
      (item.lead?.name || '').toLowerCase().includes(searchLower) ||
      (item.lead?.email || '').toLowerCase().includes(searchLower) ||
      (item.lead?.contact || '').toLowerCase().includes(searchLower) ||
      (item.lead_status || '').toLowerCase().includes(searchLower)
    )
  }
  );
  console.log('filteredData',filteredData)

  // Pagination
  const startIndex = (currentPage - 1) * itemPerPage;
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage);
  const totalPages = Math.ceil(filteredData.length / itemPerPage);

  console.log('Pagination', pagination)
  console.log('totalPages', totalPages)

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Manager_sidebar />
      </div>

      <div className="md:ml-52 w-full min-h-screen bg-black flex flex-col">
        <Manager_topbar />
        <Breadcrumb items={[{ label: 'Dashboard', path: '/data_manager_dashboard' }, { label: 'Allocation Leads', path: '/data_managerallocation_leads' }]} />

        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800 space-y-6">

            {/* Filters & Bulk */}
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-9 gap-4 mb-6">
              <select 
                value={itemPerPage} 
                onChange={e => { setItemPerPage(Number(e.target.value)); setCurrentPage(1); }} 
                className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white w-full"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <select 
                value={clientFilter} 
                onChange={e => { setClientFilter(e.target.value); setCategoryFilter(''); }} 
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
              >
                <option value="">Select Client</option>
                {clientList.map
                  (c => 
                    <option key={c.id} value={c.id}>
                      {c.client_name}
                    </option>
                  )
                }
              </select>
              <select value={categoryFilter} disabled={!clientFilter} onChange={e => setCategoryFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full">
                <option value="">Select Category</option>
                {categoryList.map(c => <option key={c.id} value={c.id}>{c.lead_collection_for}</option>)}
              </select>
              <select value={employeeFilter} onChange={e => setEmployeeFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full">
                <option value="">Select Executive</option>
                {employeeList.map(e => <option key={e.id} value={e.emp_id}>{e.emp_name}</option>)}
              </select>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full" />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full" />
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full">
                <option value="">All Status</option>
                <option value="not_attended">Not Attended</option>
                <option value="allocated">Allocated</option>
                <option value="opened">Opened</option>
                <option value="closed">Closed</option>
              </select>
              <select value={hrFilter} onChange={e => setHrFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full">
                <option value="">Select HR</option>
                {hrList.map(hr => <option key={hr.id} value={hr.id}>{hr.emp_name}</option>)}
              </select>
              <button type="button" onClick={handleFilters} className="bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md">
                <FaSearch size={16} />
              </button>
            </div>

            {/* Bulk & Search */}
            <div className="flex flex-col sm:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex flex-row items-center gap-2">
                <div className="text-sm text-blue-500 border border-gray-700 bg-gray-800 rounded px-3 py-2 text-center">{selectedLeadIds.length}</div>
                <select value={bulkAction} onChange={e => setBulkAction(e.target.value)} className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white">
                  <option value="">Select HR</option>
                  {hrList.map(hr => <option key={hr.id} value={hr.id}>{hr.emp_name}</option>)}
                </select>
                <button type="button" onClick={handleAction} className="bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded text-white text-sm">Allocate</button>
              </div>
              <div className="relative w-full md:w-1/3">
                <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700" />
                {search && <button type="button" onClick={() => setSearch('')} className="absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close" />}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto pb-6">
              {pagination.length === 0 ? <div className="text-gray-500 py-6 text-center">No Lead Data Found</div> : (
                <table className="w-full text-sm text-white border-separate border-spacing-y-2">
                  <thead className="sticky top-0 z-10">
                    <tr className="text-gray-300 bg-gray-800/70 backdrop-blur-md">
                      <th className="px-3 py-2 text-center whitespace-nowrap">No</th>
                      <th className="px-3 py-2 text-center whitespace-nowrap">
                        <input type="checkbox" checked={selectedLeadIds.length === dataBank.length && dataBank.length > 0} onChange={toggleSelectAll} className="cursor-pointer accent-blue-500" />
                      </th>
                      <th className="px-3 py-2 text-center whitespace-nowrap"
                        onClick={() => handleSort('generated_date')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                           Add Date{''}
                           {sortConfig.key === 'generated_date' ? (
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
                      <th className="px-3 py-2 text-center whitespace-nowrap"
                        onClick={() => handleSort('name')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                           Name{''}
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
                      <th className="px-3 py-2 text-center whitespace-nowrap"
                        onClick={() => handleSort('email')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Email Id{''}
                           {sortConfig.key === 'email' ? (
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
                      <th className="px-3 py-2 text-center whitespace-nowrap"
                        onClick={() => handleSort('contact')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Contact{''}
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
                      <th className="px-3 py-2 text-center whitespace-nowrap">Status</th>
                      <th className="px-3 py-2 text-center whitespace-nowrap">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.
                      map((item, index) => {
                      const isSelected = item.lead ? selectedLeadIds.includes(item.lead.id) : false;
                      return (
                        <tr key={item.id} onClick={() => navigate(`/lead_tracker/${item.id}`, { state: { leadId: item.lead?.id, dataBankId: item.id } })} className={`border-t border-gray-700 hover:bg-gray-800 ${isSelected ? 'bg-gray-700' : 'bg-gray-800'}`}>
                          <td className="px-3 py-3 text-center whitespace-nowrap">{index + 1}</td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <input type="checkbox" checked={isSelected} onClick={e => e.stopPropagation()} onChange={() => toggleSelectLead(item.lead.id)} className="cursor-pointer accent-blue-500" />
                          </td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">{item.generated_data}</td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">{item.lead?.name || ''}</td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">{item.lead?.email}</td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">{item.lead?.contact}</td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">
                            <span className={`px-3 py-2 rounded-lg text-xs font-medium ${item.lead_status === 'Not Attended' ? 'text-blue-500 border border-blue-500' : item.lead_status === 'Allocated' ? 'text-purple-500 border border-purple-500' : item.lead_status === 'Opened' ? 'text-green-500 border border-green-500' : item.lead_status === 'Closed' ? 'text-red-500 border border-red-500' : 'text-gray-500 border border-gray-500'}`}>
                              {item.lead_status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center whitespace-nowrap">
                            <button onClick={e => { e.stopPropagation(); navigate(`/lead_tracker/${item.id}`, { state: { leadId: item.lead?.id, dataBankId: item.id } }); }} className="px-3 py-1.5 rounded-lg border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white transition duration-200">Details</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className="text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>Showing {startIndex + 1} to {startIndex + pagination.length} of {filteredData.length} entries</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-3 py-2 rounded-lg bg-gray-700 text-white disabled:opacity-50">Prev</button>
                <span className="text-gray-300 px-3 py-1">{currentPage}</span>
                <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50">Next</button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
