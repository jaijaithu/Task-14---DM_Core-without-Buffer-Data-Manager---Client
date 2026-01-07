import React, { useEffect, useState } from 'react'
import Telecaller_sidebar from '../Telecaller_sidebar'
import Telecaller_topbar from '../Telecaller_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'

export default function HR_Waste_leads() {
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [itemPerPage, setItemPerPage] = useState(10)
    const [currentPage, setCurrentPage] = useState(1)
    const [allData, setAllData] = useState([])
    const [wasteLeads,setWasteLeads] = useState([])
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    useEffect(() => {
        const fetchWasteLeads = async() => {
            try {
                const res = await axios.get(`${config.baseurl}get_waste_leads/`)
                console.log('waste leads',res.data)

                if(res.status === 200){
                    setAllData(res.data.data)
                    setWasteLeads(res.data.data)
                } else {
                    toast.error('No Data Found')
                }
            } catch(error){
                console.log('Error while fetching',error)
                toast.error('Failed to fetch data')
            }
        }
        fetchWasteLeads()
    },[])

    const handleFilters = () => {
        let filtered = [...allData]
        console.log('Initial count:', filtered.length,filtered)

        console.log('startDate',startDate)
        if (startDate) {
            filtered = filtered.filter((item) => 
                new Date(item.waste_marked_date) >= new Date(startDate)
            )
            console.log('After start date filter:',startDate)
        }

        console.log('endDate',endDate)
        if (endDate) {
            filtered = filtered.filter((item) => 
                new Date(item.waste_marked_date) >= new Date(endDate)
            )
            console.log('After end date filter:',endDate)
        }

        console.log('statusFilter',statusFilter)
        if (statusFilter) {
            filtered = filtered.filter((item) =>
                (statusFilter === 'approved' && item.status === 1) ||
                (statusFilter === 'pending' && item.status === 0)
            );
        }
        console.log('Final filtered Count:', filtered.length,filtered)
        setWasteLeads(filtered)
        setCurrentPage(1)
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...wasteLeads].sort((a,b) => {
        if(!sortConfig.key) return 0
        let aValue = ''
        let bValue = ''

        switch(sortConfig.key) {
            case 'waste_marked_date':
                aValue = a.waste_marked_date || ''
                bValue = b.waste_marked_date || ''
                break
            case 'name':
                aValue = a.databank?.lead?.name || ''
                bValue = b.databank?.lead?.name || ''
                break
            case 'email':
                aValue = a.databank?.lead?.email || ''
                bValue = b.databank?.lead?.email || ''
                break
            case 'contact':
                aValue = a.databank?.lead?.contact || ''
                bValue = b.databank?.lrad?.contact || ''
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

    const filteredData = sortedData.filter((item) => {
        const searchLower = search.toLowerCase()
        return(
            (item.waste_marked_date || '').toLowerCase().includes(searchLower) ||
            (item.assignment?.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
            (item.assignment?.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
            (item.assignment?.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
            (item.reason || '').toLowerCase().includes(searchLower) 
        )
    })

    const startIndex = (currentPage -1) * itemPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
    const totalPages = Math.ceil(filteredData.length / itemPerPage)

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-gray-800'>
            <Telecaller_sidebar/>
        </div>
        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Telecaller_topbar/>
            <Breadcrumb
                items={[
                    {label:'Dashboard', path:'/hr_dashboard'},
                    {label:'Waste Leads', path:'/hr_waste_leads'}
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='grid grid-cols-1 md:grid-cols-6 justify-between items-center gap-3 mb-6'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            Waste Leads - ({filteredData.length})
                        </h2>
                        <select value={itemPerPage}
                            onChange={(e) => {setItemPerPage(Number(e.target.value));setCurrentPage(1)}}
                            className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white w-full mb-1 md:mb-0'
                        >
                            <option value="25">25</option>
                            <option value="50">50</option>
                            <option value="100">100</option>
                        </select>
                        {/* Start Date */}
                        <input type="date" value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'
                        />
                        {/* End Date */}
                        <input type="date" value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'
                        />
                        {/* statusFilter */}
                        <select value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-3 md:mb-0'
                        >
                            <option value="">All Status</option>
                            <option value="approved">Approved</option>
                            <option value="pending">Pending</option>
                        </select>
                        {/* Search */}
                        <button type="button"
                            onClick={handleFilters}
                            className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
                        >
                            <FaSearch size={16}/>
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className='overflow-x-auto'>
                <table className='w-full text-sm text-white'>
                    <thead>
                        <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                            <th className='px-3 py-2 whitespace-nowrap'>No</th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('waste_marked_date')}
                                ></div>
                                Added Date{''}
                                {sortConfig.key === 'waste_marked_date' ? (
                                    sortConfig.direction === 'asc' ? (
                                        <FaSortUp/>
                                    ) : (
                                        <FaSortDown/>
                                    )
                                ) : (
                                    <FaSortDown/>
                                )}
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                    onClick={() => handleSort('name')}
                                >
                                    Lead Name{''}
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
                                    Phone{''}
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
                                    onClick={() => handleSort('reason')}
                                >
                                    Reason{''}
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
                            <th className='px-3 py-2 whitespace-nowrap'>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pagination.length === 0 ? (
                            <tr>
                                <td colSpan={8} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                    No Data Found
                                </td>
                            </tr>
                        ) : (
                            pagination.map((item,index) => (
                                <tr key={item.id} className='text-center border-t border-gray-700 hover:bg-gray-800 rounded-lg'>
                                    <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.waste_marked_date}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.assignment?.databank?.lead?.name}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.assignment?.databank?.lead?.email}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.assignment?.databank?.lead?.contact}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{item.reason}</td>
                                    <td className={`px-3 py-2 whitespace-nowrap ${
                                        item.status === 0 ? 'text-yellow-500' : 'text-green-500'
                                    }`}>{item.status === 0 ? 'Pending' : 'Approved'}</td>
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
                    Showing{''} {(startIndex + 1)}{''} to{''} {startIndex + pagination.length}{''} of {pagination.length} entries
                </div>
                {/* Right Side */}
                {
                    itemPerPage !== '100' && (
                        <div className='flex items-center gap-2'>
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'
                            >
                                Prev
                            </button>
                            <span className='text-gray-300 px-3 py-1'>{currentPage}</span>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(ptev + 1, 1))}
                                disabled={currentPage === totalPages}
                                className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'
                            >
                                Next
                            </button>
                        </div>
                    )
                }
            </div>
        </div>
    </div>
  )
}
