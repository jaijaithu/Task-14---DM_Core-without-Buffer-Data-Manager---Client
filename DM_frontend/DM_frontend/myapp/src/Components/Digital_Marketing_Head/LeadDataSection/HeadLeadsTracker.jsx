import React, { useEffect, useState } from 'react';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import { FaFileAlt, FaFileExcel, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx'

export default function HeadLeadsTracker() {
  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id');
  const [search, setSearch] = useState('');
  const [followupStatus, setFollowupStatus] = useState([]);
  const [telecallerFilter, setTelecallerFilter] = useState('');
  const [allTracker, setAllTracker] = useState([]);
  const [leadTracker, setLeadTracker] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [empStartDate, setEmpStartDate] = useState('');
  const [empEndDate, setEmpEndDate] = useState('');
  const [teleStartDate, setTeleStartDate] = useState('');
  const [teleEndDate, setTeleEndDate] = useState('');
  const [followupStatusFilter, setFollowupStatusFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [employeeList, setEmployeeList] = useState([]);
  const [telecallerList, setTelecallerList] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Format date
  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-');
    return new Date(year, month - 1, day);
  };

  // Fetch lead tracker
  const fetchLeadTracker = async () => {
    try {
        const res = await axios.get(`${config.baseurl}get_leads_tracker/`);
        if (res.status === 200 && Array.isArray(res.data.data)) {
        
        // simple way: keep only the latest record per lead
        const deduped = Object.values(
            res.data.data.reduce((acc, curr) => {
            const leadId = curr.lead?.id || curr.lead;
            acc[leadId] = curr; // latest one will overwrite previous
            return acc;
            }, {})
        );

        setAllTracker(deduped);
        setLeadTracker(deduped);
        } else {
        toast.error('No Leads Tracker Found');
        }
    } catch (error) {
        console.error('Error fetching leads tracker:', error);
        toast.error('Failed to fetch leads tracker');
    }
  };

  useEffect(() => {
    fetchLeadTracker();
  }, []);
  console.log('leadTracker',leadTracker)

  // Fetch clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await axios.get(`${config.baseurl}/get_clients/`, {
          params: { user_id: userId },
        });
        if (res.status === 200) {
          setClientList(res.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch clients:', error);
        toast.error('Failed to fetch clients');
      }
    };
    if (userId) fetchClients();
  }, [userId]);
  console.log('Clients',clientList)

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (clientFilter) {
          const res = await axios.get(
            `${config.baseurl}/get_lead_category/?client_id=${clientFilter}`
          );
          setCategoryList(res.data.data);
        } else {
          setCategoryList([]);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        toast.error('Failed to fetch categories');
      }
    };
    fetchCategories();
  }, [clientFilter]);
  console.log('category',categoryList)

  // Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${config.baseurl}/get_all_employees/`, {
          params: { user_id: userId },
        });
        if (res.status === 200) {
          setEmployeeList(res.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch employees:', error);
        toast.error('Failed to fetch employees');
      }
    };
    fetchEmployees();
  }, [userId]);
  console.log('employees',employeeList)

  // Fetch followup status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_followup_status/`);
        if (res.status === 200) {
          setFollowupStatus(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching followup status:', error);
        toast.error('Failed to fetch followup status');
      }
    };
    fetchStatus();
  }, []);
  console.log('Followup status',followupStatus)

  // Fetch telecallers
  useEffect(() => {
    const fetchTelecallers = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_all_hr_executives/?user_id=${userId}`);
        if (res.status === 200) {
          setTelecallerList(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching telecallers:', error);
        toast.error('Failed to fetch telecallers');
      }
    };
    fetchTelecallers();
  }, []);
  console.log('telecallers',telecallerList)

  const handleFilter = () => {
      let filtered = [...allTracker]
      console.log('Initial Count:', filtered.length, filtered)

      const hasStatus = !!statusFilter
      const hasFollowup = !!followupStatusFilter
      const hasClient = clientFilter || categoryFilter || employeeFilter || empStartDate || empEndDate
      const hasTelecaller = telecallerFilter || teleStartDate || teleEndDate

      if (hasStatus && !hasFollowup && !hasClient && !hasTelecaller) {
        filtered = filterByStatus(filtered)
      }
      if (!hasStatus && hasFollowup && !hasClient && !hasTelecaller) {
        filtered = filterByFollowup(filtered)
      }

      if (!hasStatus && !hasFollowup && hasClient && !hasTelecaller) {
        filtered = filterByClient(filtered)
      }

      if (!hasStatus && !hasFollowup && !hasClient && hasTelecaller) {
        filtered = filterByTelecaller(filtered)
      }

      else {
        if(hasStatus) filtered = filterByStatus(filtered)
        if(hasFollowup) filtered = filterByFollowup(filtered)
        if(hasClient) filtered = filterByClient(filtered)
        if(hasTelecaller) filtered = filterByTelecaller(filtered)
      }
      console.log('Final filtered count:', filtered.length,filtered)
      setLeadTracker(filtered)
      setCurrentPage(1)
  }

  const filterByStatus = (data) => {
    return data.filter((item) => {
      if (statusFilter === 'allocated')
        return item.databank?.lead_status === 'Allocated'
      if (statusFilter === 'not attended')
        return item.databank?.lead_status === 'Not Attended'
      if (statusFilter === 'opened')
        return item.databank?.lead_status === 'Opened'
      if (statusFilter === 'closed')
        return item.databank?.lead_status === 'Closed'
      if (statusFilter === 'recalled')
        return item.databank?.lead_status === 'recalled'
      return true
    })
  }

const filterByFollowup = (data) => {
  return data.filter((item) => {
    // ✅ Handle waste filter
    if (followupStatusFilter === 'waste') {
      return item.databank?.lead?.waste_data === 1;
    }

    // ✅ Handle no update filter
    if (followupStatusFilter === 'no update') {
      return !item.response_status || item.response_status.trim() === '';
    }

    // ✅ Handle normal followup statuses
    if (followupStatusFilter) {
      return (
        item.response_status &&
        item.response_status.toLowerCase().trim() === followupStatusFilter.toLowerCase().trim()
      );
    }

    // Default: no filter
    return true;
  });
};

  const filterByClient = (data) => {
    let result = [...data]

    console.log('Client Filter', clientFilter)
    if(clientFilter){
      result = result.filter((client) => String(client.databank.lead.client_id) === String(clientFilter))
        console.log('After Client Filter:', result.length, result)
    }
    console.log('category Filter', categoryFilter)
    if(categoryFilter){
      result = result.filter((cat) => String(cat.databank.lead.lead_category) === String(categoryFilter))
        console.log('After Category Filter:', result.length, result)
    }
    console.log('employee Filter', employeeFilter)
    if(employeeFilter){
      result = result.filter((emp) => String(emp.databank.lead.collected_by_name) === String(employeeFilter))
        console.log('After employee Filter:', result.length, result)
    }
    console.log('empStartSate Filter', empStartDate)
    if(empStartDate){
      result = result.filter((start) => parseDate(start.databank.lead.added_date) >= parseDate(empStartDate))
        console.log('After empStart Filter:', result.length, result)
    }
    console.log('empEndDate Filter', empEndDate)
    if(empEndDate){
      result = result.filter((end) => parseDate(end.databank.lead.added_date) <= parseDate(empEndDate))
        console.log('After empStart Filter:', result.length, result)
    }
    return result
  }

  const filterByTelecaller = (data) => {
    let result = [...data]
    if (telecallerFilter) {
      result = result.filter(
        (tele) => String(tele.telecaller.emp_name) === String(telecallerFilter)
      )
    }
    if (teleStartDate) {
      result = result.filter(
        (t) => parseDate(t.response_date) >= parseDate(teleStartDate)
      )
    }
    if (teleEndDate) {
      result = result.filter(
        (t) => parseDate(t.response_date) <= parseDate(teleEndDate)
      )
    }
    return result   // ✅ must return array
  }

  // Excel export
  const handleExcel = () => {
      if (!telecallerFilter || !teleStartDate || !teleEndDate) {
          toast.error('Please select telecaller and date range before exporting Excel');
          return;
      }

      try {
          const worksheet = XLSX.utils.json_to_sheet(
          filteredData.map((items, index) => ({
              No: index + 1,
              'Transfer Date | Collected On': `${items.response_date || ''} | ${items.databank?.lead?.added_date || ''}` ,
              'Lead Name': `${items.databank?.lead?.name || ''}, \n ${items.databank?.lead?.client_name || ''}. \n ${items.databank?.lead?.lead_category_name || ''}` ,
              'Contact Details': `${items.databank?.lead?.email || ''}, \n ${items.databank?.lead?.contact || ''}`,
              Status: items.response_status || 'No Updates',
          }))
          );

          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Lead Tracker Report');

          const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
          saveAs(data, 'Leads_Tracker.xlsx');
      } catch (error) {
          console.error('Error exporting Excel:', error);
          toast.error('Failed to export Excel');
      }
  };

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  // Sorting logic
  const sortedData = [...leadTracker].sort((a, b) => {
    if (!sortConfig.key) return 0;
    let aValue = '';
    let bValue = '';

    switch (sortConfig.key) {
      case 'allocated_date':
        aValue = a.databank?.allocated_data || '';
        bValue = b.databank?.allocated_data || '';
        break;
      case 'name':
        aValue = a.databank?.lead?.name || '';
        bValue = b.databank?.lead?.name || '';
        break;
      case 'email':
        aValue = a.databank?.lead?.email || '';
        bValue = b.databank?.lead?.email || '';
        break;
      case 'contact':
        aValue = a.databank?.lead?.contact || '';
        bValue = b.databank?.lead?.contact || '';
        break;
      default:
        aValue = a[sortConfig.key] || '';
        bValue = b[sortConfig.key] || '';
    }

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Search filter
  const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase();
    return (
      (item.assign_date || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead_status || '').toLowerCase().includes(searchLower)
    );
  });

  // Pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const pagination = filteredData.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800 shadow-lg">
        <Head_sidebar />
      </div>

      <div className="md:ml-52 w-full min-h-screen bg-[#191c24] flex flex-col">
        <Head_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Leads Tracker', path: '/head_leads_tracker' },
          ]}
        />

        {/* Filters + Table */}
        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800">
            <div className='mb-6'>
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b border-gray-700 pb-4 text-white">
                    <h2 className="text-2xl font-semibold">
                        Leads Tracker - ({filteredData.length})
                    </h2>
                    <FaFileExcel size={20} onClick={handleExcel} className="cursor-pointer" />
                </div>

                {/* Filters Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-6 md:grid-cols-12 gap-2">
                    {/* Items per page */}
                    <select
                        value={itemsPerPage}
                        onChange={(e) => setItemsPerPage(Number(e.target.value))}
                        className="px-2 py-1 rounded bg-gray-800 border border-gray-700 text-white w-full"
                    >
                        <option value="10">10</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                        <option value="100">100</option>
                    </select>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    >
                        <option value="">All Status</option>
                        <option value="allocated">Allocated</option>
                        <option value="not attended">Not Attended</option>
                        <option value="opened">Opened</option>
                        <option value="joined">Joined</option>
                        <option value="closed">Closed</option>
                        <option value="recalled">Recalled</option>
                    </select>

                    {/* Followup Status */}
                    <select
                        value={followupStatusFilter}
                        onChange={(e) => setFollowupStatusFilter(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    >
                        <option value="">All Followups</option>
                        <option value="no update">No Updates</option>
                        {followupStatus.map((item) => (
                        <option key={item.id} value={item.status_name.toLowerCase()}>
                            {item.status_name}
                        </option>
                        ))}
                        <option value="waste">mark As Waste</option>
                    </select>

                    {/* Client Filter */}
                    <select
                        value={clientFilter}
                        onChange={(e) => setClientFilter(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white w-full"
                    >
                        <option value="">Select Client</option>
                        {clientList.map((client) => (
                        <option key={client.id} value={client.id}>
                            {client.client_name}
                        </option>
                        ))}
                    </select>

                    {/* Category Filter */}
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="bg-gray-800 border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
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
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    >
                        <option value="">Select Employee</option>
                        {employeeList.map((emp) => (
                        <option key={emp.id} value={emp.emp_name}>
                            {emp.emp_name}
                        </option>
                        ))}
                    </select>

                    {/* Employee Date Range */}
                    <input
                        type="date"
                        value={empStartDate}
                        onChange={(e) => setEmpStartDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    />
                    <input
                        type="date"
                        value={empEndDate}
                        onChange={(e) => setEmpEndDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    />

                    {/* Telecaller Filter */}
                    <select
                        value={telecallerFilter}
                        onChange={(e) => setTelecallerFilter(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    >
                        <option value="">Select Telecaller</option>
                        {telecallerList.map((tele) => (
                        <option key={tele.id} value={tele.emp_name}>
                            {tele.emp_name}
                        </option>
                        ))}
                    </select>

                    {/* Telecaller Date Range */}
                    <input
                        type="date"
                        value={teleStartDate}
                        onChange={(e) => setTeleStartDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    />
                    <input
                        type="date"
                        value={teleEndDate}
                        onChange={(e) => setTeleEndDate(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                    />

                    {/* Apply Filters */}
                    <button
                        type="button"
                        onClick={handleFilter}
                        className="bg-blue-500 hover:bg-blue-600 px-3 py-3 rounded-lg text-white text-sm flex items-center justify-center shadow-md"
                    >
                        <FaSearch size={16} />
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative w-full mb-6">
                <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="absolute right-2 top-2 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close cursor-pointer"
                    />
                )}
            </div>

            {/* Table Placeholder */}
            <div className="overflow-x-auto rounded-xl shadow-md border border-gray-700">
                {/* Table content goes here */}
                <table className='w-full text-sm text-white'>
                    <thead>
                        <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                            <th className='px-3 py-2 whitespace-nowrap'>No</th>
                            <th className='px-3 py-2 whitespace-nowrap'>Track</th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('collected_date')}
                                >
                                    Transfer Date{''}
                                    {sortConfig.key === 'collected_date' ? (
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
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('name')}
                                >
                                    Leads Name{''}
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
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('email')}
                                >
                                    Email{''}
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
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('contact')}
                                >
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
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('response_status')}
                                >
                                    Final Status{''}
                                    {sortConfig.key === 'response_status' ? (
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
                        </tr>
                    </thead>
                    <tbody>
                        {pagination.length === 0 ? (
                            <tr>
                                <td colSpan={7} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                    No Data Found
                                </td>
                            </tr>
                        ) : (
                            pagination.map((item,index) => (
                                <tr key={item.id} className='text-center border-t border-gray-700 hover:bg-gray-800 rounded-lg'>
                                    <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                        <button
                                            className='p-2 text-white rounded hover:text-blue-600 cursor-pointer'
                                            onClick={() => navigate(`/tracker_details/${item.id}`, {state: {lead_id: item.lead}})}
                                        >
                                            <FaFileAlt size={22}/>
                                        </button>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.response_date} | {item.databank?.lead?.added_date} {item.databank?.lead?.added_time ? item.databank?.lead?.added_time.slice(0,5) : ''}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                        <div className='border border-gray-600 rounded-xl px-2 py-1'>{item.databank?.lead?.waste_data === 1 ? 'Marked as Waste' : (item.response_status || 'No Updates')}</div>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>                
            </div>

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
                    disabled={currentPage === totalPages}
                    className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'>
                      Next
                  </button>
                </div>
              )}
            </div>
          </div>


        </div>
      </div>
    </div>
  );
}
