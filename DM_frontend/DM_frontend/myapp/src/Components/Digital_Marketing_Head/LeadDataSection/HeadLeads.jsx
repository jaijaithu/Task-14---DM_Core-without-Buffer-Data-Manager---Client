import React, { useEffect, useState } from 'react';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { FaSortDown, FaSortUp, FaTimes, FaSearch, FaFileAlt } from 'react-icons/fa';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function HeadLeads() {
    const navigate = useNavigate()
    const [search, setSearch] = useState('');
    const [leadCategory, setLeadCategory] = useState([]);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [isFeildModalOpen, setIsFeildModalOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [selectedField, setSelectedField] = useState(null);

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    useEffect(() => {
    const fetchLeadsAndCategories = async () => {
        try {
        // Fetch categories and leads in parallel
        const [leadCategoryRes, leadRes] = await Promise.all([
            axios.get(`${config.baseurl}get_all_lead_category/`),
            axios.get(`${config.baseurl}get_all_leads/`)
        ]);

        if (leadCategoryRes.status === 200 && leadRes.status === 200) {
            const uniqueCategories = leadCategoryRes.data.data
            const leadsData = leadRes.data.data;
            console.log('leadsData',leadsData)
            console.log('uniqueCategories',uniqueCategories)

            // Merge leads into their respective categories
            const merged = uniqueCategories.map(cat => {
            const filteredLeads = leadsData.filter(
                l =>
                l.task_assign === cat.task_assign &&        // same task
                l.lead_category === cat.leadCategory_id     // leads belonging to this category
            );
            console.log('filterdLeads',filteredLeads)

            return {
                ...cat,
                leads: filteredLeads
            };
            });

            console.log('Merged categories with leads:', merged);
            setLeadCategory(merged);
        } else {
            toast.error('No data found');
        }
        } catch (error) {
        console.error('Error fetching leads and categories:', error);
        toast.error('Failed to fetch data');
        }
    };

    fetchLeadsAndCategories();
    }, []);
    
    useEffect(() => (
        console.log('lead category',leadCategory)
    ),[leadCategory])

// Group lead categories by client safely + include social media platforms
const clientsCategories = Array.from(
  leadCategory.reduce((map, item) => {
    const clientName = item.client_name || "Unknown"; // fallback if undefined

    if (!map.has(clientName)) {
      map.set(clientName, {
        ...item,
        leadCategories: [
          {
            id: item.leadCategory_id,
            name: item.leadCategory_name || "Unknown",
            social_media_platforms: item.social_media_platforms || [] // ✅ include platforms
          }
        ]
      });
    } else {
      const client = map.get(clientName);
      if (client && client.leadCategories) {
        client.leadCategories.push({
          id: item.leadCategory_id,
          name: item.leadCategory_name || "Unknown",
          social_media_platforms: item.social_media_platforms || [] // ✅ include platforms
        });
      }
    }
    return map;
  }, new Map()).values()
);


console.log('clientsCategories',clientsCategories)

    const sortedData = [...clientsCategories].sort((a, b) => {
        if (!sortConfig.key) return 0;
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const filteredData = sortedData.filter((items) =>
        Object.values(items).some((item) =>
            String(item).toLowerCase().includes(search.toLowerCase())
        )
    );

    console.log('filteredData',filteredData)

    return (
        <div className="flex">
            <div className="md:w-52 md:fixed h-screen bg-gray-900 shadow-lg">
                <Head_sidebar />
            </div>
            <div className="md:ml-52 w-full min-h-screen bg-[#121212] flex flex-col">
                <Head_topbar />
                <Breadcrumb
                    items={[
                        { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
                        { label: 'Lead Collection', path: '/head_leads' },
                    ]}
                />

                <div className="p-6">
                    <div className="rounded-xl p-6 bg-[#191c24] shadow-xl border border-gray-800">
                        {/* Header with Search */}
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold text-white mb-3 md:mb-0">
                                Clients for Lead Collection
                            </h2>
                            <div className="flex items-center bg-gray-800 rounded-lg px-3 py-2 w-full md:w-64">
                                <FaSearch className="text-gray-400 mr-2" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-transparent outline-none text-white placeholder-gray-400"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        className="ml-2 text-gray-400 hover:text-red-500"
                                    >
                                        <FaTimes />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-white border-separate border-spacing-y-1">
                                <thead>
                                    <tr className="bg-gray-800/50 text-gray-300">
                                        {['No', 'Client Name', 'Start Date', 'End Date', 'Lead Category', 'Fields']
                                            .map((header, idx) => (
                                                <th
                                                    key={idx}
                                                    className="px-3 py-3 text-center whitespace-nowrap cursor-pointer select-none"
                                                    onClick={() => idx !== 0 && idx !== 4 && idx !== 5 && handleSort(header.toLowerCase().replace(/\s/g, '_'))}
                                                >
                                                    <div className="flex justify-center items-center gap-1">
                                                        {header}
                                                        {sortConfig.key === header.toLowerCase().replace(/\s/g, '_') ? (
                                                            sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                                        ) : idx !== 0 && idx !== 4 && idx !== 5 ? (
                                                            <FaSortDown />
                                                        ) : null}
                                                    </div>
                                                </th>
                                            ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-gray-500 py-4 text-center whitespace-nowrap">
                                                No Task Found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredData.map((items, index) => (
                                            <tr key={items.id} className="bg-gray-800/30 hover:bg-gray-800 transition">
                                                <td className="py-2 px-3 text-center whitespace-nowrap">{index + 1}</td>
                                                <td className="py-2 px-3 text-center whitespace-nowrap">{items.client_name}</td>
                                                <td className="py-2 px-3 text-center whitespace-nowrap">{items.from_date}</td>
                                                <td className="py-2 px-3 text-center whitespace-nowrap">{items.due_date}</td>
                                                <td className="py-2 px-3 text-center whitespace-nowrap">
                                                    <div className="flex flex-col items-center">
                                                        {items.leadCategories.map((cat, id) => (
                                                            <button
                                                                key={id}
                                                                onClick={() =>
                                                                navigate('/head_lead_data_list', {
                                                                    state: { 
                                                                        selectedLead: items, 
                                                                        leadCategoryId: cat.id, 
                                                                        leadCategoryName: cat.name, 
                                                                        socialMediaPlatforms: cat.socialMediaPlatforms || [] 
                                                                    },
                                                                })
                                                                }
                                                                className="border border-amber-500 text-amber-500 px-3 py-1 rounded-lg cursor-pointer hover:bg-amber-500 hover:text-white transition mb-1"
                                                            >
                                                                {cat.name} Lead Collection
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="py-2 px-3 text-center whitespace-nowrap">
                                                    <div className="flex flex-col items-center">
                                                        {items.leadCategories.map((cat, idx) => (
                                                        <div key={idx} className="mb-1">
                                                            <button
                                                            onClick={() => { 
                                                                const selected = leadCategory.find(c => c.leadCategory_name === cat.name && c.client_name === items.client_name);
                                                                console.log("selectedField", selected);  // ✅ you’ll see the full object
                                                                setSelectedField(selected);
                                                                setIsFeildModalOpen(true);
                                                            }}
                                                            className="text-white px-3 py-1 rounded-lg cursor-pointer w-full"
                                                            >
                                                            <FaFileAlt />
                                                            </button>
                                                        </div>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side Modal */}
            {isFeildModalOpen && selectedField && (
                <div className="fixed top-24 right-6 z-50 w-80 bg-[#1e2533] rounded-lg shadow-xl border border-gray-700 p-5 animate-fadeIn">
                    
                    {/* Modal Header */}
                    <div className="flex justify-between items-center mb-3 border-b border-gray-700 pb-2">
                        <h2 className="text-base font-semibold text-white tracking-wide w-full text-center">
                            Fields – <span>{selectedField?.leadCategory_name}</span>
                        </h2>
                        <button
                            onClick={() => setIsFeildModalOpen(false)}
                            className="absolute top-4 right-4 text-red-400 hover:text-red-500 transition-colors duration-200"
                            aria-label="Close"
                        >
                            <FaTimes size={18} />
                        </button>
                    </div>

                    {/* Modal Body */}
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {selectedField.leads && selectedField.leads.length > 0 ? (
                            Array.from(
                                new Map(
                                    selectedField.leads
                                        .flatMap(lead => lead.details || [])
                                        .map(detail => [detail.field_name, detail])
                                ).values()
                            ).map((detail) => (
                                <div
                                    key={detail.id}
                                    className="flex justify-center p-2 bg-gray-800 rounded-md hover:bg-indigo-600 hover:shadow-md hover:scale-[1.02] transition-all duration-200"
                                >
                                    <span className="font-medium text-white text-sm">{detail.field_name}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-xs italic text-center py-3">
                                No fields found for this category.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
