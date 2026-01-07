import React, { useEffect, useState } from 'react';
import Manager_sidebar from '../Manager_sidebar';
import Manager_topbar from '../Manager_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { FaCircle, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';

export default function PlatformReport() {
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [socialPlatform, setSocialPlatform] = useState([]);

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchSocialPlatforms = async () => {
    try {
        const res = await axios.get(`${config.baseurl}social_media_promotion/`);
        if (res.status === 200) {
          const rawData = Array.isArray(res.data) ? res.data : res.data.data || [];
          console.log("Raw API Data:", rawData);

          const totalLeads = rawData.length;

          const grouped = rawData.reduce((acc, item) => {
            const platform = item.platform || "Unknown";
            const date = new Date(item.created_at).toISOString().split("T")[0];
            if (!acc[platform]) acc[platform] = {};
            if (!acc[platform][date]) {
            acc[platform][date] = { created_date: date, count: 1 };
            } else {
            acc[platform][date].count += 1;
            }
            return acc;
          }, {});

          const formatted = Object.entries(grouped).map(([platform, datesObj]) => {
            const totalCount = Object.values(datesObj).reduce((sum, d) => sum + d.count, 0);
            return {
            platform,
            assigned_target: totalLeads,
            target_achieved: totalCount,
            dates: Object.values(datesObj),
            created_at: Object.values(datesObj)[0]?.created_date,
            };
        });

        console.log("Formatted Data:", formatted);
        setSocialPlatform(formatted);
        } else {
        toast.error("No data found");
        }
    } catch (error) {
        console.log("Failed to fetch social media platform data:", error);
        toast.error("Failed to fetch social media platforms");
    }
  };

  useEffect(() => {
    fetchSocialPlatforms();
  }, []);

  const handleRefresh = () => {
    setFromDate('');
    setToDate('');
    fetchSocialPlatforms();
  };

  const handleFilter = () => {
    let filtered = [...socialPlatform];

    console.log('fromDate', fromDate)
    if (fromDate) {
      filtered = filtered.filter(
        (item) => new Date(item.created_at) >= new Date(fromDate)
      );
      console.log('After fromDate filter:', filtered.length, filtered)
    }
    
    console.log('toDate', toDate)
    if (toDate) {
      filtered = filtered.filter(
        (item) => new Date(item.created_at) <= new Date(toDate)
      );
      console.log('After toDate filter:', filtered.length, filtered)
    }

    setSocialPlatform(filtered);
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedData = [...socialPlatform].sort((a, b) => {
    if (!sortConfig.key) return 0;
    let aValue = a[sortConfig.key] || '';
    let bValue = b[sortConfig.key] || '';
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredData = sortedData.filter((item) =>
    (item.platform || '').toLowerCase().includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * itemPerPage;
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage);
  const totalPages = Math.ceil(filteredData.length / itemPerPage);

  return (
    <div className="flex bg-gray-950 min-h-screen text-gray-100">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed bg-gray-900 border-r border-gray-800">
        <Manager_sidebar />
      </div>

      {/* Main Section */}
      <div className="flex-1 md:ml-52 flex flex-col">
        <Manager_topbar />
        <Breadcrumb
          items={[
            { label: 'Platform Management', path: '/data_manager_platform_manager' },
            { label: 'Platform Report', path: '/platform_report' },
          ]}
        />

        {/* Filters */}
        <div className="p-6">
          <div className="bg-gray-900 border border-gray-800 p-4 rounded-xl shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
            <button
              onClick={handleRefresh}
              className="flex justify-center items-center bg-blue-600 hover:bg-blue-700 transition-all text-white font-medium px-4 py-2 rounded-lg shadow-md"
            >
              All Platform Data
            </button>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 w-full"
            />

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 w-full"
            />

            <button
              onClick={handleFilter}
              className="flex justify-center items-center gap-2 bg-green-600 hover:bg-green-700 transition-all text-white font-medium px-4 py-2 rounded-lg shadow-md"
            >
              <FaSearch />
            </button>
          </div>
        </div>

        {/* Search & Pagination */}
        <div className="flex flex-col md:flex-row justify-between items-center px-6 pb-2">
          <div className="flex items-center gap-2 mb-3 md:mb-0">
            <span className="text-sm text-gray-400">Rows per page:</span>
            <select
              value={itemPerPage}
              onChange={(e) => setItemPerPage(Number(e.target.value))}
              className="px-3 py-1 rounded-lg bg-gray-800 border border-gray-700 text-white"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search Platform..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-blue-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-2 text-red-400 hover:text-red-500 mdi mdi-close"
              />
            )}
          </div>
        </div>

        {/* Data Section */}
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 border-b border-gray-800 pb-2">
            Platforms ({filteredData.length})
          </h2>

          {pagination.length > 0 ? (
            <div className="space-y-4">
              {pagination.map((platform, index) => (
                <div
                  key={index}
                  className="bg-gray-900 border border-gray-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <FaCircle className="text-blue-500 text-xs" />
                      <h3 className="text-lg font-semibold">{platform.platform}</h3>
                    </div>
                    <span className="text-xs text-gray-400">
                      Created: {new Date(platform.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-sm text-gray-300 mb-2">
                    <span className="font-medium text-white">Total Leads / Collected Lead</span>{' '}
                    {platform.assigned_target} / {platform.target_achieved}
                  </p>

                  {platform.dates?.length > 0 && (
                    <div className="mt-2 pl-4 border-l border-gray-700 space-y-1">
                      {platform.dates.map((item, id) => (
                        <div key={id} className="text-sm text-gray-400 flex items-center gap-2">
                          <FaCircle className="text-gray-600 text-[6px]" />
                          <span>{new Date(item.created_date).toLocaleDateString()}</span>
                          <span className="ml-2">Count: {item.count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No Platform data found.</p>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 pb-6">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-lg border border-gray-700 text-sm ${
                currentPage === 1
                  ? 'text-gray-500 cursor-not-allowed'
                  : 'hover:bg-gray-800'
              }`}
            >
              Prev
            </button>
            <span className="text-sm text-gray-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-lg border border-gray-700 text-sm ${
                currentPage === totalPages
                  ? 'text-gray-500 cursor-not-allowed'
                  : 'hover:bg-gray-800'
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
