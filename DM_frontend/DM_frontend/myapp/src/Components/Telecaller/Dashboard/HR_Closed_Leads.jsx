import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import Telecaller_sidebar from '../Telecaller_sidebar'
import Telecaller_topbar from '../Telecaller_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaFileAlt, FaSearch, FaSortDown, FaSortUp, FaSync } from 'react-icons/fa'
import config from '../../../utils/config'
import { useNavigate } from 'react-router-dom'

export default function HR_Closed_Leads() {
    const user_id = localStorage.getItem('user_id')
    const navigate = useNavigate()
    const [allData,setAllData] = useState([])
    const [closedLeads,setClosedLeads] = useState([])
    const [followupStatus,setFollowupStatus] = useState([])
    const [search, setSearch] = useState('')
    const [startDate,setStartDate] = useState('')
    const [endDate,setEndDate] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [isOpenModal, setIsOpenModal] = useState(false)
    const [selectedLeadId, setSelectedLeadId] = useState([])
    const [recalledLeads, setRecalledLeads] = useState([])
    const [wasteLeads, setWasteLeads] = useState([])
    const [itemPerPage, setItemPerPage] = useState(10)
    const [currentPage, setCurrentPage] = useState(1)
    const [sortConfig,setSortConfig] = useState({ key: null, direction: 'asc' })

    const handleOpenModal = (leadId) => {
        setSelectedLeadId(leadId);
        setIsOpenModal(true)
    }

    const handleCloseModal = () => {
        setIsOpenModal(false);
        setSelectedLeadId(null)
    }
    
    const fetchClosedLeads = async () => {  
        try {
            const res = await axios.get(`${config.baseurl}get_closed_leads/`);
            console.log('Closed Leads', res.data);

            if (res.status === 200) {
                // Filter to include only items with response_status
                const filteredData = res.data.data.filter(item => item.response_status && item.databank?.lead?.waste_data !== 1);

                // Sort by response_date descending, then next_followup_date descending
                const sortedData = filteredData.sort((a, b) => {
                    const responseDateDiff = new Date(b.response_date) - new Date(a.response_date);
                    if (responseDateDiff !== 0) return responseDateDiff;

                    return new Date(b.next_followup_date) - new Date(a.next_followup_date);
                });

                setAllData(sortedData);
                setClosedLeads(sortedData);

            } else {
                toast.error('No Data Found');
            }
        } catch (error) {
            console.log('Error while fetching', error);
            toast.error('Failed to fetch data');
        }
    };

    useEffect(() => {
        fetchClosedLeads()
    },[])

    useEffect(() => {
        const fetchFollowupStatus = async() => {
            try {
                const response = await axios.get(`${config.baseurl}get_followup_status/`)
                console.log('Followup Status',response.data)

                if(response.status === 200){
                    setFollowupStatus(response.data.data)
                }else{
                    toast.error('No Data Found')
                }
            }catch(error){
                console.error('Error while fetching the followup status')
                toast.error('Failed to fetch data')
            }
        }
        fetchFollowupStatus()
    },[])

    const handleCheckbox = (id) => {
        if (selectedLeadId.includes(id)) {
            setSelectedLeadId(selectedLeadId.filter(item => item !== id));
        } else {
            setSelectedLeadId([...selectedLeadId, id]);
        }
    };

    const handleAllCheckbox = () => {
        if (selectedLeadId.length === closedLeads.length) {
            setSelectedLeadId([])
        } else {
            const allIds = closedLeads.map(item => item.id)
            setSelectedLeadId(allIds)
        }
    }

const handleChange = async () => { 
    if (selectedLeadId.length === 0) {
        toast.warn('No leads selected');
        return;
    }

    try {
        const res = await axios.post(`${config.baseurl}update_waste_leads/`, {
            lead_id: selectedLeadId,
            user_id:user_id
        });

        if (res.status === 200) {

            // Remove from closed leads
            setClosedLeads(prev =>
                prev.filter(item => !selectedLeadId.includes(item.lead))
            );

            setAllData(prev =>
                prev.filter(item => !selectedLeadId.includes(item.lead))
            );
            toast.success('Selected leads marked as waste successfully');

            setSelectedLeadId([]); 
            handleCloseModal();

            // ✅ Refresh waste leads list
            try {
                const wasteRes = await axios.get(`${config.baseurl}get_waste_leads/`);
                if (wasteRes.status === 200) {
                    // Assuming you keep waste leads in state
                    setWasteLeads(wasteRes.data.data || []);
                }
            } catch (err) {
                console.error('Failed to refresh waste leads:', err);
            }
        }
    } catch (error) {
        console.error('Error updating leads:', error);
        toast.error('Failed to update selected leads');
    }
};

    const handleRecall = async (leadId) => {
    try {
        const recallRes = await axios.post(`${config.baseurl}recall_lead/`, {
        lead_id: leadId,
        user_id: user_id
        });

        if (recallRes.status === 200) {
        // ✅ Remove from ClosedLeads
        setClosedLeads(prev => prev.filter(item => item.lead !== leadId));
        setAllData(prev => prev.filter(item => item.lead !== leadId));

        // Optionally track recalled ones
        setRecalledLeads(prev => [...prev, leadId]);

        toast.success('Lead recalled successfully');

        // ✅ Redirect or refresh Followup leads if needed
        // navigate('/hr_followup_leads'); // if you want immediate navigation
        }
    } catch (error) {
        console.error(error);
        toast.error('Failed to recall lead');
    }
    };

    const handleFilter = () => {
        let filtered = [...allData]
        console.log('Intial Count:', filtered.length,filtered)

        console.log('startDate',startDate)
        if (startDate) {
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date || item.databank?.generated_data) >= new Date(startDate)
            );
            console.log('After startDate Filter', filtered.length,filtered)

        }

        console.log('endDate',endDate)
        if (endDate) {
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date || item.databank?.generated_data) <= new Date(endDate)
            );
            console.log('After endDate Filter', filtered.length,filtered)
        }

        console.log('statusFilter',statusFilter)
        if (statusFilter) {
            filtered = filtered.filter(item =>
                item.response_status === statusFilter
            );
        }

        console.log('Final filtered count:',filtered.length,filtered)
        setClosedLeads(filtered)
        setCurrentPage(1)
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...closedLeads].sort((a,b) => {
        if (!sortConfig.key) return 0
        let aValue = ''
        let bValue = ''

        switch(sortConfig.key) {
            case 'allocated_date':
                aValue = a.allocated_date || ''
                bValue = b.allocated_date || ''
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
                bValue = b.databank?.lead?.contact || ''
                break
            case 'response':
                aValue = a.response || ''
                bValue = b.response || ''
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
        return (
            (item.allocated_date || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead_status || '').toLowerCase().includes(searchLower) ||
            (item.response || '').toLowerCase().includes(searchLower)
        )
    })

    const startIndex = (currentPage - 1) * itemPerPage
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
                    {label: 'Dashboard', path:'/hr_dashboard'},
                    {label: 'Closed Leads', path:'/hr_closed_leads'}
                ]}
            />

            <div onClick={() => setIsOpenModal(true)} className='mt-4 mx-3 w-24 text-center border border-gray-700 bg-red-500 text-white rounded px-3 py-2'>
                waste
            </div>
            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='grid grid-cols-1 md:grid-cols-6 justify-between items-center gap-3 mb-6'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            Closed Leads - ({filteredData.length})
                        </h2>
                        <select value={itemPerPage}
                            onChange={(e) => {setItemPerPage(Number(e.target.value)); setCurrentPage(1)}}
                            className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white w-full mb-1 md:mb-0'
                        >
                            <option value="25">25</option>
                            <option value="50">50</option>
                            <option value="100">100</option>
                        </select>

                        <input type="date" value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'
                        />

                        <input type="date" value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'
                        />

                        <select value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'
                        >
                            <option value="">Select Status</option>
                            {followupStatus.map((status) => (
                                <option key={status.id} value={status.status_name}>
                                    {status.status_name}
                                </option>
                            ))}
                        </select>

                        <button type='button'
                            onClick={handleFilter}
                            className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
                        >
                            <FaSearch size={16}/>
                        </button>
                    </div>

                    {/* Search */}
                    <div className='mb-6'>
                        <div className='flex flex-row items-center justify-between gap-4'>
                            <div className='flex items-center text-sm text-white gap-2'>
                                <select value={itemPerPage}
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
                                <input type="text" placeholder='Search...' value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700'
                                />
                                {search && (
                                    <button
                                        type='button' onClick={() => setSearch('')}
                                        className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm text-white'>
                            <thead>
                                <tr className='rext-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                    <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Recall</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('allocated_date')}
                                        >
                                            Add Date{''}
                                            {sortConfig.key === 'allocated_date' ? (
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
                                    <th className='px-3 py-2 whitespace-nowrap'>Details</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Final Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagination.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                            No Date Found
                                        </td>
                                    </tr>
                                ) : (
                                    pagination.map((item,index) => (
                                        <tr key={item.id} className='justify-between items-center text-center border-t border-gray-700 hover:bg-gray-800 rounded-lg'>
                                            <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                <div className='flex justify-center items-center'>
                                                    <FaSync onClick={() => handleRecall(item.lead)} className=' text-red-500 hover:text-red-600'/>
                                                </div>
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.response_date}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                <div className='flex justify-center items-center'>
                                                    <FaFileAlt 
                                                    onClick={() => navigate(`/closed_details/${item.id}`, { state: { leadId: item.lead } })} 
                                                    className='text-purple-500 hover:text-purple-600' 
                                                    />
                                                </div>
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.response_status}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
                        {/* Left Side */}
                        <div>
                            Showing{''} {(startIndex + 1)}{''} to{''} {startIndex + pagination.length}{''} of {pagination.length} entries
                        </div>
                        {/* Right Side */}
                        {itemPerPage !== '100' && (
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
        </div>

        {isOpenModal && (
            <div className='fixed inset-0 bg-black/60 flex items-center justify-center p-4 overflow-y-auto z-50'>
                <div className='bg-[#191c24] text-white rounded-xl w-full max-w-3xl shadow-lg'>
                    <div className='flex justify-between items-center border-b border-gray-700 px-6 py-4'>
                        <h2 className='text-xl font-semibold mb-4'>Waste Leads List</h2>
                        <button onClick={handleCloseModal} type='button'
                            className='text-white p-2 bg-red-500 hover:bg-red-600 rounded mdi mdi-close'
                        />
                    </div>

                    <div className='p-6'>
                        {closedLeads.length === 0 ? (
                            <p className='text-center text-gray-300'>No Closed Leads Available</p>
                        ) : (
                            <div className='overflow-x-auto'>
                                <table className='w-full text-sm text-white table-auto'>
                                    <thead>
                                        <tr className='bg-gray-700'>
                                            <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>
                                                <input type="checkbox" 
                                                    checked={selectedLeadId.length === closedLeads.length && closedLeads.length > 0 }
                                                    onChange={handleAllCheckbox}
                                                />
                                            </th>
                                            <th className='px-3 py-2 whitespace-nowrap'>Add Date</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>Name</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>Email</th>
                                            <th className='px-3 py-2 whitespace-nowrap'>Contact</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {closedLeads.map((item,index) => (
                                            <tr key={item.id} className='border-t border-gray-700'>
                                                <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                                <td className='px-3 py-2 whitespace-nowrap'>
                                                    <input type="checkbox"
                                                        checked={selectedLeadId.includes(item.lead)}
                                                        onChange={() => handleCheckbox(item.lead)}
                                                        className='mt-1 accent-blue-500'
                                                    />
                                                </td>
                                                <td className='px-3 py-2 whitespace-nowrap'>{item.response_date}</td>
                                                <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                                <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                                <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className='flex justify-end space-x-4 border-t border-gray-700 px-6 py-4'>
                        <button
                            onClick={handleCloseModal}
                            type='button'
                            className='bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600'
                        >
                            Close
                        </button>

                        <button
                            onClick={handleChange}
                            type='button'
                            className='bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600'
                        >
                            Change
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  )
}
