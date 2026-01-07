import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

function HeadEmploySchedules() {
  const [employees, setEmployees] = useState([]);
  const [employeesLeaves, setEmployeesLeaves] = useState([]);
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}employees-under-head_employee_section/${userId}/`);
        const data = response.data.employees || [];
        setEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, []);

  const [formData, setFormData] = useState({
    emp_id: '',
    fDate: '',
    toDate: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const fetchLeaves = async (fdate, edate, empId) => {
    try {
      const requestBody = {
        fdate: fdate || '',
        edate: edate || '',
      };

      if (empId && empId !== '') {
        requestBody.empId = parseInt(empId);
      }

      const response = await fetch(`${config.baseurl}fetch_employee_schedules_under_head_section/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      console.log(data)
      setEmployeesLeaves(data);
    } catch (error) {
      console.error('Error fetching leave data:', error);
    }
  };
  useEffect(()=>{
    fetchLeaves(formData.fDate, formData.toDate, formData.emp_id);
  },[])

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchLeaves(formData.fDate, formData.toDate, formData.emp_id);
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  };

  const formatTo12Hour = (timeStr) => {
    if (!timeStr) return '';
    const [hour, minute] = timeStr.split(':');
    const h = parseInt(hour, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 === 0 ? 12 : h % 12;
    return `${formattedHour}:${minute} ${ampm}`;
  };

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Head_sidebar />
      </div>

      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Head_topbar />
        <Breadcrumb
        items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Employees Schedule', path: '/head_employee_schedules' },
          ]}
        />

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Schedules</h2>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Select Employee</label>
                  <select
                    name="emp_id"
                    className="w-full p-2 rounded-md bg-gray-800 text-white focus:outline-none text-sm"
                    onChange={handleChange}
                    value={formData.emp_id}
                  >
                    <option value="">----select employee----</option>
                    {employees?.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">From Date</label>
                  <input
                    type="date"
                    name="fDate"
                    className="w-full bg-gray-800 rounded px-3 py-2 text-sm"
                    onChange={handleChange}
                    value={formData.fDate}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">To Date</label>
                  <input
                    type="date"
                    name="toDate"
                    className="w-full bg-gray-800  rounded px-3 py-2 text-sm"
                    onChange={handleChange}
                    value={formData.toDate}
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm cursor-pointer"
                  >
                    <i className="mdi mdi-magnify text-sm" />
                  </button>
                </div>
              </div>
            </form>

            {employeesLeaves?.length > 0 ? (
              <div className="overflow-x-auto mt-6">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="text-base text-gray-300">
                    <tr>
                      <th className="px-4 py-2 text-left">No</th>
                      <th className="px-4 py-2 text-left">Employee ID</th>
                      <th className="px-4 py-2 text-left">Employee Name</th>
                      <th className="px-4 py-2 text-left">Designation</th>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Start time</th>
                      <th className="px-4 py-2 text-left">End time</th>
                      <th className="px-4 py-2 text-left">Head</th>
                      <th className="px-4 py-2 text-left">Task</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {employeesLeaves.map((leave, index) => (
                      <tr key={leave.id || index}>
                        <td className="px-4 py-2 text-sm">{index + 1}</td>
                        <td className="px-4 py-2 text-sm">{leave.emp_id || 'EMP0000'}</td>
                        <td className="px-4 py-2 text-sm">
                          <div className='flex items-center'>
                            <span className='mdi mdi-account-circle icon-item text-2xl px-2'></span>{leave.leave_employee_name}
                          </div>
                        
                        </td>
                        <td className="px-4 py-2 text-sm">{leave.designation}</td>
                        <td className="px-4 py-2 text-sm">
                            {formatDate(leave.applied_date)}
                        </td>
                        <td className="px-4 py-2 text-sm">{formatTo12Hour(leave.start_date)}</td>
                        <td className="px-4 py-2 text-sm">{formatTo12Hour(leave.end_date)}</td>
                        <td className="px-4 py-2 text-sm">{leave.schedule_head}</td>
                        <td className="px-4 py-2 text-sm">{leave.schedule_content}</td>
                        <td className="px-4 py-2 text-sm">
                          {leave.schedule_status === 'pending' ? (
                            <span className="border border-red-700 text-red-700 text-sm px-2 py-1 rounded cursor-pointer hover:bg-red-600 hover:text-black">Pending</span>
                          ) : leave.schedule_status === 'completed' ? (
                            <span className="border border-green-700 text-green-700 text-sm px-2 py-1 rounded cursor-pointer hover:bg-green-700 hover:text-white">Completed</span>
                          ) : (
                            <span className="border border-red-700 text-red-700 text-sm px-2 py-1 rounded cursor-pointer hover:bg-red-600 hover:text-black">Cancelled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex justify-center mt-6">No Schedules Found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeadEmploySchedules;
