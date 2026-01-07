import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Manager_sidebar from '../Manager_sidebar';
import Manager_topbar from '../Manager_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import { FaEllipsisV, FaFileExcel, FaFilePdf, FaPrint, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa';
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import FollowupModal from './FollowupModal';
import DetailModal from './DetailModal';
import { createPortal } from 'react-dom'

export default function HrLeadAllocationDetails() {
    const { id } = useParams()
    console.log('Employee ID:', id);

    const tableRef = useRef()
    const buttonRef = useRef(null)
    const [leadDetails, setLeadDetails] = useState([])
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [statusFilter, setStatusFilter] = useState('')
    const [search, setSearch] = useState('')
    const [menuOpen, setMenuOpen] = useState(null)
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 20 })
    const [selectedTask, setSelectedTask] = useState(null)
    const [showFollowup, setShowFollowup] = useState(false)
    const [showDetailModal, setShowDetailModal] = useState(false)

    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemPerPage, setItemPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
  
    const fetchLeadAllocationDetails = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_lead_assigned_totc/${id}`)
        console.log('Lead Allocation res', res.data)

        if (res.status === 200) {
          setLeadDetails(res.data.data)
        } else {
          toast.error('Something went wrong')
        }
      } catch(error) {
        console.error('Failed to fetch lead allocated to hr:', error)
        toast.error('Failed to fetch lead allocated to hr')
      }
    }

    useEffect(() => {
      fetchLeadAllocationDetails()
    },[id])
    console.log('lead allocated to hr', leadDetails)

    const handlePrint = () => {
        const printContent = tableRef.current.cloneNode(true)

        const rows = printContent.querySelectorAll('tr')
        rows.forEach((row) => {
            if (row.children[1]) {
                row.removeChild(row.children[1])
            }
        })

        const doc = window.open('','','width=1000, height=700')
        doc.document.write(
            `<html>
                <head>
                    <title>Lead Allocations</title>
                    <style>
                        body {font-family: Arial, sans-serif; padding:20px}
                        table {width: 100%; border-collapse:collapse; margin-top:20px}
                        th, td {border: 1px solid #ddd; padding: 8px; text-align:left; white-space:nowrap}
                        h2 {text-align: center}
                    </style>
                </head>
                <body>
                    <h2>Lead Allocated</h2>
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
      body: leadDetails.map((lead, index) => [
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
      leadDetails.map((items,index) => ({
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
    setShowFollowup(true)
  }

  const handleDetails = (item) => {
    setSelectedTask(item)
    setShowDetailModal(true)
  }

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return
    try {
      const res = await axios.delete(`${config.baseurl}delete_lead_assign/${id}`)
      if (res.status === 200) {
        toast.success('Lead deleted successfully')
        setLeadDetails((prev) => prev.filter(item => item.id !== id))
      }
    } catch (error) {
      console.log('Unexpected delete response:', error)
      toast.error('Failed to delete lead')
    }
  }
  const toggleMenu = (index, event) => {
    if (menuOpen === index) {
      setMenuOpen(null)
    } else {
      const rect = event.currentTarget.getBoundingClientRect()
      setDropdownPos({
        top: rect.bottom + window.scrollY + 5,
        left: rect.left + window.scrollX - 160, // shift left for alignment
      })
      setMenuOpen(index)
    }
  }
  // Dropdown rendered via Portal
  const DropdownMenu = ({ item }) => {
    return createPortal(
      <div
        className="absolute bg-white font-medium rounded-lg shadow-xl w-32 text-center z-50 border border-gray-200 translate-x-40"
        style={{
          top: `${dropdownPos.top}px`,
          left: `${dropdownPos.left}px`,
        }}
      >
        <button 
          onClick={() => { 
              handleFollowUp(item); 
              setMenuOpen(null); 
            }
          } 
          className="px-4 py-2 hover:bg-gray-100 text-left"
        >
          Follow Up
        </button>

        <button 
          onClick={() => { 
            handleDetails(item); 
            setMenuOpen(null); 
          }} 
          className="px-4 py-2 hover:bg-gray-100 text-left"
        >
          Details
        </button>
        <button 
          onClick={() => { 
            handleRemove(item.id); 
            setMenuOpen(null); 
          }} 
          className="px-4 py-2 text-red-600 hover:bg-gray-100 text-left"
        >
          Delete
        </button>
      </div>,
      document.body
    )
  }

  const handleFilter = () => {
    let filtered = [...leadDetails]
    console.log('Initial Count:', filtered.length, filtered)

    console.log('startDate', startDate)
    if (startDate) {
        filtered = filtered.filter((item) => 
            new Date(item.databank.allocated_date) >= new Date(startDate)
        )
        console.log('After startDate', filtered)
    }

    console.log('endDate', endDate)
    if (endDate) {
        filtered = filtered.filter((item) =>
            new Date(item.databank.allocated_date) <= new Date(endDate)
        )
        console.log('After endDate', filtered)
    }

    // Status filter
    console.log('statusFilter', statusFilter)
    if (statusFilter) {
        filtered = filtered.filter((item) => {
            if (statusFilter === 'allocated') return item.databank.lead_status === 'Allocated'
            if (statusFilter === 'opened') return item.databank.lead_status === 'Opened'
            if (statusFilter === 'closed') return item.databank.lead_status === 'Closed'
            return true
        })
        console.log('statusFilter', statusFilter)
    }
    console.log('Final Filtered Count:', filtered.length, filtered)
    setLeadDetails(filtered)
    setCurrentPage(1)
  }

  const handleRefresh = () => {
    setStartDate('')
    setEndDate('')
    setStatusFilter('')
    fetchLeadAllocationDetails('')
  }

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc', 
    }))
  }

  const sortedData = [...leadDetails].sort((a,b) => {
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
      case 'allocated_date':
        aValue = a.databank.allocated_date || ''
        bValue = b.databank.allocated_date || ''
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
      (item.databank.allocated_date || '').toLowerCase().includes(searchLower) ||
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
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
            <Manager_sidebar/>
        </div>

        <div className='md:ml-52 w-full min-h-screen bg-black fkex flex-col'>
            <Manager_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path: '/data_manager_dashboard'},
                    {label: 'Employees', path: '/data_manager_employees'},
                    {label: 'Leads', path: '/hr_lead_allocation_details'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl'>
                    <div className='flex flex-col md:flex-row justify-between items-center mb-6'>
                      <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>All Leads - ({leadDetails.length})</h2>
                      <div className='flex space-x-2'>
                        <button className='p-2 border border-blue-500 text-blue-500 rounded-lg hover:text-blue-600 hover:border-blue-600'
                          onClick={handlePrint}
                        >
                          <FaPrint/>
                        </button>

                        <button className='p-2 border border-red-500 text-red-500 rounded-lg hover:text-red-600 hover:border-red-600'
                          onClick={handlePDF}
                        >
                          <FaFilePdf/>
                        </button>

                        <button className='p-2 border border-green-500 text-green-500 rounded-lg hover:text-green-600 hover:border-green-500'
                          onClick={handleExcel}
                        >
                          <FaFileExcel/>
                        </button>
                      </div>
                    </div>

                    <div className='mb-6'>
                      <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 items-center gap-3 p-4 rounded-lg shadow-lg'>
                        <button
                          onClick={handleRefresh}
                          className='flex items-center justify-center bg-gray-700 hover:bg-gray-800 text-white p-2 rounded-full shadow-md'
                          title='Refresh'
                        >
                          All Data
                        </button>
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

                          {/* Status Filter */}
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
                              type='button'
                              onClick={handleFilter}
                              className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
                          >
                              <FaSearch size={16}/>
                          </button>
                      </div>
                    </div>

                    <div className='flex justify-between items-center mb-4'>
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

                    <div ref={tableRef} className='overflow-x-auto pb-6'>
                      {pagination.length === 0 ? (
                        <tr>
                          <td colSpan={10} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                            No Lead Allocation found
                          </td>
                        </tr>
                      ) : (
                        <table className='min-w-full text-sm text-white border border-gray-700 rounded-lg'>
                          <thead>
                            <tr className='bg-gray-800 text-center'>
                              <th className='px-3 py-2 whitespace-nowrap'>No</th>
                              <th className='px-3 py-2 whitespace-nowrap'>Action</th>
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                              <th className='px-3 py-2 whitespace-nowrap'>
                                <div className='flex justify-center items-center gap-1'
                                  onClick={() => handleSort('allocated_date')}
                                >
                                  Allocated Date {''}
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
                                  Lead Name {''}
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
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                              <th className='px-3 py-2 whitespace-nowrap'>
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
                            {pagination.map((item, index) => (
                              <tr
                                key={item.id}
                                className='text-center border-b border-gray-700 hover:bg-gray-800/30'
                              >
                                <td className='px-3 py-3 whitespace-nowrap'>{index + 1}</td>
                                <td className='px-3 py-3 whitespace-nowrap relative'>
                                  <button
                                    ref={buttonRef}
                                    onClick={(e) => toggleMenu(index, e)}
                                    className='text-gray-400 hover:text-white'
                                  >
                                    <FaEllipsisV/>
                                  </button>
                                  {menuOpen === index && <DropdownMenu item={item}/>}
                                </td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank.lead_status}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.assign_date}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.allocated_date}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.source}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.client_name}</td>
                                <td className='px-3 py-3 whitespace-nowrap'>{item.databank?.lead?.lead_category_name}</td>
                              </tr>
                            ))}
                          </tbody>             
                        </table>
                      )}
                    </div>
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

        <FollowupModal
          isOpen={showFollowup}
          onClose={() => setShowFollowup(false)}
          task={selectedTask}
        />
        
        <DetailModal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          items={selectedTask}
        />
    </div>
  )
}
