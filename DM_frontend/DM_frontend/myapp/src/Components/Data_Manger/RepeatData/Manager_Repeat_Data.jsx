import axios from 'axios'
import React, { useEffect, useRef, useState } from 'react'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaEllipsisV, FaFileExcel, FaFilePdf, FaPrint, FaSearch, FaSortDown, FaSortUp, FaSync } from 'react-icons/fa'
import { createPortal } from 'react-dom'
import Followup from './Followup'
import Details from './Details'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import autoTable from 'jspdf-autotable';

export default function Manager_Repeat_Data() {
    const tableRef = useRef()
    const buttonRef = useRef(null)
    const userId = localStorage.getItem('user_id')
    const [search, setSearch] = useState('');
    const [repeatedData, setRepeatedData] = useState([])
    const [leads, setLeads] = useState([])
    const [clientFilter, setClientFilter] = useState('');
    const [clientList,setClientList] = useState([])
    const [categoryFilter, setCategoryFilter] = useState('');
    const [categoryList,setCategoryList] = useState([])
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [menuOpen, setMenuOpen] = useState(null)
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 20 })
    const [selectedTask, setSelectedTask] = useState(null)
    const [followupModal, setFollowupModal] = useState(false)
    const [detailsModal, setDetailsModal] = useState(false)

    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemPerPage, setItemPerPage] = useState(10)
    const [currentPage, setCurrentPage] = useState(1)

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const res = await axios.get(`${config.baseurl}all_leads/`)

                if (res.status === 200) {
                    setLeads(res.data.data)
                } else {
                    toast.error('No Data found')
                }
            } catch(error) {
                console.error('Failed to fech repeated data check:', error)
                toast.error('Failed to fetch repeated data')
            }
        }

    })
    const fetchRepeatedData = async () => {
        try {
            const res = await axios.get(`${config.baseurl}get_repeated_data/`)

            if (res.status === 200) {
                setRepeatedData(res.data.data)
            } else {
                toast.error('No Data found')
            }
        } catch(error) {
            console.error('Failed to fech repeated data check:', error)
            toast.error('Failed to fetch repeated data')
        }
    }

    useEffect(() => {
        fetchRepeatedData()
    },[])
    console.log('Repeated Data', repeatedData)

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

    const handleFollowup = (item) => {
        setSelectedTask(item)
        setFollowupModal(true)
    }

    const handleDetails = (item) => {
        setSelectedTask(item)
        setDetailsModal(true)
    }

    const handleRemove = async(id) => {
        if (!window.confirm("Are you sure you want to delete this record?"))
            return

        try {
            const res = await axios.delete(`${config.baseurl}delete_repeated_lead/${id}`)

            if(res.status === 200) {
                toast.success('Repeated Lead deleted successfully')
                setRepeatedData((prev) => prev.filter(item => item.id !== id))
            }
        } catch (error) {
            toast.error('Failed to delete lead')
        }
    }

    const toggleMenu = (index, event) => {
        if (menuOpen === index)
            return setMenuOpen(null)

        const rect = event.currentTarget.getBoundingClientRect()
        let top = rect.bottom + window.scrollY

        const left = rect.left + window.scrollX + 5
        setDropdownPos({top, left})
        setMenuOpen(index)
    }

    const DropdownMenu = ({item}) => {
        return createPortal (
            <div
                className='fixed bg-white rounded-lg shadow-lg w-36 z-50 flex flex-col font-semibold border border-gray-200'
                style={{top: `${dropdownPos.top}px`, left: `${dropdownPos.left}px`, position:'absolute'}}
            >
                <button
                    onClick={() => {
                        handleFollowup(item)
                        setMenuOpen(null)
                    }}
                    className='px-3 py-2 whitespace-nowrap text-gray-700 hover:bg-gray-100 text-left'
                >
                    Follow up
                </button>

                <button
                    onClick={() => {
                        handleDetails(item)
                        setMenuOpen(null)
                    }}
                    className='px-3 py-2 whitespace-nowrap text-gray-700 hover:bg-gray-100 text-left'
                >
                    View Details
                </button>

                <button
                    onClick={() => {
                        handleRemove(item.id)
                        setMenuOpen(null)
                    }}
                    className='px-3 py-2 whitespace-nowrap text-red-700 hover:bg-red-100 text-left'
                >
                    Detelet
                </button>
            </div>,
            document.body
        )
    }

    const handleFilters = () => {
        let filtered = [...repeatedData]
        console.log("initial Count:", filtered.length, filtered)

        // Client Filter
        console.log('clientFilter',clientFilter)
        if (clientFilter) {
            filtered = filtered.filter((item) =>
            String(item.databank.lead.client_id) === String(clientFilter)
            )
            console.log('After clientFilter',filtered)
        }

        // Category Filter
        console.log('categoryFilter',categoryFilter)
        if (categoryFilter) {
            filtered = filtered.filter((item) =>
            String(item.databank.lead.lead_category) === String(categoryFilter)
            )
            console.log('After categoryFilter',filtered)
        }

        // Start date filter
        console.log('startDate',startDate)
        if (startDate) {
            filtered = filtered.filter((item) =>
            new Date(item.latest_followup?.response_date) >= new Date(startDate)
            )
            console.log('After startDate',filtered)
        }

        // End date filter
        console.log('endDate',endDate)
        if (endDate) {
            filtered = filtered.filter((item) =>
            new Date(item.latest_followup?.response_date) <= new Date(endDate)
            )
            console.log('After endDate',filtered)
        }
        
        console.log('Final filtered count:', filtered.length, filtered)
        setRepeatedData(filtered)
        setCurrentPage(1)
    }

    const handleRepeatStatus = async(id) => {
        try {
            const res = await axios.post(`${config.baseurl}update_repeated_status/`, {
                id:id
            })

            if(res.status === 200) {
                toast.success('Repeated Data updated successfully')
                fetchRepeatedData()

            }
        } catch(error) {
            console.log('Error while updating repeated status:', error)
            toast.error('Something went wrong')
        }
    }

    const handlePrint = () => {
        const printContent = tableRef.current.cloneNode(true); // Clone table so we can safely modify it

        // Remove the "Action" column (both header & cells)
        const headerCells = printContent.querySelectorAll("th");
        headerCells.forEach((th, index) => {
            if (th.textContent.trim().toLowerCase() === "action") {
                th.remove();
                const rows = printContent.querySelectorAll("tr");
                rows.forEach(row => {
                    const cells = row.querySelectorAll("td, th");
                    if (cells[index]) cells[index].remove();
                });
            }
        });

        // Open new print window
        const doc = window.open("", "", "width=1000,height=700");
        doc.document.write(`
            <html>
                <head>
                    <title>Repeat Data</title>
                    <style>
                        body {font-family: Arial, sans-serif; padding: 20px;}
                        table {width: 100%; border-collapse: collapse; margin-top: 20px;}
                        th, td {
                            border: 1px solid #ddd;
                            padding: 8px;
                            text-align: left;
                            white-space: nowrap; /* 👈 Prevents text wrapping */
                        }
                        h2 {text-align: center;}
                    </style>
                </head>
                <body>
                    <h2>Repeat Data</h2>
                    ${printContent.outerHTML}
                </body>
            </html>
        `);
        doc.document.close();
        doc.print();
    };


    const handlePDF = () => {
        const doc = new jsPDF()
        doc.setFontSize(16)
        doc.text("Repeat data", 14, 15)
        autoTable(doc, {
            head: [['No', 'Added Date', 'Lead Name', 'Email Id', 'Contact','Current Status', 'Data Source', 'Client Name', 'Lead Category']],
            body: filteredData.map((lead, index) => [
                index + 1,
                lead.latest_followup?.response_date || '',
                lead.name || '',
                lead.email || '',
                lead.contact || '',
                lead.latest_followup?.response_status || lead.latest_followup?.databank?.current_status || '',
                lead.source || '',
                lead.client_name || '',
                lead.lead_category_name || '',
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
        doc.save('repeat data.pdf')
    }
    
     const handleExcel = () => {
       const worksheet = XLSX.utils.json_to_sheet(
         filteredData.map((items,index) => ({
           No: index + 1,
           'Added Date': items.latest_followup?.response_date,
           Name: items.name,
           Email: items.email,
           Contact: items.contact,
            'Current Status':items.latest_followup?.response_status || items.latest_followup?.databank?.current_status || '',           
            Source: items.source,
           'Client Name': items.client_name,
           'Lead Category': items.lead_category_name,
         }))
       )
   
       const workbook = XLSX.utils.book_new()
       XLSX.utils.book_append_sheet(workbook, worksheet, 'Todays Allocation Report')
   
       const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
       const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
       saveAs(data, 'Todays Allocation.xlsx');
     }
   

    const handleRefresh = () => {
        setClientFilter('')
        setCategoryFilter('')
        setStartDate('')
        setEndDate('')
        fetchRepeatedData('')
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...repeatedData].sort((a,b) => {
        if(!sortConfig.key) return 0
        let aValue = ''
        let bValue = ''

        switch(sortConfig.key){
        case 'response_data':
            aValue = a.latest_followup?.response_data || '';
            bValue = b.latest_followup?.response_data || '';
            break;
        case 'name':
            aValue = a.name || '';
            bValue = b.name || '';
            break;
        case 'email':
            aValue = a.email || '';
            bValue = b.email || '';
            break;
        case 'status':
            aValue = a.latest_followup?.response_status || a.latest_followup?.databank?.current_status || '';
            bValue = b.latest_followup?.response_status || b.latest_followup?.databank?.current_status || '';
            break;
        case 'source':
            aValue = a.source || '';
            bValue = b.source || '';
            break;
        case 'client_name':
            aValue = a.client_name || '';
            bValue = b.client_name || '';
            break;
        case 'lead_category_name':
            aValue = a.lead_category_name || '';
            bValue = b.lead_category_name || '';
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
        (items.latest_followup?.response_data || items.added_data || '').toLowerCase().includes(searchLower) ||
        (items.name || '').toLowerCase().includes(searchLower) ||
        (items.email || '').toLowerCase().includes(searchLower) ||
        (items.contact || '').toLowerCase().includes(searchLower) ||
        (items.latest_followup?.response_status || items.latest_followup?.databank?.current_status || '').toLowerCase().includes(searchLower) ||
        (items.source || '').toLowerCase().includes(searchLower) ||
        (items.client_name || '').toLowerCase().includes(searchLower) ||
        (items.lead_category_name || '').toLowerCase().includes(searchLower)
        )
    }  
    )

    const startIndex = (currentPage - 1) * itemPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
    const totalPages = Math.ceil(filteredData.length / itemPerPage)


  return (
    <div className='flex'>
        <div className='md: w-52 md:fixed h-screen bg-gray-800'>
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
                            All Leads We Have - ({filteredData.length})
                        </h2>
                        <div className='flex space-x-2'>
                            <button
                                onClick={handlePrint}
                                className='flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-500 border border-blue-600 rounded-lg hover:border-blue-600 hover:text-blue-600'
                            >
                                <FaPrint/>
                            </button>

                            <button
                                onClick={handleExcel}
                                className='flex items-center gap-2 px-3 py-2 text-sm font-medium text-green-500 border border-green-600 rounded-lg hover:border-green-600 hover:text-green-600'
                            >
                                <FaFileExcel/>
                            </button>                        

                            <button
                                onClick={handlePDF}
                                className='flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 border border-red-600 rounded-lg hover:border-red-600 hover:text-red-600'
                            >
                                <FaFilePdf/>
                            </button>                        
                        </div>
                    </div>

                    <div className='mb-6'>
                        <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3'>
                                <button
                                    onClick={handleRefresh}
                                    className='flex w-full justify-center items-center text-center gap-2 px-3 py-2 text-sm font-medium text-blue-500 border border-blue-600 rounded-lg hover:bg-blue-600'
                                >
                                    <FaSync/> All Data
                                </button>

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

                            {/* Start Date Filter */}
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                            />

                            {/* End Date Filter */}
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'  
                            />

                            <button
                                type='button'
                                onClick={handleFilters}
                                className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
                            >
                                <FaSearch/>
                            </button>
                        </div>
                    </div>

                    <div className='mb-6'>
                        <div className='flex flex-row justify-between items-center mb-4 gap-2'>
                            <div className='flex items-center text-sm text-white'>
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

                    <div ref={tableRef} className='overflow-x-auto m-6'>
                        <table className='min-w-full text-sm text-white border border-gray-700 rounded-xl'>
                            <thead>
                                <tr className='bg-gray-800 text-center'>
                                    <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Action</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('added_date')}
                                        >
                                            Added Date{''}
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
                                            Contact{'contact'}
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
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('status')}
                                        >
                                            Current Status{''}
                                            {sortConfig.key === 'status' ? (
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
                                            onClick={() => handleSort('source')}
                                        >
                                            Data Source{''}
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
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('client_name')}
                                        >
                                            Client Name{''}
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
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('lead_category_name')}
                                        >
                                            Lead Category{''}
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
                                            className='text-center border-gray-700 hover:bg-gray-800/30'
                                        >
                                            <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                {item?.repeated_status === 0 ? (
                                                    <button
                                                        onClick={() => handleRepeatStatus(item.id)}
                                                        className='border border-red-500 text-red-500 hover:border-red-600 px-3 py-1 rounded-lg text-xs'
                                                    >
                                                        Repeated
                                                    </button>
                                                ) : (
                                                    <div className='relative inline-block'>
                                                        <button
                                                            ref={buttonRef}
                                                            onClick={(e) => toggleMenu(index, e)}
                                                            className='text-gray-400 hover:text-white'
                                                        >
                                                            <FaEllipsisV />
                                                        </button>

                                                        {menuOpen === index && (
                                                            <DropdownMenu item={item} />
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.latest_followup?.response_date || item.added_date}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.name}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.email}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.contact}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                {item.latest_followup?.response_status || item.latest_followup?.databank?.current_status || 'No Update'}
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.source}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.client_name}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.lead_category_name}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className='text-center text-gray-400 py-6 italic'
                                        >
                                            No Data Found
                                        </td>
                                    </tr>

                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
                        <div>
                            Showing {startIndex + 1} to {Math.min(startIndex + itemPerPage, filteredData.length)} of {filteredData.length} entries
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

        <Followup
            isOpen={followupModal}
            onClose={() => setFollowupModal(false)}
            task={selectedTask}
        />

        <Details
            isOpen={detailsModal}
            onClose={() => setDetailsModal(false)}
            items={selectedTask}
        />
    </div>
  )
}
