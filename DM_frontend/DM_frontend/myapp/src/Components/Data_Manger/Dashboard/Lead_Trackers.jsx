import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../../utils/config'
import { useLocation, useParams } from 'react-router-dom'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaCalendarAlt, FaCheckCircle, FaClipboardList, FaClock, FaEnvelope, FaListAlt, FaPhone, FaThLarge, FaTimes, FaUser } from 'react-icons/fa'
import { FaFileLines } from 'react-icons/fa6'

export default function Lead_Trackers() {
    const {id} = useParams()
    const location = useLocation()
    const leadId = location.state?.leadId || {}
    const dataBankId = location.state?.dataBankId || {}
    console.log('selected Id: ', id)
    console.log('Lead Id: ', leadId)
    console.log('Data Bank Id: ', dataBankId)
    const [leadDetails,setLeadDetails] = useState('')
    const [showFollowup, setShowFollowup] = useState(false)
    const [showHistory, setShowHistory] = useState(false)
    const [followUp,setFollowUp] = useState([])
    const [history,setHistory] = useState([])

    useEffect(() => {
        const fetchLeadDetails = async () => {
            try {
                const res = await axios.get(`${config.baseurl}get_lead_details/${dataBankId}`)
                console.log(`data bank of ${id}`, res.data)
                if (res.status === 200){
                    setLeadDetails(res.data)
                }
            }catch(error){
                console.error('Error fetching lead details',error)
            }
        }
        fetchLeadDetails()
    },[id])

    useEffect(() => {
        console.log('Lead Details',leadDetails)
    })

    useEffect(() => {
        const fetchFollowUp = async () => {
            try {
                const followUpRes = await axios.get(`${config.baseurl}get_followup_details/${id}`)
                console.log(`follow up of ${id}: `, followUpRes)

                if(followUpRes.status === 200){
                    setFollowUp(followUpRes.data.data || [])
                }
            }catch(error){
                console.error('Error while fetching the follow up details:', error)
            }
        }
        fetchFollowUp()
    },[id])

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const historyRes = await axios.get(`${config.baseurl}get_history_details/${leadId}`)
                console.log('HistoryRes', historyRes.data)

                if(historyRes.status === 200){
                    setHistory(historyRes.data.data)
                }
            }catch(error){
                console.error('Failed to fetch history details:', error)
            }
        }
        fetchHistory()
    },[id])
    console.log('history',history)

  return (
    <div className="flex">
        <div className='md:52 md:fixed h-screen'>
            <Manager_sidebar/>
        </div>
        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Manager_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path:'/data_manager_dashboard'},
                    {label: 'Lead Tracker', path:'/lead_tracker'},
                ]}
            />

            <div className='rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800 m-4'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6 '>
                    {/* Left Column: Lead Details */}
                    <div className='text-white '>
                        {/* Lead Details */}
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold mb-2 border-b border-gray-600">Lead Details</h3>
                            <p className='flex gap-2'> <FaUser/> {leadDetails?.databank?.lead?.name}</p>
                            <p className='flex gap-2'> <FaEnvelope/> {leadDetails?.databank?.lead?.email}</p>
                            <p className='flex gap-2'> <FaPhone/> {leadDetails?.databank?.lead?.contact}</p>
                        </div>

                        {/* Client Details */}
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold mb-2">Client Details</h3>
                            <p className='flex gap-2'> <FaUser/> {leadDetails?.databank?.lead?.client_name}</p>
                            <p className='flex gap-2'> <FaFileLines/> {leadDetails?.databank?.lead?.lead_category_name}</p>
                        </div>

                        {/* Lead More Details */}
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold mb-2">Lead More Details</h3>
                            {leadDetails?.databank?.lead?.details?.map((item) => (
                                <p key={item.id} className='flex gap-2'>
                                    <FaFileLines/> {item.field_name} : {item.field_data}
                                </p>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: Active Panel */}
                    <div className='text-white '>
                        {/* Active Panel */}
                        <div >
                            <h3 className="text-lg font-semibold mb-2 border-b border-gray-600">Active Panel</h3>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div>
                                    {/* FollowUp Track */}
                                    <div className='mb-4'>
                                    <h4 className='font-semibold'>FollowUp Track</h4>

                                    {followUp.length > 0 ? (
                                        <div className='grid grid-cols-1 gap-3 mt-2'>
                                        {followUp.map((item, id) => (
                                            <div
                                            key={id}
                                            className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                                            >
                                            <p className='font-medium'>Next Follow-up: {item.next_followup_date}</p>
                                            <p className='font-medium'>Response Date: {item.responde_date}</p>
                                            <p className='font-medium'>Status: {item.response_status}</p>
                                            <p className='font-medium'>Telecaller: {item.tellecaller}</p>
                                            </div>
                                        ))}
                                        </div>
                                    ) : (
                                        <p className='text-gray-400 mt-2'>No follow up available</p>
                                    )}
                                    </div>

                                    {/* History Track */}
                                    <div>
                                    <h4 className='font-semibold'>History Track</h4>

                                    {history.length > 0 ? (
                                        <div className='grid grid-cols-1 gap-3 mt-2'>
                                        {history.map((item, id) => (
                                            <div
                                            key={id}
                                            className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                                            >
                                            <p>Allocated On: {item.allocated_date}</p>
                                            <p>Assigned To: {item.telecaller_name}</p>
                                            <p>Note: {item.note}</p>
                                            <p>Final Status: {item.final_status}</p>
                                            </div>
                                        ))}
                                        </div>
                                    ) : (
                                        <p className='text-gray-400 mt-2'>No history available</p>
                                    )}
                                    </div>
                                </div>
                                <div>
                                        {/* Lead Collected By */}
                                    <div>
                                        <h4 className="font-semibold mb-2">Lead Collected By</h4>
                                        <p className='flex gap-2'><FaUser/> {leadDetails?.databank?.lead?.collected_by_name || 'N/A'}</p>
                                        <p className='flex gap-2'><FaCalendarAlt/> {leadDetails?.databank?.lead?.transfer_date || 'N/A'}</p>
                                        <p className='flex gap-2'><FaClock/> {leadDetails?.databank?.lead?.added_time || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className='mt-20'>  
                            <h3 className='mb-2'>Waste Lead Reason</h3>
                            
                            {/* Row for added_date + waste */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
                                <span>{leadDetails?.databank?.lead?.added_date}</span>

                                <span
                                className={`flex items-center gap-2 ${
                                    leadDetails?.databank?.lead?.waste_data === 0
                                    ? "text-red-500"
                                    : "text-green-500"
                                }`}
                                >
                                    <FaCheckCircle />
                                    {leadDetails?.databank?.lead?.waste_data === 0 ? "Not Confirmed" : "Confirmed"} 
                                </span> (Head)
                            </div>

                            {/* Other info */}
                            <p className='mt-2'>
                                Managed By: {leadDetails?.databank?.lead?.collected_by_name}
                            </p>
                            <p>
                                Reason: {leadDetails?.databank?.lead?.waste_data_reason || "N/A"}
                            </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
