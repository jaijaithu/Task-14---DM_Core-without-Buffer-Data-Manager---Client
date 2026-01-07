import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import axios from "axios";
import config from "../../utils/config";
import { FiCheckCircle } from "react-icons/fi";
import { MdCancel } from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import { MdClose } from "react-icons/md";
import { MdCalendarToday, MdEventAvailable } from "react-icons/md";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { toast } from "react-toastify";
import {  MdRefresh, MdCheck } from "react-icons/md";

import 'bootstrap/dist/js/bootstrap.bundle.min.js'; 
import '@mdi/font/css/materialdesignicons.min.css';


function Head_actiontaken() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchemployees = async () => {
          try {
            const response = await axios.get(`${config.baseurl}list_employee/`);
            setEmployees(response.data.data || []); 
            console.log("Employees set:", response.data.data);
          } catch (error) {
            console.error('Failed to fetch employees:', error);
            setError('Failed to fetch employees. Please try again later.');
          } finally {
            setLoading(false);
          }
        };

    fetchemployees();
      }, []);

      

    const [actions, setActions] = useState([]);
    const [formData, setFormData] = useState({
      employee: '',
      act_head: '',
      act_reason: '',
      act_content: '',
      action_date: '',
      status: 'pending',
    });

      const fetchActions = async () => {
        try {
          const response = await axios.get(`${config.baseurl}head_action_taken/`);
          setActions(response.data.data);
        } catch (err) {
          console.error("Failed to fetch actions:", err);
          setError("Error loading actions");
        }
      };
        
      useEffect(() => {
        fetchActions();
      }, []);




      const [isOpen, setIsOpen] = useState(false);
      const openModal = () => setIsOpen(true);
      const closeModal = () => setIsOpen(false);

      const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
      };
      
      // Submit form
      const handleSubmit = async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem('user_id');
        if (!userId) {
          alert('User ID not found in localStorage');
          return;
        }
      
        const submissionData = {
          ...formData,
          user_id: userId,
        };
      
        try {
          const response = await axios.post(`${config.baseurl}head_action_taken/`, submissionData); 
          toast.success('Action record created successfully', {
            position: 'top-right',
            autoClose: 3000,
          });
          setIsOpen(false);
      
          setFormData({
            employee: '',
            act_head: '',
            act_reason: '',
            act_content: '',
            action_date: '',
            status: 'pending',
          });

          fetchActions();  // If you want to immediately refresh
      
        } catch (err) {
          console.error('Submission error:', err);
          toast.error('Failed to submit action.', {
            position: 'top-right',
            autoClose: 3000,
          });
        }
      };

      


      const [isEditOpen, setIsEditOpen] = useState(false);
      const closeEditModal = () => setIsEditOpen(false);
      const [editData, setEditData] = useState(null);
      const [editFormData, setEditFormData] = useState({
        employee: '',
        act_head: '',
        act_reason: '',
        act_content: '',
        action_date: '',
        status: 'pending',
      });


      const openEditModal = (action) => {
        setEditData(action);  // Store full action object
        setEditFormData({
          employee: action.employee,
          act_head: action.act_head,
          act_reason: action.act_reason,
          act_content: action.act_content,
          action_date: action.action_date,
          status: action.status,
        });
        setIsEditOpen(true);
      };
      

      const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData((prev) => ({ ...prev, [name]: value }));
      };


      const handleEditSubmit = async (e) => {
        e.preventDefault();
      
        try {
          const response = await axios.put(`${config.baseurl}head_action_taken/edit/${editData.id}/`, editFormData);
          toast.success('Action updated successfully');
          setIsEditOpen(false);
          
          fetchActions();  // If you want to immediately refresh
          
        } catch (err) {
          console.error('Update failed:', err);
          toast.error('Failed to update action');
        }
      };
      
      

    const splitIntoParagraphs = (text, maxLength = 45) => {
      if (!text) return [];
      const result = [];
      for (let i = 0; i < text.length; i += maxLength) {
        result.push(text.slice(i, i + maxLength));
      }
      return result;
    };
    


  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Head_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Head_topbar />
          <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3 items-center">
              <h5 className="text-white text-lg font-semibold">Actions Taken </h5>
              <div className="col-span-2 flex justify-end space-x-2">
  
              </div>

              <div className="flex justify-end">
              <div className="col-sm-6 col-lg-5 col-md-4 col-xl-2 d-flex justify-content-end grid-margin">
                <button
                    className="btn border border-red-500 text-red-500 rounded-md flex px-3 py-1"
                    onClick={openModal}
                >
                    <i className="mdi mdi-bookmark-check btn-icon-prepend"></i>
                    <span className="small">Take Action</span>
                </button>
                </div>
              </div>
            </div>


            <div className="overflow-x-auto text-xs">
              <table className="w-full min-w-max">
                <thead>
                  <tr className=" text-white">
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Date
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Reason for action
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Action Taken
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {actions.length > 0 ? (
                    actions.map((action, index) => (
                      <tr
                        key={action.id}
                        className="text-gray-300 text-center"
                      >
                        <td className="py-2 px-2">
                          <button 
                            onClick={() => openEditModal(action)} 
                            className="text-decoration-none "
                          >
                            <span className="mdi mdi-pencil mdi-18px text-sky-400"></span> {action.action_date}
                          </button>
                        </td>
                        <td className="py-2 px-2">{action.act_head} ({action.employee_name})
                        <div className="mt-2">
                        {splitIntoParagraphs(action.act_reason).map((para, index) => (
                              <p key={index}>{para}</p>
                            ))}
                        </div>
                        </td>
                        <td className="py-2 px-2"><div>
                          <h6 className="mt-2 text-offwhite">
                            Taken by
                            <span className="h6"> {action.from_name}</span> on ({action.action_date || ' '})
                          </h6>
                          
                          <div className="mt-2">
                            {splitIntoParagraphs(action.act_content).map((para, index) => (
                              <p key={index}>{para}</p>
                            ))}
                          </div>
                        </div></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="3"
                        className="py-2 px-4 text-center text-gray-400"
                      >
                        No Actions Taken
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      
    {/* Modal */}
    {isOpen && (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-[#191c24] text-white rounded-lg shadow-xl w-full max-w-3xl mx-4 overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-700">
          <h4 className="text-lg font-semibold">Action Taken Form</h4>
          <MdClose
            className="text-red-500 cursor-pointer"
            size={24}
            onClick={closeModal}
          />
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Select Employee *</label>
              <select
                required
                name="employee"
                value={formData.employee}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none"
              >
                <option value="">-- Select --</option>
                {employees && employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.emp_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Date *</label>
              <input
                type="date"
                required
                name="action_date" 
                value={formData.action_date}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1">Reason Title *</label>
            <input
              type="text"
              name="act_head"              
              required
              value={formData.act_head}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
              placeholder="Reason title"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Reason for Action *</label>
            <textarea
              required
              name="act_reason" 
              value={formData.act_reason}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
              placeholder="Enter reason..."
            />
          </div>

          <div>
            <label className="block text-sm mb-1">What Action Taken *</label>
            <textarea
              required
              name="act_content" 
              value={formData.act_content}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
              placeholder="Describe action taken..."
            />
          </div>

          <div className="flex justify-center gap-3 mt-4">
            <button type="reset" className="btn border border-gray-500 text-gray-300 hover:bg-gray-700 px-4 py-2 rounded">
              <span className="mdi mdi-refresh"></span> Clear
            </button>
            <button type="submit" className="btn border border-green-500 text-green-400 hover:bg-green-600 hover:text-white px-4 py-2 rounded">
              <span className="mdi mdi-check"></span> Register
            </button>
            <button type="button" onClick={closeModal} className="btn border border-red-500 text-red-400 hover:bg-red-600 hover:text-white px-4 py-2 rounded">
              <span className="mdi mdi-close"></span> Close
            </button>
          </div>
        </form>
      </div>
    </div>
    )}

    {/*Edit Modal */}
    {isEditOpen && (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-[#191c24] text-white rounded-lg shadow-xl w-full max-w-3xl mx-4 overflow-hidden">
          <div className="flex justify-between items-center px-5 py-4 border-b border-gray-700">
            <h4 className="text-lg font-semibold">Edit Action Taken Form</h4>
            <MdClose
              className="text-red-500 cursor-pointer"
              size={24}
              onClick={closeEditModal}
            />
          </div>

          <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Select Employee *</label>
                <select
                  required
                  name="employee"
                  value={editFormData.employee}
                  onChange={handleEditChange}
                  className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none"
                >
                  <option value="">-- Select --</option>
                  {employees && employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.emp_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">Date *</label>
                <input
                  type="date"
                  required
                  name="action_date" 
                  value={editFormData.action_date}
                  onChange={handleEditChange}
                  className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-1">Reason Title *</label>
              <input
                type="text"
                name="act_head"              
                required
                value={editFormData.act_head}
                onChange={handleEditChange}
                className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
                placeholder="Reason title"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Reason for Action *</label>
              <textarea
                required
                name="act_reason" 
                value={editFormData.act_reason}
                onChange={handleEditChange}
                className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
                placeholder="Enter reason..."
              />
            </div>

            <div>
              <label className="block text-sm mb-1">What Action Taken *</label>
              <textarea
                required
                name="act_content" 
                value={editFormData.act_content}
                onChange={handleEditChange}
                className="w-full px-3 py-2 bg-gray-800 text-white border border-gray-600 rounded"
                placeholder="Describe action taken..."
              />
            </div>

            <div className="flex justify-center gap-3 mt-4">
              <button type="submit" className="btn border border-green-500 text-green-400 hover:bg-green-600 hover:text-white px-4 py-2 rounded">
                <span className="mdi mdi-check"></span> Update
              </button>
              <button type="button" onClick={closeEditModal} className="btn border border-red-500 text-red-400 hover:bg-red-600 hover:text-white px-4 py-2 rounded">
                <span className="mdi mdi-close"></span> Close
              </button>
            </div>
          </form>
        </div>
      </div>
      )}


    </>
  );
}

export default Head_actiontaken;
