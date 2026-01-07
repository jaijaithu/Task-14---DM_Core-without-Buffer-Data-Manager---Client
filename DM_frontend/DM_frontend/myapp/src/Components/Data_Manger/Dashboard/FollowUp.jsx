import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../../utils/config'
import { FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaUserAlt } from 'react-icons/fa'

export default function FollowUp({isOpen, onClose, task}) {
    if (!isOpen || !task)
        return 0

    const leadId = task.lead
    const [followup, setFollowup] = useState([])

    useEffect(() => {
        const fetchFollowupDetails = async () => {
            if (!leadId) {
                toast.error('No lead id is provided')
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

                const request = endpoints.map(endpoint =>
                axios.get(`${config.baseurl}${endpoint}/?lead_id=${leadId}`)
                )

                const res = await Promise.all(request)

                if (res.every(r => r.status === 200)) {
                    setFollowup({
                        dataBank: res[0].data.data, // ✅ Note uppercase B
                        callRecords: res[1].data.data,
                        wasteLeads: res[2].data.data,
                        followupDetails: res[3].data.data,
                        followupHistory: res[4].data.data
                    })
                } else {
                    toast.error('Error occurred while loading data')
                }
            } catch (error) {
                console.error('Error fetching lead details:', error)
                toast.error('Error while fetching the data')
            }
        }
        fetchFollowupDetails()
    },[leadId])
    console.log('followupDetails', followup)

    const leadInfo = followup?.dataBank?.[0] || {}

  return (
    <div className='fixed inset-0 z-50 bg-black/60 flex justify-center items-start overflow-y-auto px-4 py-10'>
      <div className='bg-[#191c24] rounded-xl w-full max-w-5xl p-6 relative mt-6 shadow-xl'>
        <div className='flex justify-between items-center px-6 py-4 border-b  border-gray-700'>
          <h2 className='text-xl font-bold text-white'>Follow Up Details</h2>
          <button onClick={onClose} className='text-red-500 hover:text-red-600'>
            <i className="mdi mdi-close text-xl font-bold"></i>
          </button>
        </div>

        <div className='flex flex-col md:flex-row gap-6 p-6'>
          <div className='md:w-1/3 space-y-6'>
            <div className='bg-[#191c24] rounded-xl p-6 border border-gray-700 shadow'>
              <div className='flex items-center gap-4 mb-4'>
                <FaIdCard className='text-4xl text-indigo-400' />
                <div>
                  <h2 className='font-semibold text-lg text-white'>
                    {leadInfo?.lead?.name || 'N/A'}
                  </h2>
                  <p className='flex items-center gap-2 text-gray-400'>
                    <FaEnvelope/> {leadInfo?.lead?.email || 'N/A'}
                  </p>
                  <p className='flex items-center gap-2 text-gray-300'>
                    <FaPhoneAlt /> {leadInfo?.lead?.contact || 'N/A'}
                  </p>
                </div>
              </div>

              <div className='space-y-2 text-gray-300 text-sm'>
                <p className='flex items-center gap-2 text-gray-300'>
                  <FaUserAlt /> Client: {leadInfo.lead?.client_name || 'N/A'}
                </p>
                <p className='flex items-center gap-2 text-gray-300'>
                  <FaTasks /> Lead Collected for:{' '}
                  {leadInfo.lead?.lead_category_name || 'N/A'}
                </p>
              </div>
            </div>

            {/* Collected Details */}
            <div className='bg-[#191c24] rounded-xl p-6 border border-gray-700 shadow'>
                <h3 className='font-semibold text-xl mb-2 text-white'>Collection Details</h3>

                {leadInfo.lead?.details?.length ? (
                    <ul className='list-disc pl-5 space-y-1 text-gray-300'>
                        {leadInfo.lead.details.map(item => (
                            <li key={item.id}>
                                <span className='font-medium'>{item.field_name}:</span>{' '} {item.field_data}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className='text-gray-500'>No Collected details available</p>
                )}
            </div>
          </div>

          {/* Right Panel */}
          <div className='flex-1 bg-[#191c24] rounded-xl p-6 border border-gray-700 shadow overflow-auto h-[calc(100vh - 150px)]'>
            {/* Lead Summary */}
            <div className='border-b mb-6 pb-4'>
              <h3 className="font-semibold border-b border-gray-600 mb-4 text-white text-2xl">Active Panel</h3>
              <div className='text-white grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div className='mb-4'>
                    <h4 className='text-white text-xl'>Followup Details</h4>
                    {followup?.followupDetails?.length ? (
                        <div className='space-y-3'>
                          {followup.followupDetails.map((item,id) => (
                            <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                              <p>Next Followup: {item.next_followp_date}</p>
                              <p>Response Date: {item.response_date}</p>
                              <p>Status: {item.response_status}</p>
                              <p>Telecaller: {item.telecaller?.emp_name}</p>
                            </div>
                          ))}
                        </div>
                    ) : (
                      <p className='text-gray-400 mt-2'>No Followup Available</p>
                    )}
                </div>

                <div className='mb-4'>
                  <h4 className='text-white mb-4 text-xl'>Followup History</h4>
                  {followup?.followupHistory?.length ? (
                    <div className='space-y-3'>
                      {followup.followupHistory.map((item,id) => (
                        <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                          <p>Allocated On: {item.allocated_date}</p>
                          <p>Assign To: {item.telecaller_name}</p>
                          <p>Note: {item.note}</p>
                          <p>Final Status: {item.final_status}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className='text-gray-400 mt-2'>No Followp History</p>
                  )}
                </div>
              </div>

              <div className='mb-4'>
                <h4 className='text-white text-xl mb-4'>Call Records</h4>
                {followup?.callRecords?.length ? (
                  <div className='space-y-3 text-white'>
                    {followup.callRecords.map((item, id) => (
                      <div className='p-3 bg-gray-700/40 rounded-lg border bordr-gray-600 space-y-2'>
                        <p>Record Date: {item.record_date}</p>
                        {item.record_file && (
                          <audio controls className='w-full'>
                            <source src={item.record_file} type='audio/mpeg'/>
                          </audio>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className='text-gray-400'>No Call Records Available</p>
                )}
              </div>

                <div className='mb-4'>
                  <h4 className='text-white mb-4 text-xl'>Waste Leads</h4>
                  {followup?.wasteLeads?.length ? (
                    <div className='space-y-3 text-white'>
                      {followup.wasteLeads.map((item,id) => (
                        <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                          <p>Waste Marked Date: {item.waste_marked_date}</p>
                          <p>Assign To: {item.telecaller_info?.name}</p>
                          <p>Reason: {item.reason}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className='text-gray-400 mt-2'>No Followp History</p>
                  )}
                </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
