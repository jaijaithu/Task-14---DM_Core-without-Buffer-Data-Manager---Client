import React, { useEffect, useState } from 'react'
import Telecaller_sidebar from '../Telecaller_sidebar'
import Telecaller_topbar from '../Telecaller_topbar'
import { useNavigate } from 'react-router-dom'
import { FaIdCard, FaSearch } from 'react-icons/fa'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'

export default function HR_Dashboard() {

    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('access')
    console.log('userId',userId)
    console.log('token',token)
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [telecaller,setTelecaller] = useState([])
    const [selectedLead, setSelectedLead] = useState([])
    const [allTelecaller, setAllTelecaller] = useState([]);

    const toggleSelect = () => {
        const selectable = telecaller.map(items =>items.lead).filter(Boolean)
        setSelectedLead(prev => prev.length === selectable.length ? [] : selectable)
    }

    const handleCheckbox = (id) => {
        setSelectedLead((prev) => 
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        )
    }

    const fetchTelecaller = async () => {
        try {
            const res = await axios.get(`${config.baseurl}get_lead_assigned_tolc/`)
            console.log('lead Assigned to tc',res.data)

            if(res.status === 200){
                const filteredData = res.data.data.filter(
                    item => item.databank?.lead_status === 'Allocated'
                )
                setTelecaller(filteredData)
                setAllTelecaller(filteredData)
            } else {
                toast.error('No Data found')
            }
        } catch(error){
            console.error('Error while fetching data',error)
            toast.error('Failed to fetch data')
        }
    }

    useEffect(() => {
        fetchTelecaller()
    },[])
    console.log('fetch telecaller', telecaller)

    const handleFilters = () => {
        let filtered = [...telecaller]
        console.log('Initial Count', filtered.length,filtered)

        // Start date filter

        if(startDate){
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date) >= new Date(startDate)
            )
            console.log('startDate',startDate)
            console.log('After startDate',filtered)
        }
        // End Date
        if(endDate){
            filtered = filtered.filter((item) =>
                new Date(item.databank?.allocated_date) <= new Date(endDate)
            )
            console.log('endDate',endDate)
            console.log('After endDate',filtered)
        }

        setAllTelecaller(filtered)
    }

    const handleAction = async() => {
        if (!selectedLead.length) {
            toast.warning('Select at least one lead')
            return
        }

        try {
            const res = await axios.post(`${config.baseurl}accept_leads/`, {
                lead_id: selectedLead,
                user_id:userId,
            },{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                toast.success('Leads accept successfully')
                setSelectedLead([]) // Clear selections
                fetchTelecaller()  // Refetch latest data from backend
            }
        }catch(error){
            toast.error('Failed to update leads')
        }
    }

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed bg-gray-800'>
            <Telecaller_sidebar/>
        </div>
        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Telecaller_topbar/>
            <div className='p-6'>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
                    <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                        onClick={() => navigate("/hr_all_leads")}
                    >
                        <div className='flex items-center justify-between w-full'>
                            <p className='text-lg font-semibold text-white'>ALL-Leads</p>
                            <div className=''>
                                <FaIdCard className='text-green-500 text-2xl'/>    
                            </div>
                        </div>
                        <p className='text-sm text-gray-400 mt-4'>
                            All allocated leads of clients    
                        </p>                          
                    </div>

                    <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                        onClick={() => navigate("/hr_followup_leads")}
                    >
                        <div className='flex items-center justify-between w-full'>
                            <p className='text-lg font-semibold text-white'>Followup-Leads</p>
                            <div className=''>
                                <FaIdCard className='text-yellow-500 text-2xl'/>    
                            </div>
                        </div>
                        <p className='text-sm text-gray-400 mt-4'>
                            All follow up leads of clients    
                        </p>                          
                    </div>

                    <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                        onClick={() => navigate("/hr_waste_leads")}
                    >
                        <div className='flex items-center justify-between w-full'>
                            <p className='text-lg font-semibold text-white'>Waste-Leads</p>
                            <div className=''>
                                <FaIdCard className='text-red-500 text-2xl'/>    
                            </div>
                        </div>
                        <p className='text-sm text-gray-400 mt-4'>
                            All waste leads of clients    
                        </p>                          
                    </div>

                    <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                        onClick={() => navigate("/hr_closed_leads")}
                    >
                        <div className='flex items-center justify-between w-full'>
                            <p className='text-lg font-semibold text-white'>Closed-Leads</p>
                            <div className=''>
                                <FaIdCard className='text-violet-500 text-2xl'/>    
                            </div>
                        </div>
                        <p className='text-sm text-gray-400 mt-4'>
                            All closed leads of clients    
                        </p>                          
                    </div>

                    <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                        onClick={() => navigate("/hr_leads_report")}
                    >
                        <div className='flex items-center justify-between w-full'>
                            <p className='text-lg font-semibold text-white'>Leads-Report</p>
                            <div className=''>
                                <FaIdCard className='text-white text-2xl'/>    
                            </div>
                        </div>
                        <p className='text-sm text-gray-400 mt-4'>
                            Reports of leads based on clients    
                        </p>                          
                    </div>
                </div>
            </div>

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800'>
                    <div className='grid grid-cols-1 md:grid-cols-4 justify-between items-center mb-6 gap-3'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            New Leads - ({allTelecaller.length})
                        </h2>
                        {/* Start Date Filter */}
                        <input type="date" value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-3 md:mb-0'
                        />
                        {/* End Date Filter */}
                        <input type="date" value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full mb-3 md:mb-0'
                        />

                        <button type='button'
                            onClick={handleFilters}
                            className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded-lg text-white text-sm flex items-center justify-center shadow-md w-full mb-3 md:mb-0'
                        >
                            <FaSearch size={16}/>
                        </button>
                    </div>
                    <div className='flex flex-col sm:flex-row md:items-center md:justify-between gap-4 mb-6'>
                        <div className='flex flex-row items-center gap-2'>
                            <div className='text-sm text-blue-500 border border-gray-700 bg-gray-800 rounded px-3 py-2 text-center'>
                                {selectedLead.length}
                            </div>
                            <button type='button'
                                onClick={handleAction}
                                className='bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded text-white text-sm'
                            >
                                Accept Leads
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto pb-6">
                        <table className='w-full text-sm text-white'>
                            <thead>
                                <tr className='text-gray-400 border-b border-gray-700 justify-center items-center text-center'>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>
                                        <input type="checkbox"
                                            checked={selectedLead.length === allTelecaller.length && allTelecaller.length > 0}
                                            onChange={toggleSelect}
                                            className="w-5 h-5 accent-blue-500 mt-1"
                                        />
                                    </th>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>Add Date</th>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>Name</th>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>Email</th>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>Contact</th>
                                    <th className='px-3 py-2 text-center whitespace-nowrap'>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {allTelecaller.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className='text-gray-500 px-3 py-2 text-center whitespace-nowrap'>
                                            No Data Found
                                        </td>
                                    </tr>
                                ) : (
                                    allTelecaller.map((item) => (
                                        <tr key={item.id} className='hover:bg-gray-800 text-center'>
                                            <td className='px-3 py-2 whitespace-nowrap'>
                                                <input type="checkbox"
                                                    checked={selectedLead.includes(item.lead)}
                                                    onChange={() => handleCheckbox(item.lead)}
                                                    className='w-5 h-5 accent-blue-500 mt-1'
                                                />
                                            </td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.allocated_date}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.name}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.email}</td>
                                            <td className='px-3 py-2 whitespace-nowrap'>{item.databank?.lead?.contact}</td>
                                            <td className='px-3 py-2 whitespace-nowrap text-center'>
                                                <span className='text-blue-500 border border-blue-500 rounded-lg px-2 py-1 inline-block'>
                                                    New Lead
                                                </span>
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
    </div>
  )
}
