import React, { useEffect, useRef, useState } from 'react'
import Telecaller_sidebar from '../Telecaller_sidebar'
import Telecaller_topbar from '../Telecaller_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaSearch, FaSortDown, FaSortUp, FaPhoneAlt } from 'react-icons/fa'
import { data, useNavigate } from 'react-router-dom'
import { MdAddIcCall } from 'react-icons/md'

export default function HR_Followup_leads() {
    const navigate = useNavigate()
    const prevDataRef = useRef([])
    const [search, setSearch] = useState('');
    const [allData, setAllData] = useState([])
    const [status, setStatus] = useState([])
    const [followup, setFollowup] = useState([])
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [nextFollowupDate, setNextFollowupDate] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [assignDateFilter, setAssignDateFilter] = useState('');
    const [itemPerPage, setItemPerPage] = useState(10)
    const [itemsPerPage, setItemsPerPage] = useState(25)
    const [currentPage, setCurrentPage] = useState(1)
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

useEffect(() => {
    const fetchFollowup = async () => {
        try {
            const followupRes = await axios.get(`${config.baseurl}get_followupDetails/`);
            if (followupRes.status === 200) {
                const followups = followupRes.data.data || [];

                // Group follow-ups by lead ID
                const followupsByLead = followups.reduce((acc, item) => {
                    const leadId = item.lead;
                    if (!acc[leadId]) acc[leadId] = [];
                    acc[leadId].push(item);
                    return acc;
                }, {});

                // Filter leads: include if at least one follow-up is NOT waste and NOT closed
                const filteredLeads = Object.values(followupsByLead)
                    .map(leadFollowups => {
                        // Keep only follow-ups that are not waste and not closed
                        const validFollowups = leadFollowups.filter(fu => {
                            const isWaste = fu.databank?.lead?.waste_data === 1
                            const isClosed = fu.databank?.lead_status?.toLowerCase() === 'closed'
                            return !isWaste && !isClosed

                        }
                        );
                        return validFollowups.length > 0 ? validFollowups[validFollowups.length - 1] : null;
                    })
                    .filter(Boolean); // remove nulls

                setAllData(filteredLeads);
                setFollowup(filteredLeads);
            }
        } catch (error) {
            console.error(error);
            toast.error('Error fetching follow-up data');
        }
    };

    fetchFollowup();
}, []);
    console.log('All Followup ', followup)

    useEffect(() => {
        const fetchFollowupStatus = async() => {
            try {
                const statusRes = await axios.get(`${config.baseurl}get_followup_status/`)
                console.log('statusRes',statusRes.data)

                if(statusRes.status === 200){
                    setStatus(statusRes.data.data)
                } else {
                    toast.error('No Data Found')
                }
            } catch(error){
                console.log('Error while fetching', error)
                toast.error('Failed to fetch data')
            }
        }
        fetchFollowupStatus()
    },[])
    console.log('Followup Status',status)

    const handleFilters = () => {
        let filtered = [...allData];
        console.log('Initial Count:', filtered.length,filtered)

            console.log('startDate', startDate)
        if (startDate) {
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date) >= new Date(startDate)
            );
                console.log('After startDate filter', filtered.length,filtered)
        }

        console.log('endDate', endDate)
        if (endDate) {
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date) <= new Date(endDate)
            );
                console.log('After endDate filter', filtered.length,filtered)
        }

        console.log('nextFollowupDate', nextFollowupDate)
        if (nextFollowupDate) {
        const filterDate = new Date(nextFollowupDate);

        filtered = filtered.filter((item) => {
            // Determine which date to use
            let itemNextDate;

            if (item.next_followup_date && item.next_followup_date.trim() !== "") {
            // Use next_followup_date if present
            itemNextDate = new Date(item.next_followup_date);
            } else {
            // If next_followup_date is null/empty → fallback to today's date
            itemNextDate = new Date();
            }

            // Include if the item's next follow-up date is >= filter date
            return itemNextDate >= filterDate;
        });

        console.log('After nextFollowupDate filter', filtered.length, filtered);
        }


            console.log('statusFilter', statusFilter)
        if (statusFilter) {
            filtered = filtered.filter((item) => {
                const normalize = (str) => (str || '').toLowerCase().replace(/\s+/g, '');
                const normalizedFilter = normalize(statusFilter);

                const db = item.databank || {};
                const response = item.response_status || '';
                const leadStatus = db.lead_status || '';
                const current = db.current_status || '';

                // Special case: No Update
                if (normalizedFilter === 'noupdate') {
                return (
                    (!response || response.trim() === '') &&   // response_status is empty
                    normalize(leadStatus) !== 'recalled' &&    // lead_status is not recalled
                    normalize(current) === 'noupdate'          // current_status is "No Update"
                );
                }

                // Special case: Recalled (always show recalled, regardless of response_status)
                if (normalizedFilter === 'recalled') {
                return normalize(leadStatus) === 'recalled';
                }

                // Priority 1: response_status
                if (response && normalize(response) === normalizedFilter) {
                return true;
                }

                // Priority 2: lead_status
                if (leadStatus && normalize(leadStatus) === normalizedFilter) {
                return true;
                }

                // Priority 3: current_status
                if (current && normalize(current) === normalizedFilter) {
                return true;
                }

                return false;
            });
            }


        console.log('Final filtered count:', filtered.length);
        setFollowup(filtered);
        setCurrentPage(1);
    };

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...followup].sort((a, b) => {
        if (!sortConfig.key) return 0;

        let aValue = '';
        let bValue = '';

        switch (sortConfig.key) {
            case 'allocated_date':
                // Choose first databank's allocated_date or fallback
                aValue = a.databank?.allocated_date || '';
                bValue = b.databank?.allocated_date || '';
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

        // Handle date sorting properly
        if (sortConfig.key === 'allocated_date') {
            aValue = new Date(aValue);
            bValue = new Date(bValue);
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase();

    // Determine which status to use for filtering
    const statusCheck = item.response_status
        ? item.response_status
        : item.lead_status?.toLowerCase() === 'recalled'
        ? item.lead_status
        : item.databank?.current_status || '';

    return (
        (item.response_date || '').toLowerCase().includes(searchLower) ||
        (item.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
        (item.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
        (item.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
        statusCheck.toLowerCase().includes(searchLower)
    );
    });

    const startIndex = (currentPage - 1) * itemPerPage
    const pagination = filteredData.slice(startIndex,startIndex + itemPerPage)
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
                    {label: 'Followup Leads', path:'/hr_followup_leads'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-7 justify-between items-center gap-3 mb-6'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            Followup - ({pagination.length})
                        </h2>
                        <select value={itemsPerPage}
                            onChange={(e) => {setItemsPerPage(Number(e.target.value));setCurrentPage(1)}}
                            className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white w-full mb-1 md:mb-0'
                        >
                            <option value="25">25</option>
                            <option value="50">50</option>
                            <option value="100">100</option>
                        </select>
                        {/* start Date */}
                        <input type="date" value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'    
                        />      
                        {/* End Date */}
                        <input type="date" value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'    
                        />      
                        {/* Next Followup Date */}
                        <input type="date" value={nextFollowupDate}
                            onChange={(e) => setNextFollowupDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-1 md:mb-0'    
                        /> 
                        {/* statusFilter */}
                        <select value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-3 md:mb-0'
                        >
                            <option value="">All Status</option>
                            <option value="No Update">No Update</option>
                            <option value="Recalled">Recalled</option>
                            {status.map((items) => (
                                <option key={items.id} value={items.status_name.toLowerCase()}>
                                    {items.status_name}
                                </option>
                            ))}
                        </select>
                        {/* Search */}
                        <button type="button"
                            onClick={handleFilters}
                            className='bg-blue-500 hover:bg-blue-600 px-3 py-3 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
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
                                    onChange={(e) =>setSearch(e.target.value)}
                                    className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700'
                                />
                                {search && (
                                    <button type='button' onClick={() => setSearch('')}
                                        className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm text-white'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                    <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Update</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('response_date')}
                                        >
                                            Add Date{''}
                                            {sortConfig.key === 'response_date' ? (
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
                                    <th className='px-3 py-2 whitespace-nowrap'>Current Response</th>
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
                                        <tr key={item.id}  className='text-center border-t border-gray-700 hover:bg-gray-800 rounded-lg'>
                                            <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                <button 
                                                className='p-2 text-white rounded hover:text-blue-600'
                                                onClick={() => navigate(`/followup_update/${item.id}`, { state: { lead_id: item.lead } })}
                                                >
                                                <MdAddIcCall
                                                    size={22}
                                                    className={`cursor-pointer ${item.databank?.lead_status === 'Recalled' ? 'text-red-500' : 'text-white hover:text-blue-600'}`}
                                                />
                                                </button>
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.response_date}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                <div className='border border-gray-600 rounded-xl px-2 py-1'>{item.response_status || 'No Updates'}</div>
                                            </td>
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
