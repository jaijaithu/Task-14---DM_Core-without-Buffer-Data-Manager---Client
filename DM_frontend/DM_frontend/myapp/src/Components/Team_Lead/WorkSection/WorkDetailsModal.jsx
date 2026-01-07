import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
import config from '../../../utils/config';
import { FaDownload } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function WorkDetailsModal({ isOpen, onClose, items }) {
  const userId = localStorage.getItem("user_id");
  const [workDetails, setWorkDetails] = useState([]);
  const [selectedSocialMediaPromotion, setSelectedSocialMediaPromotion] = useState(null);
  const [verifyItem, setVerifyItem] = useState(null);
  const [workAllocate, setWorkAllocate] = useState([])

  const taskId = items?.id;

  const fetchWorkDetails = async () => {
    if (!taskId) return;
    try {
      const res = await axios.get(`${config.baseurl}get_daily_work/${taskId}`);
      setWorkDetails(res.data?.data || []);
    } catch (error) {
      console.error('Error fetching work details', error);
    }
  };

  useEffect(() => {
    fetchWorkDetails();
  }, [taskId]);

  const fetchWorkAllocate = async () => {
    try {
      const response = await axios.get(`${config.baseurl}list_TL_work_allocated/${userId}/`);
      if (response.data.status === 200) {
        setWorkAllocate(response.data.data);
      } else {
        toast.error("Failed to fetch data")
      }
    } catch (error) {
      toast.error("Failed to fetch work");
      console.log("Error:", error)
    } 
  }

  useEffect(() => {
    fetchWorkAllocate()
  }, [])


  console.log('work details',workDetails)

  if (!isOpen || !items) return null;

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

  return (
    <div className='fixed inset-0 bg-black/60 flex justify-center items-center p-4 overflow-y-auto z-50'>
      <div className='bg-[#191c24] rounded-xl w-full max-w-6xl p-6'>
        {/* Header */}
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-bold text-white'>Work Details</h2>
          <button onClick={onClose}>
            <IoClose size={24} className='text-red-500 hover:text-red-600' />
          </button>
        </div>

        {/* Table */}
        <div className='overflow-x-auto'>
          <table className='min-w-full text-sm text-center text-white'>
            <thead>
              <tr className='text-gray-400 border-b border-gray-700'>
                <th className='px-3 py-2 whitespace-nowrap'>Date</th>
                <th className='px-3 py-2 whitespace-nowrap'>Title</th>
                <th className='px-3 py-2 whitespace-nowrap'>Description</th>
                <th className='px-3 py-2 whitespace-nowrap'>Social Media</th>
                <th className='px-3 py-2 whitespace-nowrap'>File</th>
                <th className='px-3 py-2 whitespace-nowrap'>Target</th>
                <th className='px-3 py-2 whitespace-nowrap'>Verified Target</th>
                <th className='px-3 py-2 whitespace-nowrap'>Verification</th>
              </tr>
            </thead>
            <tbody>
              {workDetails.length > 0 ? (
                workDetails.map((item, index) => (
                  <tr key={index} className='border-b border-gray-800'>
                    <td className='px-3 py-2 whitespace-nowrap'>{item.collect_date || '-'}</td>
                    <td className='px-3 py-2 whitespace-nowrap'>{item.title || '-'}</td>
                    <td className='px-3 py-2 whitespace-nowrap'>{item.description || '-'}</td>
                    <td className='px-3 py-2 whitespace-nowrap'>
                      <div className="flex items-center justify-center">
                        <button
                          onClick={() => setSelectedSocialMediaPromotion(item.social_promotions)}
                          className='px-2 py-1 border border-blue-500 text-blue-500 rounded hover:bg-blue-500 hover:text-white'
                        >
                          View
                        </button>
                      </div>
                    </td>
                    <td className='px-3 py-2 whitespace-nowrap'>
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
                        <span className='text-gray-400'>No File</span>
                      )}
                    </td>
                    <td className='px-3 py-2 whitespace-nowrap'>{item.achieved_target ?? '-'}</td>
                    <td className='px-3 py-2 whitespace-nowrap'>{item.verified_target ?? '-'}</td>
                    <td className='px-3 py-2 whitespace-nowrap'>
                      {item.status === 1 ? (
                        <span className='text-green-500 font-semibold'>Verified</span>
                      ) : (
                        <button
                          onClick={() => setVerifyItem(item)}
                          className='text-yellow-400 font-semibold'
                        >
                          Pending
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan='8' className='px-3 py-4 text-gray-400 whitespace-nowrap'>
                    No work details available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modals */}
        {selectedSocialMediaPromotion && (
          <SocialMediaModal
            promotions={selectedSocialMediaPromotion}
            onClose={() => setSelectedSocialMediaPromotion(null)}
          />
        )}

        {verifyItem && (
          <VerifyModal
            item={verifyItem}
            onClose={() => setVerifyItem(null)}
            onVerified={async (newVerifiedTarget) => {
              try {
                await axios.post(`${config.baseurl}verify_works/${verifyItem.id}`, {
                  verified_target: newVerifiedTarget,
                  status: 1
                });
                console.log()

                setWorkDetails(prev =>
                  prev.map(w =>
                    w.id === verifyItem.id
                      ? { ...w, verified_target: newVerifiedTarget, status: 1 }
                      : w
                  )
                );

                // Get work assign ID safely
                const workAssignId = verifyItem.task?.work_assign || verifyItem.work_assign;
                console.log("Using WorkAssign ID:", workAssignId);

                if (workAssignId) {
                  const response = await axios.post(`${config.baseurl}update_work_assign/${workAssignId}`);
                  console.log("✅ update_work_assign response:", response.data);
                  await fetchWorkAllocate()
                } else {
                  console.error("❌ WorkAssign ID not found in verifyItem");
                }

                setVerifyItem(null);
              } catch (error) {
                console.error('Verification failed:', error);
                if (error.response) {
                  console.error('Backend error response:', error.response.data);
                }
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

/* SocialMediaModal Component */

function SocialMediaModal({ promotions, onClose }) {
  const handleDownloads = async (file) => {
    if (!file) return;

    try {
      const response = await fetch(`${config.imgurl}/${file}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = file.split('/').pop(); // Gets filename from path
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('File download failed:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl p-6 overflow-hidden">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-4">
          <h2 className="text-xl font-semibold text-white">Social Media Promotions</h2>
          <button onClick={onClose} aria-label="Close">
            <IoClose size={26} className="text-red-500 hover:text-red-600 transition" />
          </button>
        </div>

        {/* Promotions Content */}
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 custom-scrollbar">
          {promotions?.length > 0 ? (
            promotions.map((p, idx) => (
              <div key={idx} className="border border-gray-700 rounded-lg overflow-hidden shadow-sm">
                <table className="w-full text-sm text-white text-center">
                  <thead className="bg-gray-800 text-gray-400">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">Platform</th>
                      <th className="py-3 px-4 whitespace-nowrap">Achieved</th>
                      <th className="py-3 px-4 whitespace-nowrap">Screenshots</th>
                      <th className="py-3 px-4 whitespace-nowrap">URLs</th>
                      <th className="py-3 px-4 whitespace-nowrap">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-900">
                    <tr className="border-t border-gray-700 hover:bg-gray-800 transition">
                      <td className="py-3 px-4 whitespace-nowrap">{p.platform || '-'}</td>
                      <td className="py-3 px-4 whitespace-nowrap">{p.target_achieved || '-'}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {p.screenshots ? (
                          <button
                            onClick={() => handleDownloads(p.screenshots)}
                            className="items-center cursor-pointer gap-2 text-blue-400 hover:text-blue-500"
                          >
                            View
                          </button>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {p.urls ? (
                          <a
                            href={p.urls}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-400 hover:underline"
                          >
                            Link
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{p.remarks || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 py-6 whitespace-nowrap">No promotions data available.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* VerifyModal Component */
function VerifyModal({ item, onClose, onVerified }) {
  const [verifiedTarget, setVerifiedTarget] = useState(item.verified_target ?? '');

  return (
    <div className='fixed inset-0 bg-black/50 flex justify-center items-center p-4 z-50'>
      <div className='bg-[#1f2937] rounded-xl max-w-md w-full p-6'>
        <div className='flex justify-between items-center mb-4'>
          <h3 className='text-lg font-semibold text-white'>Verify Daily Task</h3>
          <button onClick={onClose}>
            <IoClose size={24} className='text-red-500 hover:text-red-600' />
          </button>
        </div>
        <div className='text-gray-300 mb-4 space-y-2'>
          <p><span className='font-semibold'>Achieved Target:</span> {item.achieved_target ?? '-'}</p>
          <div>
            <label className='block text-sm font-semibold mb-1'>Verified Target:</label>
            <input
              type='number'
              value={verifiedTarget}
              onChange={e => setVerifiedTarget(e.target.value)}
              className='w-full px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:border-blue-500'
              placeholder='Enter verified target'
            />
          </div>
        </div>
        <button
          onClick={() => onVerified(verifiedTarget)}
          className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mt-2'
        >
          Verify
        </button>
      </div>
    </div>
  );
}
