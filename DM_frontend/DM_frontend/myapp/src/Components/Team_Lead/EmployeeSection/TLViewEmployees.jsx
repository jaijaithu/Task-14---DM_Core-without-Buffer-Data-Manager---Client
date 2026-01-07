import React, { useEffect, useState } from 'react';
import Team_lead_sidebar from '../Team_lead_sidebar';
import Team_lead_topbar from '../Team_lead_topbar';
import Breadcrumb from '../Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';

function TLViewEmployees() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}employees-under-tl_employee_section/${userId}/`);
        const data = response.data.employees || [];
        setEmployees(data);
        setFilteredEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, []);

  // Handle Search
  useEffect(() => {
    const lowercased = searchText.toLowerCase();
    const filtered = employees.filter((emp) =>
      emp.name?.toLowerCase().includes(lowercased) ||
      emp.email?.toLowerCase().includes(lowercased) ||
      emp.emp_regId?.toLowerCase().includes(lowercased) ||
      emp.phone?.includes(lowercased) ||
      emp.dept?.toLowerCase().includes(lowercased) ||
      emp.desig_name?.toLowerCase().includes(lowercased)
    );
    setFilteredEmployees(filtered);
  }, [searchText, employees]);

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Team_lead_sidebar />
      </div>

      {/* Main content */}
      <div className="md:ml-52 w-full min-h-screen bg-black text-white flex flex-col">
        <Team_lead_topbar />

        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/team_lead_dashboard' },
            { label: 'Employee List', path: '/tl_view_employees' }
          ]}
        />

        {/* Page content */}
        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="bg-gray-900 rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Employees</h2>
            </div>

            {/* Search bar */}
            <div className="flex w-full mb-6">
              <input
                type="text"
                placeholder="Search here..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full px-4 py-2 text-offwhite rounded-md bg-gray-800"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText('')}
                  className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer"
                >
                </button>
              )}
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700 text-sm">
                <thead className="bg-gray-800 text-gray-300">
                  <tr>
                    <th className="px-4 py-2 text-left">No</th>
                    <th className="px-4 py-2 text-left">Employee ID</th>
                    <th className="px-4 py-2 text-left">Employee Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Phone</th>
                    <th className="px-4 py-2 text-left">Register Date</th>
                    <th className="px-4 py-2 text-left">Department</th>
                    <th className="px-4 py-2 text-left">Designation</th>
                    <th className="px-4 py-2 text-left">Active Status</th>
                    <th className="px-4 py-2 text-left">Account Status</th>
                  </tr>
                </thead>
                <tbody className="text-white divide-y divide-gray-700">
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map((emp, index) => (
                      <tr key={emp.id || index}>
                        <td className="px-4 py-2">{index + 1}</td>
                        <td className="px-4 py-2">{emp.emp_regid || 'EMP0000'}</td>
                        <td className="px-4 py-2"><span className='mdi mdi-account-circle icon-item text-2xl px-2 relative top-[5px]'></span>{emp.name}</td>
                        <td className="px-4 py-2">{emp.email}</td>
                        <td className="px-4 py-2">{emp.phone}</td>
                        <td className="px-4 py-2">{emp.reg_date}</td>
                        <td className="px-4 py-2">{emp.dept}</td>
                        <td className="px-4 py-2">{emp.desig_name}</td>
                        <td className="px-4 py-2">
                          {emp.emp_active_status === "Active" ? (
                            <i className="mdi mdi-check-circle-outline text-green-500 text-xl"></i>
                          ) : (
                            <i className="mdi mdi-close-circle-outline text-red-500 text-xl"></i>
                          )}
                        </td>
                        <td className="px-4 py-2">
                          {emp.emp_verify_status === "Approved" ? (
                            <i className="mdi mdi-account-check text-green-500 text-xl"></i>
                          ) : (
                            <i className="mdi mdi-account-remove text-red-500 text-xl"></i>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="px-4 py-4 text-center text-gray-400">
                        No employee data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default TLViewEmployees;
