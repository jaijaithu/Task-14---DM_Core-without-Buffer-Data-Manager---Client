import React, { useEffect, useState } from 'react';
import Executive_sidebar from '../Executive_sidebar';
import Executive_topbar from '../Executive_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Executive_Lead_category() {
  const userId = localStorage.getItem('user_id');
  const location = useLocation();
  const navigate = useNavigate();

  const { task, leadCategory } = location.state || {};
  const [leadCategories, setLeadCategories] = useState([]);

  // Debug incoming data
  useEffect(() => {
    console.log('Received task:', task);
    console.log('Lead Categories from state:', leadCategory);
  }, [task, leadCategory]);

useEffect(() => {
  const fetchLeadCategory = async () => {
    if (!userId || !task?.client_id) {
      console.error('Missing userId or clientId');
      return;
    }

    try {
      console.log('Fetching with userId:', userId, 'clientId:', task.client_id);
      const response = await axios.get(
        `${config.baseurl}get_clients_lead_collection/`,
        {
          params: {
            user_id: userId,
            client_id: task.client_id, // ✅ Explicitly send client_id
          },
        }
      );

      console.log('Lead Category Response:', response.data);

      if (response.status === 200) {
        setLeadCategories(response.data);
      } else {
        toast.error('Failed to fetch lead collection');
      }
    } catch (error) {
      toast.error('Failed to fetch lead categories');
      console.error('Error fetching lead category', error);
    }
  };

  fetchLeadCategory();
}, [userId, task?.client_id]);

  useEffect(() => {
    console.log('Updated leadCategories:', leadCategories);
  }, [leadCategories]);

  return (
    <div className='flex'>
      <div className='md:w-52 md:fixed h-screen bg-gray-800'>
        <Executive_sidebar />
      </div>
      <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
        <Executive_topbar />
        <Breadcrumb
          items={[
            { label: 'Add Daily Works', path: '/executive_lead_daily_work' },
            { label: 'Lead Category', path: '/executive_lead_category' }
          ]}
        />

        <div className='p-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {task && (
              <div
                onClick={() => {
                  console.log('Navigating with task:', task);
                  navigate('/executive_add_lead', { state: { task, leadCategory } });
                }}
                className='bg-[#191c24] rounded-2xl shadow hover:shadow-lg transition duration-300 cursor-pointer p-5 text-white'
              >
                <div className='grid grid-cols-2 gap-4 text-sm'>
                  <div>
                    <span className='block text-gray-400'>Client Name</span>
                    <span>{task.client_name}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Task Name</span>
                    <span>{task.client_task_name}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Lead Category</span>
                    <span>{task.lead_categories?.map(c => c.name).join(', ')}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Target</span>
                    <span>{task.target}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Start Date</span>
                    <span>{task.start_date}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>End Date</span>
                    <span>{task.due_date}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Description</span>
                    <span className='truncate block'>{task.description}</span>
                  </div>
                  <div>
                    <span className='block text-gray-400'>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
