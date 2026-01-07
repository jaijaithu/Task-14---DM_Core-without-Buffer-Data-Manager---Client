import React, { useEffect, useState } from 'react'
import Executive_sidebar from '../Executive_sidebar'
import Executive_topbar from '../Executive_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaDownload, FaFacebook, FaInstagram, FaSortDown, FaSortUp, FaTimes, FaTwitter } from 'react-icons/fa'

export default function Executive_NewWork() {
    const userId = localStorage.getItem('user_id')
    console.log('userId',userId)
    const [search, setSearch] = useState('')
    const [newWork, setNewWork] = useState([])
    const [executive, setExecutive] = useState('')
    const [ModalOpen,setModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState(null)
    const [acceptingTask, setAcceptingTask] = useState(null)
    const [sortConfig, setSortConfig] = useState({key:null, direction:'asc'})

    const handleSort = (key) =>{
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...newWork].sort((a,b) => {
        if(!sortConfig.key) return 0
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    })

    const filteredData = sortedData
        .filter((items) => 
            !(items.status === 1 && items.accept_status === 1) &&
            items.status !== 2
        )
        .filter((items) =>
            Object.values(items).some((item) =>
                String(item).toLowerCase().includes(search.toLowerCase())
            )
    )

    const handleAccept = async (taskId) => {
        setAcceptingTask(taskId)
        try {
            const res = await axios.post(`${config.baseurl}accept_task/${taskId}/`);
            if (res.status === 200) {
                toast.success('Task accepted successfully');
                // Refresh task list to get updated status
                const updatedTasks = await axios.get(`${config.baseurl}getnewwork/${executive}/`);
                if (updatedTasks.status === 200) {
                    setNewWork(updatedTasks.data.data);
                }
            } else {
                toast.error('Failed to accept task');
            }
        } catch (error) {
            toast.error('An error occurred while accepting the task');
            console.error(error);
        }finally{
            setAcceptingTask(null)
        }
    };

    useEffect(() => {
        const fetchExecutive = async() => {
            try{
                const executiveRes = await axios.get(`${config.baseurl}getexecutiveid/${userId}`)
                console.log('executive response',executiveRes)
                
                if(executiveRes.status === 200 && executiveRes.data.executive_id){
                    setExecutive(executiveRes.data.executive_id)
                }else{
                    toast.error('Executive ID not found')
                }
            }catch(error){
                toast.error('Failed to get executive id')
            }
        }
        fetchExecutive()
    },[userId])

    useEffect(() => {
        if (executive) {   // ✅ only fetch if executive is not null
            const fetchNewWork = async() => {
                try{
                    const res = await axios.get(`${config.baseurl}getnewwork/${executive}/`)
                    console.log('New Work assigned to executives', res.data)

                    if (res.status === 200){
                        setNewWork(res.data.data)
                    }else{
                        toast.error('Failed to fetch Data')
                    }
                }catch(error){
                    toast.error("Failed to fetch the task assigned")
                }
            }

            fetchNewWork()
        }
    }, [executive])

    useEffect(() => {
        console.log('New Work assigned ', newWork)
    },[newWork])

    const handleDownload = async () => {
      if(!selectedTask.file) return;

      try{
        const response = await fetch(`${config.imgurl}/${selectedTask.file}`)
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = selectedTask.file.split('/').pop();
        document.body.appendChild(link);
        link.click()
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }catch(error){
        console.error('File download failed:', error)
      }
    }

  return (
    <div className='flex'>
        {/* Sidebar */}
        <div className='md:w-52 md:fixed h-screen bg-gray-800'>
            <Executive_sidebar/>
        </div>

        {/* Main Content */}
        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Executive_topbar/>
            <Breadcrumb
                items={[
                    // {label: "Dashboard", path: "/executive_dashboard"},
                    {label: "Work Section", path: "/executive_worksection"},
                    {label: "New Work", path: "/executive_new_work"},
                ]}
            />

            <div className='p-4'>
                <div className='rounded-lg p-6 bg-[#191c24]'>
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-xl font-semibold text-white flex gap-2'>
                            Task
                            <span className='text-sm text-red-500'>New*</span>
                        </h2>
                    </div>

                    <div className='flex w-full mb-6'>
                        <input type="text" placeholder='Search...' value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className='w-full px-4 py-2 text-white rounded-md bg-gray-800'
                        />
                        {search && (
                            <button type='button' onClick={() => setSearch('')}
                                className='ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'></button>
                        )} 
                    </div>

                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm text-white'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>No</th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                        onClick={() => handleSort('client_task_name')}>
                                            <div className='flex justify-center items-center gap-1'>
                                                Task Name{""}
                                                {sortConfig.key === "client_task_name" ? (
                                                    sortConfig.direction === "asc" ? (
                                                        <FaSortUp size={15}/>
                                                    ) : (
                                                        <FaSortDown size={15}/>
                                                    )
                                                ) : (
                                                    <FaSortDown size={15}/>
                                                )}
                                            </div>
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                        onClick={() => handleSort('start_date')}>
                                            <div className='flex justify-center items-center gap-1'>
                                                Start Date{""}
                                                {sortConfig.key === "start_date" ? (
                                                    sortConfig.direction === "asc" ? (
                                                        <FaSortUp size={15}/>
                                                    ) : (
                                                        <FaSortDown size={15}/>
                                                    )
                                                ) : (
                                                    <FaSortDown size={15}/>
                                                )}
                                            </div>
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                        onClick={() => handleSort('due_date')}>
                                        <div className='flex justify-center items-center gap-1'>
                                            End Date
                                            {sortConfig.key === 'due_date' ? (
                                            sortConfig.direction === 'asc' ? (
                                                <FaSortUp size={15} />
                                            ) : (
                                                <FaSortDown size={15} />
                                            )
                                            ) : (
                                                <FaSortDown size={15} /> // optional default icon (e.g., FaSort)
                                            )}
                                        </div>
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'
                                        onClick={() => handleSort('allocate_date')}>
                                        <div className='flex justify-center items-center gap-1'>
                                            Allocated Date{""}
                                            {sortConfig.key === "allocate_date" ? (
                                                sortConfig.direction === "asc" ? (
                                                    <FaSortUp size={15}/>
                                                ) : (
                                                    <FaSortDown size={15}/>
                                                )
                                            ) : (
                                                <FaSortDown size={15}/>
                                            )}
                                        </div>
                                    </th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Task Details</th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Action</th>                                    
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className='text-gray-400 py-4 justify-between items-center text-center'>
                                            No task found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((items,index) => (
                                        <tr key={items.id} className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                            <td className='py-2 px-3 whitespace-nowrap'>{index + 1}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <div>
                                                    <div>{items.client_task_name}</div>
                                                    {items.client_task_name === "Lead Collection" && items.lead_categories?.length > 0 && (
                                                        <ul className="list-disc list-inside text-xs text-gray-500">
                                                            {items.lead_categories.map((category, index) => (
                                                            <li key={index}>{category.name}</li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.start_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.due_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.allocate_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <button 
                                                    onClick={() => {setSelectedTask(items); setModalOpen(true)}}
                                                    className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer'>
                                                        View
                                                </button>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                {items.status === 1 && items.accept_status === 1 ? (
                                                    <span className='text-green-500 text-sm font-medium'>Accepted</span>
                                                ) : (
                                                    <button 
                                                        onClick={() => handleAccept(items.id)} 
                                                        disabled={acceptingTask === items.id}
                                                        className={`text-sm items-center px-2 py-1 rounded border border-green-500 text-green-500 hover:bg-green-500 hover:text-white cursor-pointer
                                                            ${acceptingTask === items.id ? 'opacity-50 cursor-not-allowed' : ''}
                                                        `}>
                                                            {acceptingTask === items.id ? 'Accepting...' : 'Accept'}
                                                    </button>  
                                                )}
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

        {ModalOpen && selectedTask && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
                <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto'>
                    {/* Modal Header */}
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-xl font-bold text-white flex items-center gap-2'>Task Details</h2>
                        <button onClick={() => setModalOpen(false)} className='text-red-500 hover:text-red-600 text-2xl'>
                            <FaTimes/>
                        </button>
                    </div>

                    {/* Table */}
                    <div className='space-y-4 text-sm text-white'>
                        <div>
                            <label className='block mb-1 font-semibold'>Allocated By</label>
                            <input type="text" readOnly value={selectedTask.team_lead_name}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
                            />
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Task Name</label>
                            <input type="text" readOnly value={selectedTask.client_task_name}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
                            />
                        </div>
                        {selectedTask.client_task_name === 'Lead Collection' && selectedTask.lead_categories?.length > 0 && (
                            <>
                                <label className='block mb-1 font-semibold'>Lead Category</label>
                                <ul className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'>
                                    {selectedTask.lead_categories.map((category,index) => (
                                        <li key={index}>{category.name}</li>
                                    ))}
                                </ul>
                            </>
                        )}

                        <div>
                            <label className='block mb-1 font-semibold'>Task Description</label>
                            <input type="text" readOnly value={selectedTask.description || ''}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
                            />
                        </div>

                        <div>
                            <label className="block mb-1 font-semibold text-gray-200">
                                Social Media Platform & Target
                            </label>
                            {selectedTask.social_media_targets?.length > 0 ? (
                                <div className="w-full bg-[#2c2f3a] text-white px-3 py-2 grid rounded outline-none">
                                    {selectedTask.social_media_targets.map((platform, index) => {
                                        const targetMap = {
                                            Instagram: selectedTask.instagram_target ?? 0,
                                            Facebook: selectedTask.facebook_target ?? 0,
                                            Twitter: selectedTask.twitter_target ?? 0,
                                        };
                                        const executiveTarget = targetMap[platform.platform_name] ?? 0;

                                        return (
                                            <div
                                            key={index}
                                            className="flex items-center justify-between bg-gray-700/40 rounded-lg px-3 py-2 hover:bg-gray-700/60 transition-colors"
                                            >
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-2">
                                                {platform.platform_name === 'Instagram' && (
                                                    <FaInstagram className="text-pink-500 w-4 h-4" />
                                                )}
                                                {platform.platform_name === 'Facebook' && (
                                                    <FaFacebook className="text-blue-500 w-4 h-4" />
                                                )}
                                                {platform.platform_name === 'Twitter' && (
                                                    <FaTwitter className="text-sky-400 w-4 h-4" />
                                                )}
                                                <span className="text-gray-200 font-medium">{platform.platform_name}</span>
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400">Target: {executiveTarget}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-gray-400 mt-1 text-sm">No targets assigned</div>
                            )}
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Start Date</label>
                            <input type="text" readOnly value={selectedTask.start_date}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
                            />
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>End Date</label>
                            <input type="text" readOnly value={selectedTask.due_date}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'
                            />
                        </div>
                        {selectedTask.file ? (
                            <div>
                                <label className='block mb-1 font-semibold'>File</label>
                                <div className='flex spaxe-x-2 gap-3'>
                                    <span>
                                        Download File
                                    </span>
                                    <button
                                        onClick={handleDownload}
                                        className="flex items-center gap-2 cursor-pointer text-blue-400 hover:text-blue-500"
                                    ><FaDownload/></button>

                                </div>
                            </div>
                        ) : (
                            <p><strong>File</strong>Not Available</p>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  )
}
