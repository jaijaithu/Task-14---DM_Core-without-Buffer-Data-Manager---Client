import React, { useEffect, useState } from 'react'
import Executive_sidebar from '../Executive_sidebar'
import Executive_topbar from '../Executive_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import axios from 'axios'
import { FaDownload, FaFacebook, FaInstagram, FaSortDown, FaSortUp, FaTimes, FaTwitter } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import DailyWorkDetails from './DailyWorkDetails'

export default function Executive_CompletedWorks() {
  const userId = localStorage.getItem('user_id')
  console.log('userId',userId)
  const [search, setSearch] = useState('')
  const [executive, setExecutive] = useState('')
  const [completedWork, setCompletedWork] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [selectedWorkDetails, setSelectedWorkDetails] = useState(null)
  const [sortConfig, setSortConfig] = useState({key:null,direction:'asc'})

  useEffect(() => {
    console.log('fetchExecutive useEffect running')
    console.log('userId', userId)

    const fetchExecutive = async () => {
      try {
        console.log('About to call getexecutiveid API:', `${config.baseurl}getexecutiveid/${userId}`)
        const executiveRes = await axios.get(`${config.baseurl}getexecutiveid/${userId}`)
        console.log('executive response', executiveRes)

        if (executiveRes.status === 200) {
            setExecutive(executiveRes.data.executive_id)
        }
      } catch (error) {
        console.error('Error fetching executive id:', error)
        toast.error('Failed to get executive id')
      }
    }

    if (userId) {
        fetchExecutive()
    }
  }, [userId])

    useEffect(() => { 
      if (!executive) return;

      const fetchCompletedWork = async () => {
        try {
          const response = await axios.get(`${config.baseurl}get_completed_work/${executive}/`);
          console.log('Filtered tasks from backend:', response.data);

          if (response.data.status === 200) {
              setCompletedWork(response.data.data); // already filtered
          } else {
              toast.error("Failed to fetch tasks");
          }
        } catch (error) {
          toast.error("Failed to fetch tasks");
          console.error("Error fetching tasks:", error);
        }
      };

      fetchCompletedWork();
    }, [executive]);

    const handleDownload = async () => {
      if(!selectedTask.file) return;

      try{
        const response = await fetch(`${config.imgurl}/${selectedTask.file}`)
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = selectedTask.file.split('/').pop();
        document.body.appendChild(link);
        link.click()
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }catch(error){
        console.error('File download failed:', error)
      }
    }

    useEffect(() => {
        console.log('completed work progress', completedWork)
    }, [completedWork])

    const handleSort = (key) => {
      setSortConfig((prev) => ({
        key,
        direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
      }))
    }

    const sortedData = [...completedWork].sort((a,b) => {
      if(!sortConfig.key) return 0
      const aValue = a[sortConfig.key] || '';
      const bValue = b[sortConfig.key] || '';
      if(aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0
    })

    const filteredData = sortedData.filter((item) => 
      Object.values(item).some((items) => 
        String(items).toLowerCase().includes(search.toLowerCase())
      )
    )
    console.log('filtered data',filteredData)

  return (
    <div className='flex'>
      <div className='md:52 md:fixed h-screen bg-gray'>
        <Executive_sidebar/>
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Executive_topbar/>
        <Breadcrumb
        items = {[
          {label:"Work Section", path: "executive_worksection"},
          {label:'Completed Work', path: '/executive_completed_work'}
        ]}
        />

        <div className='p-4'>
          <div className='rounded-lg p-6 bg-[#191c24]'>
            <div className='flex justify-between items-center mb-4'>
              <h2 className='text-xl font-semibold text-white flex gap-2'>
                Task
                <span className='text-sm text-green-500'>Completed</span>
              </h2>
            </div>

            <div className='flex w-full mb-6'>
              <input type="text" placeholder='Search...' value={search}
                onChange={(e) =>setSearch(e.target.value)}
                className='w-full px-4 py-2 text-white rounded-md bg-gray-800'
              />
              {search && (
                <button type='button' onClick={() => setSearch('')}
                  className='w-full px-4 py-2 text-white bg-red-800 hover:bg-red-600 rounded-md'
                />
              )}
            </div>

            <div className='overflow-x-auto'>
              <table className='w-full text-sm text-white'>
                <thead>
                  <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>No</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                      onClick={() => handleSort('client_task_name')}
                    >
                      <div className='flex justify-center items-center gap-1'>
                        Task Name{''}
                        {sortConfig.key === 'client_task_name' ? (
                          sortConfig.direction === 'asc' ? (
                            <FaSortUp size={15}/>
                          ) : (
                            <FaSortDown size={15}/>
                          )
                        ) : (
                          <FaSortDown size={15}/>
                        )}
                      </div>
                    </th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                      onClick={() => handleSort('start_date')}>
                        <div className='flex justify-center items-center gap-1'>
                          Start Date{''}
                          {sortConfig.key === 'start_date' ? (
                            sortConfig.direction === 'asc' ? (
                              <FaSortUp size={15}/>
                            ) : (
                              <FaSortDown size={15}/>
                            )
                          ) : (
                            <FaSortDown size={15}/>
                          )}
                        </div>
                    </th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                      onClick={() => handleSort('due_date')}>
                        <div className='flex justify-center items-center gap-1'>
                          End Date{''}  
                          {sortConfig.key === 'due_date' ? (
                            sortConfig.direction === 'asc' ? (
                              <FaSortUp size={15}/>
                            ) : (
                              <FaSortDown size={15}/>
                            )
                          ) : (
                            <FaSortDown size={15}/>
                          )}
                        </div>
                      </th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                      onClick={() => handleSort('accept_date')}>
                        <div className='flex justify-center items-center gap-1'>
                          Accepted Date{''}  
                          {sortConfig.key === 'accept_date' ? (
                            sortConfig.direction === 'asc' ? (
                              <FaSortUp size={15}/>
                            ) : (
                              <FaSortDown size={15}/>
                            )
                          ) : (
                            <FaSortDown size={15}/>
                          )}
                        </div>
                      </th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Task Details</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Daily Works</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Progress</th>
                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={10} className='text-gray-400 py-4'>No Completed Work Found</td>
                    </tr>
                  ) : (
                    filteredData.map((items,index) => (
                      <tr key={items.id} className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                        <td className='px-3 py-2 whitespace-nowrap'>{index+1}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <div>
                            <div>{items.client_task_name}</div>
                            {items.client_task_name === 'Lead Collection' && items.lead_categories?.length > 0 && (
                              <ul className='list-disc list-inside text-xs text-gray-500'>
                                {items.lead_categories.map((cat,index) => (
                                  <li key={cat.id}>{cat.name}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{items.start_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{items.due_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{items.accept_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <button onClick={() => {setSelectedTask(items);setModalOpen(true)}}
                            className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'>
                              View Task Details
                            </button>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          <button onClick={() => {setSelectedWorkDetails(items);setIsModalOpen(true)}}
                            className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'>
                              View Daily Works
                            </button>                          
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="relative w-full bg-gray-200 h-4 rounded overflow-hidden">
                            {/* Progress bar */}
                            <div
                              className={`absolute top-0 left-0 h-4 transition-all duration-300 ${
                                items.progress === 100
                                  ? 'bg-green-500'
                                  : items.progress > 80
                                  ? 'bg-green-500'
                                  : items.progress > 10
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${items.progress}%` }}
                            ></div>

                            {/* Percentage label */}
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-black">
                              {`${items.progress}%`}
                            </span>
                          </div>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>
                          {items.status === 2 && (
                            <span className='text-green-500 font-semibold'>Completed</span>

                          )}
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

      {modalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto shadow-lg">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Task Details</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-red-500 hover:text-red-600 text-2xl"
              >
                <FaTimes />
              </button>
            </div>

            {/* Task Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-white mb-6">
              {[
                { label: "Client Name", value: selectedTask.client_name },
                { label: "Allocated By", value: selectedTask.team_lead_name },
                { label: "Allocated Date", value: selectedTask.allocate_date },
                { label: "Task Name", value: selectedTask.client_task_name },
                { label: "Task Description", value: selectedTask.description },
                { label: "Start Date", value: selectedTask.start_date },
                { label: "Due Date", value: selectedTask.due_date },
                { label: "Target", value: selectedTask.target },
                { label: "Achieved Target", value: selectedTask.target_achieved },
              ].map((item, index) => (
                <div key={index}>
                  <label className="block mb-1 font-semibold">{item.label}</label>
                  <input
                    type="text"
                    readOnly
                    value={item.value || ''}
                    className="w-full bg-[#2c2f3a] border border-gray-700 text-white px-3 py-2 rounded focus:outline-none"
                  />
                </div>
              ))}

              {/* Lead Category */}
              {selectedTask.client_task_name === "Lead Collection" &&
                selectedTask.lead_categories?.length > 0 && (
                  <div className="md:col-span-2">
                    <label className="block mb-1 font-semibold">Lead Category</label>
                    <input
                      type="text"
                      readOnly
                      value={selectedTask.lead_categories.map(cat => cat.name).join(", ")}
                      className="w-full bg-[#2c2f3a] border border-gray-700 text-white px-3 py-2 rounded"
                    />
                  </div>
                )}
            </div>

            {/* Social Media Targets */}
            <div className="mb-6">
              <label className="block mb-2 text-gray-400 font-semibold text-sm">
                Social Media Platform
              </label>
              {selectedTask.social_media_targets?.length > 0 ? (
                <div className="bg-gray-800 rounded-lg p-4 space-y-2">
                  {selectedTask.social_media_targets.map((p, index) => {
                    const targetMap = {
                      Instagram: selectedTask.instagram_target ?? 0,
                      Facebook: selectedTask.facebook_target ?? 0,
                      Twitter: selectedTask.twitter_target ?? 0,
                    };
                    const executiveTarget = targetMap[p.platform_name] ?? 0;
                    const iconMap = {
                      Instagram: <FaInstagram className="text-pink-500 w-4 h-4" />,
                      Facebook: <FaFacebook className="text-blue-500 w-4 h-4" />,
                      Twitter: <FaTwitter className="text-sky-400 w-4 h-4" />,
                    };

                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center bg-gray-700/50 px-4 py-2 rounded-md"
                      >
                        <div className="flex items-center gap-2">
                          {iconMap[p.platform_name]}
                          <span className="text-white font-medium">
                            {p.platform_name}
                          </span>
                        </div>
                        <span className="text-sm text-gray-300">
                          Target: {executiveTarget}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-gray-500 text-sm">No targets assigned</div>
              )}
            </div>

            {/* File Download Section */}
            <div className="mb-2 text-white">
              <label className="block mb-1 font-semibold">Attached File</label>
                {selectedTask.file ? (
                    <div>
                        <label className='block mb-1 font-semibold'>File</label>
                        <div className='flex spaxe-x-2 gap-3'>
                            <span>
                                Download File
                            </span>
                            <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 cursor-pointer text-blue-400 hover:text-blue-500"
                            ><FaDownload/></button>

                        </div>
                    </div>
                ) : (
                    <p><strong>File</strong>Not Available</p>
                )}
            </div>
          </div>
        </div>
      )}
      
      <DailyWorkDetails
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedWorkDetails}
      />
    </div>
  )
}
