import React, { useState, useEffect, useMemo } from 'react';
import { IoClose } from 'react-icons/io5';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import axios from 'axios';

export default function EmployeeAssignModel({ isOpen, onClose, item, onAssignSuccess}) {
  const userId = localStorage.getItem("user_id");

  const socialPlatform = useMemo(() => {
    try {
      return JSON.parse(item?.social_media_platforms || '[]');
    } catch {
      return [];
    }
  }, [item?.social_media_platforms]);

  const [formData, setFormData] = useState({
    selectedTaskId: '',
    selectedEmployee: '',
    startDate: '',
    dueDate: '',
    taskTarget: 0,
    description: '',
    file: null,
    lead_categories: '',
    socialMediaTarget: {}
  });

  useEffect(() => {
    const initialTargets = socialPlatform.reduce((acc, platform) => {
      acc[platform] = item?.[`${platform.toLowerCase()}_target`] ?? 0;
      return acc;
    }, {});
    setFormData(prev => ({
      ...prev,
      selectedTaskId: '',
      selectedEmployee: '',
      startDate: '',
      dueDate: '',
      taskTarget: 0,
      description: '',
      file: null,
      lead_categories: '',
      socialMediaTarget: initialTargets
    }));
  }, [item, socialPlatform]);

  if (!isOpen || !item) return null;

  const clientTasks = item?.client_task ?? [];
  const leadCategories = item?.lead_categories ?? [];
  const employees = item?.allocated_employees?.map((emp) => ({
    id: emp.employee,
    name: emp.employee_name
  })) ?? [];

  const selectedTask = clientTasks.find(task => task.id === parseInt(formData.selectedTaskId));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate dates
    if (!formData.startDate) {
      toast.error("Please select a start date.");
      return;
    }
    if (!formData.dueDate) {
      toast.error("Please select a due date.");
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.dueDate)) {
      toast.error("Start date cannot be after due date.");
      return;
    }

    const toastId = toast.loading("Assigning task...");
    try {
      const data = new FormData();
      data.append("workAsgnId", item.id);
      data.append("start_date", formData.startDate);
      data.append("end_date", formData.dueDate);
      data.append("wad_total_target", formData.taskTarget);
      data.append("description", formData.description);
      if (formData.file) data.append("file", formData.file);
      data.append("select_employees", JSON.stringify([formData.selectedEmployee]));
      data.append("clientTaskRegId", JSON.stringify([formData.selectedTaskId]));
      data.append("tasks", selectedTask?.task_name || "");
      data.append("social_media_targets", JSON.stringify(
        Object.entries(formData.socialMediaTarget).map(([platform, target]) => ({
          platform_name: platform,
          target
        }))
      ));
      if (selectedTask?.task_name?.toLowerCase() === "lead collection") {
        data.append("lead_categories", formData.lead_categories);
      }

      await axios.post(`${config.baseurl}work_assign_to_executive/${userId}`, data);
      toast.update(toastId, { render: "Task assigned!", type: "success", isLoading: false, autoClose: 3000 });
      onAssignSuccess(item.id);
      onClose();
    } catch (err) {
      console.error(err);
      toast.update(toastId, { render: "Failed to assign", type: "error", isLoading: false, autoClose: 3000 });
    }
  };

  return (
    <div className='fixed inset-0 bg-black/60 flex justify-center items-start p-4 overflow-y-auto'>
      <form onSubmit={handleSubmit} className='bg-[#191c24] rounded-xl max-w-2xl w-full p-6 mt-10 text-white'>
        <div className='flex justify-between items-center mb-2'>
          <h2 className='text-xl font-bold'>Assign Task</h2>
          <IoClose size={24} onClick={onClose} className='cursor-pointer text-red-500' />
        </div>

        <label className='block font-semibold'>Task</label>
        <select
          value={formData.selectedTaskId}
          onChange={(e) => setFormData(prev => ({ ...prev, selectedTaskId: e.target.value }))}
          className='w-full bg-[#2c2f3a] mt-1 p-2 rounded border border-gray-600'>
          <option value="">Select</option>
          {clientTasks.map(task => <option key={task.id} value={task.id}>{task.task_name}</option>)}
        </select>

        {selectedTask?.task_name?.toLowerCase() === "lead collection" && (
          <>
            <label className='block font-semibold mt-2'>Lead Category</label>
            <select
              value={formData.lead_categories}
              onChange={(e) => setFormData(prev => ({ ...prev, lead_categories: e.target.value }))}
              className='w-full bg-[#2c2f3a] mt-1 p-2 rounded border border-gray-600'>
              <option value="">Select</option>
              {leadCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.lead_category_name}</option>)}
            </select>
          </>
        )}

        <div>
          <label className='block font-semibold mt-2'>Select Employee</label>
          <select
            value={formData.selectedEmployee}
            onChange={(e) => setFormData(prev => ({ ...prev, selectedEmployee: parseInt(e.target.value) }))}
            className='w-full bg-[#2c2f3a] mt-1 p-2 rounded border border-gray-600'
          >
            <option value="">Select</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
          </select>
        </div>
        
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label className='font-semibold'>Start Date</label>
            <input type='date' className='w-full p-2 rounded bg-[#2c2f3a] border border-gray-600 mt-1'
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))} />
          </div>
          <div>
            <label className='font-semibold'>Due Date</label>
            <input type='date' className='w-full p-2 rounded bg-[#2c2f3a] border border-gray-600 mt-1'
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} />
          </div>
        </div>

        <div>
          <label className='font-semibold'>Assigned Social Media Platforms & Targets</label>
          <div className='mt-1 bg-[#2c2f3a] border border-gray-600 rounded p-2 space-y-2'>
            {socialPlatform.map((platform, idx) => (
              <div key={idx}>
                <label className='block text-sm font-medium mb-1'>{platform} Target</label>
                <input type='number'
                  value={formData.socialMediaTarget[platform] ?? 0}
                  className='w-full p-2 rounded bg-[#1f2128] border border-gray-500'
                  onChange={(e) =>
                    setFormData(prev => ({
                      ...prev,
                      socialMediaTarget: {
                        ...prev.socialMediaTarget,
                        [platform]: parseInt(e.target.value) || 0
                      }
                    }))
                  } />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className='font-semibold'>Task Target</label>
          <input type='number' className='w-full p-2 rounded bg-[#2c2f3a] border border-gray-600 mt-1'
            value={formData.taskTarget}
            onChange={(e) => setFormData(prev => ({ ...prev, taskTarget: e.target.value }))} />
        </div>

        <div>
          <label className='font-semibold'>Description</label>
          <textarea rows={3} className='w-full p-2 rounded bg-[#2c2f3a] border border-gray-600 mt-1 resize-none'
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}></textarea>
        </div>

        <div>
          <label className='font-semibold'>File Upload</label>
          <input type='file' className='w-full text-white mt-1'
            onChange={(e) => setFormData(prev => ({ ...prev, file: e.target.files[0] }))} />
          {formData.file && <p className='text-xs mt-1 text-gray-400'>Selected: {formData.file.name}</p>}
        </div>

        <button type='submit' className='bg-green-600 hover:bg-green-700 mt-4 px-4 py-2 rounded'>Assign Task</button>
      </form>
    </div>
  );
}
