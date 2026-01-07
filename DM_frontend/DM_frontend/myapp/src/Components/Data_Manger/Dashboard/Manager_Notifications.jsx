import React, { useEffect, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { useNavigate } from 'react-router-dom'
import { BsDatabaseAdd, BsTreeFill } from 'react-icons/bs'
import { BiCheckSquare } from 'react-icons/bi'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'

export default function Manager_Notifications() {
    const userId = localStorage.getItem('user_id')
    const navigate = useNavigate()
    const [leadAssign, setLeadAssign] = useState([])
    const [todayLeads, setTodayLeads] = useState([])
    const [followup, setFollowup] = useState([])
    const [todaysAllocation, setTodaysAllocation] = useState([])

    useEffect(() => {
        const fetchLeadAssignTC = async () => {
            try {
                const res = await axios.get(`${config.baseurl}today_transferred_leads/`)

                if (res.status === 200) {
                    const allLeads = res.data.data
                    setTodayLeads(allLeads)
                }
            }catch (error) {
                console.error('Failed to fetch lead assigned to tc:', error)
                toast.error('Failed to fetch lead assign to lc')
            }
        }
        fetchLeadAssignTC()
    },[])
    console.log('Lead Assign', leadAssign)
    console.log('Todays New Leads', todayLeads)

    useEffect(() => {
        const fetchFollowup = async () => {
            try {
                const res = await axios.get(`${config.baseurl}today_followup_leads/`)
                if (res.status === 200) {
                    setFollowup(res.data.data)
                }
            } catch(error) {
                console.error('Failed to fetch leads:', error)
                toast.error("Failed to fetch today's followup leads")
            }
        }
        fetchFollowup()
    },[])
    console.log('todays followup', followup)

    useEffect(() => {
        const fetchLeadAssignTC = async () => {
        try {
            const res = await axios.get(`${config.baseurl}get_lead_assigned_tolc/`)
            if (res.status === 200) {
            const allLeads = res.data.data

            const today = new Date().toISOString().split('T')[0]
            const filteredLeads = allLeads.filter(item => item.assign_date === today)
            setTodaysAllocation(filteredLeads)
            }
        } catch (error) {
            console.error('Failed to fetch leads:', error)
            toast.error('Failed to fetch today’s leads')
        }
        }
        fetchLeadAssignTC()
    }, [])
    console.log('todaysAllocation', todaysAllocation)

    return (
        <div className='flex'>
            <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
                <Manager_sidebar/>
            </div>

            <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
                <Manager_topbar/>
                <Breadcrumb
                    items={[
                        {label: 'Dashboard', path: '/data_manager_dashboard'},
                        {label: 'Notifications', path: '/data_manager_notifications'},
                    ]}
                />

                <div className='p-6'>
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                        <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                            onClick={() => navigate('/today_new_lead')}
                        >
                            <div className='flex items-center justify-between w-full'>
                                <p className='text-md font-bold text-white'>Today New Lead - ({todayLeads.length})</p>
                                <div className='bg-gray-300 p-2 rounded-lg'>
                                    <BsDatabaseAdd className='text-gray-600 w-5 h-5'/>
                                </div>
                            </div>
                            <p className='text-xs text-gray-500 mt-4'>
                                Data Bank, providing you with real-time insights and seamless information retrieval
                            </p>
                        </div>

                        <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                            onClick={() => navigate('/today_allocation')}
                        >
                            <div className='flex items-center justify-between w-full'>
                                <p className='text-md font-bold text-white'>Today Allocation - ({todaysAllocation.length})</p>
                                <div className='bg-gray-300 p-2 rounded-lg'>
                                    <BsTreeFill className='text-gray-600 w-5 h-5'/>
                                </div>
                            </div>
                            <p className='text-xs text-gray-500 mt-4'>
                                Data Bank, providing you with real-time insights and seamless information retrieval
                            </p>
                        </div>

                        <div className='bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto'
                            onClick={() => navigate('/today_followup_leads')}
                        >
                            <div className='flex items-center justify-between w-full'>
                                <p className='text-md font-bold text-white'>Follow Up Leads - ({followup.length})</p>
                                <div className='bg-gray-300 p-2 rounded-lg'>
                                    <BiCheckSquare className='text-gray-600 w-5 h-5'/>
                                </div>
                            </div>
                            <p className='text-xs text-gray-500 mt-4'>
                                Data Bank, providing you with real-time insights and seamless information retrieval
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
