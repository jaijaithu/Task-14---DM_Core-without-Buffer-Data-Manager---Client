import React, { useState, useEffect } from 'react';
import Team_lead_sidebar from '../../../Team_lead_sidebar';
import Team_lead_topbar from '../../../Team_lead_topbar';
import Breadcrumb from '../../Common/BreadCrumb';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import config from "../../../../../utils/config";

function EditSchedule() {
  const { id } = useParams();
  const userId = localStorage.getItem("user_id");
  const [stime, setStime] = useState('');
  const [etime, setEtime] = useState('');
  const [formattedStime, setFormattedStime] = useState('');
  const [formattedEtime, setFormattedEtime] = useState('');
  const [taskHead, setTaskHead] = useState('');
  const [taskContent, setTaskContent] = useState('');
  const navigate = useNavigate();


  // Format time to 12-hour format
  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const suffix = h >= 12 ? 'PM' : 'AM';
    return `${(h % 12) || 12}:${minutes} ${suffix}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${config.baseurl}update_tl_schedule/${id}`, {
        start_time: stime,
        end_time: etime,
        schedule_head: taskHead,
        todo_content: taskContent,
        emp_id: userId,
      });
      navigate('/schedule');
      // You can redirect or show a toast here
    } catch (error) {
      console.error('Error updating schedule:', error);
      alert('Failed to update schedule');
    }
  };
  

  // Fetch schedule details
  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await axios.get(`${config.baseurl}edit_schedule/${id}`);
        const data = response.data;

        setStime(data.start_time || '');
        setEtime(data.end_time || '');
        setTaskHead(data.schedule_head || '');
        setTaskContent(data.todo_content || '');
      } catch (error) {
        console.error('Error fetching schedule:', error);
      }
    };

    fetchSchedule();
  }, [id]);

  useEffect(() => {
    setFormattedStime(formatTime(stime));
  }, [stime]);

  useEffect(() => {
    setFormattedEtime(formatTime(etime));
  }, [etime]);

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>

      <div className="md:ml-52 w-full flex flex-col bg-black text-white min-h-screen">
        <Team_lead_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/team_lead_dashboard' },
            { label: 'Schedule Edit', path: `/edit-schedule/${id}` }
          ]}
        />

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="card bg-gray-800 p-4  rounded-md shadow">
            <h4 className="text-lg font-semibold mb-4">Edit Schedule</h4>
            <form onSubmit={handleSubmit}>
              <div className="flex mb-4">
                <input
                  type="time"
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  name="stime"
                  value={stime}
                  onChange={(e) => setStime(e.target.value)}
                  required
                />
                <input
                  type="time"
                  className="form-control bg-gray-800 text-white p-2 rounded ml-2 w-full"
                  name="etime"
                  value={etime}
                  onChange={(e) => setEtime(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="btn bg-blue-600 hover:bg-blue-800 text-white px-4 py-2 ml-2 rounded"
                >
                  Update
                </button>
              </div>

              <div className="flex mb-4">
                <input
                  type="text"
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  id="time1"
                  value={formattedStime}
                  readOnly
                />
                <input
                  type="text"
                  className="form-control bg-gray-800 text-white p-2 rounded ml-2 w-full"
                  id="time2"
                  value={formattedEtime}
                  readOnly
                />
              </div>

              <div className="mb-4">
                <input
                  type="text"
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  name="task_head"
                  value={taskHead}
                  onChange={(e) => setTaskHead(e.target.value)}
                  placeholder="Task Head"
                  required
                />
              </div>

              <div className="mb-4">
                <textarea
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  name="task_content"
                  value={taskContent}
                  onChange={(e) => setTaskContent(e.target.value)}
                  placeholder="Task Content"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditSchedule;
