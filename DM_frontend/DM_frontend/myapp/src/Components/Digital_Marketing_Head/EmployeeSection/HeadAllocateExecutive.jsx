import React, { useEffect, useState } from 'react';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import config from '../../../utils/config';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import { toast } from "react-toastify";

function HeadAllocateExecutive() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [teamLeads, setTeamLeads] = useState([]);
  const [allocationCounts, setAllocationCounts] = useState([]);
  const [selectedTeamLead, setSelectedTeamLead] = useState('');
  const [selectedEmpIds, setSelectedEmpIds] = useState([]);
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    fetchEmployees();
    fetchTeamLeads();
    fetchAllocations();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${config.baseurl}get-all-employees-without-allocation-for-head/${userId}/`);
      setEmployees(response.data.employee);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
      const lowercased = searchText.toLowerCase();
      const filtered = employees.filter((emp) =>
        emp.emp_name?.toLowerCase().includes(lowercased) ||
        emp.emp_regId?.toLowerCase().includes(lowercased) ||
        emp.emp_dept?.toLowerCase().includes(lowercased) ||
        emp.emp_desig?.toLowerCase().includes(lowercased)
      );
      setFilteredEmployees(filtered);
    }, [searchText, employees]);

  const fetchTeamLeads = async () => {
    try {
      const response = await axios.get(`${config.baseurl}get-all-tl-for-head/${userId}/`);
      setTeamLeads(response.data.tl);
    } catch (error) {
      console.error('Error fetching team leads:', error);
    }
  };

  const fetchAllocations = async () => {
    try {
      const response = await axios.get(`${config.baseurl}get-all-tl-for-head/${userId}/`);
      setAllocationCounts(response.data.tl);
    } catch (error) {
      console.error('Error fetching allocation counts:', error);
    }
  };

  const handleCheckboxChange = (id) => {
    setSelectedEmpIds((prev) =>
      prev.includes(id) ? prev.filter((empId) => empId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedTeamLead || selectedEmpIds.length === 0) {
      alert('Please select at least one employee and a team lead.');
      return;
    }

    try {
      await axios.post(`${config.baseurl}allocate-employees-for-head-section/${userId}/`, {
        alocated_to: selectedTeamLead,
        selected_emp: selectedEmpIds,
      });
      toast.success("Employees allocated successfully!", {
              position: "top-right",
              autoClose: 3000,
            });

      setSelectedEmpIds([]);
      setSelectedTeamLead('')
      fetchEmployees();
      fetchAllocations();
    } catch (error) {
      console.error('Error allocating employees:', error);
    }
  };

  const employeesToShow = filteredEmployees

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Head_sidebar />
      </div>

      <div className="md:ml-52 md:w-[calc(100%-13rem)] w-full min-h-screen bg-black text-white flex flex-col">
        <Head_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Employee Allocate', path: '/head_allocate_employees' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 ml-3">
          <div style={{ backgroundColor: "#191c24" }} className="rounded-xl p-4 col-span-1">
            <h4 className="text-xl font-semibold mb-4 text-white">Allocated</h4>
            {allocationCounts.map((allocation, index) => (
              <div key={index} className="flex justify-between items-center bg-gray-800 mb-2">
                <span className='p-2'>{allocation.tl_name}</span>
                <span className="bg-blue-600 rounded-full w-7 h-7 flex items-center justify-center text-sm mr-2">
                  {allocation.count || 0}
                </span>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: "#191c24" }} className="col-span-2 bg-gray-900 rounded-xl p-6 mr-3">
            <h4 className="text-xl font-semibold mb-4">Pending Employees List</h4>

            <div className="flex items-center gap-2 mb-4">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search here..."
                className="form-input bg-gray-800 text-white rounded px-4 py-2 w-full"
              />
              {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close"
                  ></button>
                )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="flex items-center gap-4 mb-4">
                <select
                  required
                  value={selectedTeamLead}
                  onChange={(e) => setSelectedTeamLead(e.target.value)}
                  className="bg-gray-800 text-white rounded px-4 py-2 w-full"
                >
                  <option value="">--- select team lead ---</option>
                  {teamLeads.map((team) => (
                    <option key={team.tl_id} value={team.tl_id}>
                      {team.tl_name}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Allocate
                </button>
              </div>

              <div className="overflow-auto max-h-[500px] border border-gray-700 rounded">
                <table className="table-auto w-full text-left text-white">
                  <thead className="text-sm">
                    <tr>
                      <th className="px-4 py-2 text-left"></th>
                      <th className="px-4 py-2 text-left">No</th>
                      <th className="px-4 py-2 text-left">Employee ID</th>
                      <th className="px-4 py-2 text-left">Employee Name</th>
                      <th className="px-4 py-2 text-left">Department</th>
                      <th className="px-4 py-2 text-left">Designation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.length > 0 ? (
                      employeesToShow.map((emp, index) => (
                        <tr key={emp.employee_id} className="border-t border-gray-700 text-sm">
                          <td className="px-4 py-2">
                            <input
                              type="checkbox"
                              checked={selectedEmpIds.includes(emp.employee_id)}
                              onChange={() => handleCheckboxChange(emp.employee_id)}
                            />
                          </td>
                          <td className="px-4 py-2">{index + 1}</td>
                          <td className="px-4 py-2">{emp.emp_regId || 'EMP0000'}</td>
                          <td className="flex items-center gap-2">
                            <span className="mdi mdi-account-circle text-2xl px-2 relative top-[5px]"></span>
                            {emp.emp_name}
                          </td>
                          <td className="px-4 py-2">{emp.emp_dept}</td>
                          <td className="px-4 py-2">{emp.emp_desig}</td>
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
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeadAllocateExecutive;
