import React, { useEffect, useState } from 'react'; 
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import { FaSearch, FaSortDown, FaSortUp, FaSync, FaSyncAlt } from 'react-icons/fa';

export default function HeadReport() {
  const userId = localStorage.getItem('user_id')
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [allLeads, setAllLeads] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [employeeList, setEmployeeList] = useState([]);
  const [source, setSource] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sourceFilter, setSourceFilter] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState('');

  // 🟢 Get today’s start and end
const today = new Date();
const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

// Format helper
const formatDate = (date) =>
  date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
  });

// 🟢 Check if a date is today
const isToday = (dateString) => {
  const leadDate = new Date(dateString);
  return leadDate >= startOfDay && leadDate <= endOfDay;
};

    // Format date
  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-');
    return new Date(year, month - 1, day);
  };

  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${config.baseurl}get_all_leads/`);
      if (res.status === 200 && res.data.data) {
        setLeads(res.data.data);
        setAllLeads(res.data.data);
      } else {
        toast.error('No Data Found');
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
      toast.error('Failed to fetch leads');
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);
  console.log('Leads Report', leads)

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

  useEffect(() => {
    const fetchSource = async () => {
      try {
        const res = await axios.get(`${config.baseurl}social_media_promotion/`);
        if (res.status === 200 && res.data.data) {
          // Remove duplicate platforms
          const uniquePlatforms = [...new Set(res.data.data.map(item => item.platform))];
          setSource(uniquePlatforms);
        }
      } catch (error) {
        console.error('Error fetching Sources:', error);
        toast.error('Failed to fetch Sources');
      }
    };
    fetchSource();
  }, []);
  console.log('Sources:', source)

  const handleFilter = () => {
    let filtered = [...allLeads]
    console.log('Initial Count:', filtered.length, filtered)

    console.log('Client Filter', clientFilter)
    if(clientFilter) {
      filtered = filtered.filter((client) =>
        String(client.client_id) === String(clientFilter)
      )
      console.log('After Client Filter:', filtered.length,filtered)
    }

    console.log('Category Filter', categoryFilter)
    if(categoryFilter) {
      filtered = filtered.filter((cat) => 
        String(cat.lead_category) === String(categoryFilter)
      )
      console.log('After Category Filter:', filtered.length, filtered)
    }

    console.log('employee filter', employeeFilter)
    if(employeeFilter) {
      filtered = filtered.filter((emp) =>
        String(emp.collected_by_name) === String(employeeFilter)
      )
      console.log('After Employee filter:', filtered.length, filtered)
    }

    console.log('startDate filter:', startDate)
    if(startDate) {
      filtered = filtered.filter((start) =>
        parseDate(start.added_date) >= parseDate(startDate)
      )
      console.log('After End Date Filter:', filtered.length, filtered)
    }

    console.log('endDate Filter:', endDate)
    if(endDate) {
      filtered = filtered.filter((end) => 
        parseDate(end.added_date) <= parseDate(endDate)
      )
      console.log('After end date filter:', filtered.length,filtered)
    }

    console.log('Source filter:', sourceFilter)
    if (sourceFilter) {
      filtered = filtered.filter((item) => {
        console.log('Checking item.response_status:', item.source)
        return (item.source || '') === sourceFilter
      })
      console.log('After sourceFilter:', filtered.length, filtered)
    }

    console.log('status filter:', status)
    if (status) {
      filtered = filtered.filter((item) => {
        switch (status) {
          case 'verified':
            return item.status === 1;
          case 'unverified':
            return item.status === 0;
          case 'incomplete':
            return item.incomplete_status === 1;
          case 'waste':
            return item.waste_data === 1;
          case 'transferred':
            return item.transfer_status === 1;
          case 'repeated':
            return item.repeated_status === 1;
          default:
            return true;
        }
      })
      console.log('After status filter:', filtered.length, filtered)
    }

    console.log('Final filteed count:',filtered.length,filtered)
    setLeads(filtered)
    setCurrentPage(1)
  }

  // 🟢 Compute all report counts once
  const currentLeads = leads.filter((item) => isToday(item.added_date));

  const reportCounts = {
    total: leads.length,
    transferred: leads.filter((item) => item.transfer_status === 1).length,
    pending: leads.filter(
      (item) =>
        item.transfer_status === 0 &&
        item.status === 0 &&
        item.waste_data === 0 &&
        item.incomplete_status === 0 &&
        item.target_update_status === 0
    ).length,
    waste: leads.filter((item) => item.waste_data === 1).length,
    currentTotal: currentLeads.length,
    currentTransferred: currentLeads.filter((item) => item.transfer_status === 1).length,
    currentPending: currentLeads.filter(
      (item) =>
        item.transfer_status === 0 &&
        item.status === 0 &&
        item.waste_data === 0 &&
        item.incomplete_status === 0 &&
        item.target_update_status === 0
    ).length,
    currentWaste: currentLeads.filter((item) => item.waste_data === 1).length,
  };

  const overallSections = [
    { label: 'Total Leads', count: reportCounts.total },
    { label: 'Transferred Leads', count: reportCounts.transferred },
    { label: 'Pending Leads', count: reportCounts.pending },
    { label: 'Waste Leads', count: reportCounts.waste },
  ];

  const monthSections = [
    { label: 'Total Leads', count: reportCounts.currentTotal },
    { label: 'Transferred Leads', count: reportCounts.currentTransferred },
    { label: 'Pending Leads', count: reportCounts.currentPending },
    { label: 'Waste Leads', count: reportCounts.currentWaste },
  ];

  // Reset filters
  const handleRefresh = () => {
    setClientFilter('');
    setCategoryFilter('');
    setEmployeeFilter('');
    setStartDate('');
    setEndDate('');
    setStatus('');
    setSourceFilter('');
    setSearch('');
    fetchLeads(); // make sure to define this or remove
  };

  // 🟢 Get lead status with color
  const getLeadStatus = (lead) => {
    if (lead.status === 1) return <span className="text-green-500 font-semibold">Verified</span>;
    if (lead.status === 0) return <span className="text-yellow-400 font-semibold">Unverified</span>;
    if (lead.waste_data === 1) return <span className="text-red-500 font-semibold">Waste</span>;
    if (lead.transfer_status === 1) return <span className="text-blue-500 font-semibold">Transferred</span>;
    if (lead.repeated_status === 1) return <span className="text-purple-500 font-semibold">Repeated</span>;
    if (lead.incomplete_status === 1) return <span className="text-orange-400 font-semibold">Incomplete</span>;
    return <span className="text-gray-400 font-semibold">Unknown</span>;
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedData = [...leads].sort((a, b) => {
    if (!sortConfig.key) return 0;
    let aValue = a[sortConfig.key] || '';
    let bValue = b[sortConfig.key] || '';
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase();
    return (
      (item.added_date || '').toLowerCase().includes(searchLower) ||
      (item.name || '').toLowerCase().includes(searchLower) ||
      (item.email || '').toLowerCase().includes(searchLower) ||
      (item.contact || '').toLowerCase().includes(searchLower)
    );
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const pagination = filteredData.slice(startIndex, startIndex + itemsPerPage);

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
            { label: 'Reports', path: '/reports' },
          ]}
        />

        <div className="p-6">
          {/* 🔹 Report Cards */}
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800">
            <div className="flex flex-col md:flex-row justify-between items-center border-gray-700 pb-4 text-white mb-10">
              {overallSections.map((items) => (
                <div className="flex flex-row gap-6" key={items.label}>
                  <h2>{items.label}</h2>
                  <span>{items.count}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col justify-between items-center mb-10 border-b border-gray-700 pb-4 text-white">
              <h2 className="text-white text-lg font-semibold mb-6">
                Report - {formatDate(startOfDay)} - {formatDate(startOfDay)}
              </h2>
              <div className='flex flex-col md:flex-row gap-6'>
                {monthSections.map((items) => (
                  <div className="flex flex-row gap-6" key={items.label}>
                    <h2>{items.label}</h2>
                    <span>{items.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className='grid grid-cols-1 md:grid-cols-10 gap-2 text-white'>
              <select 
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className='bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white'
              >
                {[10,25,50,100].map((pages) => (
                  <option key={pages} value={pages}>
                    {pages}
                  </option>
                ))}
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
                className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white w-full"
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
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              />

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-2 text-sm text-white"
              />

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
              >
                <option value="">All Platforms</option>
                {source.map((platform, index) => (
                  <option key={index} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-gray-800 border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
              >
                <option value="">Status</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
                <option value="incomplete">Incomplete Lead</option>
                <option value="waste">Waste</option>
                <option value="transferred">Transferred Lead</option>
                <option value="repeated">Repeated</option>
              </select>

              <button
                type="button"
                onClick={handleFilter}
                className="bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white flex items-center justify-center shadow-md"
                title="Search"
              >
                <FaSearch />
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                className="bg-green-500 hover:bg-green-600 px-3 py-2 rounded-lg text-white flex items-center justify-center shadow-md"
                title="Refresh"
              >
                <FaSyncAlt />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className='flex flex-wrap items-center justify-between gap-3'>

              <div className='relative w-full mb-6 mt-3'>
                  <input type="text" placeholder='Search...' value={search} 
                      onChange={(e) => setSearch(e.target.value)}
                      className='w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700'/>
                  
                  {search  && (
                      <button
                          type='button'
                          onClick={() => setSearch('')}
                          className='absolute right-2 top-2 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close cursor-pointer'></button>
                  )}
              </div>
          </div>

          {/* Table */}
          <div className='overflow-x-auto rounded-xl shadow-md border border-gray-700 mt-4'>
            <table className="w-full bg-[#191c24] text-sm text-center text-gray-300">
              <thead className=" text-gray-400 uppercase text-xs border-b">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">No</th>
                  <th className="px-4 py-3 whitespace-nowrap"
                    onClick={() => handleSort('added_date')}
                  >
                    <div className='flex justify-center items-center gap-1'>
                      Date On{''}
                      {sortConfig.key === 'added_date' ? (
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
                  <th className="px-4 py-3 whitespace-nowrap"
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
                  <th className="px-4 py-3 whitespace-nowrap"
                    onClick={() => handleSort('email')}
                  >
                    <div className='flex justify-center items-center gap-1'>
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
                  <th className="px-4 py-3 whitespace-nowrap"
                    onClick={() => handleSort('contact')}
                  >
                    <div className='flex justify-center items-center gap-1'>
                      Contact{''}
                      {sortConfig.key === '' ? (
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
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      No Data Found
                    </td>
                  </tr>
                ) : (
                  pagination.map((item,index) => (
                    <tr key={item.id} className="border-b border-gray-700">
                      <td className='px-4 py-2 whitespace-nowrap'>{index + 1}</td>
                      <td className='px-4 py-2 whitespace-nowrap'>{item.added_date}</td>
                      <td className='px-4 py-2 whitespace-nowrap'>{item.name}</td>
                      <td className='px-4 py-2 whitespace-nowrap'>{item.email}</td>
                      <td className='px-4 py-2 whitespace-nowrap'>{item.contact}</td>
                      <td className='px-4 py-2 whitespace-nowrap'>{getLeadStatus(item)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
