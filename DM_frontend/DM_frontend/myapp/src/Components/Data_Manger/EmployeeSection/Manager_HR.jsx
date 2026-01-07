import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaCheckCircle, FaSortDown, FaSortUp, FaTimes, FaTimesCircle, FaUserCheck, FaUserTimes } from 'react-icons/fa'
import userImg from "../../../assets/user.png";

export default function Manager_HR() {

  const userId = localStorage.getItem('user_id')
  console.log('userId', userId)
  const [hr,setHr] = useState([])
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedHR, setSelectedHR] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const fetchHR = async () => {
      try {
        const hrRes = await axios.get(`${config.baseurl}get_all_hr_executives/`,{
          params: {user_id:userId}
        })
        console.log('hrRes', hrRes.data)

        if(hrRes.status === 200){
          setHr(hrRes.data.data)
        }
      }catch(error){
        console.log('Failed to fetch error: ', error)
        toast.error('Failed to fetch data')
      }
    }
    fetchHR()
  },[])
  console.log('HR/Telecaller res', hr)

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }))
  }
  const sortedData = [...hr].sort((a,b) => {
    if(!sortConfig.key) return 0
    const aValue = a[sortConfig.key] || ''
    const bValue = b[sortConfig.key] || ''
    if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
    if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
    return 0
  })

  const filteredData = sortedData.filter((items) =>
    Object.values(items).some((item) =>
      String(item).toLowerCase().includes(search.toLowerCase())
    )
  )

  const startIndex = (currentPage - 1) * itemPerPage
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
  const totalPages = Math.ceil(filteredData.length / itemPerPage)
  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Manager_sidebar/>
      </div>
      <div className='md:ml-52 w-full h-screen bg-black flex flex-col'>
        <Manager_topbar/>
        <Breadcrumb
          items={[
            {label:'Dashboard', path:'/data_manager_dashboard'},
            {label:'Hr Telecaller', path:'/data_manager_hr'},
          ]}
        />

        <div className='p-4'>
          <div className='bg-[#191c24] rounded-lg p-6'>
            <div className='flex justify-between items-center mb-4'>
              <h2 className='text-xl font-semibold text-white'>Employees</h2>
            </div>
            <div className='flex w-full mb-6'>
              <input type="text" placeholder='Search...' value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full px-3 py-2 text-white rounded-md bg-gray-800' 
              />
              {search && (
                <button type='button' onClick={() => setSearch('')}
                  className='ml-2 px-3 py-2 text-white bg-res-500 hover:bg-red-600 rounded-lg mdi mdi-close cursor-pointer'/>
              )}
            </div>
          </div>

          <div className='overflow-x-auto p-4'>
            {pagination.length === 0 ? (
              <tr>
                <td colSpan={10} className='text-gray-500 px-3 py-2 whitespace-nowrap'>
                  No HR Employees Found
                </td>
              </tr>
            ) : (
              <table className='w-full text-sm text-white border-separate border-spacing-y-1'>
                <thead>
                  <tr className='text-gray-400  justify-between items-center text-center'>
                    <th className='px-3 py-2 whitespace-nowrap'>No</th>
                    <th className='px-3 py-2 whitespace-nowrap'
                      onClick={() => handleSort('id')}>
                        <div className='flex justify-center items-center gap-1'>
                          Employee Id{''}
                          {sortConfig.key === 'id' ? (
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
                      onClick={() => handleSort('emp_name')}>
                        <div className='flex justify-center items-center gap-1'>
                          Employee Name{''}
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
                    <th className='px-3 py-2 whitespace-nowrap'
                      onClick={() => handleSort('emp_email')}>
                        <div className='flex justify-center items-center gap-1'>
                          Email{''}
                          {sortConfig.key === 'emp_email' ? (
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
                      onClick={() => handleSort('emp_contact_no')}>
                        <div className='flex justify-center items-center gap-1'>
                          Phone{''}
                          {sortConfig.key === 'emp_contact_no' ? (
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
                      onClick={() => handleSort('emp_reg_date')}>
                        <div className='flex justify-center items-center gap-1'>
                          Register Date{''}
                          {sortConfig.key === 'emp_reg_date' ? (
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
                      onClick={() => handleSort('dept_name')}>
                        <div className='flex justify-center items-center gap-1'>
                          Department{''}
                          {sortConfig.key === 'dept_name' ? (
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
                      onClick={() => handleSort('desg_name')}>
                        <div className='flex justify-center items-center gap-1'>
                          Designation{''}
                          {sortConfig.key === 'desg_name' ? (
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
                      onClick={() => handleSort('emp_active_status')}>
                        <div className='flex justify-center items-center gap-1'>
                          Active Status{''}
                          {sortConfig.key === 'emp_active_status' ? (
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
                      onClick={() => handleSort('emp_verify_status')}>
                        <div className='flex justify-center items-center gap-1'>
                          Account Status{''}
                          {sortConfig.key === 'emp_verify_status' ? (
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
                      onClick={() => {
                        setSelectedHR(item);
                        setModalOpen(true)
                      }}
                      className='text-gray-400 border-b border-gray-700 justify-between items-center text-center'>
                        <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.emp_id || 'EMP0000'}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.emp_name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.emp_email}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.emp_contact_no}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.emp_reg_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.dept_name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.dashboard}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          {item.emp_active_status === 'Active' ? (
                            <FaCheckCircle size={18} className='text-green-500'/>
                          ) : (
                            <FaTimesCircle size={18} className='text-red-500'/>
                          )}
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          {item.emp_verify_status === 'Approved' ? (
                            <FaUserCheck size={18} className='text-blue-500'/>
                          ) : (
                            <FaUserTimes size={18} className='text-red-500'/>
                          )}
                        </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            )}
          </div>
        </div>
      </div>

      {modalOpen && selectedHR && (
        <div className="fixed inset-0 flex items-center justify-center text-center bg-black bg-opacity-60 z-50 p-4 overflow-y-auto">
          <div className="bg-[#1e2230] text-white rounded-2xl shadow-2xl p-8 w-full max-w-5xl m-auto">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-6">
              <h2 className="text-2xl font-bold tracking-wide">Employee Details</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-red-400 hover:text-red-500 transition"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            {/* Profile Image */}
            <div className='flex flex-col items-center mb-8'>
              <img src={selectedHR.emp_profile || userImg} 
                alt="Profile Image"
                className='w-32 h-32 rounded-full object-cover border-4 border-gray-700' />
            </div>
      
            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-center items-center text-center">
              {[
                ["Employee Name: ", selectedHR.emp_name],
                ["Registration Date: ", selectedHR.emp_reg_date],
                ["Employee ID: ", selectedHR.id],
                ["Email: ", selectedHR.emp_email],
                ["Phone: ", selectedHR.emp_contact_no],
                ["Address 1: ", selectedHR.emp_address1],
                ["Address 2: ", selectedHR.emp_address2],
                ["Address 3: ", selectedHR.emp_address3],
                ["Place: ", selectedHR.emp_location],
                ["District: ", selectedHR.emp_district],
                ["State: ", selectedHR.emp_state],
                ["Pincode: ", selectedHR.emp_pin],
                ["Department: ", selectedHR.dept_name],
                ["Designation: ", selectedHR.dashboard],
                ["Active Status: ", selectedHR.emp_active_status],
                ["Account Status: ", selectedHR.emp_verify_status],
              ].map(([label, value], idx) => (
                <div 
                  key={idx} 
                  className="flex flex-row items-center justify-center text-center p-4 gap-2"
                >
                  <span className="text-sm text-gray-400">{label}</span>
                  <span className="text-base font-medium text-white">
                    {value || "No Data Available"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
    </div>    
  )
}
