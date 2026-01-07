import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function HeadViewAllocatedList() {
  const userId = localStorage.getItem("user_id");
  const [employees, setEmployees] = useState([]);
  const [teamLeads, setTeamLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [selectedReallocation, setSelectedReallocation] = useState({});

  useEffect(() => {
    fetchEmployees();
    fetchTeamLeads();
  }, []);

  const fetchTeamLeads = async () => {
    try {
      const response = await axios.get(`${config.baseurl}get-all-tl-for-head/${userId}/`);
      setTeamLeads(response.data.tl);
    } catch (error) {
      console.error('Error fetching team leads:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${config.baseurl}get-all-allocated-employees-for-head/${userId}/`);
      setEmployees(response.data.employee);
    } catch (error) {
      console.error('Error fetching allocated employees:', error);
    }
  };

  const handleSearch = (e) => setSearch(e.target.value);

  const handleReallocateChange = (empId, leadId,allocationId) => {
    setSelectedReallocation(prev => ({ ...prev, [empId]: leadId, allocationId }));
  };

  const handleReallocateSubmit = async (empId) => {
    const leadId = selectedReallocation[empId];
    if (!leadId) return;
    const allocateId = selectedReallocation['allocationId']

    try {
      await axios.post(`${config.baseurl}reallocate-employee-for-head/${userId}/`, {
        alocated_to: leadId,
        selected_emp: empId,
        allocation_id: allocateId
      });
      toast.success("Employee reallocated successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
      setSelectedReallocation({})
      fetchEmployees();
    } catch (error) {
      console.error('Error reallocating employee:', error);
      toast.error("Failed to reallocate employee.");
    }
  };

  useEffect(() => {
        const lowercased = search.toLowerCase();
        const filtered = employees.filter((emp) =>
          emp.emp_name?.toLowerCase().includes(lowercased) ||
          emp.tl_name?.toLowerCase().includes(lowercased)
        );
        setFilteredEmployees(filtered);
      }, [search, employees]);

    const employeesToShow = filteredEmployees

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
            { label: 'Employee allocated list', path: '/head_view_allocated_list' }
          ]}
        />

        <div style={{ backgroundColor: "#191c24" }} className="bg-gray-900 p-4 rounded-xl shadow-lg ml-3 mr-3 mt-3">
          <h4 className="text-xl font-semibold mb-4">Allocated Employees List</h4>

          <div className="flex items-center gap-2 mb-4">
            <input
              type="text"
              className="form-control bg-gray-800 text-white px-3 py-2 rounded w-full"
              placeholder="Search here..."
              value={search}
              onChange={handleSearch}
            />
            {search && (
            <button
              className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close"
              onClick={() => setSearch('')}
            >
            </button>)}
          </div>
          <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700 text-sm">
              <thead className="text-base text-gray-300 uppercase">
                <tr>
                  <th className="px-4 py-2 text-left">No</th>
                  <th className="px-4 py-2 text-left">Team Lead</th>
                  <th className="px-4 py-2 text-left">Employee Name</th>
                  <th className="px-4 py-2 text-center">Re allocate</th>
                </tr>
              </thead>
              <tbody>
                {employeesToShow.map((emp, index) => (
                  <tr key={emp.allocation_id} className="text-sm">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td className="px-4 py-2">
                      <span className='mdi mdi-account-circle text-2xl px-2 relative top-[5px]'></span>{emp.tl_name}
                    </td>
                    <td className="px-4 py-2">
                      <span className='mdi mdi-account-circle text-2xl px-2 relative top-[5px]'></span>{emp.emp_name}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2">
                        <select 
                          className="form-control bg-gray-800 text-white px-4 py-2 rounded w-full border-gray-100"
                          value={selectedReallocation[emp.emp_id] || ''}
                          onChange={(e) =>
                            handleReallocateChange(emp.emp_id, e.target.value,emp.allocation_id)
                          }
                        >
                          <option value="">--- Select Team Lead ---</option>
                          {teamLeads.map((lead) => (
                            <option key={lead.tl_id} value={lead.tl_id}>
                              {lead.tl_name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                          onClick={() => handleReallocateSubmit(emp.emp_id)}
                        >
                          Re-allocate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {employeesToShow.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-gray-400">
                      No employees found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ToastContainer />
      </div>
    </div>
  );
}

export default HeadViewAllocatedList;
