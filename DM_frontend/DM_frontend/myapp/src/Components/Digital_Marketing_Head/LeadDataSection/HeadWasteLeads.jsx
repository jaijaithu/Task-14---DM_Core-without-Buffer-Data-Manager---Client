import React, { useEffect, useState } from 'react'
import Head_sidebar from '../Head_sidebar'
import Head_topbar from '../Head_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { FaBell, FaFileAlt, FaFileExcel, FaFilePdf, FaPlus, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa'
import WasteDetailsModal from './WasteDetailsModal'
import WasteBasics from './WasteBasic'
import { useNavigate} from 'react-router-dom'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver';

export default function HeadWasteLeads() {
    const [headReason, setHeadReason] = useState("");
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const [wasteLeads, setWasteLeads] = useState([])
    const [search, setSearch] = useState('');
    const [telecallerFilter, setTelecallerFilter] = useState('');
    const [allWaste, setAllWaste] = useState([]);
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [clientFilter, setClientFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [empStartDate, setEmpStartDate] = useState('');
    const [empEndDate, setEmpEndDate] = useState('');
    const [teleStartDate, setTeleStartDate] = useState('');
    const [teleEndDate, setTeleEndDate] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [employeeList, setEmployeeList] = useState([]);
    const [telecallerList, setTelecallerList] = useState([]);
    const [clientList, setClientList] = useState([]);
    const [categoryList, setCategoryList] = useState([]);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedLeadId, setSelectedLeadId] = useState([])
    const [selectedLead, setSelectedLead] = useState('')
    const [isOpenModal,setIsOpenModal] = useState(false)
    const [openModal,setOpenModal] = useState(false)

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
                    setAllWaste(res.data.data)
                }
            }catch(error){
                console.log('Failed to fetch waste leads', error)
                toast.error('Failed to fetch waste leads')
            }
        }
        fetchWasteLeads()
    },[])
    console.log('waste leads',wasteLeads)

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
        let filtered = [...allWaste]
        console.log('Initial Count:', filtered.length,filtered)

        const hasClient = clientFilter || categoryFilter || employeeFilter || empStartDate || empEndDate
        const hasTelecaller = telecallerFilter || teleStartDate || teleEndDate

        if(hasClient || !hasTelecaller){
            filtered = filterByClient(filtered)
        }

        if(!hasClient || hasTelecaller) {
            filtered = filterByTelecaller(filtered)
        }

        else {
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
            result = result.filter((start) => parseDate(start.waste_marked_date) >= parseDate(empStartDate))
            console.log('after startDate:', result.length, result)
        }

        console.log('empEndDate:',empEndDate)
        if(empEndDate){
            result = result.filter((end) => parseDate(end.waste_marked_date) <= parseDate(empEndDate))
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

    const handleSelectAll = (e) => {
        if(e.target.checked) {
            const allIds = filteredData.map((item) => item.id)
            setSelectedLeadId(allIds)
        } else{
            setSelectedLeadId([])
        }
    }

    const handleCheckbox = (id) => {
        if(selectedLeadId.includes(id)) {
            setSelectedLeadId(selectedLeadId.filter((leadId) => leadId !== id))
        } else {
            setSelectedLeadId([...selectedLeadId, id])
        }
    }

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    // First sort by confirmation (head-marked waste first), then apply other sorting
    const sortedData = [...wasteLeads]
    .sort((a, b) => {
        if (a.confirmation === 1 && b.confirmation !== 1) return -1;
        if (a.confirmation !== 1 && b.confirmation === 1) return 1;
        return 0;
    })
    .sort((a, b) => {
        if (!sortConfig.key) return 0;

        let aValue = '';
        let bValue = '';

        switch (sortConfig.key) {
        case 'collected_by_name':
            aValue = a.assignment?.databank?.lead?.collected_by_name || '';
            bValue = b.assignment?.databank?.lead?.collected_by_name || '';
            break;
        case 'added_date':
            aValue = a.assignment?.databank?.lead?.added_date || '';
            bValue = b.assignment?.databank?.lead?.added_date || '';
            break;
        case 'name':
            aValue = a.assignment?.databank?.lead?.name || '';
            bValue = b.assignment?.databank?.lead?.name || '';
            break;
        case 'email':
            aValue = a.assignment?.databank?.lead?.email || '';
            bValue = b.assignment?.databank?.lead?.email || '';
            break;
        case 'contact':
            aValue = a.assignment?.databank?.lead?.contact || '';
            bValue = b.assignment?.databank?.lead?.contact || '';
            break;
        default:
            aValue = a[sortConfig.key] || '';
            bValue = b[sortConfig.key] || '';
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    // Apply search filtering AFTER head sorting
    const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase();
    return (
        (item.assignment?.databank?.lead?.collected_by_name || '').toLowerCase().includes(searchLower) ||
        (item.assignment?.databank?.lead?.added_date || '').toLowerCase().includes(searchLower) ||
        (item.assignment?.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
        (item.assignment?.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
        (item.assignment?.databank?.lead?.contact || '').toLowerCase().includes(searchLower)
    );
    });

    const startIndex = (currentPage - 1) * itemsPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemsPerPage)
    const totalPages = Math.ceil(filteredData.length / itemsPerPage)

    const handleExcel = () => {
        if(!telecallerFilter || !teleStartDate || !teleEndDate) {
            toast.error('Please select telecaller and date range to download excel')
            return
        }
        try {
            const worksheet = XLSX.utils.json_to_sheet(
                filteredData.map((items, index) => ({
                    No: index + 1,
                    'Collected By | Collected On': `${items.assignment?.databank?.lead?.collected_by_name || 'N/A'} | ${items.assignment?.databank?.lead?.added_date || 'N/A'} ${items.assignment?.databank?.lead?.added_time?.slice(0,5) || ''}`,
                    'Transfer Date': items.waste_marked_date || '',
                    'Lead Name': `${items.assignment?.databank?.lead?.collected_by_name || "N/A"}, \n ${items.assignment?.databank?.lead?.client_name || "N/A"}, \n ${items.assignment?.databank?.lead?.lead_category_name}`,
                    'Contact Details':`${items.assignment?.databank?.lead?.email},  \n ${items.assignment?.databank?.lead?.contact}`,
                    Status: items.assignment?.databank?.lead?.waste_data === 1 
                        ? 'Waste'
                        : 'No Updates',
                }))
            );
        
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Waste Lead Report');

            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
            saveAs(data, 'Waste_Leads.xlsx');   
        }catch(error) {
            console.error('Error exporting excel:', error)
            toast.error('Failed to export Excel')
        }
    }

    const handlePdf = () => {
        if (!telecallerFilter || !teleStartDate || !teleEndDate) {
            toast.error('Please select telecaller and date range');
            return;
        }

        try {
            const doc = new jsPDF();
            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.text('Waste Leads Report', 14, 20);

            const columns = ['No', 'Collected By | Collected On', 'Lead Name',  'Contact Details', 'Status'];

            const rows = filteredData.map((item, index) => [
                index + 1,
                `${item.assignment?.databank?.lead?.collected_by_name || "N/A"} | ${item.assignment?.databank?.lead?.added_date || "N/A"} ${item.assignment?.databank?.lead?.added_time?.slice(0,5) || ""}`,
                `${item.assignment?.databank?.lead?.name || "N/A"},  \n Client name: ${item.assignment?.databank?.lead?.client_name || 'N/A'},  \n Lead Category: ${item.assignment?.databank?.lead?.lead_category_name || "N/A"}`,
                `${item.assignment?.databank?.lead?.email}  \n ph: ${item.assignment?.databank?.lead?.contact}`,
                item.assignment?.databank?.lead?.waste_data === 1 ? 'Waste' : 'No Updates'
            ]);

            autoTable(doc, {
                head: [columns],
                body: rows,
                startY: 30,
                theme: 'grid',
                styles: {
                    overflow: 'linebreak',
                    cellWidth: 'wrap'
                }
            });

            doc.save('Waste_Leads_Report.pdf');
        } catch (error) {
            console.error('Error exporting PDF:', error);
            toast.error('Failed to export PDF');
        }
    };


    const handleWaste = (item) => {
        setSelectedLead(item)
        setIsOpenModal(true)
    }

    const handleWasteBasics = (item) => {
        setSelectedLead(item)
        setOpenModal(true)
    }
    // Inside WasteDetailsModal or handleWasteBasics
    const handleMarkWaste = async () => {
        try {
            const res = await axios.post(`${config.baseurl}mark_lead_waste/`, {
                lead_id: selectedLead.lead, // ID of the lead
                reason: headReason,          // from modal input
            });

            if(res.data.success) {
                toast.success("Lead marked as waste successfully!");
                // Update wasteLeads state
                setWasteLeads(prev => prev.map(item => 
                    item.id === selectedLead.id ? {...item, head_reason: headReason, confirmation: 1} : item
                ));
                setIsOpenModal(false);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to mark lead as waste");
        }
    };

    const handleBulkWaste = async () => {
        try {
            await Promise.all(selectedLeadId.map(id => 
                axios.post(`${config.baseurl}mark_lead_waste/`, { lead_id: id })
            ));
            toast.success("Selected leads marked as waste!");
            // Refresh data
            setWasteLeads(prev => prev.map(item => 
                selectedLeadId.includes(item.id) ? {...item, head_reason: 'Marked by Head', confirmation:1} : item
            ));
            setSelectedLeadId([]);
        } catch (error) {
            toast.error("Failed to mark selected leads");
        }
    };


  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-gray-800 shadow-lg'>
            <Head_sidebar/>
        </div>

        <div className='md:ml-52 w-full min-h-screen bg-[#191c24] flex flex-col'>
            <Head_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path: '/digital_marketing_head_dashboard'},
                    {label: 'Waste Leads', path: '/head_waste_leads'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='mb-6'>
                        <div className='flex flex-col md:flex-row justify-between items-center mb-6 border-b border-gray-700 text-white'>
                            <h2 className='text-2xl font-semibold mb-3 md:mb-0'>Waste Leads - ({filteredData.length})</h2>
                            <div className='flex justify-center items-center gap-4'>
                                <FaFileExcel size={20} 
                                    onClick={handleExcel}
                                    className='cursor-pointer mb-3 md:mb-0 text-green-300'
                                />
                                <FaFilePdf size={20} 
                                    onClick={handlePdf}
                                    className='cursor-pointer text-red-400 mb-3 md:mb-0'
                                />
                                <button className='flex border border-gray-700 rounded-lg px-2 py-1 gap-3 mb-1' 
                                    onClick={() => navigate(`/data_manager`)}
                                >
                                    Data Manager
                                    <FaBell size={20}/>
                                </button>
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
                                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
                                disabled={!clientFilter}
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
                    <div className="mb-6 flex relative">
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full px-3 py-2 text-sm text-white rounded-lg bg-gray-800 border border-gray-700"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="absolute right-2 top-2 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded-lg mdi mdi-close"
                            />
                        )}
                    </div>

                    <div className='overflow-x-auto rounded-xl shadow-md border border-gray-700'> 
                    <table className='w-full text-sm text-white'>
                        <thead>
                        <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                            <th className='px-3 py-2 whitespace-nowrap'>
                            <input 
                                type="checkbox"
                                checked={selectedLeadId.length > 0 && selectedLeadId.length === filteredData.length}
                                onChange={handleSelectAll}
                            />
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                            <div className='flex justify-center items-center gap-1' onClick={() => handleSort('added_date')}>
                                Collected by | Collected On{' '}
                                {sortConfig.key === 'added_date' ? (
                                sortConfig.direction === 'asc' ? <FaSortUp/> : <FaSortDown/>
                                ) : (
                                <FaSortDown/>
                                )}
                            </div>
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                            <div className='flex justify-center items-center gap-1' onClick={() => handleSort('name')}>
                                Name{' '}
                                {sortConfig.key === 'name' ? (
                                sortConfig.direction === 'asc' ? <FaSortUp/> : <FaSortDown/>
                                ) : (
                                <FaSortDown/>
                                )}
                            </div>
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                            <div className='flex justify-center items-center gap-1' onClick={() => handleSort('email')}>
                                Email{' '}
                                {sortConfig.key === 'email' ? (
                                sortConfig.direction === 'asc' ? <FaSortUp/> : <FaSortDown/>
                                ) : (
                                <FaSortDown/>
                                )}
                            </div>
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>
                            <div className='flex justify-center items-center gap-1' onClick={() => handleSort('contact')}>
                                Contact{' '}
                                {sortConfig.key === 'contact' ? (
                                sortConfig.direction === 'asc' ? <FaSortUp/> : <FaSortDown/>
                                ) : (
                                <FaSortDown/>
                                )}
                            </div>
                            </th>
                            <th className='px-3 py-2 whitespace-nowrap'>Status</th>
                            <th className='px-3 py-2 whitespace-nowrap'>Quick Action</th>
                        </tr>
                        </thead>

                        <tbody>
                        {pagination.length === 0 ? (
                            <tr>
                            <td colSpan={9} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                No Data Found
                            </td>
                            </tr>
                        ) : (
                            pagination.map((item, index) => (
                            <tr 
                                key={item.id} 
                                className={`justify-between items-center text-center border-t border-gray-700 rounded-lg 
                                ${item.confirmation === 1 ? "bg-red-900/30" : ""}`}
                            >
                                <td className='px-3 py-2 whitespace-nowrap'>
                                <input 
                                    type="checkbox"
                                    checked={selectedLeadId.includes(item.id)}
                                    onChange={() => handleCheckbox(item.id)}
                                />
                                </td>
                                <td className='px-3 py-2 whitespace-nowrap'>
                                {item.assignment?.databank?.lead?.collected_by_name} 
                                ({item.assignment?.databank?.lead?.added_date}, {item.assignment?.databank?.lead?.added_time.slice(0,5)})
                                </td>
                                <td className='px-3 py-2 whitespace-nowrap'>
                                {item.assignment?.databank?.lead?.name}
                                {item.confirmation === 1 && (
                                    <span className="ml-2 px-2 py-0.5 text-xs rounded bg-red-600 text-white font-semibold">
                                    Head Waste
                                    </span>
                                )}
                                </td>
                                <td className='px-3 py-2 whitespace-nowrap'>{item.assignment?.databank?.lead?.email}</td>
                                <td className='px-3 py-2 whitespace-nowrap'>{item.assignment?.databank?.lead?.contact}</td>

                                {/* Status column projection */}
                                <td className='px-3 py-2 whitespace-nowrap'>
                                {item.assignment.databank.lead.waste_data === 1 ? (
                                    <button
                                     onClick={(e) => {e.stopPropagation(); handleWaste(item)}}
                                     className="px-3 py-1 text-xs rounded bg-red-600 text-white font-semibold">
                                    Waste
                                    </button>
                                ) : (
                                    <span className="px-3 py-1 text-xs rounded bg-gray-600 text-white">
                                    Pending
                                    </span>
                                )}
                                </td>

                                <td className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-3'>
                                    <button
                                    onClick={(e) => {e.stopPropagation(); handleWasteBasics(item)}}
                                    className='border border-blue-500 text-blue-500 p-2 rounded'                                                    
                                    >
                                    <FaPlus size={18}/>
                                    </button>
                                    <button
                                    onClick={() => navigate(`/waste_details/${item.id}`, {state: {lead_id: item.lead}})}
                                    className='border border-gray-500 text-gray-500 p-2 rounded'                                                    
                                    >
                                    <FaFileAlt size={18}/>
                                    </button>
                                </div>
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

        <WasteDetailsModal
            isOpen = {isOpenModal}
            onClose = {() => setIsOpenModal(false)}
            task = {selectedLead}
            taskData = {wasteLeads}
        />

        <WasteBasics
            isOpen = {openModal}
            onClose = {() => setOpenModal(false)}
            task = {selectedLead}
            taskData = {wasteLeads}
            handleMarkWaste = {handleMarkWaste}
        />
    </div>
  )
}
