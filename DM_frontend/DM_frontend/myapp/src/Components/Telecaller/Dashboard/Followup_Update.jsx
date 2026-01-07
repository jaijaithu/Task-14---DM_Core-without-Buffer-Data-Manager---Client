import React, { useEffect, useState } from 'react'; 
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import config from '../../../utils/config';
import Telecaller_sidebar from '../Telecaller_sidebar';
import Telecaller_topbar from '../Telecaller_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { 
  FaArrowLeft, FaCalendar, FaCircle, FaCommentDots, FaEnvelope, FaIdCard, 
  FaInfoCircle, FaPhoneAlt, FaStickyNote, FaTasks, FaUser, FaUserAlt, FaUserCheck 
} from 'react-icons/fa';

// Waste Modal Component (unchanged)
const WasteModal = ({ leadId, userId, onClose, onWaste }) => {
  const [reason, setReason] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${config.baseurl}wasted_databank/`, {
        lead_id: leadId,
        user_id: userId,
        reason: reason,
      });

      if (res.status === 200) {
        toast.success('Lead marked as Waste successfully');
        onWaste();
        onClose();
      } else {
        toast.error('Failed to mark lead as waste');
      }
    } catch (error) {
      console.error('Error while marking waste:', error);
      toast.error('Something went wrong!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70  flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-lg w-96 text-white">
        <h2 className="text-xl font-bold mb-4">Reason for Waste</h2>
        <form onSubmit={handleSubmit}>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for marking this lead as waste..."
            className="w-full p-2 mb-4 rounded bg-gray-800 text-white border border-gray-600"
            required
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-400"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Followup_Update() {
  const { id } = useParams();  // Use useParams instead of location.state
  const location = useLocation()
  const leadId = location.state?.lead_id;
  const userId = localStorage.getItem('user_id');
  const navigate = useNavigate();
  console.log('leadId',leadId)
  const [followupDetails, setFollowupDetails] = useState([]);
  const [followupStatus, setFollowupStatus] = useState([]);
  const [joined, setJoined] = useState([]);
  const [closed, setClosed] = useState([]);
  const [wasted, setWasted] = useState([]);
  const [followup, setFollowup] = useState(null)
  const [showWasteModal, setShowWasteModal] = useState(false);
  const [showFollowupDetails, setShowFollowupDetails] = useState(false)
  const [showFollowupHistory, setShowFollowupHistory] = useState(false)
  const [showCallRecords, setShowCallRecords] = useState(false)
  const [responseStatus, setResponseStatus] = useState('');
  const [nextFollowupDate, setNextFollowupDate] = useState('');
  const [responseText, setResponseText] = useState('');
  const [callRecording, setCallRecording] = useState(null);

  useEffect(() => {
    const fetchFollowupDetails = async () => {
      if (!leadId) return toast.error('No Lead ID provided');

      try {
        const [followupRes, databankRes, historyRes, callrecordRes] = await Promise.all([
          axios.get(`${config.baseurl}get_followup_detail/?lead_id=${leadId}`),
          axios.get(`${config.baseurl}get_databank/?lead_id=${leadId}`),
          axios.get(`${config.baseurl}get_followup_history/?lead_id=${leadId}`),
          axios.get(`${config.baseurl}get_lead_callrecord/?lead_id=${leadId}`),
        ]);

        if (followupRes.status === 200 && databankRes.status === 200 && historyRes.status === 200 && callrecordRes.status === 200) {
          setFollowupDetails({ followup: followupRes.data.data, databank: databankRes.data.data, followupHistory: historyRes.data.data, callRecords: callrecordRes.data.data });
        } else {
          toast.error('No Data found');
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to fetch data');
      }
    };

    fetchFollowupDetails();
  }, [leadId]);
  console.log('followupDetails',followupDetails)

  useEffect(() => {
    const fetchFollowupStatus = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_followup_status/`);
        if (res.status === 200) setFollowupStatus(res.data.data);
      } catch (error) {
        console.error(error);
        toast.error('Failed to fetch followup status');
      }
    };
    fetchFollowupStatus();
  }, []);

  useEffect(() => {
    if(followupDetails.followup?.[0]){
      setResponseStatus(followupDetails.followup[0].response_status || '');
      setNextFollowupDate(followupDetails.followup[0].next_followup_date || '');
      setResponseText(followupDetails.followup[0].response || '');
    }
  }, [followupDetails]);


  const handleJoined = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${config.baseurl}joined_databank/`, { lead_id: leadId, user_id: userId });
      if (res.status === 200) {
        setJoined(res.data.data)
        toast.success('Successfully joined the data')
      }else {
        toast.error('No Data Found')
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed while updating data');
    }
  };

  const handleClosed = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${config.baseurl}closed_databank/`, { lead_id: leadId, user_id: userId });
      if (res.status === 200) {
        setClosed(res.data.data)
        toast.success('Successfully Closed the data')
      }
      else {
        toast.error('No Data Found')
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed while updating data');
    }
  };

  const refreshWasted = async () => {
    try {
      const res = await axios.get(`${config.baseurl}get_waste_lead/`, { params: {lead_id: leadId} });
      if (res.status === 200) {
        setWasted(res.data.data)
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('lead_id', leadId);
    formData.append('user_id', userId);
    formData.append('response_status', responseStatus);
    formData.append('next_followup_date', nextFollowupDate);
    formData.append('response', responseText);
    if(callRecording) formData.append('call_recording', callRecording);

    try {
      const res = await axios.post(`${config.baseurl}update_followup/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.status === 200) {
        toast.success('Followup updated successfully');
        navigate(-1);
      } else {
        toast.error('Failed to update followup');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred while updating');
    }
  };

  const latestFollowup = followupDetails.followup?.[followupDetails.followup.length - 1];

  return (
    <div className="flex min-h-screen bg-black text-white">
      <div className="md:w-52 fixed min-h-screen bg-gray-800 shadow-lg">
        <Telecaller_sidebar />
      </div>

      <div className="md:ml-52 flex flex-col w-full">
        <Telecaller_topbar />

        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/hr_dashboard' },
            { label: 'Followup Update', path: `/followup_update/${leadId}` }
          ]}
        />

        <div className="flex gap-6 p-6 flex-1 flex-col md:flex-row">
          {/* Left Panel */}
          <div className="w-full md:w-1/3 space-y-6 h-[calc(100vh-150px)]">
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 shadow-lg">
              <div className="flex items-center gap-4 border-b border-gray-700 pb-4 mb-4">
                <FaIdCard className="text-3xl text-indigo-400" />
                <div>
                  <h2 className="font-semibold text-xl text-white">
                    {followupDetails.databank?.[0]?.lead?.name || 'N/A'}
                  </h2>
                  <p className="flex items-center gap-2 text-gray-300 mt-1">
                    <FaEnvelope /> {followupDetails.databank?.[0]?.lead?.email || 'N/A'}
                  </p>
                  <p className="flex items-center gap-2 text-gray-300 mt-1">
                    <FaPhoneAlt /> {followupDetails.databank?.[0]?.lead?.contact || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="space-y-2 mb-6">
                <p className="flex items-center gap-2 text-gray-300">
                  <FaUserAlt /> Client: {followupDetails.databank?.[0]?.lead?.client_name || 'N/A'}
                </p>
                <p className="flex items-center gap-2 text-gray-300">
                  <FaTasks /> Lead Category: {followupDetails.databank?.[0]?.lead?.lead_category_name || 'N/A'}
                </p>
                <p className="flex items-center gap-2 text-gray-300">
                  <FaCalendar /> Allocated On: {followupDetails.databank?.[0]?.allocated_date || 'N/A'}
                </p>
              </div>
            </div>


            <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 shadow-lg mt-6"> 
              {/* HR Name */}
              <div className='flex items-center gap-2 mb-2'>
                <FaPhoneAlt size={20} className='text-indigo-400'/>
                <h3 className='text-lg font-semibold text-white'>
                  HR - {latestFollowup?.telecaller?.emp_name || "N/A"}
                </h3>
              </div>

              {/* Response Status */}
              <div className='flex items-center gap-2 mb-2'>
                <FaInfoCircle size={20} className='text-indigo-400'/>
                <p className='text-gray-300'>
                  <span className='font-medium'>Response Status:</span>{" "}
                  {latestFollowup?.response_status || "N/A"}
                </p>
              </div>

              {/* Response Date */}
              <div className='flex items-center gap-2 mb-2'>
                <FaInfoCircle size={20} className='text-indigo-400'/>
                <p className='text-gray-300'>
                  <span className='font-medium'>Response Date:</span>{" "}
                  {latestFollowup?.response_date || "N/A"}
                </p>
              </div>

              {/* Response */}
              <div className='flex items-start gap-2'>
                <FaStickyNote size={20} className='text-indigo-400'/>
                <p className='text-gray-300'>
                  <span className='font-medium'>Response:</span>{" "}
                  {latestFollowup?.response || "N/A"}
                </p>
              </div>
            </div>

            <div className='bg-gray-900 rounded-xl p-6 border border-gray-700 shadow-lg mt-6'>
              <h3 className='text-xl font-semibold text-white mb-4'>{followupDetails.databank?.[0]?.lead?.name || 'N/A'} - Collection Details</h3>
              {followupDetails.databank?.[0]?.lead?.details?.length ? (
                <ul className='list-disc list-inside space-y-2 text-gray-300'>
                  {followupDetails.databank?.[0]?.lead?.details.map((items,index) => (
                    <li key={index}>
                      <span className='font-semibold'>{items.field_name}:</span> {items.field_data}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className='text-gray-400'>No collection Details found</p>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <div className="flex-1 bg-gray-900 rounded-xl p-6 border border-gray-700 shadow-lg">
            <div className='grid grid-cols-3 border-b border-gray-600 mb-4'>
              <div onClick={handleJoined} className='mb-4 flex gap-2 text-green-500 cursor-pointer'>
                <FaUserCheck size={20} />
                <h2>Lead Joined</h2>
              </div>
              <div onClick={handleClosed} className='text-red-500 mb-4 flex gap-2 cursor-pointer'>
                <FaUserCheck size={20}/>
                <h2>Closed Lead</h2>
              </div>
              <div onClick={() => setShowWasteModal(true)} className='text-yellow-500 mb-4 flex gap-2 cursor-pointer'>
                <FaUserCheck size={20}/>
                <h2>Marked as Waste</h2>
              </div>
            </div>

            {showWasteModal && (
              <WasteModal
                leadId={leadId}
                userId={userId}
                onClose={() => setShowWasteModal(false)}
                onWaste={refreshWasted}
              />
            )}

            <div className='bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg max-w-2xl mx-auto mt-4'>
              <div className='flex flex-col md:flex-row justify-between items-center text-center gap-4 mb-3'>
                <span>{followupDetails.databank?.[0]?.lead?.name || 'N/A'}</span>
                <span>
                  Next Followup Details: {
                    followupDetails.followup?.length
                      ? (() => {
                          // Get all valid next_followup_date values
                          const dates = followupDetails.followup
                            .map(item => item.next_followup_date)
                            .filter(Boolean);

                          // If no valid dates, show today
                          return dates.length
                            ? dates.sort((a, b) => new Date(a) - new Date(b))[0]
                            : new Date().toISOString().split('T')[0];
                        })()
                      : new Date().toISOString().split('T')[0]
                  }
                </span>
              </div>
              <h3 className='text-xl font-semibold text-white mb-4'>Followup Update</h3>
              <form className='space-y-4' encType='multipart/form-data' onSubmit={handleUpdate}>
                <div>
                  <label htmlFor='response_status' className='block text-gray-300 font-medium mb-1'>Response</label>
                  <select id='response_status' name='response_status'
                    value={responseStatus} onChange={(e) => setResponseStatus(e.target.value)}
                    className='w-full p-2 rounded bg-gray-900 text-white border border-gray-600'
                  >
                    <option value="">Select Response</option>
                    {followupStatus.map((item) => (
                      <option key={item.id} value={item.status_name}>
                        {item.status_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="next_followup_date" className='block text-gray-300 font-medium mb-1'>Next Follow Up Date</label>
                  <input type="date" id='next_followup_date' name='next_followup_date'
                    value={nextFollowupDate} onChange={(e) => setNextFollowupDate(e.target.value)}
                    className='w-full p-2 rounded bg-gray-900 text-white border border-gray-600'
                  />
                </div>
                <div>
                  <label htmlFor="response" className='block text-gray-300 font-medium mb-1'>Reason</label>
                  <textarea name="response" id="response" rows={4}
                    value={responseText} onChange={(e) => setResponseText(e.target.value)}
                    className='w-full p-2 rounded bg-gray-800 text-white border border-gray-600'
                    placeholder='Enter Reason...'
                  />
                </div>
                <div>
                  <label htmlFor="call_recording" className='block text-gray-300 font-medium mb-1'>Call Recording</label>
                  <input type="file" id='call_recording' name='call_recording' accept='call_recording/' 
                    onChange={(e) => setCallRecording(e.target.files[0])}
                    className='file:bg-white file:border file:border-gray-600 file:text-black file:px-2 file:py-1 file:rounded file:cursor-pointer w-full text-gray-300' 
                  />
                </div>
                <div className='flex gap-4 mt-6'>
                  <button type='submit'
                    className='bg-indigo-500 hover:bg-indigo-600 text-white font-medium px-3 py-2 rounded'
                  >
                    Update
                  </button>
                  <button type='button'
                    className='bg-gray-500 hover:bg-gray-600 text-white font-medium px-3 py-2 rounded'
                    onClick={() => navigate(-1)}
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>

            <div className='mt-6'>
              <h4
                className='font-semibold mb-2 cursor-pointer text-xl'
                onClick={() => setShowFollowupDetails(!showFollowupDetails)}
              >
                Followup Details
              </h4>

              {showFollowupDetails && (
                followupDetails?.followup?.length ? (
                  (() => {
                    const validFollowups = followupDetails.followup.filter(item => {
                      // If next_followup_date is null, use today's date
                      const nextDate = item.next_followup_date || new Date().toISOString().split("T")[0];

                      return (
                        nextDate &&
                        item.response_date &&
                        (item.response_status && item.response_status.trim() !== "") &&
                        item.telecaller?.emp_name
                      );
                    });

                    return validFollowups.length ? (
                      <div className='space-y-3'>
                        {validFollowups.map((item, id) => (
                          <div
                            key={id}
                            className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'
                          >
                            <p className='font-medium'>
                              Next Followup: {item.next_followup_date || new Date().toISOString().split("T")[0]}
                            </p>
                            <p className='font-medium'>Response Date: {item.response_date}</p>
                            <p className='font-medium'>Status: {item.response_status || "N/A"}</p>
                            <p className='font-medium'>Telecaller: {item.telecaller?.emp_name || "N/A"}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className='text-gray-400'>No Followup Details Available</p>
                    );
                  })()
                ) : (
                  <p className='text-gray-400'>No Followup Details Available</p>
                )
              )}
            </div>

            <div className='mt-6'>
              <h4 className='font-semibold mb-2 cursor-pointer text-xl'
                onClick={() => setShowFollowupHistory(!showFollowupHistory)}
              >
                Followup History
              </h4>
              {showFollowupHistory && (
                followupDetails.followupHistory?.length ? (
                  <div className='space-y-3'>
                    {followupDetails.followupHistory.map((item,id) => (
                      <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                        <p className='font-medium'>Allocated On: {item.allocated_date}</p>
                        <p className='font-medium'>Assigned To: {item.telecaller_name}</p>
                        <p className='font-medium'>Note: {item.note}</p>
                        <p className='font-medium'>Final Status: {item.final_status}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className='text-gray-400'>No Followup Details Available</p>
                )
              )}
            </div>

            <div className='mt-6'>
                <h4 className='font-semibold mb-2 cursor-pointer text-xl'
                  onClick={() => setShowCallRecords(!showCallRecords)}
                >Call Records</h4>
                {showCallRecords && (
                  followupDetails.callRecords?.length ? (
                      <div className='space-y-3'>
                          {followupDetails.callRecords.map((item, id) => (
                              <div key={id} className='p-3 bg-gray-700/40 rounded-lg border border-gray-600'>
                                  <p className='font-medium'>Record Date: {item.record_date}</p>
                                  <p className='font-medium'>Record File: {item.record_file && (
                                    <audio controls className='w-full'>
                                      <source src={item.record_file} type='audio/mpeg'/>
                                    </audio>
                                  )}</p>
                              </div>
                          ))}
                      </div>
                  ) : (
                      <p className='text-gray-400'>No Call Records Available</p>
                  )
                )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
