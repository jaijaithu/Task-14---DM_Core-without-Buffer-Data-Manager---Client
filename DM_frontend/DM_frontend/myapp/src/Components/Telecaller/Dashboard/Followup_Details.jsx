import React, { useEffect, useState } from 'react';  
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCalendar, FaEnvelope, FaIdCard, FaPhoneAlt, FaTasks, FaUser, FaUserAlt } from 'react-icons/fa';
import { FaCircleInfo } from 'react-icons/fa6';
import axios from 'axios';
import { toast } from 'react-toastify';

import config from '../../../utils/config';
import Telecaller_sidebar from '../Telecaller_sidebar';
import Telecaller_topbar from '../Telecaller_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';

export default function Followup_Details() {
    const location = useLocation();
    const navigate = useNavigate();
    const leadId = location.state?.leadId;
    const userId = localStorage.getItem('user_id')
    const [leadCallRecord, setLeadCallRecord] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeadDetails = async () => {
            if (!leadId) {
                toast.error('No lead ID provided');
                setLoading(false);
                return;
            }

            try {
                const endpoints = [
                    'get_databank',
                    'get_lead_callrecord',
                    'get_waste_lead',
                    'get_followup_detail',
                    'get_followup_history',
                ];

                const requests = endpoints.map(endpoint =>
                    axios.get(`${config.baseurl}${endpoint}/?lead_id=${leadId}`)
                );

                const responses = await Promise.all(requests);

                if (responses.every(res => res.status === 200)) {
                    setLeadCallRecord({
                        databank: responses[0].data.data,
                        callRecords: responses[1].data.data,
                        wasteLeads: responses[2].data.data,
                        followupDetails: responses[3].data.data,
                        followupHistory: responses[4].data.data,
                    });
                } else {
                    toast.error('Some data could not be loaded.');
                }
            } catch (error) {
                console.error('Error fetching followup data:', error);
                toast.error('Failed to fetch followup data.');
            } finally {
                setLoading(false);
            }
        };

        fetchLeadDetails();
    }, [leadId]);

    console.log('fetchLeadDetails', leadCallRecord)

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-black text-white text-lg font-medium">
                Loading lead details...
            </div>
        );
    }

    const leadInfo = leadCallRecord.databank?.[0] || {};

    return (
        <div className="flex h-screen bg-black text-white">

            {/* Sidebar */}
            <div className="md:w-52 fixed min-h-screen bg-gray-800">
                <Telecaller_sidebar />
            </div>

            {/* Main Content */}
            <div className="md:ml-52 flex flex-col w-full">

                <Telecaller_topbar />

                <Breadcrumb
                    items={[
                        { label: 'Dashboard', path: '/hr_dashboard' },
                        { label: 'Followup Details', path: '/followup_details' },
                    ]}
                />

                <div className="flex gap-6 p-4 flex-1">

                    {/* Left Panel: Lead Info */}
                    <div className="w-1/3 space-y-6 overflow-y-auto h-[calc(100vh-150px)]">

                        {/* Lead Card */}
                        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 shadow">
                            <div className="flex items-center gap-4 mb-3">
                                <FaIdCard className="text-3xl text-indigo-400" />
                                <div>
                                    <h2 className="font-semibold text-lg">{leadInfo.lead?.name || 'N/A'}</h2>
                                    <p className="flex items-center gap-2 text-gray-300">
                                        <FaEnvelope /> {leadInfo.lead?.email || 'N/A'}
                                    </p>
                                    <p className="flex items-center gap-2 text-gray-300">
                                        <FaPhoneAlt /> {leadInfo.lead?.contact || 'N/A'}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <p className="flex items-center gap-2 text-gray-300">
                                    <FaUserAlt/>Client: {leadInfo.lead?.client_name}
                                </p>
                                <p className="flex items-center gap-2 text-gray-300">
                                    <FaTasks/>Lead Collected for: {leadInfo.lead?.lead_category_name}
                                </p>
                            </div>

                            <button
                                onClick={() => navigate(-1)}
                                className="mt-4 flex items-center gap-2 text-indigo-400 hover:underline font-medium"
                            >
                                <FaArrowLeft /> Back
                            </button>
                        </div>

                        {/* Collected Details */}
                        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 shadow">
                            <h3 className="font-semibold text-lg mb-2">Collected Details</h3>

                            {leadInfo.lead?.details?.length ? (
                                <ul className="list-disc pl-5 space-y-1 text-gray-300">
                                    {leadInfo.lead.details.map(item => (
                                        <li key={item.id}>
                                            <span className="font-medium">{item.field_name}:</span> {item.field_data}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500">No collected details available.</p>
                            )}
                        </div>

                    </div>

                    {/* Right Panel: Follow-up Data */}
                    <div className="flex-1 bg-gray-900 rounded-xl p-6 border border-gray-700 shadow overflow-auto h-[calc(100vh-150px)]">

                        {/* Lead Summary */}
                        <div className="border-b mb-6 pb-4">
                            <div className="flex items-center gap-6">
                                <FaIdCard className="text-3xl text-indigo-400" />
                                <div className="flex-1">
                                    <h2 className="font-semibold text-lg">{leadInfo.lead?.name || 'N/A'}</h2>
                                    <p className="flex items-center gap-2 text-gray-300">
                                        <FaEnvelope /> {leadInfo.lead?.email || 'N/A'}
                                    </p>
                                    <p className="flex items-center gap-2 text-gray-300">
                                        <FaPhoneAlt /> {leadInfo.lead?.contact || 'N/A'}
                                    </p>
                                    <p className="flex items-center gap-2 text-gray-300">
                                        <FaCircleInfo /> HR Status: {leadInfo.lead_status || 'N/A'}
                                    </p>
                                </div>
                                <div className="text-gray-300 space-y-1">
                                    <h3 className='font-semibold'>Status</h3>
                                    <p><FaCalendar className="inline mr-1" /> Collected On: {leadInfo.followup_date || 'N/A'}</p>
                                    <p><FaUser className="inline mr-1" /> Collected by: {leadInfo.lead?.collected_by_name || 'N/A'}</p>
                                </div>
                            </div>
                        </div>

                        <div className='text-white grid grid-cols-1 md:grid-cols-2 gap-4'>

                            {/* Waste Leads */}
                            <div>
                                <h4 className='font-semibold mb-2'>Waste Leads</h4>
                                {leadCallRecord.wasteLeads?.length ? (
                                    <div className='space-y-3'>
                                        {leadCallRecord.wasteLeads.map((item, id) => (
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

                            {/* Call Records */}
                            <div>
                                <h4 className='font-semibold mb-2'>Call Records</h4>
                                {leadCallRecord.callRecords?.length ? (
                                    <div className='space-y-3'>
                                        {leadCallRecord.callRecords.map((item, id) => (
                                            <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600 space-y-2'>
                                                <p className='font-medium'>Record Date: {item.record_date}</p>
                                                {item.record_file && (
                                                    <audio controls className='w-full'>
                                                        <source src={item.record_file} type="audio/mpeg"/>
                                                    </audio>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className='text-gray-400'>No Call Records Available</p>
                                )}
                            </div>

                            {/* Followup Details */}
                            <div>
                            <h4 className='font-semibold mb-2'>Followup Details</h4>
                            {leadCallRecord.followupDetails?.length ? (
                                (() => {
                                // Keep only items where ALL fields are present
                                const validFollowups = leadCallRecord.followupDetails.filter(
                                    item =>
                                    item.next_followup_date &&
                                    item.response_date &&
                                    item.response_status &&
                                    item.telecaller?.emp_name
                                );

                                return validFollowups.length ? (
                                    <div className='space-y-3'>
                                    {validFollowups.map((item, id) => (
                                        <div
                                        key={id}
                                        className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                                        >
                                        <p className='font-medium'>Next Followup: {item.next_followup_date}</p>
                                        <p className='font-medium'>Response Date: {item.response_date}</p>
                                        <p className='font-medium'>Status: {item.response_status}</p>
                                        <p className='font-medium'>Telecaller: {item.telecaller.emp_name}</p>
                                        </div>
                                    ))}
                                    </div>
                                ) : (
                                    <p className='text-gray-400'>No Followup Details Available</p>
                                );
                                })()
                            ) : (
                                <p className='text-gray-400'>No Followup Details Available</p>
                            )}
                            </div>

                            {/* Followup History */}
                            <div>
                                <h4 className='font-semibold mb-2'>Followup History</h4>
                                {leadCallRecord.followupHistory?.length ? (
                                    <div className='space-y-3'>
                                        {leadCallRecord.followupHistory.map((item, id) => (
                                            <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                                                <p className='font-medium'>Allocated On: {item.allocated_date}</p>
                                                <p className='font-medium'>Assigned To: {item.telecaller_name}</p>
                                                <p className='font-medium'>Note: {item.note}</p>
                                                <p className='font-medium'>Final Status: {item.final_status}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className='text-gray-400'>No Followup History Available</p>
                                )}
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
