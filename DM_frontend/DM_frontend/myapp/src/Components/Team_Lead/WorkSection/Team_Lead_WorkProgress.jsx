import axios from 'axios'
import React, { useEffect, useState } from 'react'
import Team_lead_sidebar from '../Team_lead_sidebar'
import Team_lead_topbar from '../Team_lead_topbar'
import Breadcrumb from '../Schedule/Common/BreadCrumb'
import { FaTimes } from 'react-icons/fa'
import { toast } from 'react-toastify'
import config from '../../../utils/config'

export default function Team_Lead_WorkProgress() {
  const [search, setSearch] = useState('')
  const [workProgress, setWorkProgress] = useState([])
  const [selectedTask, setSelectedTask] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const userId = localStorage.getItem("user_id")

  const filteredTasks = workProgress.filter(item =>
    item.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.client_task_name?.toLowerCase().includes(search.toLowerCase()) ||
    (item.start_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.due_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.progress ?? '').toString().toLowerCase().includes(search.toLowerCase())

  )
  console.log('filtered task', filteredTasks)

  useEffect(() => {
    const fetchWorkProgress = async () => {
      try {
        const response = await axios.get(`${config.baseurl}list_TL_task_assigned/${userId}`);
        console.log('Work Progress Response', response.data);

        if (response.data.status === 200) {
          const acceptedTasks = response.data.data.filter(item => item.accept_status === 1 && item.status === 1);
          setWorkProgress(acceptedTasks);
        } else {
          toast.error("Failed to fetch data");
        }
      } catch (error) {
        toast.error("Failed to fetch work");
        console.log("Failed to fetch work progress:", error);
      }
    };
    fetchWorkProgress();
  }, []);

  useEffect(() => {
    console.log('updated work progress', workProgress)
  }, [workProgress])

  

  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Team_lead_sidebar />
      </div>
      <div className='md:ml-52 w-full flex flex-col bg-black min-h-screen'>
        <Team_lead_topbar />
        <Breadcrumb
          items={[
            { label: "Work Section", path: "/team_lead_worksection" },
            { label: "Work Progress", path: "/tlwork_progress" },
          ]}
        />

        <div className='p-4 sm:p-6'>
          <div className='rounded-lg p-6 bg-[#191c24]'>
            <div className='flex justify-between items-center mb-4'>
              <h2 className='text-xl font-semibold text-white'>
                Work Progrss Monitor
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

            {/* ✅ Make parent overflow-x-auto */}
            <div className='overflow-x-auto'>
              {/* ✅ Add min-w-max to force table to expand if content is wide */}
              <table className='min-w-max w-full text-sm text-center'>
                <thead>
                  <tr className='text-gray-400 border-b justify-center text-center border-gray-700'>
                    <th className='px-3 py-2 whitespace-nowrap'>Client Name</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Task</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Start Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Due Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className='text-center text-gray-400'>
                        No Task Found
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((item) => (
                      <tr key={item.id} className='border-b border-gray-700 text-white justify-center text-center'>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className='items-center gap-2'>
                            <span className='truncate'>{item.client_name}</span>
                          </div>
                        </td>
                        <td
                          className='px-3 py-2 whitespace-nowrap cursor-pointer hover:text-blue-400 hover:underline'
                          onClick={() => {
                            setSelectedTask(item)
                            setIsModalOpen(true)
                          }}
                        >
                          <div className='flex flex-col'>
                            <span className='font-medium'>{item.client_task_name}</span>
                            {item.client_task_name === 'Lead Collection' && item.lead_categories?.length > 0 && (
                              <span className='text-xs mt-1 ml-4 list-disc'>
                                {item.lead_categories.map(cat =>cat.name).join(', ')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.start_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{item.due_date}</td>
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
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Modal with overflow-x-auto and min-w-max */}
      {isModalOpen && selectedTask && (
        <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
          <div className='bg-[#191c24] rounded-xl w-full max-w-6xl p-6 relative mt-10'>
            {/* Modal Header */}
            <div className='flex justify-between items-center mb-4'>
              <h2 className='text-xl font-bold text-white'>Task Assigned Details</h2>
              <button onClick={() => setIsModalOpen(false)} className='text-red-500 hover:text-red-600 text-2xl'>
                <FaTimes />
              </button>
            </div>

            {/* ✅ Table wrapper with overflow-x-auto */}
            <div className='overflow-x-auto'>
              <table className='min-w-max w-full text-sm text-center'>
                <thead>
                  <tr className='text-gray-400 border-b border-gray-700'>
                    <th className='px-3 py-2 whitespace-nowrap'>Assigned To</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Start Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Due Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Social Media Platform</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Social Media Target</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Target</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Achieved Target</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTask.social_media_targets && selectedTask.social_media_targets.length > 0 ? (
                    selectedTask.social_media_targets.map((platform, index) => (
                      <tr key={index} className='border-b border-gray-700 text-white'>
                        <td className="px-3 py-2 whitespace-nowrap ">
                          <div className='flex items-center gap-2 justify-center text-center'>
                            <img
                              src={selectedTask.executive_image
                                ? `${config.baseurl}${selectedTask.executive_image}`
                                : "../src/assets/user.png"}
                              alt={selectedTask.executive_name}
                              className="w-4 h-4 rounded-full object-cover"
                            />
                            <span className='truncate'>{selectedTask.executive_name}</span>
                          </div>
                        </td>
                        <td className='px-3 py-2 whitespace-nowrap'>{selectedTask.start_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{selectedTask.due_date}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{platform.platform_name}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{platform.target}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{selectedTask.target}</td>
                        <td className='px-3 py-2 whitespace-nowrap'>{selectedTask.target_achieved}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>
                          <div className='relative w-full bg-gray-200 h-4 rounded overflow-hidden'>
                            {/* Progress bar */}
                            <div
                              className={`absolute top-0 left-0 h-4 transition-all duration-300 ${
                                selectedTask.progress > 80
                                  ? 'bg-green-500'
                                  : selectedTask.progress > 10
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${selectedTask.progress}%` }}
                            />

                            {/* Centered text */}
                            <span className='absolute inset-0 flex items-center justify-center text-xs font-bold text-black'>
                              {`${selectedTask.progress}%`}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className='px-3 py-2 text-center text-gray-400'>No Social Media Targets</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
