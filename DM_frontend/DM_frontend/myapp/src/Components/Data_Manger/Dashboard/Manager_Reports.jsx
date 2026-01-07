import React, { useEffect, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaEnvelope, FaPhoneAlt, FaSearch, FaSort, FaSortDown, FaSortUp, FaUser } from 'react-icons/fa'

export default function Manager_Reports() {
  const userId = localStorage.getItem('user_id')
  console.log('userId',userId)
  const [hr, setHR] = useState([])
  const [allHR, setAllHR] = useState([])
  const [leadAssign, setLeadAssign] = useState([])
  const [leadList, setLeadList] = useState([])
  const [dateList, setDateList] = useState([])
  const [selectedHr, setSelectedHr] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [search, setSearch] = useState('')
  const [dateSearch, setDateSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [reportData, setReportData] = useState({
    allocated: 0,
    accept_pending: 0,
    followup:0,
    waste:0,
    joined:0,
    closed:0,
  })

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Fetch all HRs
  useEffect(() => {
    const fetchHR = async () => {
      try {
        const hrRes = await axios.get(`${config.baseurl}get_all_hr/`, {
          params: { user_id: userId },
        })
        if (hrRes.status === 200) {
          setHR(hrRes.data.data)
        }
      } catch (error) {
        console.error('Failed to fetch HR:', error)
        toast.error('Failed to fetch HR data')
      }
    }
    fetchHR()
  }, [userId])
  console.log('HR', hr)

  useEffect(() => {
    const fetchAssign = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_lead_assigned_tolc/`)

        if (res.status === 200){
          setLeadAssign(res.data.data)
        }
      }catch(error){
        console.error('Failed to fetch the lead assign:',error)
        toast.error('Failed to fetch data')
      }
    }
    fetchAssign()
  },[])
  console.log('leadAssign', leadAssign)

  useEffect(() => {
    const fetchAllHR = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_all_hr_reports/`,{
          params: {user_id:userId}
        })

        if (res.status === 200){
          setAllHR(res.data.data)
        }
      } catch(error){
        console.error('Failed to fetch all hr:', error)
        toast.error('Failed to fetch all hr data')
      }
    }
    fetchAllHR()
  },[userId])
  console.log('All HR', allHR)

  const handleFilter = () => {
    let filtered = [...allHR]

    if (fromDate || toDate) {
      filtered = filtered.filter((hr) => {
        // Extract follow-up date strings (if any)
        const dates = hr.followup_date?.map(
          (d) => new Date(d.databank__followup_date)
        ) || []

        // Check if ANY of the dates fall within range
        return dates.some((d) => {
          const afterFrom = fromDate ? d >= new Date(fromDate) : true
          const beforeTo = toDate ? d <= new Date(toDate) : true
          return afterFrom && beforeTo
        })
      })
    }

    console.log('Filtered HR:', filtered)
    setAllHR(filtered)
    setCurrentPage(1)
  }

  // Handle HR click
  const handleHrClick = async (hrm) => {
    setSelectedHr(hrm)
    setSelectedDate(null)
    setLeadList([])

    console.log('hrm',hrm)

    try {
      // Fetch HR report counts from API
      const res = await axios.get(`${config.baseurl}get_hr_reports/`, {
        params: { hr_id: hrm.id },
      })
      console.log('res',res.data)

      if (res.status === 200) {
        const datas = res.data

        const followupDates = Array.from(
          new Set(
            leadAssign
              .filter(lead => lead.telecaller_name === hrm.emp_name && lead.databank?.followup_date)
              .map(lead => lead.databank.followup_date)
          )
        ).map(date => ({
          date,
          leads: leadAssign.filter(
            lead => lead.telecaller_name === hrm.emp_name && lead.databank?.followup_date === date
          )
        }))
        setReportData({
          allocated: datas.allocated || 0,
          accept_pending: datas.accept_pending || 0,
          followup: datas.followup || 0,
          waste: datas.waste || 0,
          joined: datas.joined || 0,
          closed: datas.closed || 0,
        })
        setDateList(followupDates)
      }
    } catch (error) {
      console.error('Error fetching HR report:', error)
      setReportData({ allocated:  0, accept_pending: 0, followup: 0, waste: 0, joined: 0, closed: 0 })
      toast.error('Failed to load HR report data')
    }
  }
  console.log('reportData',reportData)
  console.log('dateList',dateList)

  const handleDateClick = (item) => {
    console.log('Clicked date item:', item)
    setSelectedDate(item.date)
    setLeadList(item.leads || [])
  }
  // Filter HR list by search
  const filteredHR = hr.filter((emp) =>
    emp.emp_name.toLowerCase().includes(search.toLowerCase())
  )
  console.log('filteredHR', filteredHR)

  const filteredDates = dateList.filter((items) =>
    items.date.toLowerCase().includes(dateSearch.toLowerCase())
  )
  console.log('filteredDates',filteredDates)

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
  }))
  }

  const sortedData = [...allHR].sort((a,b) => {
    if(!sortConfig.key)
      return 0

    let aValue = ""
    let bValue = ""

    switch(sortConfig.key){
      case 'emp_name':
        aValue = a.emp_name || ''
        bValue = b.emp_name || ''
        break;

      case 'allocate':
        aValue = a.allocate || ''
        bValue = b.allocate || ''
        break
      case 'accept_pending':
        aValue = a.accept_pending || ''
        bValue = b.accept_pending || ''
        break
      case 'followup':
        aValue = a.followup || ''
        bValue = b.followup || ''
        break
      case 'closed':
        aValue = a.closed || ''
        bValue = b.closed || ''
        break
      case 'joined':
        aValue = a.joined || ''
        bValue = b.joined || ''
        break
      case 'waste':
        aValue = a.waste || ''
        bValue = b.waste || ''
        break
      default:
        aValue = a[sortConfig.key] || ''
        bValue = b[sortConfig.key] || ''
    }
    if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if(aValue > bValue) return sortConfig.direction === 'asc' ? -1 : 1
    return 0
  })

  const filteredData = sortedData.filter((items) => {
    const searchLower = search.toLowerCase()
    return(
      (items.emp_name || '').toLowerCase().includes(searchLower) ||
      (items.allocate || 0).toLowerCase().includes(searchLower) ||
      (items.accept_pending || '').toLowerCase().includes(searchLower) ||
      (items.followup || '').toLowerCase().includes(searchLower) ||
      (items.closed || '').toLowerCase().includes(searchLower) ||
      (items.joined || '').toLowerCase().includes(searchLower) ||
      (items.waste || '').toLowerCase().includes(searchLower)
    )
  })

const filteredLeads = leadAssign.filter(lead => {
  const isSelectedHr = selectedHr ? lead.telecaller_name === selectedHr.emp_name : false;
  const isSelectedDate = selectedDate ? lead.databank?.followup_date === selectedDate : true;
  return isSelectedHr && isSelectedDate;
});


  const startIndex = (currentPage - 1) * itemPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
  const totalPages = Math.ceil(filteredData.length / itemPerPage)

  return (
    <div className='flex'>
      {/* Sidebar */}
      <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
        <Manager_sidebar />
      </div>

      {/* Main Content */}
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Manager_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/data_manager_dashboard' },
            { label: 'Reports', path: '/data_manager_reports' },
          ]}
        />

        <div className='p-6'>
          <div className='flex flex-col md:flex-row gap-6 mb-6'>
            {/* HR List Section */}
            <div className='md:w-1/4 bg-[#191c24] p-4 rounded-2xl shadow'>
              <h2 className='text-xl font-semibold mb-3 text-white'>
                HR List ({filteredHR.length})
              </h2>

              {/* Search */}
              <input
                type='text'
                placeholder='Search HR...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full p-2 mb-4 rounded bg-gray-700 text-white focus:outline-none focus:ring focus:ring-blue-500'
              />

              {/* HR List */}
              <ul className='space-y-2 max-h-[450px] overflow-y-auto'>
                {filteredHR.length > 0 ? (
                  filteredHR.map((hrm) => (
                    <li key={hrm.id}>
                      <button
                        onClick={() => handleHrClick(hrm)}
                        className={`w-full text-left p-3 rounded-lg transition ${
                          selectedHr?.id === hrm.id
                            ? 'bg-blue-600'
                            : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        <p className='flex gap-2 text-white font-semibold'>
                          <FaUser/> {hrm.emp_name}
                        </p>
                        <p className='flex gap-2 text-gray-300 text-sm'>
                          <FaEnvelope/> {hrm.emp_email || 'No email'}
                        </p>
                        <p className='flex gap-2 text-gray-300 text-sm'>
                          <FaPhoneAlt/> {hrm.emp_contact_no || 'No contact'}
                        </p>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className='text-gray-400 text-sm'>No HR found</li>
                )}
              </ul>
            </div>

            {/* Report Section */}
            <div className='md:w-3/4 bg-[#191c24] p-6 rounded-2xl shadow text-white flex flex-col justify-center'>
              {/* <h2 className='text-xl font-semibold mb-6 text-center'>
                {selectedHr ? `${selectedHr.emp_name}'s Report` : 'HR Report'}
              </h2> */}

              <div className='grid grid-cols-1 md:grid-cols-3 gap-4 text-center'>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-blue-400'>
                    Allocated
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.allocated}
                  </p>
                </div>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-green-400'>
                    Accept Pending
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.accept_pending || 0}
                  </p>
                </div>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-yellow-400'>
                    Follow Up
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.followup || 0}
                  </p>
                </div>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-orange-400'>
                    Closed
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.closed || 0}
                  </p>
                </div>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-purple-400'>
                    Joined
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.joined || 0}
                  </p>
                </div>
                <div className='bg-gray-700 p-4 rounded-lg shadow'>
                  <h3 className='text-lg font-semibold text-red-400'>
                    Waste
                  </h3>
                  <p className='text-3xl font-bold mt-2'>
                    {reportData.waste || 0}
                  </p>
                </div>
              </div>

{selectedHr && (
  <div className='flex flex-col md:flex-row gap-6'>
    {/* Date list */}
    <div className='md:w-1/4 bg-[#191c24] p-4 rounded-2xl shadow text-white'>
      <h3 className='text-lg font-semibold mb-3'>
        Date List ({dateList.length})
      </h3>

      <input
        type="text"
        placeholder='Search Date...'
        value={dateSearch}
        onChange={(e) => setDateSearch(e.target.value)}
        className='w-full p-2 mb-4 rounded bg-gray-700 text-white'
      />

      <ul className='space-y-2 max-h-[400px] overflow-y-auto'>
        {filteredDates.length > 0 ? (
          filteredDates.map((dates, index) => (
            <li key={index}>
              <button
                onClick={() => handleDateClick(dates)}
                className={`w-full text-left p-2 rounded ${
                  selectedDate === dates.date
                    ? 'bg-blue-600'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {dates.date}
              </button>
            </li>
          ))
        ) : (
          <li className='text-gray-500 text-sm'>No Data Found</li>
        )}
      </ul>
    </div>

    {/* Leads Table */}
    <div className='md:w-3/4'>
      <div className='bg-[#191c24] p-4 rounded-2xl shadow text-white'>
        <h3 className='text-lg font-semibold mb-4'>
          {selectedHr
            ? selectedDate
              ? `${selectedHr.emp_name}'s Leads on ${selectedDate} (${filteredLeads.length})`
              : `${selectedHr.emp_name}'s All Leads (${filteredLeads.length})`
            : 'Select an HR to view leads'}
        </h3>

        {filteredLeads.length > 0 ? (
          <div className='overflow-x-auto'>
            <table className='min-w-full text-sm border border-gray-600 rounded-lg'>
              <thead>
                <tr className='bg-gray-700 text-left'>
                  <th className='px-4 py-2 border border-gray-600 whitespace-nowrap'>No</th>
                  <th className='px-4 py-2 border border-gray-600 whitespace-nowrap'>Assigned Date</th>
                  <th className='px-4 py-2 border border-gray-600 whitespace-nowrap'>Lead Name</th>
                  <th className='px-4 py-2 border border-gray-600 whitespace-nowrap'>Email</th>
                  <th className='px-4 py-2 border border-gray-600 whitespace-nowrap'>Phone</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, i) => (
                  <tr key={i} className='hover:bg-gray-700'>
                    <td className='px-4 py-2 border border-gray-600 whitespace-nowrap'>
                      {i + 1}
                    </td>
                    <td className='px-4 py-2 border border-gray-600 whitespace-nowrap'>
                      {lead.assign_date}
                    </td>
                    <td className='px-4 py-2 border border-gray-600 whitespace-nowrap'>
                      {lead.databank?.lead?.lead_category_name || '—'}
                    </td>
                    <td className='px-4 py-2 border border-gray-600 whitespace-nowrap'>
                      {lead.databank?.lead?.email || '—'}
                    </td>
                    <td className='px-4 py-2 border border-gray-600 whitespace-nowrap'>
                      {lead.databank?.lead?.contact || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className='text-gray-400 text-sm'>
            {selectedDate ? 'No leads on this date' : 'No leads available'}
          </p>
        )}
      </div>
    </div>
  </div>
)}
            </div>
          </div>

          <div className='w-full bg-[#191c24] p-6 rounded-xl text-white justify-between items-center grid grid-cols-1'>
            <div className='grid grid-col-1 md:grid-cols-5 overflow-x-auto gap-2 mb-2'>
              <h2 className='text-xl font-semibold mb-3 text-white'>
                Reports Count ({filteredHR.length})
              </h2>

              <select
                value={itemPerPage}
                onChange = {(e) => {
                  setItemPerPage(Number(e.target.value)); 
                  setCurrentPage(1)
                }}
                className='px-2 py-1 rounded-lg bg-gray-800 border border-gray-700 text-white w-full'
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>

              <input 
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className='bg-gray-800 border border-gray-700 rounded-lg p-2 text-sm text-white w-full' 
              />

              <input 
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className='bg-gray-800 border border-gray-700 rounded-lg p-2 text-sm text-white w-full' 
              />

              <button
                type='button'
                onClick={handleFilter}
                className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
              >
                <FaSearch size={16}/>
              </button>
            </div>
            <div className='overflow-auto w-full'>
              {pagination.length === 0 ? (
                <tr>
                  <td colSpan={10} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                    No Lead Data Fond
                  </td>
                </tr>
              ) : (
                <table className='min-w-full border border-gray-700 justify-between items-center text-center'>
                  <thead>
                    <tr className='bg-gray-700'>
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('emp_name')}
                        >
                          HR Name {''}
                          {sortConfig.key === 'emp_name' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('allocate')}>
                          Allocated Lead {''}
                          {sortConfig.key === 'allocate' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('accept_pending')}
                        >
                          Pending to Accept {''}
                          {sortConfig.key === 'accept_pending' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('followup')}
                        >
                          Follow Up{''}
                          {sortConfig.key === 'followup' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('closed')}
                        >
                          Closed {''}
                          {sortConfig.key === 'closed' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('joined')}
                        >
                          Joined {''}
                          {sortConfig.key === 'joined' ? (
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
                      <th className='px-4 py-2 whitespace-nowrap'>
                        <div className='flex justify-center items-center gap-1'
                          onClick={() => handleSort('waste')}
                        >
                          Waste {''}
                          {sortConfig.key === 'waste' ? (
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
                    {pagination.map((hrm) => (
                      <tr key={hrm.id} className='border-t border-gray-600'>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.emp_name}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.allocate || 0}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.accept_pending}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.followup}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.closed}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.joined}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{hrm.waste}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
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
  )
}
