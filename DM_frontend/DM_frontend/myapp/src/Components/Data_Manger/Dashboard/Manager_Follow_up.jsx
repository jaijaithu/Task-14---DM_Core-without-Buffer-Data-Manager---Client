import React, { useEffect, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaFile, FaFileCode, FaRemoveFormat, FaSearch, FaSortDown, FaSortUp, FaTrash, FaTrashAlt } from 'react-icons/fa'
import { toast } from 'react-toastify'
import axios from 'axios'
import config from '../../../utils/config'
import { useNavigate, useParams } from 'react-router-dom'
import Add_followup_status from './Add_followup_status'
import Remove_Allocation from './Remove_Allocation'

export default function Manager_Follow_up() {
  
  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hrFilter, setHrFilter] = useState('');
  const [hrList,setHrList] = useState([])
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [allData, setAllData] = useState([]);
  const [leadAssigned, setLeadAssigned] = useState([])
  const [openModal,setOpenModal] = useState(false)
  const [modalOpen,setModalOpen] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res= await axios.get(`${config.baseurl}get_lead_assigned_tolc/`)
        console.log('lead assigned to tc:', res.data)

        if(res.status === 200){
          setAllData(res.data.data)
          setLeadAssigned(res.data.data)
        } else {
          toast.error('No data found')
        }
      }catch(error){
        console.log('Error while fetching the data', error)
        toast.error('Failed to fetch data')
      }
    }
    fetchData()
  },[])
  
  useEffect(() => {
    console.log('Lead assigned to tc', leadAssigned)
  })
  useEffect(() => {
    const fetchHR = async () => {
      try {
        const hrRes = await axios.get(`${config.baseurl}/get_all_hr/`, {
          params: {user_id:userId}
        });
        if (hrRes.status === 200) {
          setHrList(hrRes.data.data); // already filtered
        }
      } catch (error) {
        console.error('Failed to fetch error:', error);
        toast.error("Failed to fetch error");
      }
    };
    fetchHR();
  }, []);

  useEffect(() => {
    console.log('hr List',hrList)
  })

  const handleFilters = () => {
    let filtered = allData
    console.log('initial Count:', filtered.length, filtered)

    console.log('hrFilter',hrFilter)
    if(hrFilter){
      filtered = filtered.filter((item) =>
        String(item.telecaller_name) === String(hrFilter)
      )
      console.log('After hr filter:', filtered.length,filtered)
    }

    if(startDate){
      filtered = filtered.filter((item) => new Date(item.assign_date) >= new Date(startDate))
      console.log('After start date filter', filtered.length,filtered)
    }

    if(endDate){
      filtered = filtered.filter((item) => new Date(item.assign_date) <= new Date(endDate))
      console.log('after end date filter',filtered.length, filtered)
    }

        // Status filter
    if(statusFilter) {
      filtered = filtered.filter((item) => {
        if (statusFilter === 'allocated') return item.databank?.lead_status === 'Allocated'
        if (statusFilter === 'opened') return item.databank?.lead_status === 'Opened'
        if (statusFilter === 'closed') return item.databank?.lead_status === 'Closed'
        return true
      })
      console.log('After status filter:', filtered.length,filtered)
    }

    console.log('Final filtered count:', filtered.length,filtered)
    setLeadAssigned(filtered)
    setCurrentPage(1)
  }

  const handleDelete = async (leadId) => {
    try {
      const res = await axios.delete(`${config.baseurl}delete_followup/${leadId}`)
      if (res.status === 200){
        toast.success('Lead deleted successfully')
        setLeadAssigned(prev => prev.filter(item => item.id !== leadId))
      } else {
        toast.error('Failed to delete lead')
      }
    } catch(error){
      console.error(error)
      toast.error('Failed to delete lead')
    }
  }

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const sortedData = [...leadAssigned].sort((a,b) => {
    if(!sortConfig.key) return 0
    let aValue = ''
    let bValue = ''

    switch(sortConfig.key){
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
    if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const filteredData = sortedData.filter((item) =>{
    const searchLower = search.toLowerCase()
    return (
      (item.databank?.lead?.name || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead?.email || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead?.contact || '').toLowerCase().includes(searchLower) ||
      (item.databank?.lead_status || '').toLowerCase().includes(searchLower) ||
      (item.status || '').toLowerCase().includes(searchLower) ||
      (item.telecaller_name || '').toLowerCase().includes(searchLower) ||
      (item.assign_date || '').toLowerCase().includes(searchLower) 
    )
  })
  

  const startIndex = (currentPage - 1) * itemPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
  const totalPages = Math.ceil(filteredData.length / itemPerPage)


  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Manager_sidebar/>
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Manager_topbar/>
        <Breadcrumb
          items={[
            {label: 'Dashboard', path:'/data_manager_dashboard'},
            {label: 'Follow Up', path:'/data_manager_follow_up'},
          ]}
        />

        <div className='p-6'>
          <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800 space-y-6'>
            <div className='flex flex-col md:flex-row justify-between items-center mb-6 '>
              <h2 className='text-xl font-semibold text-white'>
                {/* */}
                FollowUp Lead <span className='text-gray-400'></span> -  ({pagination.length}) 
                {/* - */}
              </h2>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-3 md:grid-cols-7 items-center gap-3 p-4 rounded-lg shadow-lg'> 
              {/* FaFile */}
              <FaFile 
                size={40} 
                onClick={() => { setModalOpen(true)}}
                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-green-500 cursor-pointer w-full'
              />

              {/* FaTrash */}
              <FaTrashAlt 
                size={40} 
                onClick={() => {setOpenModal(true); handleDelete(item.id);}} 
                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-red-500 cursor-pointer w-full'
              />

              {/* HR Select */}
              <select 
                value={hrFilter}
                onChange={(e) => setHrFilter(e.target.value)}
                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
              >
                <option value="">Select HR</option>
                {hrList.map((hr) => (
                  <option key={hr.id} value={hr.emp_id}>
                    {hr.emp_name}
                  </option>
                ))}
              </select>

              {/* Date Pickers */}
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
              />

              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
              />

              {/* Status Select */}
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className='bg-gray-800 border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
              >
                <option value="">Select Status</option>
                <option value="allocated">Allocated</option>
                <option value="opened">Opened</option>
                <option value="closed">Closed</option>
              </select>
              
              {/* Search Button */}
              <button 
                type='button'
                onClick={handleFilters}
                className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md'
              >
                <FaSearch size={16}/>
              </button>
            </div>

            <div className='mb-6'> 
              <div className='flex flex-col md:flex-row gap-4'>
                <div className='w-3/12 md:w-1/12 '>
                  <select
                    value={itemPerPage}
                    onChange={(e) => {
                      setItemPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className='w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white'
                  >
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>

                <div className='relative w-11/12'>
                  <input
                    type="text"
                    placeholder='Search...'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700'
                  />
                  {search && (
                    <button
                      type='button'
                      onClick={() => setSearch('')}
                      className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded mdi mdi-close cursor-pointer'
                    />
                  )}
                </div>
              </div>
            </div>


            <div className='overflow-x-auto mb-6'>
              {pagination.length === 0 ? (
                <tr>
                  <td colSpan={9} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                    No Data Found
                  </td>
                </tr>
              ) : (
                <table className='w-full text-sm text-white border-separate border-spacing-1'>
                  <thead>
                    <tr className='text-gray-400  justify-between items-center text-center'>
                      <th className='px-3 py-2 whitespace-nowrap'>#</th>
                      <th className='px-3 py-2 whitespace-nowrap'>No</th>
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('assign_date')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Assign Date{''}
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('telecaller_name')}                      
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Follow Up By{''}
                          {sortConfig.key === 'telecaller_name' ? (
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('status')}                      
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Current Follow Up Status{''}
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('name')}                      
                      >
                        <div className='flex justify-center items-center gap-1'>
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('email')}                      
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Email Id{''}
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('contact')}                      
                      >
                        <div className='flex justify-center items-center gap-1'>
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
                      <th className='px-3 py-2 whitespace-nowrap'
                        onClick={() => handleSort('lead_status')}
                      >
                        <div className='flex justify-center items-center gap-1'>
                          Status{''}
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
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.map((item,index) => (
                      <tr key={item.id}
                        onClick={() => navigate(`/lead_tracker/${item.id}`,
                          {
                            state:{
                              leadId:item.databank?.lead?.id,
                              dataBankId: item.databank?.id,
                            }
                          }
                        )}
                        className='text-gray-400 border-b border-gray-700 justify-between items-center text-center'
                      >
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <FaTrash size={15} className='text-red-500'
                            onClick={(e) => {e.stopPropagation(); handleDelete(item.id);}}
                          />
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.assign_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.telecaller_name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.status}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <span
                            className={`px-3 py-2 rounded-lg text-xs font-medium
                              ${
                                item.databank?.lead_status === "Not Attended"
                                  ? "text-blue-500 border border-blue-500"
                                  : item.databank?.lead_status === "Allocated"
                                  ? "text-purple-500 border border-purple-500"
                                  : item.databank?.lead_status === "Opened"
                                  ? "text-green-500 border border-green-500"
                                  : item.databank?.lead_status === "Closed"
                                  ? "text-red-500 border border-red-500"
                                  : "text-gray-500 border border-gray-500"
                              }`}
                            >
                              {item.databank?.lead_status}
                            </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className='text-gray-400 text-sm mt-4 flex flex-col md:flex-row items-center justify-between gap-4'>
              {/* left side */}
              <div className='flex items-center space-x-1'>
                Showing{""} {(startIndex + 1)}{""} to{""}{startIndex + pagination.length} entries
              </div>

              {/* Right side - pagination */}
              {itemPerPage !== '100' && (
                <div className='flex items-center gap-2'>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1,1))}
                    disabled={currentPage === 1}
                    className='px-3 py-2 rounded bg-gray-600 text-white disabled:opacity-50'
                  >
                    Prev
                  </button>
                  <span className='text-gray-300 px-3 py-1'>{currentPage}</span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev + 1,1))}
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

      {modalOpen && (
        <Add_followup_status
          onClose={() => setModalOpen(false)}
          leadAssigned={leadAssigned}
          setLeadAssigned = {setLeadAssigned}
        />
      )}

      {openModal && (
        <Remove_Allocation
          onClose={() => setOpenModal(false)}
          leadAssigned={leadAssigned}
          setLeadAssigned={setLeadAssigned}
        />
      )}
    </div>
  )
}
