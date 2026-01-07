import React, { useEffect, useState } from 'react'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { data, useNavigate } from 'react-router-dom'
import { FaEnvelope, FaFileAlt, FaFileExcel, FaFilePdf, FaIdCard, FaPhoneAlt, FaSearch, FaSortDown, FaSortUp, FaTasks, FaUserAlt } from 'react-icons/fa'
import axios from 'axios'
import config from '../../../utils/config'
import DataMgrDetails from './DataMgrDetails'
import Head_sidebar from '../Head_sidebar'
import Head_topbar from '../Head_topbar'
import * as XLSX from 'xlsx'
import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from 'react-toastify'


export default function HeadDataManager() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const [wasteLeads, setWasteLeads] = useState([])
    const [search, setSearch] = useState('');
    const [telecallerFilter, setTelecallerFilter] = useState('');
    const [allDataManager, setAllDataManager] = useState([]);
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [clientFilter, setClientFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [empStartDate, setEmpStartDate] = useState('');
    const [empEndDate, setEmpEndDate] = useState('');
    const [teleStartDate, setTeleStartDate] = useState('');
    const [teleEndDate, setTeleEndDate] = useState('');
    const [employeeList, setEmployeeList] = useState([]);
    const [telecallerList, setTelecallerList] = useState([]);
    const [clientList, setClientList] = useState([]);
    const [categoryList, setCategoryList] = useState([]);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedItem, setSelectedItem] = useState('')
    const [openModal,setOpenModal] = useState(false)
    console.log('selectedItem',selectedItem);

    // Format date
    const parseDate = (dateStr) => {
        if (!dateStr) return null;
        const [year, month, day] = dateStr.split('-');
        return new Date(year, month - 1, day);
    };

    useEffect(() => {
        const fetchWasteLeads = async () => {
            try {
                const res = await axios.get(`${config.baseurl}get_waste_leads/`)
                if(res.status === 200) {
                    setWasteLeads(res.data.data)
                    setAllDataManager(res.data.data)
                }
            }catch(error){
                console.log('Failed to fetch waste leads', error)
                toast.error('Failed to fetch waste leads')
            }
        }
        fetchWasteLeads()
    },[])
    console.log('DM waste leads',wasteLeads)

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
        let filtered = [...allDataManager]
        console.log('Initial Count:', filtered.length,filtered)

        const hasClient = clientFilter || categoryFilter || employeeFilter ||empStartDate || empEndDate
        const hasTelecaller = telecallerFilter || teleStartDate || teleEndDate

        if(hasClient && !hasTelecaller){
            filtered = filterByClient(filtered)
        }
        if(!hasClient || hasTelecaller){
            filtered = filterByTelecaller(filtered)
        }
        else{
            if(hasClient) filtered = filterByClient(filtered)
            if(hasTelecaller) filtered = filterByTelecaller(filtered)
        }

        console.log('Filtered count:', filtered.length,filtered)
        setWasteLeads(filtered)
        setCurrentPage(1)
    }

    const filterByClient = (data) => {
        let result = [...data]

        console.log('Client Filter', clientFilter)
        if(clientFilter){
            result = result.filter((client) => String(client.assignment.databank.lead.client_id) === String(clientFilter))
            console.log('After Client Filter:', result.length,result)
        }

        console.log('Category Filter', categoryFilter)
        if(categoryFilter){
            result = result.filter((cat) => String(cat.assignment.databank.lead.lead_category) === String(categoryFilter))
            console.log('After Category Filter:', result.length, result)
        }

        console.log('Employee Filter:', employeeFilter)
        if(employeeFilter) {
            result = result.filter((emp) => String(emp.assignment.databank.lead.collected_by_name) === String(employeeFilter))
            console.log('After Employee Filer:',result.length, result)
        }

        console.log('empStartDate:', empStartDate)
        if(empStartDate){
            result = result.filter((start) => parseDate(start.assignment.databank.lead.added_date) >= parseDate(empStartDate))
            console.log('after startDate:', result.length, result)
        }

        console.log('empEndDate:',empEndDate)
        if(empEndDate){
            result = result.filter((end) => parseDate(end.assignment.databank.lead.added_date) <= parseDate(empEndDate))
            console.log('After empEndDaate:', result.length, result)
        }
        return result
    }

    const filterByTelecaller = (data) => {
        let result = [...data]

        console.log('telecallerFilter', telecallerFilter)
        if(telecallerFilter) {
            result = result.filter((tele) => String(tele.telecaller_info.name) === String(telecallerFilter))
            console.log('after telecallerfilter:', result.length, result)
        }

        console.log('teleStartDate', teleStartDate)
        if(teleStartDate) {
            result = result.filter((tele) => parseDate(tele.assignment.assign_date) >= parseDate(teleStartDate))
            console.log('after teleStartDate:', result.length, result)
        }

        console.log('teleEndDate', teleEndDate)
        if(teleEndDate) {
            result = result.filter((tele) => parseDate(tele.assignment.assign_date) <= parseDate(teleEndDate))
            console.log('after teleEndDate:', result.length, result)
        }
        return result
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }
    
    const sortedData = [...wasteLeads].sort((a,b) => {
        if (!sortConfig.key) return 0

        let aValue = ''
        let bValue = ''

        switch (sortConfig.key){
            case 'assign_date':
                aValue = a.assignment?.assign_date || ''
                bValue = b.assignment?.assign_date || ''
                break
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
            default:
                aValue = a[sortConfig.key] || ''
                bValue = b[sortConfig.key] || ''
        }
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
    })

    const filteredData = sortedData.filter((item) => {
        const searchLower = search.toLowerCase()
        return (
            (item.assign_date || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
            (item.databank?.lead?.contact || '').toLowerCase().includes(searchLower)
        )
    })

    const startIndex = (currentPage - 1) * itemsPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemsPerPage)
    const totalPages = Math.ceil(filteredData.length / itemsPerPage)
    
    const handleExcel = () => {
        if(!telecallerFilter || !teleStartDate || !teleEndDate){
            toast.error('Please select telecaller and date range')
            return
        }

        try {
            const worksheet = XLSX.utils.json_to_sheet(
                filteredData.map((items, index) => ({
                    No: index + 1,
                    'Transfer Date | Collected On': `${items.waste_marked_date || 'N/A'} | ${items.assignment?.databank?.lead?.added_date || ''}`,
                    "Lead Name": `${items.assignment?.databank?.lead?.name || 'N/A'}, \n ${items.assignment?.databank?.lead?.client_name || ''} , \n ${items.assignment?.databank?.lead?.lead_category_name || ''}`,
                    "Contact Details":`${items.assignment?.databank?.lead?.email || ''},  \n ${items.assignment?.databank?.lead?.contact || ''}`,
                    Status: items.assignment?.databank?.lead?.waste_data === 1 ? 'Waste' : 'No Updates',
                }))
            );
        
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Manager Report');

            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
            saveAs(data, 'Datamanager.xlsx');   
        } catch(error){
            console.error('Error occured:', error)
            toast.error("Failed to download excel")
        }
    }

    const handlePdf = () => {
        if(!telecallerFilter || !teleStartDate || !teleEndDate){
            toast.error('Please select telecaller and data range')
            return
        }

        try {
            const doc = new jsPDF()
            doc.setFontSize(16)
            doc.text('Waste Leads Report', 14, 15)

            const columns = ['No', 'Collected By | Collected On', 'Lead Name', 'Contact Details']
            const rows = filteredData.map((item,index) => [
                index + 1,
                `${item.assignment?.databank?.lead?.collected_by_name || "N/A"} | ${item.assignment?.databank?.lead?.added_date || "N/A"} ${item.assignment?.databank?.lead?.added_time?.slice(0,5) || ""}`,
                `${item.assignment?.databank?.lead?.name},  \n client name: ${item.assignment?.databank?.lead?.client_name},  \n Lead Category: ${item.assignment?.databank?.lead?.lead_category_name}`,
                `${item.assignment?.databank?.lead?.email}  \n Ph: ${item.assignment?.databank?.lead?.contact}`,
                
            ])

            autoTable(doc, {
                head: [columns],
                body: rows,
                startY: 20,
                theme: 'grid',
                styles: {
                    overflow: 'linebreak',
                    cellWidth:'wrap'
                }
            })
            doc.save('Waste_leads_report.pdf')
        }catch(error){
            console.log('Failed to download the pdf:', error)
            toast.error('Failed to download pdf')
        }
    }
    
    

  return (
    <div className='flex min-h-screen bg-black text-white'>
        <div className='md:w-52 fixed min-h-screen bg-gray-800'>
            <Head_sidebar/>
        </div>

        <div className='md:ml-52 flex flex-col w-full'>
            <Head_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Waste Leads', path: '/head_waste_leads'},
                    {label: 'Data Manager', path: '/data_manager'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='mb-6'>
                        <div className='flex flex-col md:flex-row justify-between items-center mb-6 border-b border-gray-700 text-white'>
                            <h2 className='text-2xl font-semibold mb-3'>Waste Leads - ({filteredData.length})</h2>
                            <div className='flex justify-center items-center gap-4'>
                                <FaFileExcel size={20} 
                                    onClick={handleExcel}
                                    className='cursor-pointer mb-3 text-green-900'
                                    // color='#217346'
                                />
                                <FaFilePdf size={20} 
                                    onClick={handlePdf}
                                    className='cursor-pointer mb-3 text-red-600'
                                    // color='FF0000'
                                />
                            </div>
                        </div>

                        {/* Filter */}
                        <div className='grid grid-cols-1 sm:grid-cols-5 md:grid-cols-10 gap-2'>
                            <select
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                className='px-2 py-1 rounded bg-gray-800 border border-gray-700 text-white w-full'
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>

                            {/* Client Filter */}
                            <select
                                value={clientFilter}
                                onChange={(e) => setClientFilter(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white w-full'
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
                                className='bg-gray-800 border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Category</option>
                                {categoryList.map((ctgy) => (
                                    <option key={ctgy.id} value={ctgy.id}>
                                        {ctgy.lead_collection_for}
                                    </option>
                                ))}
                            </select>

                            {/* Employee Filter */}
                            <select
                                value={employeeFilter}
                                onChange={(e) => setEmployeeFilter(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Employee</option>
                                {employeeList.map((emp) => (
                                    <option key={emp.id} value={emp.emp_name}>
                                        {emp.emp_name}
                                    </option>
                                ))}
                            </select>

                            {/* Employee startDate */}
                            <input
                                type='date'
                                value={empStartDate}
                                onChange={(e) => setEmpStartDate(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            />

                            {/* Employee endDate */}
                            <input
                                type='date'
                                value={empEndDate}
                                onChange={(e) => setEmpEndDate(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            />

                            {/* Telecaller */}
                            <select
                                value={telecallerFilter}
                                onChange={(e) => setTelecallerFilter(e.target.value)}
                                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                            >
                                <option value="">Select Telecaller</option>
                                {telecallerList.map((tele) => (
                                    <option id={tele.id} value={tele.emp_name}>
                                        {tele.emp_name}
                                    </option>
                                ))}
                            </select>

                            {/* Telecaller startDate */}
                            <input
                                type="date"
                                value={teleStartDate}
                                onChange={(e) => setTeleStartDate(e.target.value)}
                                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                            />

                            {/* Telecaller endDate */}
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
                    <div className='relative mb-6'>
                        <input 
                            type="text"
                            placeholder='Search...'
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className='w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700' 
                        />
                        {search && (
                            <button
                                type='button'
                                onClick={() => setSearch('')}
                                className="absolute right-2 top-2 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close"
                            />
                        )}
                    </div>

                    <div className='overflow-x-auto rounded-xl shadow-md border border-gray-700'>
                        <table className='w-full text-sm text-white'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                    <th className='px-3 py-2 whitespace-nowrap'>No</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>History</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex justify-center items-center gap-1'
                                            onClick={() => handleSort('assign_date')}
                                        >
                                            Marked Data{''}
                                            {sortConfig.key === 'assign_date' ? (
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
                                            Contact Details{''}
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
                                </tr>
                            </thead>
                            <tbody>
                            {pagination.length === 0 ? (
                                <tr>
                                <td
                                    colSpan={9}
                                    className="text-gray-500 px-4 py-3 text-center whitespace-nowrap"
                                >
                                    No Data Found
                                </td>
                                </tr>
                            ) : (
                                pagination.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="justify-between items-center text-center border-t border-gray-700 rounded-lg"
                                >
                                    <td className="px-4 py-3 whitespace-nowrap ">{index + 1}</td>

                                    {/* Details Button */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <button
                                            onClick={() => {
                                                setSelectedItem(item)
                                                setOpenModal(true)
                                            }}
                                            className="border border-gray-400 p-2 rounded-lg"
                                            title="View Details"
                                        >
                                            <FaFileAlt size={18} />
                                        </button>
                                    </td>

                                    {/* Waste Marked Date */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span className="font-semibold">{item.waste_marked_date}</span>
                                        <br />
                                        <span className="font-semibold">
                                            Collected On: ({item.assignment?.databank?.lead?.added_date},{" "}
                                            {item.assignment?.databank?.lead?.added_time?.slice(0, 5)})
                                        </span>
                                    </td>

                                    {/* Lead & Client Info */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div>
                                            <span className="font-semibold">Lead:</span>{" "}
                                            {item.assignment?.databank?.lead?.name}
                                        </div>
                                        <div>
                                            <span className="font-semibold">Client:</span>{" "}
                                            {item.assignment?.databank?.lead?.client_name}
                                        </div>
                                        <div>
                                            <span className="font-semibold">Category:</span>{" "}
                                            {item.assignment?.databank?.lead?.lead_category_name}
                                        </div>
                                    </td>

                                    {/* Contact Info */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className='flex gap-2'><FaEnvelope/>{item.assignment?.databank?.lead?.email}</div>
                                        <div className='flex gap-2'><FaPhoneAlt/>{item.assignment?.databank?.lead?.contact}</div>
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

        {openModal && (
        <DataMgrDetails
            isOpen={openModal}
            onClose={() => setOpenModal(false)}
            task={selectedItem}
            leadId={selectedItem?.lead}
        />
        )}
    </div>
  )
}
