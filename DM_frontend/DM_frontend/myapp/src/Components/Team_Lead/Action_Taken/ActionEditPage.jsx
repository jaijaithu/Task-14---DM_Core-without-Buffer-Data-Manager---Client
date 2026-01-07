import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Team_lead_sidebar from '../Team_lead_sidebar';
import Team_lead_topbar from '../Team_lead_topbar';
import Breadcrumb from '../Schedule/Common/BreadCrumb';
import config from '../../../utils/config';

const ActionEditPage = () => {
  const { id, userId } = useParams();
  const navigate = useNavigate();
  const [actionData, setActionData] = useState({
    action_date: '',
    employee: '',
    act_reason: '',
    act_head: '',
    act_content: '',
    user_id: userId,
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch action details
    const fetchActionDetails = async () => {
      try {
        const response = await axios.get(`${config.baseurl}get_action_details_tl/${id}/`);
        const data = response.data;

        // Format the date from yy/mm/dd to dd/mm/yy
        // const formattedDate = data.action_date.split('-').reverse().join('-');
        
        setActionData({
          action_date: data.action_date,
          employee: data.employee,
          act_reason: data.act_reason,
          act_head: data.act_head,
          act_content: data.act_content,
        });
      } catch (error) {
        console.error('Error fetching action details:', error);
      } finally {
        setLoading(false);
      }
    };

    // Fetch employee list
    const fetchEmployees = async () => {
        try {
          const response = await axios.get(`${config.baseurl}employees-under-tl/${userId}/`);
          setEmployees(response.data.employees || []);
        } catch (error) {
          console.error('Error fetching employees:', error);
        }
      };
      fetchActionDetails();
      fetchEmployees();
    }, [userId]);

  const handleChange = (e) => {
    setActionData({ ...actionData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = { ...actionData, user_id: userId };
      await axios.put(`${config.baseurl}update_action_by_tl/${id}/`, updatedData);
      navigate('/tl_action_taken'); // redirect after update
    } catch (error) {
      console.error('Error updating action:', error);
      alert('Failed to update action.');
    }
  };

  if (loading) {
    return <p className="text-white p-8">Loading...</p>;
  }

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>

      {/* Main content */}
      <div className="md:ml-52 w-full flex flex-col bg-black text-white min-h-screen">
        <Team_lead_topbar />

        {/* Breadcrumb */}
        <Breadcrumb 
          items={[
            { label: 'Dashboard', path: '/team_lead_dashboard' },
            { label: 'Action Taken', path: '/tl_action_taken' },
            { label: 'Edit Action', path: '#' },
          ]}
        />

        {/* Form Content */}
        <div className="p-8">
        <div style={{ backgroundColor: "#191c24" }} className="card bg-gray-800 p-4 rounded-md shadow">
            <h2 className="text-2xl font-bold mb-6">Edit Action</h2>
            <form onSubmit={handleSubmit}>

              {/* Employee and Date in one line */}
              <div className="mb-4 flex space-x-4">
                <div className="w-1/2">
                  <label className="block mb-2">Select Employee</label>
                  <select
                    name="employee"
                    value={actionData.employee}
                    onChange={handleChange}
                    className="w-full px-2 py-2 rounded bg-gray-800 border border-gray-600"
                  >
                    {/* <option value="">Select Employee</option> */}
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-1/2">
                  <label className="block mb-2">Date</label>
                  <input
                    type="date"
                    name="action_date"
                    value={actionData.action_date}
                    onChange={handleChange}
                    className="w-full px-2 py-2 rounded bg-gray-800 border border-gray-600"
                    required
                  />
                </div>
              </div>

              {/* Action Head */}
              <div className="mb-4">
                <label className="block mb-2">Action Head</label>
                <input
                  type="text"
                  name="act_head"
                  value={actionData.act_head}
                  onChange={handleChange}
                  className="w-full px-2 py-2 rounded bg-gray-800 border border-gray-600"
                />
              </div>

              {/* Action Reason */}
              <div className="mb-4">
                <label className="block mb-2">Reason for Action</label>
                <textarea
                  name="act_reason"
                  value={actionData.act_reason}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-2 py-2 rounded bg-gray-800 border border-gray-600"
                />
              </div>

              {/* Action Taken */}
              <div className="mb-6">
                <label className="block mb-2">Action Taken</label>
                <textarea
                  name="act_content"
                  value={actionData.act_content}
                  onChange={handleChange}
                  rows="5"
                  className="w-full px-2 py-2 rounded bg-gray-800 border border-gray-600"
                />
              </div>

              {/* Centering the Update Action Button */}
              <div className="flex justify-center">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center"
                >
                  Update Action
                  <span className="mdi mdi-pencil mdi-18px text-primary mr-2"></span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionEditPage;
