import React, { useEffect, useRef, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaFilePdf, FaPrint, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function Today_New_Lead() {
    const userId = localStorage.getItem('user_id')
    const [clientFilter, setClientFilter] = useState([])
    const [clientList,setClientList] = useState([])
    const [categoryFilter, setCategoryFilter] = useState('');
    const [categoryList,setCategoryList] = useState([])
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [employeeList,setEmployeeList] = useState([])
    const [filteredLeads, setFilteredLeads] = useState([])
    const [sourceFilter, setSourceFilter] = useState('')
    const [sourceList, setSourceList] = useState([])
    const [search, setSearch] = useState('')
    const tableRef = useRef()
    const [transferredLeads, setTransferredLeads] = useState([])
    
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemPerPage, setItemPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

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
    console.log('clientList', clientList)
    console.log('clientFilter', clientFilter)

    useEffect(() => {
        const fetchCategories = async () => {
        try {
            if(clientFilter){
                console.log('ClientFilter', clientFilter)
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
    console.log('category list', categoryList)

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

    useEffect(() => {
        console.log('Client List',clientList)
        console.log('employee List', employeeList)
    })

    const fetchTransferredLeads = async () => {
        try {
            const res = await axios.get(`${config.baseurl}today_transferred_leads/`)
            console.log('Transferred Leads Response', res.data)

            if (res.status === 200 && Array.isArray(res.data.data)) {
                setTransferredLeads(res.data.data)
            } else {
                toast.error('No data found')
            }
        } catch(error){
            console.error('Error while fetch data:', error)
            toast.error('Failed to fetch data')
        }
    }

    useEffect(() => {
        fetchTransferredLeads()
    },[])
    console.log('transferreedLeads', transferredLeads)

    const fetchSocialMedia = async () => {
        try {
            const res = await axios.get(`${config.baseurl}social_media_promotion/`)

            if (res.status === 200 && Array.isArray(res.data.data)) {
                // ✅ Remove duplicates based on "platform"
                const uniqueSources = res.data.data.filter(
                (item, index, self) =>
                    index === self.findIndex((s) => s.platform === item.platform)
                )
                setSourceList(uniqueSources)
            } else {
                toast.error('Something went wrong')
            }
        } catch(error) {
            console.error('Error while fetch data:', error)
            toast.error('Failed to fetch data')
        }
    }

    useEffect(() => {
        fetchSocialMedia()
    },[])
    console.log('socialMedia',sourceList)

    const handleFilrer = () => {
        let filtered = [...transferredLeads]
        console.log('Intial Count:', filtered.length, filtered)

        // Client Filter
        console.log('Client Filter', clientFilter)
        if (clientFilter) {
            filtered = filtered.filter((item) => 
                String(item.lead.client_id) === String(clientFilter)
            )
            console.log('After clientFilter', filtered)
        }

        // Category Filter
        console.log('categoryFilter', categoryFilter)
        if (categoryFilter) {
            filtered = filtered.filter((item) =>
                String(item.lead.lead_category) === String(categoryFilter)
            )
            console.log('After categoryFilter', filtered)
        }

        // employee Filter
        console.log('employeeFilter', employeeFilter)
        if (employeeFilter) {
            filtered = filtered.filter((item) => 
                String(item.lead.collected_by_name) === String(employeeFilter)
            )
            console.log('After employeeFilter', filtered)
        }

        // Source Filter
        console.log('sourceFilter', sourceFilter)
        if (sourceFilter) {
            filtered = filtered.filter((item) => 
                String(item.lead?.source) === String(sourceFilter)
            )
            console.log('After sourceFilter', filtered)
        }
        setTransferredLeads(filtered)
        setCurrentPage(1)
    }

    const handlePrint = () => {
        const printContent = tableRef.current
        const doc = window.open('','','width=1000, height=700')
        doc.document.write(`
            <html>
                <head>
                    <title>Today's New Leads</title>
                    <style>
                        body {font-family: Arial, sans-serif; padding:20px}
                        table {width: 100%; border-collapse: collapse; margin-top:20px}
                        th, td {border: 1px solid #ddd; padding: 8px; text-align: left;}
                        h2 {text-align: center}
                    </style>
                </head>
                <body>
                    <h2>Today's New Leads</h2>
                    ${printContent.innerHTML}
                </body>
            </html>
        `)
        doc.document.close()
        doc.print()
    }

    const handlePDF = () => {
        const doc = new jsPDF()
        doc.setFontSize(16)
        doc.text("Today's New Leads", 14, 15)
        autoTable(doc, {
            head: [['No', 'Status', 'Add Date', 'Name', 'Email Id', 'Contact', 'Data Source', 'Client Name', 'Lead Category']],
            body: transferredLeads.map((lead, index) => [
                index + 1,
                lead.lead_status || '',
                lead.lead.transfer_date || '',
                lead.lead.name || '',
                lead.lead.email || '',
                lead.lead.contact || '',
                lead.lead.source || '',
                lead.lead.client_name || '',
                lead.lead.lead_category_name || '',
            ]),
            startY: 25,
            theme: 'grid',
            styles: {
                fontSize: 9,
                cellPadding: 2,
                overflow: 'hidden', // prevent wrapping
                cellWidth: 'auto',
            },        
        })
        doc.save('Today New Leads.pdf')
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key, 
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...transferredLeads].sort((a,b) => {
        if (!sortConfig.key)
            return 0

        let aValue = ''
        let bValue = ''

        switch(sortConfig.key) {
            case 'lead_status':
                aValue = a.lead_status || ''
                bValue = b.lead_status || ''
                break
            case 'transfer_date':
                aValue = a.lead.transfer_date || ''
                bValue = b.lead.transfer_date || ''
                break
            case 'name':
                aValue = a.lead.name || ''
                bValue = b.lead.name || ''
                break
            case 'email':
                aValue = a.lead.email || ''
                bValue = b.lead.email || ''
                break
            case 'contact':
                aValue = a.lead.contact || ''
                bValue = b.lead.contact || ''
                break
            case 'source':
                aValue = a.lead.source || ''
                bValue = b.lead.source || ''
                break
            case 'client_name':
                aValue = a.lead.client_name || ''
                bValue = b.lead.client_name || ''
                break
            case 'lead_category_name':
                aValue = a.lead.lead_category_name || ''
                bValue = b.lead.lead_category_name || ''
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
        return(
            (items.lead_status || '').toLowerCase().includes(searchLower) ||
            (items.lead.transfer_date || '').toLowerCase().includes(searchLower) ||
            (items.lead.name || '').toLowerCase().includes(searchLower) ||
            (items.lead.email || '').toLowerCase().includes(searchLower) ||
            (items.lead.contact || '').toLowerCase().includes(searchLower) ||
            (items.lead.source || '').toLowerCase().includes(searchLower) ||
            (items.lead.client_name || '').toLowerCase().includes(searchLower) ||
            (items.lead.lead_category_name || '').toLowerCase().includes(searchLower)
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
                    {label: 'Dashboard', path: '/data_manager_dashboard'},
                    {label: 'Today New Lead', path: '/today_new_lead'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl'>
                    <div className='flex flex-col md:flex-row justify-between items-center mb-6'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            Search Section -
                        </h2>

                        <div className='flex space-x-2'>
                            {/* print */}
                            <button
                                onClick={handlePrint}
                                className='flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-500 border border-blue-600 rounded-lg hover:bg-blue-600'
                            >
                                <FaPrint/>
                            </button>

                            {/* PDF */}
                            <button
                                onClick={handlePDF}
                                className='flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 border border-red-600 rounded-lg hover:bg-red-600'
                            >
                                <FaFilePdf/>
                            </button>
                        </div>
                    </div>

                    <div className='mb-6'> 
                        <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 items-center gap-4 p-4 rounded-lg shadow-lg'>
                            <select
                                value={clientFilter}
                                onChange={(e) => {
                                    setClientFilter(e.target.value)
                                    setCategoryFilter('')
                                }}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Client</option>
                                {clientList.map((client) => (
                                    <option 
                                        key={client.id}
                                        value={client.id}
                                    >
                                        {client.client_name}
                                    </option>
                                ))}
                            </select>

                            {/* Category Filter */}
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
                                value={employeeFilter}
                                onChange={(e) => setEmployeeFilter(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                            >
                            <option value=''>Select Employee</option>
                            {employeeList.map((hr) => (
                                <option key={hr.id} value={hr.emp_name}>
                                {hr.emp_name}
                                </option>
                            ))}
                            </select>

                            {/* Source Filr=ter */}
                            <select
                                value={sourceFilter}
                                onChange={(e) => {
                                    setSourceFilter(e.target.value)
                                }}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Source</option>
                                {sourceList.map((source, index) => (
                                    <option 
                                        key={index}
                                        value={source.platform}
                                    >
                                        {source.platform}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={handleFilrer}
                                className='bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium'
                            >
                                <FaSearch/>
                            </button>
                        </div>

                        <div className='flex flex-row justify-between items-center mb-4'>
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
                        {/* Table */}
                        <div ref={tableRef} className='overflow-x-auto mb-6'>
                            <table className='min-w-full text-sm text-white border border-b rounded-lg justify-between items-center text-center'>
                                <thead>
                                    <tr  className='bg-gray-800/50 text-white justify-between items-center text-center'>
                                        <th className='py-2 px-3 whitespace-nowrap'>No</th>
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('lead_status')}
                                            >
                                                Status {''}
                                                {sortConfig.key === 'lead_status' ? (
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('transfer_date')}
                                            >
                                                Add Date {''}
                                                {sortConfig.key === 'transfer_date' ? (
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('email')}
                                            >
                                                Email {''}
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('contact')}
                                            >
                                                Contact {''}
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('source')}
                                            >
                                                Data Source {''}
                                                {sortConfig.key === 'source' ? (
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('client_name')}
                                            >
                                                Client Name {''}
                                                {sortConfig.key === 'client_name' ? (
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
                                        <th className='py-2 px-3 whitespace-nowrap'>
                                            <div className='flex justify-center items-center gap-1'
                                                onClick={() => handleSort('lead_category_name')}
                                            >
                                                Lead Category {''}
                                                {sortConfig.key === 'lead_category_name' ? (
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
                                        pagination.map((item, index) => (
                                            <tr 
                                                key={item.id}
                                                className='hover:bg-gray-800 cursor-pointer'
                                            >
                                                <td className='px-2 py-3 whitespace-nowrap'>{index + 1}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead_status}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.transfer_date}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.name}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.email}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.contact}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.source}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.client_name}</td>
                                                <td className='px-2 py-3 whitespace-nowrap'>{item.lead.lead_category_name}</td>
                                            </tr>
                                        ))                                        
                                    ) : (
                                        <td colSpan='10' className='text-center py-4 justify-center items-center'>No Leads assigned</td>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
                        <div>
                            showing{''} {(startIndex + 1)}{''}{startIndex + pagination.length}{''} of {pagination.length} entries
                        </div>

                        {/* Right Side*/}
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
                                onClick={() => setCurrentPage(prev => Math.min(prev - 1, 1))}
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
        </div>
    </div>
  )
}
