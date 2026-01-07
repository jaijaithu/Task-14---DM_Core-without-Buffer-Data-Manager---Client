import React, { useState } from 'react'
import { IoClose } from 'react-icons/io5'

export default function WasteBasic({ isOpen, onClose, task, taskData, handleMarkWaste }) {
    const [headReason, setHeadReason] = useState('') // input for reason

    if (!isOpen || !task) return null

    console.log('task', task)

    const handleConfirmWaste = () => {
        if (!headReason.trim()) return alert('Please enter a reason')
        handleMarkWaste(headReason)
    }

    return (
        <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
            <div className='bg-[#191c24] rounded-xl w-full max-w-2xl p-6 relative mt-10 shadow-xl'>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-bold text-white'>Waste Details</h2>
                    <button onClick={onClose}>
                        <IoClose size={24} className='text-red-500 hover:text-red-600' />
                    </button>
                </div>

                <div className='space-y-4 text-sm text-white mt-6'>
                    <div>
                        <label className='block mb-1 font-semibold'>Client Name</label>
                        <input type="text" readOnly value={task.assignment?.databank?.lead?.client_name || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Task Name</label>
                        <input type="text" readOnly value={task.assignment?.databank?.lead?.task_assign || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Category Name</label>
                        <input type="text" readOnly value={task.assignment?.databank?.lead?.lead_category_name || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Collected By</label>
                        <input type="text" readOnly value={task.assignment?.databank?.lead?.collected_by_name || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Telecaller Name</label>
                        <input type="text" readOnly value={task.assignment?.telecaller_name || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Waste Marked Date</label>
                        <input type="text" readOnly value={task.waste_marked_date || ''} className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700"/>
                    </div>

                    <div>
                        <label className='block mb-1 font-semibold'>Reason for Waste</label>
                        <input
                            type="text"
                            placeholder="Enter reason"
                            value={headReason}
                            onChange={(e) => setHeadReason(e.target.value)}
                            className="w-full px-2 py-1 rounded bg-gray-800 border border-gray-700 text-white"
                        />
                    </div>

                    <div className='flex justify-end mt-4 gap-3'>
                        <button
                            onClick={onClose}
                            className='px-4 py-2 bg-gray-600 rounded text-white hover:bg-gray-700'
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmWaste}
                            className='px-4 py-2 bg-red-500 rounded text-white hover:bg-red-600'
                        >
                            Mark as Waste
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
