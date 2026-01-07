import React, { useEffect, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaFileAlt, FaRegCheckCircle, FaSearch, FaSortDown, FaSortUp, FaSync } from 'react-icons/fa'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import FollowupDetails from './FollowupDetails'

export default function Wasted_Data_Check() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const [wastedCheck, setWastedCheck] = useState([])
    const [statusFilter, setStatusFilter] = useState([])
    const [hrFilter, setHrFilter] = useState('');
    const [hrList,setHrList] = useState([])
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [search, setSearch] = useState('')
    const [selectedTask, setSelectedTask] = useState(null)
    const [followupModal, setFollowupModal] = useState(false)

    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemPerPage, setItemPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

        const fetchWastedDataCheck = async () => {
        try {
            const response = await axios.get(`${config.baseurl}get_waste_leads/`)

            if(response.status === 200) {
                const filteredWaste = response.data.data.filter(item => item.status !== 2)
                setWastedCheck(filteredWaste)
            } else {
                toast.error("No Data found")
            }
        } catch(error){
            console.error('Failed to fetch waste data check:', error)
            toast.error('Failed to fetch data')
        }
    }

    useEffect(() =>  {
        fetchWastedDataCheck()
    },[])
    console.log('waste data check', wastedCheck)

    useEffect(() => {
        const fetchHR = async () => {
        try {
            const hrRes = await axios.get(`${config.baseurl}get_all_hr/`,{
            params: {user_id: userId}
            })

            if (hrRes.status === 200) {
            setHrList(hrRes.data.data)
            }
        } catch (error) {
            console.log('Failed to fetch error:', error)
            toast.error('Failed to fetch error')
        }
        }
        fetchHR()
    },[])
    console.log('HR List', hrList)

    const handleFilter = () => {
        let filtered = [...wastedCheck]
        console.log('Intial Count:', filtered.length, filtered)

        console.log('hrFilter', hrFilter)
        if (hrFilter) {
            filtered = filtered.filter((item) => 
                String(item.telecaller_info?.name) === String(hrFilter)
            )
            console.log('After hrFilter', filtered)
        }

        console.log('statusFilter', statusFilter)
        if (statusFilter) {
            filtered = filtered.filter((item) => 
                item.assignment?.databank?.lead_status?.toLowerCase().includes(statusFilter.toLowerCase())
            )
            console.log('After statusFilter', filtered)
        }

        console.log('fromDate', fromDate)
        if (fromDate) {
            filtered = filtered.filter((item) =>
                new Date(item.waste_marked_date) >= new Date(fromDate)
            )
            console.log('After fromDate', filtered)
        }

        console.log('toDate', toDate)
        if (toDate) {
            filtered = filtered.filter((item) =>
                new Date(item.waste_marked_date) <= new Date(toDate)
            )
            console.log('After fromDate', filtered)
        }
        console.log('Final Filtered Cont:', filtered.length, filtered)
        setWastedCheck(filtered)
        setCurrentPage(1)
    }

const handleApprove = async (item) => {
  if (item.confirmation === 0) {
    toast.warning('This waste is not confirmed by header');
    return;
  }

  try {
    const approveRes = await axios.post(`${config.baseurl}approve_waste_lead/`, {
      waste_id: item.id,
    });

    if (approveRes.status === 200) {
      toast.success('Lead approved successfully');

      // Option 1: Filter on frontend to remove approved item
      setWastedCheck(prev =>
        prev.filter(data => data.id !== item.id)
      );

      // Option 2: OR refetch updated list
      // fetchWastedDataCheck(); // If backend filters correctly
    }
  } catch (error) {
    console.error('Failed to approve lead:', error);
    toast.error('Failed to approve lead');
  }
};

    const handleReject = async(item) => {
        if (item.confirmation === 0) {
            toast.warning('This lead is not confirmed by header')
            return;
        }

        try {
            const rejectRes = await axios.post(`${config.baseurl}reject_waste_lead/`, {
                waste_id: item.id,
            })

            if(rejectRes.status === 200) {
                toast.success('Lead rejected successfully')
                fetchWastedDataCheck()
            }
        }catch (error) {
            console.error('Failed to fetch the data:', error)
            toast.error('Failed to fetch data')
        }
    }

    const handleRefresh = () => {
        setHrFilter('')
        setStatusFilter('')
        setFromDate('')
        setToDate('')
        setSearch('')
        fetchWastedDataCheck('')
    }

    const handleFollowup = (item) => {
        setSelectedTask(item)
        setFollowupModal(true)
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key, direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...wastedCheck].sort((a,b) => {
        if (!sortConfig.key) 
            return 0

        let aValue = ''
        let bValue = ''

        switch(sortConfig.key) {
            case 'name':
                aValue = a.assignment?.databank?.lead?.name || ''
                bValue = b.assignment?.databank?.lead?.name || ''
                break
            case 'email':
                aValue = a.assignment?.databank?.lead?.email || ''
                bValue = b.assignment?.databank?.lead?.email || ''
                break
            case 'contact':
                aValue = a.assignment?.databank?.lead?.contact || ''
                bValue = b.assignment?.databank?.lead?.contact || ''
                break
            case 'reason':
                aValue = a.reason || ''
                bValue = b.reason || ''
                break
            default:
                aValue = a[sortConfig.key] || ''
                bValue = b[sortConfig.key] || ''
        }
        if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
    })

    const filteredData = sortedData.filter((items) => {
        const searchLower = search.toLowerCase()
        return (
            (items.assignment?.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
            (items.assignment?.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
            (items.assignment?.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
            (items.reason || '').toLowerCase().includes(searchLower) ||
            (items.telecaller_info?.name || '').toLowerCase().includes(searchLower) ||
            (items.waste_marked_date || '').toLowerCase().includes(searchLower)
        )
    })

    const startIndex = (currentPage - 1) * itemPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
    const totalPages = Math.ceil(filteredData.length / itemPerPage)

    return (
        <div className='flex'>
            <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
                <Manager_sidebar/>
            </div>

            <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
                <Manager_topbar/>
                <Breadcrumb
                    items={[
                        { label: 'Wasted Datas', path: '/wasted_data_mgnt' },
                        { label: 'Wasted Data Check', path: '/waste_data_check' },
                    ]}
                />

                <div className='p-6'>
                    <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                        <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 justify-between items-center mb-6 border-b border-gray-700 pb-4 gap-4'>
                            <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                                Wating For Checking - ({pagination.length})
                            </h2>
                                <button
                                    onClick={handleRefresh}
                                    className='flex w-full justify-center items-center text-center gap-2 px-3 py-2 text-sm font-medium text-blue-500 border border-blue-600 rounded-lg hover:border-blue-600 hover:text-blue-600'
                                >
                                    <FaSync/> All Waste data
                                </button>

                                <select
                                    value={hrFilter}
                                    onChange={(e) => setHrFilter(e.target.value)}
                                    className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                                >
                                    <option value="">Select Employee</option>
                                    {hrList.map((hr) => (
                                        <option id={hr.id} value={hr.emp_name}>
                                            {hr.emp_name}
                                        </option>
                                    ))}
                                </select>

                                <input 
                                    type="date"
                                    value = {fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                                />

                                <input 
                                    type="date"
                                    value = {toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                                />

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                                >
                                    <option value="">Select Status</option>
                                    <option value="allocated">Allocated</option>
                                    <option value="opened">Opened</option>
                                    <option value="closed">Closed</option>
                                </select>

                            <button
                                onClick={handleFilter}
                                className='flex justify-center items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium'
                            >
                                <FaSearch/>
                            </button>
                        </div>
                        <div className='mb-6'>
                            <div className='flex flex-row items-center justify-between gap-4'>
                                <div className='flex items-center text-sm text-white'>
                                    <select
                                        value={itemPerPage}
                                        onChange={(e) => setItemPerPage(Number(e.target.value))}
                                        className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white'
                                    >
                                        <option value="10">10</option>
                                        <option value="25">25</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                    </select>
                                </div>

                                <div className='relative w-full md:w-1/3'>
                                    <input 
                                        type="text"
                                        placeholder='Search...'
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700' 
                                    />

                                    {search && (
                                        <button
                                            type='button'
                                            onClick={() => setSearch('')}
                                            className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className='overflow-x-auto p-6'>
                            {pagination.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                        No Data Found
                                    </td>
                                </tr>
                            ) : (
                                <table className='min-w-full text-sm text-white border border-gray-700 rounded-lg '>
                                    <thead>
                                        <tr className='bg-gray-800 text-center'>
                                            <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>Action</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>
                                                <div className='flex justify-center items-center gap-1'
                                                    onClick={() => handleSort('name')}
                                                >
                                                    Name {''}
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
                                            <th className='px-3 py-2 whitespace-nowrap'>Follow Up</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>
                                                <div className='flex justify-center items-center gap-1'
                                                    onClick={() => handleSort('reason')}
                                                >
                                                    Reason For{''}
                                                    {sortConfig.key === 'reason' ? (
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
                                        {pagination.length > 0 ? (
                                            pagination.map((item,index) => (
                                                <tr
                                                    key={item.id}
                                                    className='text-center border-b border-gray-700 hover:bg-gray-800/30'
                                                >
                                                    <td className='pa-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'>
                                                        <div className='flex flex-row gap-3'>
                                                            <button className='border border-blue-600 text-blue-600 rounded-lg px-2 py-1 hover:border-blue-700 hover:text-blue-700'
                                                                onClick={() => handleApprove(item)}
                                                            >
                                                                Approval
                                                            </button>

                                                            <button className='border border-red-600 text-red-600 rounded-lg px-2 py-1 hover:border-red-700 hover:text-red-700'
                                                                onClick={() => handleReject(item)}
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'>{item.assignment.databank.lead.name}</td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'>{item.assignment.databank.lead.email}</td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'>{item.assignment.databank.lead.contact}</td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'>
                                                        <button className='border border-gray-500 px-2 py-1 rounded-lg'
                                                            onClick={() => handleFollowup(item)}
                                                        >
                                                            <FaFileAlt/>
                                                        </button>
                                                    </td>
                                                    <td className='pa-3 py-2 whitespace-nowrap'> 
                                                        <div className='flex flex-col'>
                                                            <span className='flex justify-center items-center text-center gap-2'>
                                                            {item.confirmation === 1 && (
                                                                <FaRegCheckCircle className='text-green-600' />
                                                            )}
                                                            {item.status === 1 && (
                                                                <FaRegCheckCircle className='text-red-600' />
                                                            )}
                                                            {item.reason}
                                                            </span>
                                                            <span>{item.waste_marked_date}</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className='text-centertext-gray-400 py-4'
                                                >
                                                    No Datas found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
                        <div>
                            Showing {startIndex + 1} to {Math.min(startIndex + itemPerPage, filteredData.length)} of {filteredData.length} entries
                        </div>

                        {itemPerPage !== '100' && (
                            <div className='flex items-center gap-2'>
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'
                            >
                                Prev
                            </button>

                            <span className="text-gray-300 px-3 py-1">{currentPage}</span>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'
                            >
                                Next
                            </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <FollowupDetails
                isOpen = {followupModal}
                onClose = {() => setFollowupModal(false)}
                task = {selectedTask}
            />
        </div>
    )
}
