import axios from 'axios';
import React, { useEffect, useState } from 'react'
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import Manager_sidebar from '../Manager_sidebar';
import Manager_topbar from '../Manager_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function Manager_Data_Bank() {

  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  console.log('userId',userId)
  const [allDataBank, setAllDataBank] = useState([]);
  const [search, setSearch] = useState('');
  const [dataBank, setDataBank] = useState([])
  const [statusFilter, setStatusFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [clientList,setClientList] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categoryList,setCategoryList] = useState([])
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hrFilter, setHrFilter] = useState('');
  const [hrList,setHrList] = useState([])
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

useEffect(() => {
  const fetchDataBank = async () => {
    try {
      const [dataBankRes, hrRes] = await Promise.all([
        axios.get(`${config.baseurl}get_data_bank/`),
        axios.get(`${config.baseurl}/get_all_hr/`, { params: { user_id: userId } })
      ]);

      if (dataBankRes.status === 200 && hrRes.status === 200) {
        const dataBank = dataBankRes.data.data;
        const hr = hrRes.data.data;

        const mergedData = dataBank.map(item => ({
          ...item,
          hr_details: hr
        }));

        setAllDataBank(mergedData);

        setDataBank(mergedData);

      } else {
        toast.error('No data found');
      }
    } catch (error) {
      console.error('Error while fetching data bank', error);
      toast.error('Failed to fetch data bank');
    }
  };
  fetchDataBank();
}, [userId]);

  useEffect(() => (
    console.log('Data Bank', dataBank)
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
    const fetchHR = async () => {
      try {
        const hrRes = await axios.get(`${config.baseurl}/get_all_hr/`, {
          params: {user_id:userId}
        });
        if (hrRes.status === 200) {
          setHrList(hrRes.data.data); // already filtered
        }
      } catch (error) {
        console.error('Failed to fetch error:', error);
        toast.error("Failed to fetch error");
      }
    };
    fetchHR();
  }, []);

  useEffect(() => {
    console.log('Client List',clientList)
    console.log('hr List',hrList)
  })

const handleFilters = () => {
  let filtered = [...allDataBank]
  console.log("initial Count:", filtered.length, filtered)

  // Client Filter
  if (clientFilter) {
    filtered = filtered.filter((item) =>
      String(item.lead.client_id) === String(clientFilter)
    )
    console.log('clientFilter',clientFilter)
    console.log('After clientFilter',filtered)
  }

  // Category Filter
  if (categoryFilter) {
    filtered = filtered.filter((item) =>
      String(item.lead.lead_category) === String(categoryFilter)
    )
    console.log('categoryFilter',categoryFilter)
    console.log('After categoryFilter',filtered)
  }

  // HR filter (array of HRs)
  if (hrFilter) {
    filtered = filtered.filter((item) =>
      item.hr_details?.some(hr => String(hr.emp_name) === String(hrFilter))
    )
    console.log('hrFilter',hrFilter)
    console.log('After hrFilter',filtered)
  }

  // Start date filter
  if (startDate) {
    filtered = filtered.filter((item) =>
      new Date(item.allocated_date) >= new Date(startDate)
    )
    console.log('startDate',startDate)
    console.log('After startDate',filtered)
  }

  // End date filter
  if (endDate) {
    filtered = filtered.filter((item) =>
      new Date(item.allocated_date) <= new Date(endDate)
    )
    console.log('endDate',endDate)
    console.log('After endDate',filtered)
  }

  // Status filter
  if (statusFilter) {
    filtered = filtered.filter((item) => {
      if (statusFilter === "not_attended") return item.lead_status === "Not Attended"
      if (statusFilter === "allocated") return item.lead_status === "Allocated"
      if (statusFilter === "opened") return item.lead_status === "Opened"
      if (statusFilter === "closed") return item.lead_status === "Closed"
      return true
    })
    console.log('statusFilter',statusFilter)
    console.log('After statusFilter',filtered)
  }

  console.log('Final filtered count:', filtered.length, filtered)
  setDataBank(filtered)
  setCurrentPage(1)
}

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const sortedData = [...dataBank].sort((a,b) => {
    if(!sortConfig.key) return 0
    let aValue = ''
    let bValue = ''

    switch(sortConfig.key){
      case 'generated_data':
        aValue = a.generated_data || '';
        bValue = b.generated_data || '';
        break;
      case 'name':
        aValue = a.lead?.name || '';
        bValue = b.lead?.name || '';
        break;
      case 'email':
        aValue = a.lead?.email || '';
        bValue = b.lead?.email || '';
        break;
      case 'contact':
        aValue = a.lead?.contact || '';
        bValue = b.lead?.contact || '';
        break;
      default:
        aValue = a[sortConfig.key] || '';
        bValue = b[sortConfig.key] || '';
    }
    if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const filteredData = sortedData.filter((items) =>{
    const searchLower = search.toLowerCase()
    return(
      (items.generated_data || '').toLowerCase().includes(searchLower) ||
      (items.lead?.name || '').toLowerCase().includes(searchLower) ||
      (items.lead?.email || '').toLowerCase().includes(searchLower) ||
      (items.lead?.contact || '').toLowerCase().includes(searchLower) ||
      (items.lead_status || '').toLowerCase().includes(searchLower) 
    )
  }  
  )

  const startIndex = (currentPage - 1) * itemPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
  const totalPages = Math.ceil(filteredData.length / itemPerPage)

  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Manager_sidebar/>
      </div>

      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Manager_topbar/>
        <Breadcrumb
          items={[
            {label: 'Dashboard', path: '/data_manager_dashboard'},
            {label: 'Data Bank', path: '/data_manager_data_bank'}
          ]}
        />

        <div className='p-6'>
          <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
            <div className='flex flex-col md:flex-row justify-between items-center mb-6'>
              <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                Leads - ({filteredData.length})
              </h2>
            </div>
            
            <div className='mb-6'>
              <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-8 items-center gap-3 p-4 rounded-lg shadow-lg'>
                {/* page filter */}
                <select 
                value={itemPerPage}
                onChange = {(e) => {setItemPerPage(Number(e.target.value)); setCurrentPage(1)}}
                  className='px-2 py-1 rounded-lg bg-gray-800 border border-gray-700 text-white w-full'
                >
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>

                {/* Client Filter*/}
                <select value={clientFilter}
                  onChange={(e) => {
                    setClientFilter(e.target.value)
                    setCategoryFilter('')
                  }}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                >
                  <option value="">Select Client</option>
                  {clientList.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.client_name}
                    </option>
                  ))}
                </select>

                {/* Category Filter*/}
                <select 
                  value={categoryFilter}
                  disabled={!clientFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                >
                    <option value="">Select Category</option>
                    {categoryList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.lead_collection_for}
                      </option>
                    ))}
                  </select>
                {/* HR Filter*/}
                <select 
                  value={hrFilter}
                  onChange={(e) => setHrFilter(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                >
                  <option value=''>Select HR</option>
                  {hrList.map((hr) => (
                    <option key={hr.id} value={hr.emp_name}>
                      {hr.emp_name}
                    </option>
                  ))}
                </select>

                {/* Start Date Filter */}
                <input type="date" value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                />

                {/* End Date Filter */}
                <input type="date" value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                />

                {/* Status Filter */}
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'>
                    <option value="">Select Status</option>
                    <option value="not_attended">Not Attended</option>
                    <option value="allocated">Allocated</option>
                    <option value="opened">Opened</option>
                    <option value="closed">Closed</option>
                  </select>
                {/* handleFilter button */}
                <button type='button'
                  onClick={handleFilters}
                  className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
                >
                  <FaSearch size={16}/>
                </button>
              </div>
            </div>

            <div className='mb-6'>
              <div className='flex flex-row items-center justify-between gap-4'>
                <div className='flex items-center text-sm text-white gap-2'>
                  <select value={itemPerPage}
                    onChange={(e) => setItemPerPage(Number(e.target.value))}
                    className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white'>
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                </div>

                <div className='relative w-full md:w-1/3'>
                  <input type="text" placeholder='Search...' value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700' />

                  {search &&  (
                    <button
                      type='buttom' onClick={() => setSearch('')}
                      className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'/>
                  )}
                </div>
              </div>
            </div>

            <div className='overflow-x-auto pb-6'>
              {pagination.length === 0 ? (
                <tr>
                  <td colSpan={9} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                    No Lead Data Found
                  </td>
                </tr>
              ) : (
                <table className='w-full text-sm text-white border-separate border-spacing-y-1'>
                  <thead>
                    <tr className='text-gray-400 bg-gray-800/50 justify-center items-center text-center'>
                      <th className="px-3 py-2 text-center whitespace-nowrap">No</th>
                      <th className="px-3 py-2 text-center whitespace-nowrap">
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('generated_data')}
                        >
                           Add Date{''}
                           {sortConfig.key === 'generated_data' ? (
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
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.map((item,index) => (
                      <tr key={item.id}
                        onClick={() => {
                          if(!item.lead) return;

                          // Toggle selection
                          setSelectedLeadIds(prev =>
                            prev.includes(item.lead.id)
                              ? prev.filter(id => id !== item.lead.id)
                              : [...prev, item.lead.id]
                          );

                          const path =
                            item.lead_status === 'Not Attended'
                              ? `/lead_tracker/${item.id}`
                              : `/lead_trackers/${item.id}`;

                          navigate(path, {
                            state: {
                              leadId: item.lead.id,
                              dataBankId: item.id,
                            },
                          });
                        }}
                        className={`text-center border-t border-gray-700 hover:bg-gray-800 rounded-lg ${selectedLeadIds.includes(item.lead.id) ? "bg-gray-700" : "bg-gray-800"}`}>

                        <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.generated_data}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.lead?.name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.lead?.email}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.lead?.contact}</td>
                        <td className={`px-3 py-2 whitespace-nowrap
                            ${item.lead_status === 'Not Attended' ? 'text-blue-500 border border-blue-500 rounded': ''}
                            ${item.lead_status === 'Allocated' ? 'text-purple-500 border border-purple-500 rounded': ''}
                            ${item.lead_status === 'Opened' ? 'text-green-500 border border-green-500 rounded': ''}
                            ${item.lead_status === 'Closed' ? 'text-red-500 border border-red-500 rounded': ''}
                          `}>{item.lead_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
              {/* Left Side */}
              <div>
                Showing{" "}
                {(startIndex + 1)}{" "} to{" "}{startIndex + pagination.length}{" "} of {pagination.length} entries
              </div>

              {/* Right Side - pagination */}
              {itemPerPage !== '100' && (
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
  )
}
