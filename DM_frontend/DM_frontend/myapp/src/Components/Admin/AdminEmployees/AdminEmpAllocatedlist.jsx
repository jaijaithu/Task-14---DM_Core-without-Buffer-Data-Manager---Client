import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Admin_sidebar from '../Admin_sidebar';
import Admin_topbar from '../Admin_topbar';

function AdminEmpAllocatedlist() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({ emp_id: '' });
  const [allocations, setAllocations] = useState([]);
  const userId = localStorage.getItem('user_id');

  // Fetch team leads
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}admin-tl-employees/${userId}/`);
        const data = response.data.employees || [];
        setEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, [userId]);

  // Fetch allocation data
  const fetchAllocations = async (empId) => {
    try {
      const requestBody = {};
      if (empId && empId !== '') {
        requestBody.empId = parseInt(empId);
      }

      const response = await fetch(
        `${config.baseurl}fetch_admin_employees_allocatedetails/${userId}/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        }
      );

      const data = await response.json();
      setAllocations(data.allocations || []);
    } catch (error) {
      console.error('Error fetching allocation data:', error);
    }
  };

  useEffect(() => {
    fetchAllocations(formData.emp_id);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchAllocations(formData.emp_id);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  };

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Admin_sidebar />
      </div>

      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Admin_topbar />

        <div className="p-4">
          <div style={{ backgroundColor: '#191c24' }} className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Allocated Employees List</h2>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Select Team Leader</label>
                  <select
                    name="emp_id"
                    className="w-full p-2 rounded-md bg-gray-800 text-white focus:outline-none text-sm"
                    onChange={handleChange}
                    value={formData.emp_id}
                  >
                    <option value="">----select employee----</option>
                    {employees?.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.emp_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer text-sm"
                  >
                    <i className="mdi mdi-magnify text-sm" />
                  </button>
                </div>
              </div>
            </form>

            {allocations?.length > 0 ? (
              <div className="overflow-x-auto mt-6">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="text-base text-gray-300">
                    <tr>
                      <th className="px-4 py-2 text-left">No</th>
                      <th className="px-4 py-2 text-left">Allocated Date</th>
                      <th className="px-4 py-2 text-left">Employee Name</th>
                      {/* <th className="px-4 py-2 text-left">Team Lead</th> */}
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocations.map((alloc, index) => (
                      <tr key={index}>
                        <td className="px-4 py-2">{index + 1}</td>
                        <td className="px-4 py-2 text-sm">{formatDate(alloc.date)}</td>
                        <td className="px-4 py-2 text-sm">{alloc.emp_name}</td>
                        {/* <td className="px-4 py-2 text-sm">{alloc.teamlead}</td> */}
                        <td className="px-4 py-2 text-sm">
                          {alloc.status === 1 ? 'Allocated' : 'Pending'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex justify-center mt-6 text-sm text-gray-300">No Allocations Found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminEmpAllocatedlist;
