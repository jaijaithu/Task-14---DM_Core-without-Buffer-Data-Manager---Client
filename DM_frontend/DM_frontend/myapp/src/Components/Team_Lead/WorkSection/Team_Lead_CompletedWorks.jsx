import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import Team_lead_sidebar from '../Team_lead_sidebar'
import Team_lead_topbar from '../Team_lead_topbar'
import Breadcrumb from '../Schedule/Common/BreadCrumb'
import { FaTimes } from 'react-icons/fa'

export default function Team_Lead_CompletedWorks() {
    const [search, setSearch] = useState('')
    const [workCompleted, setWorkCompleted] = useState([])
    const [selectedTasks, setSelectedTasks] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const userId = localStorage.getItem("user_id")

    useEffect(() => {
        const fetchWorkCompleted = async() => {
            try {
                const response = await axios.get(`${config.baseurl}list_TL_task_assigned/${userId}`)
                
                console.log('work completed reponse',response.data)
                if(response.data.status === 200){
                    const completedTasks = response.data.data.filter(item => item.status === 2)
                    setWorkCompleted(completedTasks)
                }else{
                    toast.error('Failed to fetch data')
                }
            }catch(error){
                toast.error('Failed to fetch completed work')
            }
        }
        fetchWorkCompleted()
    },[])

    useEffect(() => {
        console.log('Completed Work', workCompleted)
    },[workCompleted])

    const filteredTasks = workCompleted.filter(item => 
        item.client_name?.toLowerCase().includes(search.toLowerCase()) ||
        item.client_task_name?.toLowerCase().includes(search.toLowerCase()) ||
        (item.start_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
        (item.due_date ?? '').toString().toLowerCase().includes(search.toLowerCase()) ||
        (item.progress ?? '').toString().toLowerCase().includes(search.toLowerCase())

    )
    console.log('filtered task', filteredTasks)

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-gray-800'>
            <Team_lead_sidebar/>
        </div>
        <div className='md:ml-52 w-full flex flex-col bg-black min-h-screen'>
            <Team_lead_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Work Section', path: '/team_lead_worksection'},
                    {label: 'Completed Works', path: '/tlcompleted_works'},
                ]}
            />

            <div className='p-4 sm:p-6'>
                <div className='rounded-lg p-6 bg-[#191c24]'>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className='text-xl font-semibold text-white'>
                            Completed Works
                        </h2>

                    </div>
                    <div className="flex w-full mb-6">
                    <input
                        type="text"
                        placeholder="Search here..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full px-4 py-2 text-white rounded-md bg-gray-800"
                    />
                    {search && (
                        <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer"
                        >
                        </button>
                    )}
                    </div>
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm justify-between items-center'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700 text-center'>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Client Name
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Task
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Start Date
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Due Date
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Target
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Achieved Target
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>
                                        Progress
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTasks.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className='text-center text-gray-400 py-4'>
                                            No Completed Work Found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTasks.map((items) => (
                                        <tr key={items.id} className='text-gray-400 border-b border-gray-700 justify-between items-center text-center'>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.client_name}</td>
                                            <td className='py-2 px-3 whitespace-nowrap cursor-pointer hover:text-blue-500'
                                                onClick={() => {
                                                    setSelectedTasks(items)
                                                    setIsModalOpen(true)
                                                }}>
                                                    <div className='flex flex-col'>
                                                        <span className='font-medium'>{items.client_task_name}</span>
                                                        {items.client_task_name === 'Lead Collection' && items.lead_categories?.length > 0 && (
                                                            <span className='text-xs mt-1 ml-4 list-disc'>
                                                                {items.lead_categories.join(', ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.start_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.due_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.target}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.target_achieved}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                            <div className='relative w-full bg-gray-200 h-4 rounded overflow-hidden'>
                                                {/* Progress bar */}
                                                <div
                                                className={`absolute top-0 left-0 h-4 transition-all duration-300 ${
                                                    items.progress > 80
                                                    ? 'bg-green-500'
                                                    : items.progress > 10
                                                    ? 'bg-yellow-500'
                                                    : 'bg-red-500'
                                                }`}
                                                style={{ width: `${items.progress}%` }}
                                                />

                                                {/* Centered text */}
                                                <span className='absolute inset-0 flex items-center justify-center text-xs font-bold text-black'>
                                                {`${items.progress}%`}
                                                </span>
                                            </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        {/* Task Details Model */}
        {isModalOpen && selectedTasks && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
                <div className='bg-[#191c24] rounded-xl w-full max-w-6xl p-6 relative mt-10'>
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-xl font-bold text-white'>Completed Task Details</h2>
                        <button onClick={() => setIsModalOpen(false)} className='text-red-500 hover:text-red-600 text-2xl'>
                            <FaTimes/>
                        </button>
                    </div>
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm text-center'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700'>
                                    <th className='px-3 py-2 whitespace-nowrap'>Assigned To</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Start Date</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Due Date</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Target</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Achieved Target</th>
                                    <th className='px-3 py-2 whitespace-nowrap'>Progress</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className='border-b border-gray-700 text-white'>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                        <div className='flex items-center gap-2 justify-center text-center'>
                                            <img src={selectedTasks.client_image
                                                ? `${config.baseurl}${selectedTasks.client_image}`
                                                : "../src/assets/user.png"} 
                                                alt={selectedTasks.client_image}
                                                className='w-4 h-4 rounded-full object-cover'
                                            />
                                            <span className='truncate'>{selectedTasks.client_name}</span>
                                        </div>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{selectedTasks.start_date}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{selectedTasks.due_date}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{selectedTasks.target}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>{selectedTasks.target_achieved}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                        <div className='w-full bg-gray-700 rounded-full h-3 overflow-hidden'>
                                            <div
                                                className={`h-full rounded-full ${
                                                    selectedTasks.progress <= 10 ? 'bg-red-500'
                                                    : selectedTasks.progress <= 80 ? 'bg-yellow-500'
                                                    : 'bg-green-500'
                                                }`}
                                                style={{width: `${selectedTasks.progress}%`}}
                                            />
                                        </div>
                                        <span className='text-xs text-gray-300 mt-1 inline-block'>{selectedTasks.progress}%</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}
    </div>
  )
}
