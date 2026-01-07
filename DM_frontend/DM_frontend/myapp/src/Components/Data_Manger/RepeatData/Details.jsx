import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaUserAlt } from 'react-icons/fa'
import { IoClose } from 'react-icons/io5'
import config from '../../../utils/config'
import { toast } from 'react-toastify'

export default function Details({isOpen, onClose, items}) {
    if (!isOpen || !items)
        return 0

    console.log('items',items)
    const leadId = items.latest_followup?.lead
  const [leadDetails, setLeadDetails] = useState([])

  useEffect(() => {
    const fetchLeadDetails = async () => {
      if (!leadId) {
        toast.error('No task id is provided')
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

        if (responses.every(r => r.status === 200)) {
          setLeadDetails({
            dataBank: responses[0].data.data,
            callRecords: responses[1].data.data,
            wasteLeads: responses[2].data.data,
            followupDetails: responses[3].data.data,
            followupHistory: responses[4].data.data
          })
        } else {
          toast.error('Error occurred while loading data')
        }
      } catch (error) {
        console.error('Error fetching lead details:', error)
        toast.error('Error while fetching the data')
      }
    }

    fetchLeadDetails()
  }, [leadId])

  const leadInfo = leadDetails?.dataBank?.[0] || {}
return (
    <div className='fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto p-4'>
      <div className='bg-[#1f2430] rounded-2xl w-full max-w-5xl mt-10 shadow-2xl border border-gray-800 relative'>
        
        {/* Header */}
        <div className='flex justify-between items-center border-b border-gray-700 px-6 py-4'>
          <h2 className='text-2xl font-semibold text-white tracking-wide'>Lead Details</h2>
          <button
            onClick={onClose}
            className='text-gray-400 hover:text-red-500 transition-all duration-200'
          >
            <IoClose size={26} />
          </button>
        </div>

        {/* Main Body */}
        <div className='flex flex-col md:flex-row gap-6 p-6'>

          {/* Left Section */}
          <div className='md:w-1/3 space-y-6'>

            {/* Lead Info Card */}
            <div className='bg-[#262b36] rounded-xl p-6 border border-gray-700 shadow-md'>
              <div className='flex items-center gap-4 mb-4'>
                <div className='bg-indigo-500/10 p-3 rounded-full'>
                  <FaIdCard className='text-3xl text-indigo-400' />
                </div>
                <div>
                  <h2 className='font-semibold text-lg text-white'>
                    {leadInfo?.lead?.name || 'N/A'}
                  </h2>
                  <p className='flex items-center gap-2 text-gray-400 text-sm'>
                    <FaEnvelope /> {leadInfo?.lead?.email || 'N/A'}
                  </p>
                  <p className='flex items-center gap-2 text-gray-400 text-sm'>
                    <FaPhoneAlt /> {leadInfo?.lead?.contact || 'N/A'}
                  </p>
                </div>
              </div>

              <div className='space-y-3 text-gray-300 text-sm'>
                <p className='flex items-center gap-2'>
                  <FaUserAlt className='text-indigo-300' /> Client:
                  <span className='text-gray-200 font-medium'>
                    {leadInfo.lead?.client_name || 'N/A'}
                  </span>
                </p>
                <p className='flex items-center gap-2'>
                  <FaTasks className='text-indigo-300' /> Lead Category:
                  <span className='text-gray-200 font-medium'>
                    {leadInfo.lead?.lead_category_name || 'N/A'}
                  </span>
                </p>
              </div>
            </div>

            {/* Collected Details */}
            <div className='bg-[#191c24] rounded-xl p-6 border border-gray-700 shadow-md'>
              <h3 className='font-semibold text-lg text-white mb-3 border-b border-gray-700 pb-2'>
                Collection Details
              </h3>
              {leadInfo.lead?.details?.length ? (
                <ul className='list-disc pl-5 space-y-1 text-gray-300'>
                  {leadInfo.lead.details.map(item => (
                    <li key={item.id}>
                      <span className='font-medium text-gray-100'>{item.field_name}:</span>{' '}
                      {item.field_data}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className='text-gray-500 text-sm'>No collected details available</p>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className='flex-1 bg-[#191c24] rounded-xl p-6 border border-gray-700 shadow-md overflow-auto max-h-[80vh]'>
            
            {/* Active Panel */}
            <h3 className='font-semibold text-2xl text-white mb-6 border-b border-gray-700 pb-2'>
              Active Panel
            </h3>

            <div className='grid grid-cols-1 md:grid-cols-2'>
                {/* Followup Details */}
                <div className='mb-8'>
                <h4 className='text-white text-xl mb-3'>Followup Details</h4>
                {leadDetails?.followupDetails?.length ? (
                    <div className='space-y-3'>
                    {leadDetails.followupDetails.map((item, id) => (
                        <div key={id} className='p-4 bg-gray-700/30 rounded-lg border border-gray-600'>
                        <p className='text-white'><span className='font-medium text-gray-100'>Next Followup:</span>{' '} {item.next_followp_date}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Response Date:</span>{' '} {item.response_date}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Status:</span>{' '} {item.response_status}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Telecaller:</span>{' '} {item.telecaller.emp_name}</p>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className='text-gray-400 text-sm'>No followup available</p>
                )}
                </div>

                {/* Followup History */}
                <div className='mb-8'>
                <h4 className='text-white text-xl mb-3'>Followup History</h4>
                {leadDetails?.followupHistory?.length ? (
                    <div className='space-y-3'>
                    {leadDetails.followupHistory.map((item, id) => (
                        <div key={id} className='p-4 bg-gray-700/30 rounded-lg border border-gray-600'>
                        <p className='text-white'><span className='font-medium text-gray-100'>Allocated On:</span>{' '} {item.allocated_date}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Assign To:</span>{' '} {item.telecaller_name}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Note:</span>{' '} {item.note}</p>
                        <p className='text-white'><span className='font-medium text-gray-100'>Final Status:</span>{' '} {item.final_status}</p>
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className='text-gray-400 text-sm'>No followup history available</p>
                )}
                </div>

                {/* Call Records */}
                <div>
                <h4 className='text-white text-xl mb-3'>Call Records</h4>
                {leadDetails?.callRecords?.length ? (
                    <div className='space-y-3'>
                    {leadDetails.callRecords.map((item, id) => (
                        <div key={id} className='p-4 bg-gray-700/30 rounded-lg border border-gray-600'>
                        <p><span className='font-medium text-gray-100'>Record Date:</span> {item.record_date}</p>
                        {item.record_file && (
                            <audio controls className='w-full mt-2 rounded'>
                            <source src={item.record_file} type='audio/mpeg' />
                            </audio>
                        )}
                        </div>
                    ))}
                    </div>
                ) : (
                    <p className='text-gray-400 text-sm'>No call records available</p>
                )}
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
