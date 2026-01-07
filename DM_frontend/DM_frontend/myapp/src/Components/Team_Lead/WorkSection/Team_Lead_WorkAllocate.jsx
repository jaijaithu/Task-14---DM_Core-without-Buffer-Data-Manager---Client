import axios from 'axios'
import React, { useEffect, useState } from 'react'
import Team_lead_sidebar from '../Team_lead_sidebar'
import Team_lead_topbar from '../Team_lead_topbar'
import Breadcrumb from '../Schedule/Common/BreadCrumb'
import { FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import { useNavigate, useParams } from 'react-router-dom'
import WorkAllocationTaskDetails from './WorkAllocationTaskDetails'
import EmployeeAssignModel from './EmployeeAssignModel'
import WorkDetailsModal from './WorkDetailsModal'

export default function Team_Lead_WorkAllocate() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false);
  const userId = localStorage.getItem("user_id")
  const [modalOpen, setModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [workAllocate, setWorkAllocate] = useState([])
  const [selectedWork, setSelectedWork] = useState(null);
  const [assignedEmployee, setAssignedEmployee] = useState([]);
  console.log('userId',userId)

  const filteredTasks = workAllocate.filter(item => 
    item.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.client_task?.some(task =>
      task.task_name?.toLowerCase().includes(search.toLowerCase()
    )) ||
    (item.start_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.due_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.progress ?? '').toString().toLowerCase().includes(search.toLowerCase())

  )
  console.log('filtered task', filteredTasks)

const fetchWorkAllocate = async () => {
  setLoading(true)
  try {
    const response = await axios.get(`${config.baseurl}list_TL_work_allocated/${userId}/`);
    if (response.data.status === 200) {
      setWorkAllocate(response.data.data);
    } else {
      toast.error("Failed to fetch data")
    }
  } catch (error) {
    toast.error("Failed to fetch work");
    console.log("Error:", error)
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  fetchWorkAllocate()
}, [])

  useEffect(() => {
    console.log('Work Allocation', workAllocate)
  },[workAllocate])

  
  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Team_lead_sidebar/>
      </div>
      <div className='md:ml-52 w-full flex flex-col bg-black min-h-screen'>
        <Team_lead_topbar/>
        <Breadcrumb
          items={[
            {label: "Work Section", path:"/team_lead_worksection"},
            {label: "Work Allocation",path:"/tlwork_allocate"},
          ]}
        />

        <div className='p-4'>
          <div className='rounded-lg p-6 bg-[#191c24]'>
            <div className="flex justify-between items-center mb-4">
              <h2 className='text-xl font-semibold text-white'>
                Task To Assign
              </h2>
            </div>
            <div className="flex w-full mb-6">
              <input
                type="text"
                placeholder="Search here..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 text-white rounded-md bg-gray-800"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer"
                >
                </button>
              )}
            </div>
            <div className='overflow-x-auto'>
              <table className='w-full text-sm text-left'>
                <thead>
                  <tr className='text-gray-400 border-b border-gray-700 justify-between text-center'>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Client Name
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Start Date
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Due Date
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Task Details
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Progress
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Tasks
                      </th>
                      <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                        Action
                      </th>
                  </tr>
                </thead>
                <tbody> 
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className='text-center text-gray-400 py-4'>
                        No task found 
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((item,index) => (
                      <tr key={item.id} className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.client_name}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.from_date}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.due_date}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>
                          <button 
                            onClick={() => {setSelectedWork(item); setModalOpen(true);}} 
                            className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer'>
                              View
                          </button>
                        </td>
                        <td className='py-2 px-3 whitespace-nowrap'>
                          <div className='relative w-full bg-gray-200 h-4 rounded overflow-hidden'>
                            {/* Progress bar */}
                            <div
                              className={`absolute top-0 left-0 h-4 transition-all duration-300 ${
                                item.progress > 80
                                  ? 'bg-green-500'
                                  : item.progress > 10
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${item.progress}%` }}
                            />

                            {/* Centered text */}
                            <span className='absolute inset-0 flex items-center justify-center text-xs font-bold text-black'>
                              {`${item.progress}%`}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {/* Loop through tasks */}
                          {item.client_task.map((task, i) => (
                            <div key={`task-${i}`} className="mb-2">
                              <strong>Task:</strong> {task.task_name}

                              {/* Show Lead Categories only for 'Lead Collection' */}
                              {task.task_name === 'Lead Collection' ? (
                                item.lead_categories.length > 0 ? (
                                  item.lead_categories.map((lead, j) => (
                                    <div key={`lead-${j}`} className="ml-4 text-sm">
                                      • {lead.lead_category_name}
                                    </div>
                                  ))
                                ) : (
                                  <div className="ml-4 text-sm text-gray-400">No lead categories</div>
                                )
                              ) : null}
                            </div>
                          ))}
                        </td>
                        <td className='py-2 px-3 whitespace-nowrap text-center'>
                          <div className="flex justify-center items-center">
                            <button
                              onClick={() => {
                                setAssignedEmployee(item);
                                setIsModalOpen(true);
                              }}
                              disabled={item.is_assigned}
                              className={`text-sm px-2 py-1 rounded border 
                                ${item.is_assigned ? "border-green-500 text-green-500 hover:bg-green-500" : "border-blue-500 text-blue-500 hover:bg-blue-500"} 
                                hover:text-white cursor-pointer`}
                            >
                              {item.is_assigned ? "Assigned" : "Assign"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <WorkAllocationTaskDetails
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        item={selectedWork}
      />
      <EmployeeAssignModel
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={assignedEmployee}
        onAssignSuccess={(assignedTaskId) => {
          setWorkAllocate(prev =>
            prev.map(task =>
              task.id === assignedTaskId ? {...task, is_assigned: true} : task
            )
          )
        }}
      />
    </div>
  )
}
