import React, { useEffect, useState } from 'react'
import Head_sidebar from '../Head_sidebar'
import Head_topbar from '../Head_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaFileExcel, FaSearch, FaSortDown, FaSortUp, FaSync, FaTimes } from 'react-icons/fa'

export default function HeadTransferredLeads() {
    const userId = localStorage.getItem('user_id')
    console.log('userId', userId)
    const [search, setSearch] = useState('')
    const [allLeads, setAllLeads] = useState([]);
    const [transferredLeads, setTransferredLeads] = useState([]);
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [clientFilter, setClientFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [employeeList,setEmployeeList] = useState([])
    const [clientList,setClientList] = useState([])
    const [categoryList,setCategoryList] = useState([])
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [selectedTask, setSelectedTask] = useState(null)
    const [modalOpen,setModalOpen] = useState(false)
    const [itemsPerPage, setItemsPerPage] = useState(10)
    const [currentPage,setCurrentPage]=useState(1)

    const parseDate = (dateStr) => {
        if(!dateStr) return null;
        const [year, month, day] = dateStr.split('-')
        return new Date(year, month - 1, day)
    }

    const fetchTransferredLeads = async () => {
        try {
            const res = await axios.get(`${config.baseurl}get_transferred_leads/`)
            console.log('Transferred Leads response', res.data)

            if (res.status === 200 & Array.isArray(res.data.data)){
                setAllLeads(res.data.data)
                setTransferredLeads(res.data.data)
            }else{
                toast.error('No data found')
            }
        }catch(error){
            console.log('Error while fetching leads:',error)
            toast.error('Failed to fetch leads')
        }
    }

    useEffect(() => {
        fetchTransferredLeads()
    },[])

    useEffect(() => (
        console.log('Transferred Leads',transferredLeads)
    ))

    useEffect(() => {
        const fetchClient = async () => {
            try {
                const clientRes = await axios.get(`${config.baseurl}/get_clients/?user_id=${userId}`)
                if(clientRes.status === 200){
                    setClientList(clientRes.data.data)
                }
            }catch(error){
                console.log('Failed to fetch error:',error)
                toast.error('Failed to fetch error')
            }
        }

        if(userId){
            fetchClient()
        }
    },[])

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
                console.error('Failed to fetch category:',error)
                toast.error('Faile to fetch category')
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

    const handleRefresh = () => {
        setClientFilter('');
        setCategoryFilter('');
        setEmployeeFilter('');
        setStartDate('');
        setEndDate('');
        setSearch('');
        fetchTransferredLeads();
    }

    const handleApplyFilters = () => {
        let filtered = allLeads
        console.log('Initial Count:', filtered.length,filtered)
        // Client Filter
        if(clientFilter){
            filtered = filtered.filter((lead) =>
                String(lead.client_id) === String(clientFilter)
            )
            console.log('After Client Filter:', filtered.length,filtered)
        }

        console.log('Category Filter', categoryFilter)
        if(categoryFilter){
            filtered = filtered.filter((lead) =>
                String(lead.lead_category) === String(categoryFilter)
            )
            console.log('After category filter:', filtered.length,filtered)
        }

        console.log('employee Filter',employeeFilter)
        if(employeeFilter){
            filtered = filtered.filter((lead) =>
                String(lead.collected_by_name) === String(employeeFilter)
            )
            console.log('After employee filter:', filtered.length, filtered)
        }

        // --- Start date filter ---
        if (startDate) {
        filtered = filtered.filter(
            (lead) => parseDate(lead.transfer_date || lead.added_date) >= parseDate(startDate)
        );
        console.log("After start date filter:", filtered.length, filtered);
        }

        // --- End date filter ---
        if (endDate) {
        filtered = filtered.filter(
            (lead) => parseDate(lead.transfer_date || lead.added_date) <= parseDate(endDate)
        );
        console.log("After end date filter:", filtered.length, filtered);
        }

        console.log('Final filtered count:', filtered.length, filtered)
        setTransferredLeads(filtered)
        setCurrentPage(1)
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction:prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...transferredLeads].sort((a,b) => {
        if(!sortConfig.key) return 0
        const aValue = a[sortConfig.key] || ''
        const bValue = b[sortConfig.key] || ''
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    })

    const filteredData = sortedData.filter((items) => 
        Object.values(items).some((item) =>
            String(item).toLowerCase().includes(search.toLowerCase())
        )
    )

    const startIndex = (currentPage - 1) * itemsPerPage
    const pagination = filteredData.slice(startIndex,startIndex+itemsPerPage)
    const totalPages = Math.ceil(filteredData.length/itemsPerPage)

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-gray-800 shadow-lg'>
            <Head_sidebar/>
        </div>
        <div className='md:ml-52 w-full min-h-screen bg-[#191c24] flex flex-col'>
            <Head_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path:'/digital_marketing_head_dashboard'},
                    {label: 'Lead Transferred Leads', path:'/head_transferred_leads'}
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='flex flex-col md:flex-row justify-between items-center mb-6 border-gray-700 pb-4'>
                        <h2 className='text-2xl font-semibold text-white mb-3 md:mb-0'>
                            Transferred Lead List ({filteredData.length})
                        </h2>
                    </div>

                    <div className='mb-10 space-y-6'>
                        <h4 className='text-white mb-3'>
                            Filter based on the lead transfer data to the data manager
                        </h4>

                        {/* Filter Section */}
                        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3 rounded-lg shadow-lg'>
                            {/* Refresh */}
                            <button
                                onClick={handleRefresh}
                                className='flex justify-center text-white items-center rounded gap-2 px-3 py-2 border border-gray-700 bg-gray-800'>
                                    <FaSync/>
                            </button>
                            {/* Client Select */}
                            <select 
                                value={clientFilter}
                                onChange={(e) => {
                                    setClientFilter(e.target.value)
                                    setCategoryFilter('')
                                }}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'>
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
                            disabled={!clientFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full disabled:opacity-50'>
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
                            className='bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white w-full'>
                                <option value="">Select Employee</option>
                                {employeeList.map((emp) => (
                                    <option key={emp.id} value={emp.emp_name}>
                                        {emp.emp_name}
                                    </option>
                                ))}
                            </select>
                            {/* Start Date */}
                            <input type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className='bg-gray-800 border-gray-700 rounded px-3 py-2 text-sm text-white w-full' />
                            {/* End Date */}
                            <input type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className='bg-gray-800 border-gray-700 rounded px-3 py-2 text-sm text-white w-full' />
                            <button
                                type='button'
                                onClick={handleApplyFilters}
                                className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded text-white text-sm flex items-center justify-center shadow-md'>
                                    <FaSearch size={16}/>
                            </button>
                        </div>

                        <div className='flex flex-wrap items-center justify-between gap-3'>
                            <div className='flex items-center text-sm text-white'>
                                <select value={itemsPerPage}
                                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                    className='ml-2 px-2 py-1 rounded bg-gray-800 border border-gray-700 text-white'>
                                        <option value="10">10</option>
                                        <option value="25">25</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                </select>
                            </div>

                            <div className='relative w-full sm:w-64 '>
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
                        <div className='border rounded border-gray-800 overflow-y-auto'>
                            <h3 className='text-white m-5 font-semibold border-b border-gray-700'>Transferred Leads</h3>
                            {pagination.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className='text-gray-500 py-4 text-center whitespace-nowrap'>
                                        No Task Found
                                    </td>
                                </tr>
                            ) : (
                                <table className='min-w-full text-white table-auto'>
                                    <thead>
                                        <tr className='text-gray-400 border-b border-gray-700 justify-between text-center'>
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>No</th>
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('transfer_date')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Transfer Date{""}
                                                        {sortConfig.key === 'transfer_date' ? (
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('added_date')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Add On Date{""}
                                                        {sortConfig.key === 'added_date' ? (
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('name')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Lead Full Name{""}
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('email')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Email Id{""}
                                                        {sortConfig.key === 'email' ? (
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('contact')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Contact No{""}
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('client_name')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Client{""}
                                                        {sortConfig.key === 'client_name' ? (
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                                onClick={() => handleSort('lead_category_name')}>
                                                    <div className='flex justify-center items-center gap-1'>
                                                        Lead Category{""}
                                                        {sortConfig.key === 'lead_category_name' ? (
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
                                            <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pagination
                                            .map((lead,index) => (
                                                <tr key={lead.id} className='text-gray-400 border-b border-gray-700 justify-between items-center text-center'>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.transfer_date}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.added_date}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.name}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.email}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.contact}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.client_name}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>{lead.lead_category_name}</td>
                                                    <td className='px-3 py-2 whitespace-nowrap'>
                                                        <button 
                                                            className='border border-blue-500 text-blue-500 px-2 py-1 rounded text-sm items-center hover:bg-blue-600 hover:text-white cursor-pointer'
                                                            onClick={() => {setSelectedTask(lead);setModalOpen(true)}}
                                                        >Details</button>
                                                    </td>
                                                </tr> 
                                            ))
                                        }
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        <div className='flex justify-end items-center mt-4 text-gray-200 text-sm'>
                            <button
                                disabled={currentPage === 1}
                                className='px-3 py-1 bg-gray-700 rounded disabled:opacity-50'
                                onClick={() => setCurrentPage((p) => p - 1)}> 
                                Prev 
                            </button>
                            <span className='p-2'> {currentPage}</span>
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

{modalOpen && selectedTask && (
  <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto">
    <div className="bg-[#191c24] rounded-xl w-full max-w-3xl p-6 m-auto shadow-2xl border border-gray-700">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Lead Details</h2>
        <button
          className="text-red-400 hover:text-red-500 text-2xl transition"
          onClick={() => setModalOpen(false)}
        >
          <FaTimes />
        </button>
      </div>

      {/* Lead Summary Card */}
      <div className="bg-[#2c2f3a] rounded-lg p-6 shadow-inner border border-gray-700">
        <h3 className="text-xl font-semibold text-white mb-4">{selectedTask.name}</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-400 text-xs uppercase">Email</p>
            <p className="text-sm font-medium text-white">{selectedTask.email || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Contact</p>
            <p className="text-sm font-medium text-white">{selectedTask.contact || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Lead Category</p>
            <p className="text-sm font-medium text-white">{selectedTask.lead_category_name || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Source</p>
            <p className="text-sm font-medium text-white">{selectedTask.source || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Added On</p>
            <p className="text-sm font-medium text-white">{selectedTask.added_date || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Transfer Date</p>
            <p className="text-sm font-medium text-white">{selectedTask.transfer_date || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Client</p>
            <p className="text-sm font-medium text-white">{selectedTask.client_name || '—'}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase">Collected By</p>
            <p className="text-sm font-medium text-white">{selectedTask.collected_by_name || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
        </div>
    </div>
  )
}
