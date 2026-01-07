import React from 'react';
import { IoClose } from 'react-icons/io5';

export default function WorkAllocationTaskDetails({ isOpen, onClose, item }) {
  if (!isOpen || !item) return null;

  const task = item.client_task || [];
  console.log('task',task)
  const leadCategories = item.lead_categories || [];
  const platform = item.social_media_platforms 
    ? JSON.parse(item.social_media_platforms)
        .map(name => {
          const target = 
            name === "Instagram" ? item.instagram_target || 0 :
            name === "Facebook"  ? item.facebook_target  || 0 :
            name === "Twitter"   ? item.twitter_target   || 0 :
            0;
          return { name, target };
        })
        .filter(p => p.target > 0)
    : [];

  return (
    <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-start p-4 overflow-y-auto'>
      <div className='bg-[#191c24] rounded-xl w-full max-w-2xl p-6 relative mb-10'>
        
        {/* Modal Header */}
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-bold text-white'>Task Details</h2>
          <button onClick={onClose}>
            <IoClose size={24} className='text-red-500 hover:text-red-600 cursor-pointer' />
          </button>
        </div>

        <div className='space-y-4 text-sm text-white'>

          {/* 1. Client Name */}
          <div>
            <label className='block mb-1 font-semibold'>Client Name:</label>
            <input
              type='text'
              readOnly
              value={item.client_name || ''}
              className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
            />
          </div>

          {/* 2. Task Name(s) and Lead Collection Details */}
          {task.map((task, index) => (
            <div key={index} className="space-y-4 border-t border-gray-600 pt-4">
              
              {/* Task Name */}
              <div>
                  <label className='block mb-1 font-semibold'>Task Name:</label>
                  <p className='bg-[#2c2f3a] px-3 py-2 rounded'>{task.task_name}</p>
              </div>

              {/* Lead Collection Details */}
              {task.task_name === "Lead Collection" && (
                <div className='space-y-4'>
                  {leadCategories?.length > 0 && (
                    <div>
                      <label className='block mb-1 font-semibold'>Lead Categories:</label>
                      <ul className='space-y-3'>
                        {leadCategories.map((cat, idx) => (
                            <li key={idx} className='bg-[#2c2f3a] px-3 py-2 rounded'>
                              {cat.lead_category_name}
                            </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className='block mb-1 font-semibold'>Target:</label>
                <p className='bg-[#2c2f3a] px-3 py-2 rounded'>
                  {item.target || 'Not available'}
                </p>
              </div>

              <div>
                <label className='block mb-2 font-semibold'>Social Media Targets:</label>
                <ul className='space-y-2 bg-[#2c2f3a] px-3 py-2 rounded'>
                  {platform.map((p, idx) => (
                    <li key={idx} className='flex items-center'>
                      {/* Custom square */}
                      <span className="inline-block w-2 h-2 bg-white mr-2 rounded-full"></span>
                      <span className='text-gray-100'>{p.name}: <span className='font-semibold'>{p.target}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}


          {/* 3. Allocated Date */}
          <div>
            <label className='block mb-1 font-semibold'>Allocated Date:</label>
            <p className='bg-[#2c2f3a] px-3 py-2 rounded'>
              {item.assign_date || 'Not available'}
            </p>
          </div>

          {/* 4. Task Description */}
          {item.description && (
            <div>
              <label className='block mb-1 font-semibold'>Description:</label>
              <p className='bg-[#2c2f3a] px-3 py-2 rounded'>
                {item.description}
              </p>
            </div>
          )}

          {/* 5. File Download (at task level) */}
          {item.file ? (
            <div>
              <label className='block mb-1 font-semibold'>File:</label>
              <a
                href={item.file}
                target="_blank"
                rel="noopener noreferrer"
                className='text-blue-400 underline'
              >
                Download Task File
              </a>
            </div>
          ) : (
            <p><strong>File:</strong> Not available</p>
          )}
        </div>
      </div>
    </div>
  );
}
