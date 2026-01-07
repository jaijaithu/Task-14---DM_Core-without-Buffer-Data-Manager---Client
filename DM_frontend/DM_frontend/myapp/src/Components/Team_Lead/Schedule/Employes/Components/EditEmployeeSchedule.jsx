import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Team_lead_sidebar from '../../../Team_lead_sidebar';
import Team_lead_topbar from '../../../Team_lead_topbar';
import Breadcrumb from '../../Common/BreadCrumb';
import config from "../../../../../utils/config";

function EditEmployeeSchedule() {
  const { id } = useParams();
  const userId = localStorage.getItem("user_id");
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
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
    const h = parseInt(hours, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    return `${(h % 12) || 12}:${minutes} ${suffix}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${config.baseurl}update_employee_schedule/${id}`, {
        start_time: stime,
        end_time: etime,
        schedule_head: taskHead,
        todo_content: taskContent,
        employee: selectedEmployee,
      });
      navigate('/employee_schedule');
    } catch (error) {
      console.error('Error updating schedule:', error);
      alert('Failed to update schedule');
    }
  };

 // First fetch employees, then fetch schedule
useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Employees First
        const empResponse = await axios.get(`${config.baseurl}employees-under-tl/${userId}/`);
        const employeesData = empResponse.data.employees || [];
        setEmployees(employeesData);
  
        // Then Fetch Schedule
        const scheduleResponse = await axios.get(`${config.baseurl}edit_employee_schedule/${id}`);
        const data = scheduleResponse.data;
        setStime(data.start_time || '');
        setEtime(data.end_time || '');
        setTaskHead(data.schedule_head || '');
        setTaskContent(data.todo_content || '');
        setSelectedEmployee(data.employee || '');
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
  
    fetchData();
  }, [id, userId]);
  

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
            { label: 'Employee Schedule Edit', path: `/edit-employee-schedule/${id}` }
          ]}
        />

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="card bg-gray-800 p-4 rounded-md shadow">
            <h4 className="text-lg font-semibold mb-4">Edit Employee Schedule</h4>
            <form onSubmit={handleSubmit}>
              
              {/* Employee Dropdown */}
              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium">Select Employee</label>
                <select
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  required
                >
                  <option value="">-- Select an Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Time & End Time */}
              <div className="flex mb-4 gap-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium">Start Time</label>
                  <input
                    type="time"
                    className="form-control bg-gray-800 text-white p-2 rounded w-full"
                    value={stime}
                    onChange={(e) => setStime(e.target.value)}
                    required
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium">End Time</label>
                  <input
                    type="time"
                    className="form-control bg-gray-800 text-white p-2 rounded w-full"
                    value={etime}
                    onChange={(e) => setEtime(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Formatted Times (Read Only) */}
              <div className="flex mb-4 gap-2">
                <div className="w-full">
                  
                  <input
                    type="text"
                    className="form-control bg-gray-800 text-white p-2 rounded w-full"
                    value={formattedStime}
                    readOnly
                  />
                </div>

                <div className="w-full">
                  <input
                    type="text"
                    className="form-control bg-gray-800 text-white p-2 rounded w-full"
                    value={formattedEtime}
                    readOnly
                  />
                </div>
              </div>

              {/* Task Head */}
              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium">Task Head</label>
                <input
                  type="text"
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  value={taskHead}
                  onChange={(e) => setTaskHead(e.target.value)}
                  placeholder="Task Head"
                  required
                />
              </div>

              {/* Task Content */}
              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium">Task Content</label>
                <textarea
                  className="form-control bg-gray-800 text-white p-2 rounded w-full"
                  value={taskContent}
                  onChange={(e) => setTaskContent(e.target.value)}
                  placeholder="Task Content"
                />
              </div>
              <div className="flex justify-center">
                  <button
                    type="submit"
                    className="btn bg-blue-600 hover:bg-blue-800 text-white px-4 py-2 rounded h-fit "
                  >
                    Update
                  </button>
                </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditEmployeeSchedule;
