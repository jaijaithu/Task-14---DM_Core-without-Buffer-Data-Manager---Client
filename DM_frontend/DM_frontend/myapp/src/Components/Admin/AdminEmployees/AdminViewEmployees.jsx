import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from "../../../utils/config";
import Admin_sidebar from "../Admin_sidebar";
import Admin_topbar from "../Admin_topbar";
import { toast } from "react-toastify";
// import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

function AdminViewEmployees() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [rowsToShow, setRowsToShow] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  // const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [designationList, setDesignationList] = useState([]);
  const [newDesignationId, setNewDesignationId] = useState('');
  const userId = localStorage.getItem('user_id');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${config.baseurl}admin-view-employees/${userId}/`);
      const data = response.data.employees || [];
      setEmployees(data);
      setFilteredEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);



  const handleOpenModal = (employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  };

  const handleInactivate = async () => {
    try {
      const response = await axios.post(`${config.baseurl}inactivate-employee/${selectedEmployee.id}/`);
      console.log(response.data.message);
      toast.success("Employee marked as Inactive!", {
        position: "top-right",
        autoClose: 3000,
      });
      setIsModalOpen(false);
      fetchEmployees(); // Refresh employee list if needed
    } catch (error) {
      console.error("Failed to inactivate employee:", error);
    }
  };



  useEffect(() => {
    const lowercased = searchText.toLowerCase();
    const filtered = employees.filter((emp) =>
      emp.emp_name?.toLowerCase().includes(lowercased) ||
      emp.emp_email?.toLowerCase().includes(lowercased) ||
      emp.emp_regId?.toLowerCase().includes(lowercased) ||
      emp.emp_contact_no?.includes(lowercased) ||
      emp.department_name?.toLowerCase().includes(lowercased) ||
      emp.designation_name?.toLowerCase().includes(lowercased)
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

  
  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800 text-white">
        <Admin_sidebar />
      </div>
      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Admin_topbar />
        {/* <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Employee List', path: '/head_view_employees' }
          ]}
        /> */}

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Employees Details</h2>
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
                    <th className="px-4 py-2 text-left">Phone</th>
                    <th className="px-4 py-2 text-left">Register Date</th>
                    <th className="px-4 py-2 text-left">Department</th>
                    <th className="px-4 py-2 text-left">Designation</th>
                    <th className="px-4 py-2 text-left">Active Status</th>
                    <th className="px-4 py-2 text-left">Account status</th>
                  </tr>
                </thead>
                <tbody className="text-white divide-gray-700">
                  {employeesToShow.length > 0 ? (
                    employeesToShow.map((emp, index) => (
                      <tr key={emp.id || index}>
                        <td className="px-4 py-2">{startIndex + index + 1}</td>
                        <td className="px-4 py-2">{emp.emp_regId || 'EMP0000'}</td>
                        <td className="px-4 py-2"><span className="flex items-center gap-2">
                          <span className="mdi mdi-account-circle text-2xl"></span>{emp.emp_name}</span></td>
                        <td className="px-4 py-2">{emp.emp_email}</td>
                        <td className="px-4 py-2">{emp.emp_contact_no}</td>
                        <td className="px-4 py-2">{emp.emp_reg_date}</td>
                        <td className="px-4 py-2">{emp.department_name}</td>
                        <td className="px-4 py-2">{emp.designation_name}</td>
                        <td className="px-4 py-2">
                          {emp.emp_active_status === 'Active' ? (
                            <span
                              className="mdi mdi-check-circle-outline text-green-500 text-xl"
                              onClick={() => handleOpenModal(emp)}
                              style={{ cursor: 'pointer' }}
                            ></span>
                          ) : (
                            <span className="mdi mdi-close-circle-outline text-red-500 text-xl"></span>
                          )}
                        </td>

                        <td className="px-4 py-2">
                          {emp.emp_verify_status === 'Approved' ? (
                            <span className="mdi mdi-account-check text-green-500 text-xl"></span>
                          ) : (
                            <span
                              className="mdi mdi-account-remove text-red-500 text-xl"
                              onClick={() => handleOpenModal(`verifydata${emp.id}`)}
                              style={{ cursor: 'pointer' }}
                            ></span>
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



      {/* Inactivate Modal */}
      {isModalOpen && selectedEmployee && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs">
            <h2 className="text-lg font-semibold mb-4">Inactive</h2>

            <form onSubmit={(e) => {
              e.preventDefault();
              handleInactivate();
            }}>
            <label>Employee Name</label>
            <input
              defaultValue={selectedEmployee.emp_name} readOnly
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            />

            <label>Employee ID</label>
            <input
              defaultValue={selectedEmployee.emp_regId || 'EMP0000'} readOnly
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            />

            <label>Contact No</label>
            <input
              defaultValue={selectedEmployee.emp_contact_no} readOnly
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            />

            <label>Email</label>
            <input
              defaultValue={selectedEmployee.emp_email} readOnly
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            />
            

            <div className="flex justify-end gap-2 mt-4">
              <button
                className="bg-gray-500 hover:bg-gray-600 px-4 py-2 rounded-md"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md"
                type="submit"
              >
                Inactive
              </button>
            </div>
          </form>
          </div>
        </div>
      )}
      
    </div>
  );
}

export default AdminViewEmployees;
