import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import Telecaller_sidebar from '../../Telecaller/Telecaller_sidebar'
import Telecaller_topbar from '../../Telecaller/Telecaller_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import { FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaUserAlt } from 'react-icons/fa'

export default function WasteDetails() {
    const location = useLocation()
    const navigate = useNavigate()
    const leadId = location.state?.lead_id
    const userId = localStorage.getItem('user_id')
    console.log('leadId',leadId)
    console.log('user_id',userId)
    const [wasteDetails, setWasteDetails] = useState([])

    useEffect(() => {
        const fetchWasteDetails = async () => {
            if(!leadId) {
                toast.error('No Lead Id Found')
                return                
            }

            try {
                const endpoint = [
                    'get_databank',
                    'get_lead_callrecord',
                    'get_waste_lead',
                    'get_followup_detail',
                    'get_followup_history',
                ]

                const request = endpoint.map(endpoints =>
                    axios.get(`${config.baseurl}${endpoints}/?lead_id=${leadId}`)
                )

                const response = await Promise.all(request)

                if(response.every(res => res.status === 200)) {
                    setWasteDetails({
                        dataBank: response[0].data.data,
                        callRecords: response[1].data.data,
                        wasteLeads: response[2].data.data,
                        followupDetails: response[3].data.data,
                        followupHistory: response[4].data.data,
                    })
                } else {
                    toast.error('Error occured while loading data')
                }
            } catch(error){
                console.error('Error occured while loading data')
                toast.error('Error while fetching data')
            }
        }
        fetchWasteDetails()
    },[leadId])
    console.log('fetchWasteDetails',wasteDetails)

    const leadInfo = wasteDetails.dataBank?.[0] || {}
    console.log('leadInfo',leadInfo)

  return (
    <div className='flex min-h-screen bg-black text-white'>
        <div className='md:w-52 fixed min-h-screen bg-gray-800'>
            <Telecaller_sidebar/>
        </div>

        <div className='md:ml-52 flex flex-col w-full'>
            <Telecaller_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path:'/digital_marketing_head_dashboard'},
                    {label: 'Waste Details', path:'/waste_details'},
                ]}
            />

            <div className='flex flex-col md:flex-row gap-6 p-4 flex-1'>
                <div className='w-full md:w-1/3 space-y-6 h-[calc(100vh-150px)]'>
                    <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow'>
                    {/* User Details */}
                    <div className='flex items-center gap-4 mb-3'>
                        <FaIdCard className='text-3xl text-indigo-500'/>
                        <div>
                        <h2 className='font-semibold text-lg'>{leadInfo.lead?.name || 'N/A'}</h2>
                        <p className='flex items-center gap-2 text-gray-300'>
                            <FaEnvelope/> {leadInfo.lead?.email}
                        </p>
                        <p className='flex items-center gap-2 text-gray-300'>
                            <FaPhoneAlt/> {leadInfo.lead?.contact}
                        </p>
                        </div>
                    </div>

                    {/* Client Details */}
                    <div>
                        <p className='flex items-center gap-2 text-gray-300'>
                        <FaUserAlt/> Client: {leadInfo.lead?.client_name}
                        </p>
                        <p className='flex items-center gap-2 text-gray-300'>
                        <FaTasks/> Lead Collected For: {leadInfo.lead?.lead_category_name}
                        </p>
                    </div>

                    <button
                        onClick={() => navigate(-1)}
                        className='mt-4 flex items-center gap-2 text-indigo-500 hover:font-medium'
                    >
                        Back
                    </button>
                    </div>

                    {/* Collected Details */}
                    <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow'>
                    <h3 className='font-semibold text-lg mb-2'>Collected Details</h3>
                    {leadInfo.lead?.details?.length ? (
                        <ul className='list-disc pl-5 space-y-1 text-gray-300'>
                        {leadInfo.lead.details.map(items => (
                            <li key={items.id}>
                            <span className='font-medium'>{items.field_name}:</span> {items.field_data}
                            </li>
                        ))}
                        </ul>
                    ) : (
                        <p className='text-gray-500'>No Collected details available</p>
                    )} 
                    </div>
                </div>

                {/* Right Pannel */}
                <div className='flex-1 bg-gray-900 rounded-xl p-6 border border-gray-700 shadow overflow-auto h-[calc(100vh-150px)] text-white'>
                    {/* Active Panel */}
                    <div className='border-b mb-6 pd-4'>
                    <h3 className='text-lg font-semibold mb-2 border-b border-gray-600'>Active Panel</h3>
                    <div className='grid grid-cols-1 md:grid-cols-2 text-wh gap-6'>
                        <div>
                        {/* Followup Track */}
                            <h4 className='font-semibold mb-2'>FollowUp Track</h4>
                            {wasteDetails.followupDetails?.length ? (
                            (() => {
                                const validFollowup = wasteDetails.followupDetails.filter(
                                item => 
                                    item.next_followup_date &&
                                    item.response_date &&
                                    item.response_status &&
                                    item.telecaller?.emp_name
                                )

                                return validFollowup.length ? (
                                <div className='space-y-3'>
                                    {validFollowup.map((items,id) => (
                                <div
                                    key={id}
                                    className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                                >
                                    <p className='font-medium'>Next FollowUp: {items.next_followup_date}</p>
                                    <p className='font-medium'>Response Date: {items.response_date}</p>
                                    <p className='font-medium'>Status: {items.response_status}</p>
                                    <p className='font-medium'>Telecaller: {items.telecaller?.emp_name || 'N/A'}</p>
                                </div>
                                    ))}
                                </div>
                                ) : (
                                <p className='text-gray-400'>No Followup Details</p>
                                )
                            })()
                            ) : (
                            <p className='text-gray-400'>No Followup Details</p>
                            )}
                        </div>

                        <div>
                        {/* Followup History */}
                        <div className='mb-4'>
                            <h4 className='font-semibold mb-2'>FollowUp History</h4>
                            {wasteDetails.followupHistory?.length ? (
                            <div className='grid grid-cols-1 gap-3 mt-2'>
                                {wasteDetails.followupHistory.map((items,id) => (
                                <div
                                    key={id}
                                    className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                                >
                                    <p className='font-medium'>Allocated On: {items.allocated_date}</p>
                                    <p className='font-medium'>Assigned To: {items.telecaller_name}</p>
                                    <p className='font-medium'>Note: {items.note}</p>
                                    <p className='font-medium'>Final Status: {items.final_status}</p>
                                </div>
                                ))}
                            </div>
                            ) : (
                            <p className='text-gray-400 mt-2'>No Follow up history</p>
                            )}
                        </div>
                        </div>


                        <div>
                        {/* Waste Leads */}
                        <div>
                            <h4 className='font-semibold mb-2'>Wadte Leads Details</h4>
                            {wasteDetails.wasteLeads?.length ? (
                            <div className='space-y-3'>
                                {wasteDetails.wasteLeads.map((item,id) => (
                                <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                                    <p className='font-medium'>Waste Marked Date: {item.waste_marked_date}</p>
                                    <p className='font-medium'>Reason: {item.reason}</p>
                                    <p className='font-medium'>Confirmation: {item.confirmation}</p>
                                </div>
                                ))}
                            </div>
                            ) : (
                            <p className='text-gray-400'>No Waste Leads Available</p>
                            )}
                        </div>
                        </div>
                    </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
