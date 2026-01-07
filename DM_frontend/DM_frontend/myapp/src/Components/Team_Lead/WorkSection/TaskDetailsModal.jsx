import React from 'react';
import { IoClose } from 'react-icons/io5';
import { Link } from 'react-router-dom';

export default function TaskDetailsModal({ isOpen, onClose, task }) {
  if (!isOpen || !task) return null;

  const platforms = JSON.parse(task.social_media_platforms || '[]');
  const target = task.target || 0;
  const achieved = task.target_achieved || 0;
  const fileUrl = task.file;

  const categoryNames = task.lead_categories || []

  return (
    <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
      <div className='bg-[#191c24] rounded-xl w-full max-w-2xl p-6 relative mt-10 shadow-xl'>
        <div className='flex justify-between items-center'>
          <h2 className='text-xl font-bold text-white'>Task Details</h2>
          <button onClick={onClose}>
            <IoClose size={24} className='text-red-500 hover:text-red-600' />
          </button>
        </div>

        <div className='space-y-4 text-sm text-white mt-6'>
          {/* Client and Task Names */}
          <div>
            <label className='block mb-1 font-semibold'>Client Name</label>
            <input type='text' readOnly value={task.client_name || ''}
                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
          </div>
          <div>
            <label className='block mb-1 font-bold'>Task Name</label>
            <input type="text" readOnly value={task.client_task_name || ''}
                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none' />
          </div>
          {/* Lead Category Names */}
          {categoryNames.length > 0 && (
            <div>
              <label className='block mb-1 font-bold'>Lead Category Name(s)</label>
              <ul className='list-disc list-inside text-white'>
                {categoryNames.map((cat, index) => (
                  <li key={cat.id}>{cat.name}</li>
                ))}
              </ul>
            </div>
          )}
          {/* Dates */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
                <label className='block mb-1 font-bold'>Allocated Date</label>
                <input type="date" readOnly value={task.allocate_date || 'N/A'}
                    className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
            </div>
            <div>
                <label className='block mb-1 font-bold'>Accepted Date</label>
                <input type="date" readOnly value={task.accept_date || 'N/A'}
                    className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
                <label className='block mb-1 font-bold'>Target</label>
                <input type="text" readOnly value={target}
                    className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
            </div>
            <div>
                <label className='block mb-1 font-bold'>Target Achieved</label>
                <input type="text" readOnly value={achieved}
                    className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className='block mb-1 font-bold'>Description</label>
            <textarea readOnly value={task.description}
                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
          </div>

          {/* File download */}
          {fileUrl && (
            <div>
              <Link
                href={fileUrl}
                download
                className='text-blue-400 underline hover:text-blue-600'
              >
                Download Attached File
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
