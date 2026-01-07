import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify'
import config from '../../../utils/config';
import { FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaUserAlt } from 'react-icons/fa';

export default function RepeatedLeadDetails({isOpen, onClose, task, taskData, leadId}) {
  if (!isOpen || !task) return null;

  const location = useLocation()
  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  console.log('user_id', userId)
  const [repLeadDet,setRepLeadDet] = useState({})

  useEffect(() => {
    const fetchRepeatedLeadDetails = async () => {
        if (!leadId) {
            toast.error('No Lead Id provided')
            return
        }

        try {
          const endpoints = [
            'get_databank',
            'get_lead_callrecord',
            'get_waste_lead',
            'get_followup_detail',
            'get_followup_history'
          ]

          const requests = endpoints.map(endpoint =>
            axios.get(`${config.baseurl}${endpoint}/?lead_id=${leadId}`)
          )

          const responses = await Promise.all(requests)

          if (responses.every(res => res.status === 200)) {
            setRepLeadDet({
              dataBank: responses[0].data.data,
              callRecords: responses[1].data.data,
              wasteLeads: responses[2].data.data,
              followupDetails: responses[3].data.data,
              followupHistory: responses[4].data.data,
            })
          } else {
            toast.error('Error occured while loading data')
          }
        } catch(error){
          console.error('Error fetching DataManager details:', error)
          toast.error('Error to while fetching the data')
        } 
    }
    fetchRepeatedLeadDetails()
  },[leadId])
  console.log('repLeadDet', repLeadDet)

  const leadInfo = repLeadDet.dataBank?.[0] || {}

  if(!isOpen || !task) return null

  return (
    <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-center p-4'>
        <div className='bg-[#191c24] rounded-xl w-full max-w-6xl p-6 relative mt-10'>
            <div className='flex justify-between items-center mb-4'>
                <h2>Lead Details</h2>
                <button onClick={onClose} className='text-red-500 hover:text-red-600 text-2xl mdi mdi-close'/>
            </div>

            <div className='flex gap-6 p-4 flex-1'>
                <div className="w-1/3 space-y-6  h-[calc(100vh-150px)]">
                    <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow'>
                    {/* User Details */}
                    <div className='flex items-center gap-4 mb-3'>
                        <FaIdCard className='text-3xl text-indigo-500'/>
                        <div>
                        <h2 className='font-semibold text-lg text-white'>{leadInfo.lead?.name || 'N/A'}</h2>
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
                    <h3 className='font-semibold text-lg mb-2 text-white'>Collected Details</h3>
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
                                {repLeadDet.followupDetails?.length ? (
                                (() => {
                                    const validFollowup = repLeadDet.followupDetails.filter(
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
                                {repLeadDet.followupHistory?.length ? (
                                <div className='grid grid-cols-1 gap-3 mt-2'>
                                    {repLeadDet.followupHistory.map((items,id) => (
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
                                {repLeadDet.wasteLeads?.length ? (
                                <div className='space-y-3'>
                                    {repLeadDet.wasteLeads.map((item,id) => (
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
