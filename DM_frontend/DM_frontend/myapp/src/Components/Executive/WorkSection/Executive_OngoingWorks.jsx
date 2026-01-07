import React, { useEffect, useState } from 'react'
import Executive_sidebar from '../Executive_sidebar'
import Executive_topbar from '../Executive_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import axios from 'axios'
import { FaDownload, FaFacebook, FaInstagram, FaSortDown, FaSortUp, FaTimes, FaTwitter } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import { IoClose } from 'react-icons/io5'

export default function Executive_OngoingWorks() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    console.log('userId',userId)
    const [search, setSearch] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [executive, setExecutive] = useState('')
    const [ongoingWork, setOngoingWork] = useState([])
    const [newWork, setNewWork] = useState([])
    const [modalOpen, setModalOpen] = useState(false)
    const [viewModalOpen, setViewModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState(null)
    const [selectedWorkDetails, setSelectedWorkDetails] = useState(null)
    const [completedTask,setCompletedTask] = useState(null)
    const [sortConfig, setSortConfig] = useState({key:null,direction:'asc'})
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [viewItem, setViewItem] = useState(null);
    console.log('viewItem', viewItem)

    console.log('selectedTask', selectedTask)

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...ongoingWork].sort((a,b) => {
        if(!sortConfig.key) return 0
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0
    })

    const filteredData = sortedData.filter((items) => 
        Object.values(items).some((item) => 
            String(item).toLowerCase().includes(search.toLowerCase())
        )
    )
    console.log('filtered Data',filteredData)

    const handleComplete = async (taskId) => {
        setCompletedTask(taskId)
        try {
            const res = await axios.post(`${config.baseurl}completed_task/${taskId}`)
            if (res.status === 200) {
                toast.success('Task Completed Successfully')

                // refresh list
                const updateTasks = await axios.get(`${config.baseurl}getnewwork/${executive}/`)
                if (updateTasks.status === 200) {
                    setNewWork(updateTasks.data.data)
                }
            } else {
                toast.error('Failed to complete task')
            }
        } catch (error) {
            if (error.response?.data?.error) {
                toast.error(`Error: ${error.response.data.error}`)
            } else {
                toast.error('An error occurred while completing the task')
            }
            console.error(error)
        } finally {
            setCompletedTask('')
        }
    }

    useEffect(() => {
        console.log('fetchExecutive useEffect running')
        console.log('userId', userId)

        const fetchExecutive = async () => {
            try {
                console.log('About to call getexecutiveid API:', `${config.baseurl}getexecutiveid/${userId}`)
                const executiveRes = await axios.get(`${config.baseurl}getexecutiveid/${userId}`)
                console.log('executive response', executiveRes)

                if (executiveRes.status === 200) {
                    setExecutive(executiveRes.data.executive_id)
                }
            } catch (error) {
                console.error('Error fetching executive id:', error)
                toast.error('Failed to get executive id')
            }
        }

        if (userId) {
            fetchExecutive()
        }
    }, [userId])

    useEffect(() => { 
        if (!executive) return;

        const fetchOngoingWork = async () => {
            try {
                const response = await axios.get(`${config.baseurl}getongoingwork/${executive}/`);
                console.log('Filtered tasks from backend:', response.data);

                if (response.data.status === 200) {
                    setOngoingWork(response.data.data); // already filtered
                } else {
                    toast.error("Failed to fetch tasks");
                }
            } catch (error) {
                toast.error("Failed to fetch tasks");
                console.error("Error fetching tasks:", error);
            }
        };

        fetchOngoingWork();
    }, [executive]);

    useEffect(() => {
        console.log('Ongoing work progress', ongoingWork)
    }, [ongoingWork])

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

    const handleViewWorkDetails = async(workAssignId) => {
        try{
            const res = await axios.get(`${config.baseurl}get_task_details_with_promotions/${workAssignId}`)
            console.log('Calling API for task_assign.id:', workAssignId)

            console.log('API Response:', res.data)
            setSelectedWorkDetails(res.data)
            setViewModalOpen(true)
        }catch(error){
            console.error(error)
            toast.error('Failed to load task details')
        }
    }

    useEffect(() => {
        console.log('selectedWorkDetails',selectedWorkDetails)
    },[selectedWorkDetails])

      // Safely filter
    const filteredDate = (selectedWorkDetails || []).filter(item => {
        const itemDate = new Date(item.collect_date);
        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;

        let isInDateRange = true;
        if (from && itemDate < from) isInDateRange = false;
        if (to && itemDate > to) isInDateRange = false;

        const searchTerms = searchTerm.toLowerCase();
        const matchesSearch =
        item.collect_date.toLowerCase().includes(searchTerms) ||
        item.title.toLowerCase().includes(searchTerms) ||
        item.description.toLowerCase().includes(searchTerms);

        return isInDateRange && (searchTerm === '' || matchesSearch);
    });

    console.log('filteredDate',filteredDate)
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
                    {label: "Ongoing Works", path: "/executive_ongoing_work"},
                ]}
            />

            <div className='p-4'>
                <div className='rounded-lg p-6 bg-[#191c24]'>
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-xl font-semibold text-white flex gap-2'>
                            Task
                            <span className='text-sm text-orange-500'>Ongoing*</span>
                        </h2>
                    </div>

                    <div className='flex w-full mb-6'>
                        <input type="text" placeholder='Search...' value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className='w-full px-4 py-2 text-white rounded-md bg-gray-800'
                        />
                        {search && (
                            <button type='button' onClick={() => setSearch('')}
                                className='w-full px-4 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'></button>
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
                                                {sortConfig.key === 'client_task_name' ? (
                                                    sortConfig.direction === 'asc' ? (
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
                                                {sortConfig.key === 'start_date' ? (
                                                    sortConfig.direction === 'asc' ? (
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
                                                End Date{""}
                                                {sortConfig.key === 'due_date' ? (
                                                    sortConfig.direction === 'asc' ? (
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
                                        onClick={() => handleSort('accept_date')}>
                                            <div className='flex justify-center items-center gap-1'>
                                                Accepted Date{""}
                                                {sortConfig.key === 'accept_date' ? (
                                                    sortConfig.direction === 'asc' ? (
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
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Add Daily Work</th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>View Daily Work</th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Progress</th>
                                    <th className='px-3 py-2 cursor-pointer whitespace-nowrap'>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} className='text-gray-400 py-4'>No Task Found</td>
                                    </tr>
                                ) : (
                                    filteredData.map((items,index) => (
                                        <tr key={items.id} className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                            <td className='py-2 px-3 whitespace-nowrap'>{index+1}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <div>
                                                    <div>{items.client_task_name}</div>
                                                    {items.client_task_name === 'Lead Collection' && items.lead_categories?.length > 0 && (
                                                        <ul className='list-disc list-inside text-xs text-gray-500'>
                                                            {items.lead_categories.map((category,index) => (
                                                                <li key={category.id}>{category.name}</li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.start_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.due_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{items.accept_date}</td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                    <button onClick={() => {setSelectedTask(items); setModalOpen(true)}}
                                                        className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'>
                                                            View
                                                    </button>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <button 
                                                    onClick={()=> {
                                                        setSelectedTask(items)
                                                        setModalOpen(true)
                                                        if(items.client_task_name === 'Lead Collection'){
                                                            navigate('/executive_add_lead_dailywork', { state: { task: items, leadCategoryId: items.lead_categories[0]?.id } })
                                                        }else {
                                                            navigate('/executive_add_dailywork', { state: { task: items } })
                                                        }
                                                    }}
                                                    className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'>
                                                        Add
                                                </button>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <button 
                                                    onClick={() => {handleViewWorkDetails(items.work_assign)}}
                                                    className='text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer'>
                                                        View
                                                </button>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>
                                                <div className='relative w-full bg-gray-200 h-4 rounded overflow-hidden'>
                                                    {/* progress bar */}
                                                    <div className={`absolute top-0 left-0 h-4 transition-all duration-300 
                                                        ${items.progress > 80
                                                            ? 'bg-green-500'
                                                            :items.progress > 10
                                                            ? 'bg-yellow-500'
                                                            :'bg-red-500'
                                                        }`}
                                                        style={{width: `${items.progress}%`}}
                                                    />
                                                    {/* Centered text */}
                                                    <span className='absolute inset-0 flex items-center justify-center text-xs font-bold text-black'>
                                                        {`${items.progress}%`}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className='py-2 px-3 whitespace-nowrap'>{}
                                                {items.status === 2 ? (
                                                    <span className='border border-green-500 text-green-500 px-3 py-1 rounded text-sm'>Completed</span>
                                                ) : (
                                                    <button onClick={() => handleComplete(items.id)}
                                                        disabled={completedTask === items.id}
                                                        className={`text-sm items-center px-2 py-1 rounded border border-green-500 text-green-500 hover:bg-green-600 hover:text-white cursor-pointer
                                                            ${completedTask === items.id ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                                                {completedTask === items.id ? 'Completing...' : 'Complete'}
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
        {modalOpen && selectedTask && (
            <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4 overflow-y-auto'>
                <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto'>
                    {/* Modal Header */}
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-xl font-bold text-white flex items-center gap-2'>Task Details</h2>
                        <button onClick={() => setModalOpen(false)} className='text-red-500 hover:text-red-600 text-2xl'>
                            <FaTimes/>
                        </button>
                    </div>

                    <div className='space-y-4 text-sm text-white'>
                        <div>
                            <label className='block mb-1 font-semibold'>Client Name</label>
                            <input type='text' readOnly value={selectedTask.client_name}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Allocated By</label>
                            <input type='text' readOnly value={selectedTask.team_lead_name}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Allocated Date</label>
                            <input type='text' readOnly value={selectedTask.allocate_date}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Task Name</label>
                            <input type='text' readOnly value={selectedTask.client_task_name}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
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
                        <label className="block mb-1 text-gray-400 font-medium">Social Media Platform</label>
                        {/* Mapped targets */}
                        {selectedTask.social_media_targets?.length > 0 ? (
                            <div className="bg-gray-800 rounded-xl p-3 grid gap-2">
                            {selectedTask.social_media_targets.map((p, index) => {
                                const targetMap = {
                                Instagram: selectedTask.instagram_target ?? 0,
                                Facebook: selectedTask.facebook_target ?? 0,
                                Twitter: selectedTask.twitter_target ?? 0,
                                };       
                                const executiveTarget = targetMap[p.platform_name] ?? 0;
                                return (
                                <div
                                    key={index}
                                    className="flex items-center justify-between bg-gray-700/40 rounded-lg px-3 py-2 hover:bg-gray-700/60 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                    {p.platform_name === 'Instagram' && (
                                        <FaInstagram className="text-pink-500 w-4 h-4" />
                                    )}
                                    {p.platform_name === 'Facebook' && (
                                        <FaFacebook className="text-blue-500 w-4 h-4" />
                                    )}
                                    {p.platform_name === 'Twitter' && (
                                        <FaTwitter className="text-sky-400 w-4 h-4" />
                                    )}
                                    <span className="text-gray-200 font-medium">{p.platform_name}</span>
                                    </div>
                                    <span className="text-xs text-gray-400">Target: {executiveTarget}</span>
                                </div>
                                );
                            })}
                            </div>
                        ) : (
                            <div className="text-gray-500 mt-1 text-sm">No target assigned</div>
                        )}
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Task Description</label>
                            <input type='text' readOnly value={selectedTask.description}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Start Date</label>
                            <input type='text' readOnly value={selectedTask.start_date}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>End Date</label>
                            <input type='text' readOnly value={selectedTask.due_date}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
                        </div>
                        <div>
                            <label className='block mb-1 font-semibold'>Target</label>
                            <input type='text' readOnly value={selectedTask.target}
                                className='w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none'/>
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

        {viewModalOpen && (
            <div className='fixed inset-0 bg-black/60 flex justify-center items-center p-4 overflow-y-auto z-50'>
                <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto'>
        
                    {/* Header */}
                    <div className='flex justify-between items-center mb-4'>
                    <h2 className='text-xl font-bold text-white'>
                        Daily Work Details - {selectedWorkDetails?.[0]?.client_task_name || 'Task'}
                    </h2>
                    <button onClick={() => setViewModalOpen(false)} className='text-red-500 hover:text-red-600 text-2xl'>
                        <FaTimes />
                    </button>
                    </div>

                    {/* Date filters */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3 mb-3'>
                    <div>
                        <label className='block mb-1 font-semibold text-white'>From Date</label>
                        <input type="date" value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className='w-full bg-[#191c24] text-white px-3 py-2 rounded border outline-none' />
                    </div>
                    <div>
                        <label className='block mb-1 font-semibold text-white'>To Date</label>
                        <input type="date" value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className='w-full bg-[#191c24] text-white px-3 py-2 rounded border outline-none' />
                    </div>
                    </div>

                    {/* Search */}
                    <div className='flex w-full mb-6'>
                    <input
                        type="text"
                        placeholder='search here..'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className='w-full px-4 py-2 text-white rounded-md bg-gray-800'
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')}
                        className='ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md'>
                        Clear
                        </button>
                    )}
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto'>
                    <table className='w-full text-white text-sm'>
                        <thead>
                            <tr className='text-gray-400 border-b border-gray-700 text-center'>
                                <th className='px-3 py-2 whitespace-nowrap'>Date</th>
                                <th className='px-3 py-2 whitespace-nowrap'>Title</th>
                                <th className='px-3 py-2 whitespace-nowrap'>Description</th>
                                <th className='px-3 py-2 whitespace-nowrap'>File</th>
                                <th className='px-3 py-2 whitespace-nowrap'>Target Achieved</th>
                                <th className='px-3 py-2 whitespace-nowrap'>Status</th>
                                <th className='px-3 py-2 whitespace-nowrap'>Viewing Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDate.length > 0 ? filteredDate.map((item, idx) => (
                                <tr key={item.id} className='border-b border-gray-700 text-center'>
                                <td className='py-2 px-3 whitespace-nowrap'>{item.collect_date}</td>
                                <td className='py-2 px-3 whitespace-nowrap'>{item.title}</td>
                                <td className='py-2 px-3 whitespace-nowrap'>{item.description}</td>
                                <td className='py-2 px-3 whitespace-nowrap'>
                                    {item.file ? (
                                        <div>
                                            <div className='flex spaxe-x-2 gap-3'>
                                                <button
                                                    onClick={handleDownload}
                                                    className="flex items-center gap-2 cursor-pointer text-blue-400 hover:text-blue-500"
                                                >Download</button>

                                            </div>
                                        </div>
                                    ) : (
                                    <span className='text-gray-400'>No files</span>
                                    )}
                                </td>
                                <td className='py-2 px-3 whitespace-nowrap'>
                                    <span className='border border-blue-500 text-blue-500 px-2 py-1 rounded'>
                                    {item.achieved_target}
                                    </span>
                                </td>
                                <td className='py-2 px-3 whitespace-nowrap'>
                                    {item.status === 1 ? (
                                    <span className='border border-green-500 text-green-500 px-2 py-1 rounded'>Verified</span>
                                    ) : (
                                    <span className='border border-yellow-500 text-yellow-500 px-2 py-1 rounded'>Pending</span>
                                    )}
                                </td>
                                <td className='py-2 px-3 whitespace-nowrap'>
                                    <button onClick={() => setViewItem(item)}
                                    className='border border-blue-500 text-blue-500 hover:text-blue-600 px-2 py-1 rounded'>View</button>
                                </td>
                                </tr>
                            )) : (
                                <tr>
                                <td colSpan={8} className='text-gray-400 py-4 whitespace-nowrap'>No Task Found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>

                    {/* Viewing Mode Modal */}
                    {viewItem && (
                    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                        <div className="bg-[#1f2937] w-full max-w-4xl rounded-xl shadow-lg overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
                            <h2 className="text-xl font-semibold text-white">Social Media Promotion Details</h2>
                            <button
                            onClick={() => setViewItem(null)}
                            className="text-gray-400 hover:text-red-500 transition text-2xl"
                            >
                            <FaTimes />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-5 text-sm text-gray-200 space-y-4">
                            <div>
                            <span className="font-semibold text-gray-300">Platform:</span>{" "}
                            {viewItem.social_promotions?.[0]?.platform || "N/A"}
                            </div>
                            <div>
                            <span className="font-semibold text-gray-300">Achieved Promotion:</span>{" "}
                            {viewItem.social_promotions?.[0]?.target_achieved || "N/A"}
                            </div>
                            <div>
                            <span className="font-semibold text-gray-300">URLs:</span>{" "}
                            {viewItem.social_promotions?.[0]?.urls ? (
                                <a
                                href={viewItem.social_promotions[0].urls}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400 underline break-all block hover:text-blue-300 transition"
                                >
                                {viewItem.social_promotions[0].urls}
                                </a>
                            ) : (
                                "N/A"
                            )}
                            </div>
                            <div>
                            <span className="font-semibold text-gray-300">Remarks:</span>{" "}
                            {viewItem.social_promotions?.[0]?.remarks || "N/A"}
                            </div>
                        </div>
                        </div>
                    </div>
                    )}
                </div>
            </div>
        )}    
    </div>  
  )
}
