import React, { useEffect, useState } from 'react';
import axios from 'axios';
import config from '../../../utils/config';
import Admin_sidebar from "../Admin_sidebar";
import Admin_topbar from "../Admin_topbar";
// import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

function AdminEmployeeComplaints() {
  const [employees, setEmployees] = useState([]);
  const [employeesLeaves, setEmployeesLeaves] = useState([]);
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(`${config.baseurl}admin-employees/${userId}/`);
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

      const response = await fetch(`${config.baseurl}fetch_employee_complaints_under_admin_section/${userId}`, {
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
            { label: 'Complaints', path: '/head_employee_complaints' },
          ]}
        /> */}

        <div className="p-4">
          <div style={{ backgroundColor: "#191c24" }} className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">Complaints</h2>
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
                        {emp.emp_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">From Date</label>
                  <input
                    type="date"
                    name="fDate"
                    className="w-full bg-gray-800 text-white rounded px-3 py-2 text-sm"
                    onChange={handleChange}
                    value={formData.fDate}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">To Date</label>
                  <input
                    type="date"
                    name="toDate"
                    className="w-full bg-gray-800 text-white rounded px-3 py-2 text-sm"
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
              <div className="overflow-x-auto max-w-full mt-6">
                <table className="min-w-full table-auto divide-y divide-gray-700">
                  <thead className="text-base text-gray-300">
                    <tr>
                      <th className="px-4 py-2 text-left">No</th>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Complaints</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {employeesLeaves.map((leave, index) => (
                      <tr key={leave.id || index}>
                        <td className="px-4 py-2 text-sm">{index + 1}</td>
                        <td className="px-4 py-2 text-sm">
                            {formatDate(leave.date)}
                        </td>
                        <td className="px-4 py-2 ">
                          <div className="text-base font-semibold">{leave.complaint}</div>
                          <p className="text-sm">{leave.content}</p>
                        </td>
                        <td className="px-4 py-2 text-sm">
                          {leave.status === 'pending' ? (
                            <>
                              <span className="border border-yellow-400 text-yellow-400 text-sm px-2 py-1 rounded cursor-pointer hover:bg-yellow-500 hover:text-black">
                                Pending
                              </span>
                              <p className="mt-1">Action will take as soon as possible</p>
                            </>
                          ) : leave.status === 'resolved' ? (
                            <>
                              <span className="border border-green-700 text-green-700 text-sm px-2 py-1 rounded cursor-pointer hover:bg-green-700 hover:text-white">
                                Resolved
                              </span>
                              <p className="mt-1">{leave.action}</p>
                            </>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex justify-center mt-6">No Complaints Found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminEmployeeComplaints;
