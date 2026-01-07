import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaTimes } from 'react-icons/fa';
import config from '../../../utils/config';
import TaskDetailsModal from './TaskDetailsModal';
import Team_lead_topbar from '../Team_lead_topbar';
import Team_lead_sidebar from '../Team_lead_sidebar';
import Breadcrumb from '../Schedule/Common/BreadCrumb';
import WorkDetailsModal from './WorkDetailsModal';

export default function Team_Lead_PendingWorks() {
  const menuRef = useRef(null);
  const [search, setSearch] = useState('');
  const userId = localStorage.getItem("user_id");
  const [menuOpen, setMenuOpen] = useState(null); // will store row index
  const [workPending, setWorkPending] = useState([]);
  const [selectedTask, setSelectedTask] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showWorkDetailsModal, setShowWorkDetailsModal] = useState(false);

  const handleRemove = async(id) => {
    try {
      const deleteRes = await axios.delete(`${config.baseurl}delete_work_assign/${id}/`);
      if(deleteRes.data.status === true) {
        toast.success('Task removed successfully');
        setWorkPending(prev => prev.filter(item => item.work_assign !== id));
      } else {
        toast.error("Failed to remove task");
      }
    } catch(error) {
      console.error('Delete Error:', error);
      toast.error('Error removing task');
    }
  };

  const handleTaskDetails = (item) => {
    setSelectedTask(item);
    setShowDetailsModal(true);
  };

  const handleWorkDetails = (item) => {
    setSelectedTask(item);
    setShowWorkDetailsModal(true);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchWorkPending = async () => {
      try {
        const response = await axios.get(`${config.baseurl}list_TL_task_assigned/${userId}`);
        if (response.data.status === 200) {
          const acceptedTasks = response.data.data.filter(item => item.accept_status === 1 && item.status === 1);
          setWorkPending(acceptedTasks);
        } else {
          toast.error("Failed to fetch data");
          console.log("Failed to fetch work pending:", response.data.message);
        }
      } catch (error) {
        toast.error("Failed to fetch work");
        console.log("Failed to fetch work allocated:", error);
      }
    };
    fetchWorkPending();
  }, [userId]);

  useEffect(() => {
    console.log('workPendinf',workPending)
  })
  

  const filteredTasks = workPending.filter(item => 
    item.executive_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.client_task_name?.toLowerCase().includes(search.toLowerCase()) ||
    (item.start_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.due_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
    (item.progress ?? '').toString().toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Team_lead_sidebar/>
      </div>
      <div className='md:ml-52 w-full flex flex-col bg-black min-h-screen'>
        <Team_lead_topbar/>
        <Breadcrumb
          items={[
            { label: "Work Section", path: "/team_lead_worksection" },
            { label: "Pending Work", path: "/tlpending_work" },
          ]}
        />

        <div className='p-4 sm:p-6'>
          <div className='rounded-lg p-6 bg-[#191c24]'>
            <div className="flex justify-between items-center mb-4">
              <h2 className='text-xl font-semibold text-white'>Pending Work Updates</h2>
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
                  <tr className='text-gray-400 text-center border-b border-gray-700'>
                    <th className='px-3 py-2 whitespace-nowrap'></th>
                    <th className='px-3 py-2 whitespace-nowrap'>Employee</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Client</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Task</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Start Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Due Date</th>
                    <th className='px-3 py-2 whitespace-nowrap'>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className='text-center text-gray-400 py-4'>
                        No Pending Work Found
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((item, index) => (
                      <tr 
                        key={`${item.id}-${index}`} 
                        className='text-gray-400 border-b border-gray-700 justify-center text-center'
                      >
                        <td className='py-2 px-3 whitespace-nowrap overflow-visible' >
                          <button 
                            onClick={() => setMenuOpen(menuOpen === index ? null : index)}
                            className="text-gray-400 hover:text-white focus:outline-none"
                          >
                            ⋮
                          </button>
                          {menuOpen === index && (
                            <div 
                              ref={menuRef}
                              className='absolute mt-2 w-48 bg-white rounded-md shadow-lg z-10 flex flex-col text-black font-semibold'
                            >
                              <button 
                                className='px-4 py-2 cursor-pointer hover:bg-gray-100' 
                                onClick={() => handleRemove(item.work_assign)}
                              >
                                Remove Task
                              </button>
                              <button 
                                className='px-4 py-2 cursor-pointer hover:bg-gray-100' 
                                onClick={(e) => { e.stopPropagation(); handleTaskDetails(item); }}
                              >
                                Task Details
                              </button>
                              <button className='px-4 py-2 cursor-pointer hover:bg-gray-100'
                                onClick={(e) => {e.stopPropagation(); handleWorkDetails(item)}}
                              >
                                Work Details
                              </button>
                              <button 
                                onClick={() => setMenuOpen(null)} 
                                className='px-4 py-2 hover:bg-red-100 text-red-600 cursor-pointer'
                              >
                                Close Window
                              </button>
                            </div>
                          )}
                        </td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.executive_name}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.client_name}</td>
                        <td className='py-2 px-3 whitespace-nowrap text-left'>
                          <div className='flex flex-col justify-center items-center'>
                            <span className='font-medium text-white'>
                              {item.client_task_name || 'No Task Name'}
                            </span>
                            {item.client_task_name === 'Lead Collection' && Array.isArray(item.lead_categories) && item.lead_categories.length > 0 && (
                              <span className='text-xs mt-1 ml-4 list-disc'>
                                {item.lead_categories.map((category, id) => (
                                  <span key={id} className="flex items-center mr-2">
                                    <span className="mr-1">•</span> {category.name}
                                  </span>
                                ))}
                              </span>
                            )}
                            {item.client_task_name === 'Lead Collection' && (!item.lead_categories || item.lead_categories.length === 0) && (
                              <span className='text-xs mt-1 ml-4 list-disc'>
                                <span><span className="mr-1">•</span> No Categories</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.start_date}</td>
                        <td className='py-2 px-3 whitespace-nowrap'>{item.due_date}</td>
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

      {/* Task Details Modal */}
      <TaskDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        task={selectedTask}
        taskData={workPending}
      />

      <WorkDetailsModal
        isOpen={showWorkDetailsModal}
        onClose={() => setShowWorkDetailsModal(false)}
        items={selectedTask}
        taskData={workPending}
      />

    </div>
  );
}
