import React from 'react'
import { IoClose } from 'react-icons/io5'

export default function WasteDetailsModal({ isOpen, onClose, task, taskData }) {
    if (!isOpen || !task) return null;
    console.log('task',task)

    return (
        <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
            <div className='bg-[#191c24] rounded-xl w-full max-w-2xl p-6 relative mt-10 shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-bold text-white'>Waste Details</h2>
                    <button onClick={onClose}>
                        <IoClose size={24} className='text-red-500 hover:text-red-600'/>
                    </button>
                </div>

                <div className='space-y-4 text-sm text-white mt-6'>
                    <div>
                        <label className='block mb-1 font-semibold'>Telecaller Name</label>
                        <input type="text" readOnly value={task.assignment?.telecaller_name || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>
                    <div>
                        <label className='block mb-1 font-semibold'>Waste Marked Date</label>
                        <input type="text" readOnly value={task.waste_marked_date || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>
                    <div>
                        <label className='block mb-1 font-semibold'>Waste Reason</label>
                        <input type="text" readOnly value={task.reason || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>
                </div>
            </div>
        </div>
    )
}

