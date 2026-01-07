import React, { useEffect, useState } from 'react';
import Manager_sidebar from '../Manager_sidebar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import axios from 'axios';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import Manager_topbar from '../Manager_topbar';
import { FaPlus } from 'react-icons/fa';
import { BiFile } from 'react-icons/bi';

export default function Platform_Management() {
  const { id } = useParams(); // will be undefined here
  const navigate = useNavigate();
  const [platform, setPlatform] = useState([]);
  const [platformLeads, setPlatformLeads] = useState([]);
  const [formData, setFormData] = useState({ platform_name: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch all platforms
  useEffect(() => {
    const fetchPlatform = async () => {
      try {
        const platformRes = await axios.get(`${config.baseurl}get_all_platforms/`);
        if (platformRes.status === 200) {
          setPlatform(platformRes.data.data);
        } else {
          toast.error('No data found');
        }
      } catch (error) {
        console.log('Error while fetching data:', error);
        toast.error('Failed to fetch platform data');
      }
    };
    fetchPlatform();
  }, []);
  // console.log('platforms:', platform);

useEffect(() => {
  const fetchLeadsAndCount = async () => {
    try {
      const leadsRes = await axios.get(`${config.baseurl}get_all_leads/`);
      const allLeads = leadsRes.data.data;

const updatedPlatforms = platform.map((plat) => {
  const platformName = (plat.platform_name || '').trim().toLowerCase();

  // Step 1: Filter only relevant leads for this platform
  let filteredLeads = allLeads.filter((lead) => {
    const source = (lead.source || '').trim().toLowerCase();
    const promoPlatform = (lead.promotion_platform || '').trim().toLowerCase();
    return (
      (source && source === platformName) ||
      (promoPlatform && promoPlatform === platformName)
    );
  });

  // Step 2: Remove duplicates (same email or contact)
  const uniqueLeads = filteredLeads.filter(
    (lead, index, self) =>
      index ===
      self.findIndex(
        (t) =>
          (t.email && t.email === lead.email) ||
          (t.contact && t.contact === lead.contact)
      )
  );

  return {
    ...plat,
    platform_total_count: uniqueLeads.length,
  };
});

      console.log('✅ Updated Platform Counts:', updatedPlatforms);
      setPlatform(updatedPlatforms);
    } catch (error) {
      console.error('Error fetching platform lead counts:', error);
    }
  };

  if (platform.length > 0) fetchLeadsAndCount();
}, [platform.length]);


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.platform_name) {
      toast.error('Please fill the field');
      return;
    }

    // ✅ Fetch user_id from localStorage
    const userId = localStorage.getItem('user_id');
    const company_id = platform[0]?.company_id
    if (!userId && !company_id) {
      toast.error('User not found. Please login again.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${config.baseurl}add_platforms/`, {
        platform_name: formData.platform_name,
        user_id: userId, // ✅ include in request body
        company_id: company_id
      });

      if (res.status === 201) {
        toast.success('Platform added successfully!');
        setPlatform((prev) => [...prev, res.data]);
        setFormData({ platform_name: '' });
        setModalOpen(false);
      }
    } catch (error) {
      console.error('Failed to save platform:', error);
      toast.error(error.response?.data?.message || 'Error while saving platform');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-[#191c24]">
        <Manager_sidebar />
      </div>

      {/* Main content */}
      <div className="md:ml-52 w-full min-h-screen bg-black flex flex-col">
        <Manager_topbar />
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/data_manager_dashboard' },
            { label: 'Platform Management', path: '/data_manager_platform_management' },
          ]}
        />

        <div className="p-6">
          <div className="flex flex-row justify-end items-center mb-6 space-x-2">
            <button
              className="flex flex-row gap-1 p-2 border border-red-500 text-red-500 rounded-lg hover:text-red-600 hover:border-red-600"
              onClick={() => navigate(`/platform_report`)}
            >
              <BiFile /> Reports
            </button>

            <button
              className="flex flex-row gap-1 p-2 border border-green-500 text-green-500 rounded-lg hover:text-green-600 hover:border-green-600"
              onClick={() => setModalOpen(true)}
            >
              <FaPlus /> Add Platforms
            </button>
          </div>
        </div>

        {/* Platform Cards */}
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {platform.length > 0 ? (
              platform.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#191c24] w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto hover:bg-gray-800 transition"
                  onClick={() => navigate(`/social_media_platform/${item.id}`)}
                >
                  <div className="flex items-center justify-between w-full">
                    <p className="text-md font-bold text-white">
                      {item.platform_name} - ({item.platform_total_count})
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    Click to view all leads collected from this platform
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center col-span-full">
                No Platforms Found
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Add Platform Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-[#191c24] text-white rounded-2xl p-6 w-full max-w-2xl m-auto">
            <form className="bg-[#191c24] rounded-xl max-w-2xl w-full m-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">Add Data Platform</h2>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Platform Name</label>
                <input
                  type="text"
                  name="platform_name"
                  value={formData.platform_name}
                  onChange={handleChange}
                  placeholder="Enter Platform Name"
                  className="w-full p-2 rounded-lg bg-gray-800 border border-gray-700 mb-2"
                />
              </div>
            </form>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => setFormData({ platform_name: '' })}
                className="text-gray-500 hover:bg-gray-600 hover:text-white w-full py-2 rounded-lg mt-4 border border-gray-600"
              >
                {loading ? 'Clearing...' : 'Clear'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="text-blue-500 hover:bg-blue-600 hover:text-white w-full py-2 rounded-lg mt-4 border border-blue-600"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-red-500 hover:text-red-600 w-full py-2 rounded-lg mt-4 border border-red-600"
              >
                {loading ? 'Closing...' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
