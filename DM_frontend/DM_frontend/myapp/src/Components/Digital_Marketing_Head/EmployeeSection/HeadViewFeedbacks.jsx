import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

function HeadEmployFeedback() {
  const [employees, setEmployees] = useState([]);
  const [employeesLeaves, setEmployeesLeaves] = useState([]);
  const userId = localStorage.getItem('user_id');

  const [formData, setFormData] = useState({
    emp_id: '',
    filterType: 'all',
  });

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

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const fetchLeaves = async (empId, filterType) => {
    try {
      const requestBody = {
        filterType: filterType || 'all',
      };

      if (empId && empId !== '') {
        requestBody.empId = parseInt(empId);
      }

      const response = await fetch(`${config.baseurl}fetch_employee_feedback_under_head_section/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      setEmployeesLeaves(data);
    } catch (error) {
      console.error('Error fetching feedback data:', error);
    }
  };

  useEffect(() => {
    fetchLeaves(formData.emp_id, formData.filterType);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchLeaves(formData.emp_id, formData.filterType);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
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
            { label: 'Feedbacks', path: '/head_view_feedbacks' },
          ]}
        />

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Feedback</h2>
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

                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Filter By</label>
                  <select
                    name="filterType"
                    className="w-full p-2 rounded-md bg-gray-800 text-white focus:outline-none text-sm"
                    onChange={handleChange}
                    value={formData.filterType}
                  >
                    <option value="all">All</option>
                    <option value="received">Feedback Received</option>
                    <option value="given">Feedback Given</option>
                  </select>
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
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">From whom</th>
                      <th className="px-4 py-2 text-left">To whom</th>
                      <th className="px-4 py-2 text-left">Feedback</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {employeesLeaves.map((leave, index) => (
                      <tr key={leave.id || index}>
                        <td className="px-4 py-2 text-sm">{index + 1}</td>
                        <td className="px-4 py-2 text-sm">{formatDate(leave.date)}</td>
                        <td className="px-4 py-2 text-sm">
                          <div className='flex items-center'>
                            <span className="mdi mdi-account-circle icon-item text-2xl px-2"></span>
                          {leave.from_name}
                          </div>
                          
                        </td>
                        <td className="px-4 py-2 text-sm">
                          <div className='flex items-center'>
                            <span className="mdi mdi-account-circle icon-item text-2xl px-2"></span>
                          {leave.leave_employee_name}
                          </div>
                          
                        </td>
                        <td className="px-4 py-2 text-sm break-words max-w-xs">{leave.feedback}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex justify-center mt-6">No Feedbacks Found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeadEmployFeedback;
