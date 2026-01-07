import axios from 'axios';
import React, { useEffect, useState } from 'react';
import config from '../../../utils/config';
import { IoClose } from 'react-icons/io5';
import { FaTimes } from 'react-icons/fa';

export default function DailyWorkDetails({ isOpen, onClose, task }) {
  if (!isOpen || !task) return null;

  const taskId = task?.id;
  const [search, setSearch] = useState('');
  const [dailyWork, setDailyWork] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  
const filteredDate = (dailyWork || []).filter(item => {
  const itemDate = new Date(item.collect_date);
  const from = fromDate ? new Date(fromDate) : null;
  const to = toDate ? new Date(toDate) : null;

  let isInDateRange = true;
  if (from && itemDate < from) isInDateRange = false;
  if (to && itemDate > to) isInDateRange = false;

  const searchTerm = search.trim().toLowerCase();

  const matchesSearch = !searchTerm || (
    (item.collect_date && item.collect_date.toLowerCase().includes(searchTerm)) ||
    (item.title && item.title.toLowerCase().includes(searchTerm)) ||
    (item.description && item.description.toLowerCase().includes(searchTerm))
  );

  return isInDateRange && matchesSearch;
});

  useEffect(() => {
    const fetchDailyWork = async () => {
      try {
        const res = await axios.get(`${config.baseurl}get_daily_work/${taskId}`);
        if (res.status === 200) {
          setDailyWork(res.data.data || []);
        } else {
          setDailyWork([]);
        }
      } catch (error) {
        console.error('Error fetching daily work:', error);
        setDailyWork([]);
      }
    };
    if (taskId) fetchDailyWork();
  }, [taskId]);

  useEffect(() => {
    console.log('daily work',dailyWork)
  },[dailyWork])

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-start p-4 overflow-y-auto">
      <div className="bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Work Details</h2>
          <button onClick={onClose}>
            <IoClose size={24} className="text-red-500 hover:text-red-600 cursor-pointer" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block mb-1 font-semibold text-white">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full bg-[#191c24] text-white px-3 py-2 rounded border"
            />
          </div>
          <div>
            <label className="block mb-1 font-semibold text-white">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full bg-[#191c24] text-white px-3 py-2 rounded border"
            />
          </div>
        </div>

        <div className="flex w-full mb-6">
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 text-white rounded-md bg-gray-800"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="ml-2 px-3 py-2 text-white bg-red-500 hover:bg-red-600 rounded-md"
            >
              <IoClose />
            </button>
          )}
        </div>

        {filteredDate.length === 0 ? (
          <p className="text-gray-400">No daily works found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead>
                <tr className="text-gray-400 border-b border-gray-700 text-center">
                  <th className="px-3 py-2 whitespace-nowrap">Date</th>
                  <th className="px-3 py-2 whitespace-nowrap">Title</th>
                  <th className="px-3 py-2 whitespace-nowrap">Description</th>
                  <th className="px-3 py-2 whitespace-nowrap">Action</th>
                  <th className="px-3 py-2 whitespace-nowrap">Target Achieved</th>
                  <th className="px-3 py-2 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredDate
                  .filter((work) =>
                    work.title?.toLowerCase().includes(search.toLowerCase())
                  )
                  .map((work, index) => (
                    <tr
                      key={work.id || index}
                      className="border-b border-gray-700 text-center"
                    >
                      <td className="px-3 py-2 whitespace-nowrap">{work.collect_date}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{work.title}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{work.description}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedTask(work);
                            setModalOpen(true);
                          }}
                          className="text-sm items-center px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">{work.verified_target}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {work.status === 1 ? (
                          <span className="border border-green-500 text-green-500 px-3 py-1 rounded text-sm">
                            Verified
                          </span>
                        ) : (
                          <span className="border border-yellow-500 text-yellow-500 px-3 py-1 rounded text-sm">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for social promotions */}
      {modalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-center p-4 overflow-y-auto">
          <div className="bg-[#191c24] rounded-xl w-full max-w-5xl p-6 m-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Social Media Promotions</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-red-500 hover:text-red-600 text-2xl"
              >
                <FaTimes />
              </button>
            </div>

            <div className="space-y-4">
              {(selectedTask.social_promotions || []).length > 0 ? (
                selectedTask.social_promotions.map((promo, idx) => (
                  <div
                    key={promo.id || idx}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#1f2230] p-4 rounded-lg"
                  >
                    <div>
                      <label className="block mb-1 font-semibold text-white">Platform Name</label>
                      <input
                        type="text"
                        readOnly
                        value={promo.platform}
                        className="w-full bg-[#2a2d3a] text-white px-3 py-2 rounded border"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-semibold text-white">Promotion Achieved</label>
                      <input
                        type="text"
                        readOnly
                        value={promo.target_achieved}
                        className="w-full bg-[#2a2d3a] text-white px-3 py-2 rounded border"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block mb-1 font-semibold text-white">Target</label>
                      <input
                        type="text"
                        readOnly
                        value={promo.target_achieved}
                        className="w-full bg-[#2a2d3a] text-white px-3 py-2 rounded border"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block mb-1 font-semibold text-white">URLs</label>
                      <input
                        type="text"
                        readOnly
                        value={promo.urls}
                        className="w-full bg-[#2a2d3a] text-white px-3 py-2 rounded border"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block mb-1 font-semibold text-white">Remarks</label>
                      <input
                        type="text"
                        readOnly
                        value={promo.remarks}
                        className="w-full bg-[#2a2d3a] text-white px-3 py-2 rounded border"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-gray-400">No social promotions found</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
