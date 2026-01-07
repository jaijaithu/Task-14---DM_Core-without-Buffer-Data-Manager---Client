import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { toast } from 'react-toastify'
import axios from 'axios'
import config from '../../../utils/config'
import { FaEllipsisV, FaFileExcel, FaFilePdf, FaPrint, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import FollowupDetailsModal from './FollowupDetailsModal'
import DetailsModal from './DetailsModal'

export default function Today_Allocation() {
  const tableRef = useRef()
  const buttonRef = useRef(null)
  const userId = localStorage.getItem('user_id')

  const [todaysAllocation, setTodaysAllocation] = useState([])
  const [filteredLeads, setFilteredLeads] = useState([])
  const [statusFilter, setStatusFilter] = useState([])
  const [hrFilter, setHrFilter] = useState('');
  const [hrList,setHrList] = useState([])
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 20 })
  const [selectedTask, setSelectedTask] = useState(null)
  const [showFollowupDetails, setShowFollowupDetails] = useState(false)
  const [showDetailsModal, setShowDetails] = useState(false)
  
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Fetch today's leads
  useEffect(() => {
    const fetchLeadAssignTC = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_lead_assigned_tolc/`)
        if (res.status === 200) {
          const allLeads = res.data.data

          const today = new Date().toISOString().split('T')[0]
          const filteredLeads = allLeads.filter(item => item.assign_date === today)
          setTodaysAllocation(filteredLeads)
          setFilteredLeads(filteredLeads)
        }
      } catch (error) {
        console.error('Failed to fetch leads:', error)
        toast.error('Failed to fetch today’s leads')
      }
    }
    fetchLeadAssignTC()
  }, [])
  console.log('todaysAllocation', todaysAllocation)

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

  // Dropdown positioning logic
  const toggleMenu = (index, event) => {
    if (menuOpen === index) return setMenuOpen(null)

    const rect = event.currentTarget.getBoundingClientRect()
    let top = rect.bottom + window.scrollY

    const left = rect.left + window.scrollX + 5
    setDropdownPos({ top, left })
    setMenuOpen(index)
  }

  const handlePrint = () => {
    const printContent = tableRef.current.cloneNode(true)

    // 🧹 Remove the "Action" column (2nd column)
    const rows = printContent.querySelectorAll('tr')
    rows.forEach((row) => {
      if (row.children[1]) {
        row.removeChild(row.children[1]) // remove 2nd cell (Action column)
      }
    })

    const doc = window.open('','','width=1000, height=700')
    doc.document.write(
        `<html>
          <head>
              <title>Today's New Leads</title>
              <style>
                  body {font-family: Arial, sans-serif; padding:20px}
                  table {width: 100%; border-collapse: collapse; margin-top:20px}
                  th, td {border: 1px solid #ddd; padding: 8px; text-align: left; white-space:nowrap}
                  h2 {text-align: center}
              </style>
          </head>
          <body>
              <h2>Today's New Leads</h2>
              ${printContent.innerHTML}
          </body>
        </html>`
      )
      doc.document.close()
      doc.print()
  }

  const handlePDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text("Today's New Leads", 14, 15)
    autoTable(doc, {
      head: [['No', 'Status', 'Add Date', 'Name', 'Email Id', 'Contact', 'Data Source', 'Client Name', 'Lead Category']],
      body: filteredLeads.map((lead, index) => [
        index + 1,
        lead.databank?.lead_status || '',
        lead.assign_date || '',
        lead.databank?.lead?.name || '',
        lead.databank?.lead?.email || '',
        lead.databank?.lead?.contact || '',
        lead.databank?.lead?.source || '',
        lead.databank?.lead?.client_name || '',
        lead.databank?.lead?.lead_category_name || '',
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

  const handleExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredLeads.map((items,index) => ({
        No: index + 1,
        Status:items.databank?.lead_status,
        'Add Date': items.assign_date,
        Name: items.databank?.lead?.name,
        Email: items.databank?.lead?.email,
        Contact: items.databank?.lead?.contact,
        Source: items.databank?.lead?.source,
        'Client Name': items.databank?.lead?.client_name,
        'Lead Category': items.databank?.lead?.lead_category_name,
      }))
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Todays Allocation Report')

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'Todays Allocation.xlsx');
  }

  // Handlers
  const handleFollowUp = (item) => {
    setSelectedTask(item)
    setShowFollowupDetails(true)
  }

  const handleDetails = (item) => {
    setSelectedTask(item)
    setShowDetails(true)
  }

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return
    try {
      const res = await axios.delete(`${config.baseurl}delete_lead_assign/${id}`)
      if (res.status === 200) {
        toast.success('Lead deleted successfully')
        setTodaysAllocation((prev) => prev.filter(item => item.id !== id))
        setFilteredLeads((prev) => prev.filter(item => item.id !== id))
      }
    } catch (error) {
      toast.error('Failed to delete lead')
    }
  }

  // Dropdown rendered via Portal
  const DropdownMenu = ({ item }) => {
    return createPortal(
      <div
        className="fixed bg-white rounded-lg shadow-lg w-36 z-50 flex flex-col font-semibold border border-gray-200"
        style={{ top: `${dropdownPos.top}px`, left: `${dropdownPos.left}px`, position: 'absolute' }}
      >
        <button
          onClick={() => {
            handleFollowUp(item)
            setMenuOpen(null)
          }}
          className="px-4 py-2 whitespace-nowrap text-gray-700 hover:bg-gray-100 text-left"
        >
          Follow Up
        </button>
        <button
          onClick={() => {
            handleDetails(item)
            setMenuOpen(null)
          }}
          className="px-4 py-2 whitespace-nowrap text-gray-700 hover:bg-gray-100 text-left"
        >
          View Details
        </button>
        <button
          onClick={() => {
            handleRemove(item.id)
            setMenuOpen(null)
          }}
          className="px-4 py-2 whitespace-nowrap text-red-600 hover:bg-gray-100 text-left"
        >
          Delete
        </button>
      </div>,
      document.body
    )
  }

  const handleFilter = () => {
    let filtered = [...todaysAllocation]
    console.log('Intial Count:', filtered.length, filtered)

    // HR Filter
    console.log('hrFilter', hrFilter)
    if (hrFilter) {
      filtered = filtered.filter((item) => 
        String(item.telecaller_name) === String(hrFilter)
      )
      console.log('After hrFilter', filtered)
    }

    // 🔹 Status Filter
    console.log('statusFilter', statusFilter)
    if (statusFilter) {
      filtered = filtered.filter(item => 
        item.databank?.lead_status?.toLowerCase().includes(statusFilter.toLowerCase())
      )
      console.log('After statusFilter',filtered)
    }
    
    if(!statusFilter && !hrFilter){
      setFilteredLeads(todaysAllocation)
      setCurrentPage(1)
    } else{
      setFilteredLeads(filtered)
      setCurrentPage(1)
    }
  }
  console.log('filteredLeads', filteredLeads)

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc', 
    }))
  }

  const sortedData = [...filteredLeads].sort((a,b) => {
    if(!sortConfig.key)
      return 0

    let aValue = ''
    let bValue = ''

    switch(sortConfig.key) {
      case 'lead_status':
        aValue = a.databank.lead_status || ''
        bValue = b.databank.lead_status || ''
        break
      case 'assign_date':
        aValue = a.assign_date || ''
        bValue = b.assign_date || ''
        break
      case 'name':
        aValue = a.databank.lead.name || ''
        bValue = b.databank.lead.name || ''
        break
      case 'email':
        aValue = a.databank.lead.email || ''
        bValue = b.databank.lead.email || ''
        break
      case 'contact':
        aValue = a.databank.lead.contact || ''
        bValue = b.databank.lead.contact || ''
        break
      case 'source':
        aValue = a.databank.lead.source || ''
        bValue = b.databank.lead.source || ''
        break
      case 'client_name':
        aValue = a.databank.lead.client_name || ''
        bValue = b.databank.lead.client_name || ''
        break
      case 'lead_category_name':
        aValue = a.databank.lead.lead_category_name || ''
        bValue = a.databank.lead.lead_category_name || ''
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
      (item.databank.lead_status || '').toLowerCase().includes(searchLower) ||
      (item.assign_date || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.name || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.email || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.contact || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.source || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.client_name || '').toLowerCase().includes(searchLower) ||
      (item.databank.lead.lead_category_name || '').toLowerCase().includes(searchLower)
    )
  })

  const startIndex = (currentPage - 1) * itemPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
  const totalPages = Math.ceil(filteredData.length / itemPerPage)

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-[#191c24]">
        <Manager_sidebar />
      </div>

      <div className="md:ml-52 w-full min-h-screen bg-black flex flex-col">
        <Manager_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/data_manager_dashboard' },
            { label: 'Today Allocation', path: '/today_allocation' },
          ]}
        />  

        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-3 md:mb-0">
                Lead We Have ({pagination.length})
              </h2>

              <div className="flex space-x-2 whitespace-nowrap">
                <button className="p-2 whitespace-nowrap border border-blue-600 text-blue-500 rounded-lg hover:bg-blue-600 hover:text-white"
                  onClick={handlePrint}
                >
                  <FaPrint />
                </button>
                <button className="p-2 whitespace-nowrap border border-red-600 text-red-500 rounded-lg hover:bg-red-600 hover:text-white"
                  onClick={handlePDF}
                >
                  <FaFilePdf />
                </button>
                <button className="p-2 whitespace-nowrap border border-green-600 text-green-500 rounded-lg hover:bg-green-600 hover:text-white"
                  onClick={handleExcel}
                >
                  <FaFileExcel />
                </button>
              </div>
            </div>

            <div className='mb-6'>
              <div className='grid grid-cols-1 md:grid-cols-3 items-center gap-4 p-4 rounded-lg shadow-lg'>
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

                <select
                  value={hrFilter}
                  onChange={(e) => setHrFilter(e.target.value)}
                  className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                >
                  <option value="">Select HR</option>
                  {hrList.map((hr) => (
                    <option key={hr.id} value={hr.emp_name}>
                      {hr.emp_name}
                    </option>
                  ))}
                </select>

                  <button
                    onClick={handleFilter}
                    className='bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium'
                  >
                    <FaSearch/>
                  </button>
              </div>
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

            <div ref={tableRef} className="overflow-x-auto">
              <table className="min-w-full text-sm text-white border border-gray-700 rounded-lg">
                <thead>
                  <tr className="bg-gray-800 text-center">
                    <th className="px-3 py-2 whitespace-nowrap">No</th>
                    <th className="px-3 py-2 whitespace-nowrap">Action</th>
                    <th className="px-3 py-2 whitespace-nowrap">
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
                    <th className="px-3 py-2 whitespace-nowrap">
                      <div className='flex justify-center items-center gap-1'
                        onClick={() => handleSort('assign_date')}
                      >
                        Add Date {''}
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
                    <th className="px-3 py-2 whitespace-nowrap">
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
                    <th className="px-3 py-2 whitespace-nowrap">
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
                    <th className="px-3 py-2 whitespace-nowrap">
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
                    <th className="px-3 py-2 whitespace-nowrap">
                      <div className='flex justify-center items-center gap-1'
                        onClick={() => handleSort('source')}
                      >
                        Source {''}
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
                    <th className="px-3 py-2 whitespace-nowrap">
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
                    <th className="px-3 py-2 whitespace-nowrap">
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
                        className="text-center border-b border-gray-700 hover:bg-gray-800/30"
                      >
                        <td className="px-3 py-3 whitespace-nowrap">{index + 1}</td>
                        <td className="px-3 py-3 whitespace-nowrap relative">
                          <button
                            ref={buttonRef}
                            onClick={(e) => toggleMenu(index, e)}
                            className="text-gray-400 hover:text-white"
                          >
                            <FaEllipsisV />
                          </button>
                          {menuOpen === index && <DropdownMenu item={item} />}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead_status}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.assign_date}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.name}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.email}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.contact}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.source}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.client_name}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{item.databank?.lead?.lead_category_name}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="10"
                        className="text-center text-gray-400 py-4"
                      >
                        No Leads Allocated
                      </td>
                    </tr>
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

      {/* Modals */}
      <FollowupDetailsModal
        isOpen={showFollowupDetails}
        onClose={() => setShowFollowupDetails(false)}
        task={selectedTask}
      />
      <DetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetails(false)}
        items={selectedTask}
      />
    </div>
  )
}
