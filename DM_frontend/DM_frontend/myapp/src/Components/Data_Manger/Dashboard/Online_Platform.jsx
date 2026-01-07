import axios from 'axios'; 
import React, { useEffect, useState, useMemo } from 'react';
import config from '../../../utils/config';
import { toast } from 'react-toastify';
import Manager_sidebar from '../Manager_sidebar';
import Manager_topbar from '../Manager_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';
import { FaFileExcel, FaFilePdf, FaSearch, FaSortDown, FaSortUp } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Online_Platform() {
  const { id } = useParams();
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [platformLeads, setPlatformLeads] = useState([]);
  const [platformName, setPlatformName] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [itemPerPage, setItemPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // ✅ Fetch platform leads only once when `id` changes
  const fetchPlatformLeads = async () => {
    console.log('🔄 Fetching leads for platform ID:', id);
    try {
      const [platformRes, leadsRes] = await axios.all([
        axios.get(`${config.baseurl}get_platform_lead/${id}`),
        axios.get(`${config.baseurl}get_all_databank/`),
      ]);

      if (platformRes.status === 200 && leadsRes.status === 200) {
        const platformLead = platformRes.data.data || [];
        const leads = leadsRes.data.data || [];

        console.log('📦 Raw platform data:', platformLead);
        console.log('📦 All leads:', leads);

        const combinedLeads = platformLead.flatMap((platform) => {
          const platformName = (platform.platform || '').trim().toLowerCase();

          const matchingLeads = leads
            .filter((items) => {
              const source = (items.lead.source || '').trim().toLowerCase();
              return source === platformName;
            })
            .map((items) => ({
              ...items,
              platform: platform.platform,
              platform_id: platform.id,
            }));

          return matchingLeads;
        });

        console.log('🎯 Filtered combined leads:', combinedLeads);

        // 🧹 Remove duplicate emails or contacts
        const uniqueLeads = combinedLeads.filter(
          (item, index, self) =>
            index ===
            self.findIndex(
              (t) =>
                (t.lead.email && t.lead.email === item.lead.email) ||
                (t.lead.contact && t.lead.contact === item.lead.contact)
            )
        );

        console.log('🧩 Unique Leads Count:', uniqueLeads.length);

        setPlatformLeads(uniqueLeads);
      }
    } catch (error) {
      console.error('❌ Failed to fetch platform leads:', error);
      toast.error('Failed to fetch platform leads');
    }
  };

  useEffect(() => {
    if (id) {
      fetchPlatformLeads();
    }
  }, [id]);

  console.log('📊 Final Platform Leads State:', platformLeads);

  const handleRefresh = () => {
    setFromDate('');
    setToDate('');
    setSearch('');
    fetchPlatformLeads();
  };

  // ✅ Filter by date
  const handleFilter = () => {
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    const filtered = platformLeads.filter((lead) => {
      const date = new Date(lead.allocated_date);
      if (from && date < from) return false;
      if (to && date > to) return false;
      return true;
    });

    setPlatformLeads(filtered);
  };

  // ✅ Sorting
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedData = [...platformLeads].sort((a,b) => {
    if (!sortConfig.key)
      return 0
    
    let aValue = ''
    let bValue = ''
    
    switch(sortConfig.key){
        case 'allocated_date':
          aValue = a.allocated_date
          bValue = b.allocated_date
          break
        case 'name':
          aValue = a.lead.name
          bValue = b.lead.name
          break
        case 'email':
          aValue = a.lead.email
          bValue = b.lead.email
          break
        case 'contact':
          aValue = a.lead.contact
          bValue = b.lead.contact
          break
        case 'collected_by_name':
          aValue = a.lead.collected_by_name
          bValue = b.lead.collected_by_name
          break
        case 'lead_category_name':
          aValue = a.lead.lead_category_name
          bValue = b.lead.lead_category_name
          break
        case 'lead_status':
          aValue = a.lead_status
          bValue = b.lead_status
          break
        default:
          aValue = a[sortConfig.key] || ''
          bValue = b[sortConfig.key] || ''
    }
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });


  // ✅ Search filter
  const filteredData = sortedData.filter((item) => {
    const searchLower = search.toLowerCase();
    return (
      (item.allocated_date || '').toLowerCase().includes(searchLower) ||
      (item.lead.name || '').toLowerCase().includes(searchLower) ||
      (item.lead.email || '').toLowerCase().includes(searchLower) ||
      (item.lead.contact || '').toLowerCase().includes(searchLower) ||
      (item.lead.collected_by_name || '').toLowerCase().includes(searchLower) ||
      (item.lead.lead_category_name || '').toLowerCase().includes(searchLower) ||
      (item.lead_status || '').toLowerCase().includes(searchLower)
    );
  });

  // ✅ Pagination
  const startIndex = (currentPage - 1) * itemPerPage;
  const pagination = filteredData.slice(startIndex, startIndex + itemPerPage);
  const totalPages = Math.ceil(filteredData.length / itemPerPage);

  // ✅ Export to PDF
  const handlePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Social Media Platform Leads', 14, 15);
    autoTable(doc, {
      head: [['No', 'Collected Date', 'Full Name', 'Email Id', 'Contact', 'Client Name', 'Collected For', 'Collected By', 'Status']],
      body: filteredData.map((items, index) => [
        index + 1,
        items.allocated_date || '',
        items.lead.name || '',
        items.lead.email || '',
        items.lead.contact || '',
        items.lead.client_name || '',
        items.lead.lead_category_name || '',
        items.lead.collected_by_name || '',
        items.lead_status || '',
      ]),
      startY: 25,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 2, overflow: 'hidden', cellWidth: 'auto' },
    });
    doc.save('SocialMediaPlatform.pdf');
  };

  // ✅ Export to Excel
  const handleExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredData.map((items, index) => ({
        No: index + 1,
        'Collected Date': items.allocated_date,
        'Full Name': items.lead.name,
        'Email Id': items.lead.email,
        Contact: items.lead.contact,
        'Client Name': items.lead.client_name,
        'Collected For': items.lead.lead_category_name,
        'Collected By': items.lead.collected_by_name,
        Status: items.lead_status,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'SocialMediaPlatform');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'SocialMediaPlatform.xlsx');
  };

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Manager_sidebar />
      </div>

      <div className="md:ml-52 w-full min-h-screen bg-black flex flex-col">
        <Manager_topbar />
        <Breadcrumb
          items={[
            { label: 'Platform Management', path: '/data_manager_platform_management' },
            { label: 'Platform Leads', path: `/social_media_platform/${id}` },
          ]}
        />

        <div className="p-6">
          <div className="rounded-xl p-6 bg-[#191c24] shadow-xl">
            {/* Header + Buttons */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white mb-3 md:mb-0">
                {filteredData.length > 0
                  ? `${filteredData[0].platform} Lead List - (${filteredData.length})`
                  : `Social Media Lead List - (${filteredData.length})` 
                } 
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={handleRefresh}
                  className="items-center text-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg w-full"
                >
                  All Data
                </button>
                <button
                  className="p-2 border border-red-600 text-red-500 rounded-lg hover:bg-red-600 hover:text-white"
                  onClick={handlePDF}
                >
                  <FaFilePdf /> PDF
                </button>
                <button
                  className="p-2 border border-green-600 text-green-500 rounded-lg hover:bg-green-600 hover:text-white"
                  onClick={handleExcel}
                >
                  <FaFileExcel /> Excel
                </button>
              </div>
            </div>

            {/* Filter Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full"
              />
              <button
                onClick={handleFilter}
                className="flex justify-center items-center gap-2 border border-green-600 text-white font-medium px-4 py-2 rounded-lg shadow-md"
              >
                <FaSearch /> Filter
              </button>
            </div>

            {/* Search + Pagination */}
            <div className="flex flex-row justify-between items-center mb-4 gap-3">
              <div className="flex items-center text-sm text-white">
                <select
                  value={itemPerPage}
                  onChange={(e) => setItemPerPage(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>

              <div className="relative w-full md:w-1/3">
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-white border border-gray-700 rounded-lg">
                <thead>
                <tr className="bg-gray-800 text-center">
                    {[
                    { label: 'No', key: null },
                    { label: 'Collected Date', key: 'allocated_date' },
                    { label: 'Full Name', key: 'name' },
                    { label: 'Email Id', key: 'email' },
                    { label: 'Contact', key: 'contact' },
                    { label: 'Client Name', key: 'client_name' },
                    { label: 'Collected For', key: 'lead_category_name' },
                    { label: 'Collected By', key: 'collected_by_name' },
                    { label: 'Status', key: 'lead_status' },
                    ].map((col, i) => (
                    <th
                        key={i}
                        className="px-3 py-2 whitespace-nowrap cursor-pointer select-none"
                        onClick={() => col.key && handleSort(col.key)}
                    >
                        <div className="flex justify-center items-center gap-1">
                        {col.label}
                        {col.key && sortConfig.key === col.key ? (
                            sortConfig.direction === 'asc' ? (
                            <FaSortUp />
                            ) : (
                            <FaSortDown />
                            )
                        ) : (
                            <FaSortDown className="opacity-30" />
                        )}
                        </div>
                    </th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {pagination.length > 0 ? (
                    pagination.map((items, index) => (
                    <tr
                        key={items.id}
                        className="text-center border-b border-gray-700 hover:bg-gray-800/30"
                    >
                        <td className="px-3 py-2 whitespace-nowrap">
                        {startIndex + index + 1}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                        {items.allocated_date || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">{items.lead.name || '-'}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{items.lead.email || '-'}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{items.lead.contact || '-'}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                        {items.lead.client_name || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                        {items.lead.lead_category_name || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                        {items.lead.collected_by_name || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                        {items.lead_status || '-'}
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                    <td colSpan={9} className="text-center text-gray-400 py-4">
                        No Platform Leads found
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-end items-center mt-4 text-white text-sm">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="px-3 py-1 border border-gray-600 rounded-l-lg hover:bg-gray-700"
              >
                Prev
              </button>
              <span className="px-4">
                Page {currentPage} of {totalPages || 1}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="px-3 py-1 border border-gray-600 rounded-r-lg hover:bg-gray-700"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
