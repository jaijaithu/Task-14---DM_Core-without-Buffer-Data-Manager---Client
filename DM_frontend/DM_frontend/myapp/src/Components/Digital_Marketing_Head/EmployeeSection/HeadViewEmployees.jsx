import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import { toast } from "react-toastify";
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

function HeadViewEmployees() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [rowsToShow, setRowsToShow] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [designationList, setDesignationList] = useState([]);
  const [newDesignationId, setNewDesignationId] = useState('');
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}employees-under-head_employee_section/${userId}/`);
        const data = response.data.employees || [];
        setEmployees(data);
        setFilteredEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, []);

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
    setCurrentPage(1);
  }, [searchText, employees]);

  useEffect(() => {
    setCurrentPage(1);
  }, [rowsToShow]);

  const totalPages = Math.ceil(filteredEmployees.length / rowsToShow);
  const startIndex = (currentPage - 1) * rowsToShow;
  const endIndex = startIndex + rowsToShow;
  const employeesToShow = filteredEmployees.slice(startIndex, endIndex);

  const handleEditClick = async (employee) => {
    setSelectedEmployee(employee);
    setShowModal(true);
    try {
      const response = await axios.get(`${config.baseurl}get-all-designations-for-head/${userId}/`);
      setDesignationList(response.data.designation || []);
    } catch (error) {
      console.error('Error fetching designations:', error);
    }
  };

  const handleDesignationChange = async () => {
    if (!newDesignationId || !selectedEmployee) return;

    try {
      await axios.post(`${config.baseurl}update-employee-designation-by-head/${selectedEmployee.id}/`, {
        designation_id: newDesignationId,
      });
      const selectedDesig = designationList.find(d => d.desig_id === Number(newDesignationId));
        const updatedEmployees = employees.map((emp) =>
        emp.id === selectedEmployee.id ? { ...emp, desig_name: selectedDesig?.desig_name || emp.desig_name } : emp
        );
      toast.success("Designation changed successfully!", {
              position: "top-right",
              autoClose: 3000,
            });
      setEmployees(updatedEmployees);
      setFilteredEmployees(updatedEmployees);

      setShowModal(false);
      setSelectedEmployee(null);
      setNewDesignationId('');
    }
     catch (error) {
      console.error('Error updating designation:', error);
    }
}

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
            { label: 'Employee List', path: '/head_view_employees' }
          ]}
        />

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Employees</h2>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <select
                value={rowsToShow}
                onChange={(e) => setRowsToShow(Number(e.target.value))}
                className="px-3 py-2 rounded-md bg-gray-800 text-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>

              <div className="flex w-full md:w-1/3">
                <input
                  type="text"
                  placeholder="Search here..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full px-4 py-2 text-white rounded-md bg-gray-800"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close"
                  ></button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700 text-sm">
                <thead className="text-gray-300 text-base">
                  <tr>
                    <th className="px-4 py-2 text-left">No</th>
                    <th className="px-4 py-2 text-left">Employee ID</th>
                    <th className="px-4 py-2 text-left">Employee Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Department</th>
                    <th className="px-4 py-2 text-left">Designation</th>
                  </tr>
                </thead>
                <tbody className="text-white divide-gray-700">
                  {employeesToShow.length > 0 ? (
                    employeesToShow.map((emp, index) => (
                      <tr key={emp.id || index}>
                        <td className="px-4 py-2">{startIndex + index + 1}</td>
                        <td className="px-4 py-2">{emp.emp_regid || 'EMP0000'}</td>
                        <td className="px-4 py-2"><span className='mdi mdi-account-circle text-2xl px-2 relative top-[5px]'></span>{emp.name}</td>
                        <td className="px-4 py-2">{emp.email}</td>
                        <td className="px-4 py-2">{emp.dept}</td>
                        <td className="px-4 py-2 flex items-center gap-2">
                          {emp.desig_name}
                          <button
                            className="p-1 text-right bg-gray-700 hover:bg-gray-600 rounded"
                            onClick={() => handleEditClick(emp)}
                          >
                            <span className="mdi mdi-pencil text-white text-sm"></span>
                          </button>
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

            {totalPages > 1 && (
              <div className="flex justify-center mt-4 space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
                >
                  Prev
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 rounded ${currentPage === i + 1 ? 'bg-blue-500' : 'bg-gray-700'} text-white`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center">
          <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl mb-4 font-semibold text-white">Change Employee Designation</h2>

            <select
              value={newDesignationId}
              onChange={(e) => setNewDesignationId(e.target.value)}
              className="w-full mb-4 px-4 py-2 bg-gray-800 text-white rounded"
            >
              <option value="">Select Designation</option>
              {designationList.map((desig) => (
                <option key={desig.desig_id} value={desig.desig_id}>
                  {desig.desig_name}
                </option>
              ))}
            </select>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDesignationChange}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeadViewEmployees;
