import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FaEnvelope, FaFileAlt, FaFileExcel, FaFilePdf, FaPhoneAlt, FaPrint, FaUser } from 'react-icons/fa'
import config from '../../../utils/config'
import Telecaller_sidebar from '../Telecaller_sidebar'
import Telecaller_topbar from '../Telecaller_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

export default function HR_Leads_Report() {
    const [leadsReport, setLeadsReport] = useState([])
    const [selectedDate, setSelectedDate] = useState(null)
    const [filteredLeads, setFilteredLeads] = useState([])
    const [search, setSearch] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        const fetchLeadAllocated = async () => {
            try {
                const { data, status } = await axios.get(`${config.baseurl}get_leads_report/`)
                if (status === 200) {
                    setLeadsReport(data.data || [])
                } else {
                    toast.error('Something went wrong fetching the leads report.')
                }
            } catch (error) {
                console.error(error)
                toast.error('Failed to load leads data.')
            }
        }
        fetchLeadAllocated()
    }, [])

    console.log('leadsReport', leadsReport)

    const uniqueDates = [...new Set(leadsReport.map(lead => lead.databank.allocated_date))]

const handleDateClick = (date) => {
    setSelectedDate(date)

    const filtered = leadsReport.filter(lead => lead.databank.allocated_date === date)

    const latestLeadsMap = filtered.reduce((acc, lead) => {
        const leadId = lead.lead
        const existing = acc[leadId]

        if (
            !existing || 
            new Date(lead.response_date) > new Date(existing.response_date) ||
            (new Date(lead.response_date).getTime() === new Date(existing.response_date).getTime() && lead.id > existing.id)
        ) {
            acc[leadId] = lead
        }

        return acc
    }, {})

    setFilteredLeads(Object.values(latestLeadsMap))
}

    const handleSearch = (e) => {
        const term = e.target.value
        setSearch(term)

        let filtered = filteredLeads.filter(lead =>
            lead.databank?.lead?.name?.toLowerCase().includes(term.toLowerCase()) ||
            lead.databank?.lead?.email?.toLowerCase().includes(term.toLowerCase()) ||
            lead.databank?.lead?.contact?.toLowerCase().includes(term.toLowerCase())
        )

        if (selectedDate) {
            filtered = filtered.filter(lead => lead.databank.allocated_date === selectedDate)
        }

        setFilteredLeads(filtered)
    }

    const updateLeadReportItem = (updatedItem) => {
        setLeadsReport((prevReports) => {
            return prevReports.map((item) =>
                item.id === updatedItem.id ? updatedItem : item
            )
        })

        setFilteredLeads((prevFiltered) => {
            return prevFiltered.map((item) =>
                item.id === updatedItem.id ? updatedItem : item
            )
        })
    }

    const handleLeadUpdate = async (leadId) => {
        try {
            const newData = {
                response_status: 'Status Updated',
                response_date: new Date().toISOString()
            }

            const { data, status } = await axios.put(`${config.baseurl}update_lead/${leadId}/`, newData)

            if (status === 200) {
                toast.success('Lead updated successfully!')
                updateLeadReportItem(data.updated_lead) // Ensure your API returns the updated lead object
            } else {
                toast.error('Failed to update lead.')
            }
        } catch (error) {
            console.error(error)
            toast.error('An error occurred while updating the lead.')
        }
    }

    const handlePdf = () => {
        const doc = new jsPDF()
        doc.setFontSize(16)
        doc.text('Leads Report', 14, 15)

        const columns = ['No', 'Allocated Date', 'Lead Name', 'Email', 'Contact', 'Status']
        const rows = filteredLeads.map((item, index) => [
            index + 1,
            new Date(item.databank.allocated_date).toLocaleDateString(),
            item.databank?.lead?.name,
            item.databank?.lead?.email,
            item.databank?.lead?.contact,
            item.response_status || 'No Updation',
        ])

        autoTable(doc, {
            head: [columns],
            body: rows,
            startY: 20,
            theme: 'grid',
            headStyles: { fillColor: [30, 144, 255] },
        })

        doc.save('leads_report.pdf')
    }

    const handleExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(
            filteredLeads.map((items, index) => ({
                No: index + 1,
                'Allocated Date': items.databank?.allocated_date,
                Name: items.databank?.lead?.name,
                Email: items.databank?.lead?.email,
                contact: items.databank?.lead?.contact,
                status: items.response_status || 'No Updation'
            }))
        )

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads Report')

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })

        const data = new Blob([excelBuffer], { type: 'application/octet-stream' })
        saveAs(data, 'Leads_Reports.xlsx')
    }

    const handlePrint = () => {
        const printContent = `
            <html>
                <head>
                    <title>Leads Report</title>
                    <style>
                        body { font-family: 'Times New Roman', Times, serif; padding: 30px; color: #333; background: #fff; }
                        h2 { text-align: center; font-size: 22px; margin-bottom: 20px; color: #222; text-transform: uppercase; letter-spacing: 1px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
                        thead { background: #f4f6f8; }
                        th, td { border: 1px solid #ccc; padding: 8px 10px; text-align: left; vertical-align: middle; white-space: nowrap; }
                        th { font-weight: 600; color: #111; text-align: center; }
                        tr:nth-child(even) { background: #fafafa; }
                        tr:hover { background: #f1f1f1; }
                    </style>
                </head>
                <body>
                    <h2>Leads Report</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Allocated Date</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Contact</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredLeads.map((lead, index) => `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${lead.databank?.allocated_date || "N/A"}</td>
                                <td>${lead.databank?.lead?.name || "N/A"}</td>
                                <td>${lead.databank?.lead?.email || "N/A"}</td>
                                <td>${lead.databank?.lead?.contact || "N/A"}</td>
                                <td>${lead.response_status || "No Updation"}</td>
                            </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </body>
            </html>
        `

        const printWindow = window.open('', '_blank')
        printWindow.document.write(printContent)
        printWindow.document.close()
        printWindow.print()
    }

    return (
        <div className="flex text-white">
            <aside className="md:w-52 md:fixed h-screen bg-gray-800">
                <Telecaller_sidebar />
            </aside>

            <main className="md:ml-52 flex flex-col w-full min-h-screen bg-black">
                <Telecaller_topbar />

                <Breadcrumb
                    items={[
                        { label: 'Dashboard', path: '/hr_dashboard' },
                        { label: 'Leads Report', path: '/hr_leads_report' }
                    ]}
                />

                <div className="flex flex-col md:flex-row p-4 flex-1 gap-6 h-full">
                    <div className="w-full md:w-1/3 bg-gray-800 p-4 rounded-lg shadow overflow-y-auto max-h-[75vh]">
                        <h2 className="text-xl font-semibold mb-4">Allocated Dates</h2>
                        <ul className="space-y-2">
                            {uniqueDates.map((date, idx) => (
                                <li key={idx}>
                                    <button
                                        className={`w-full text-left p-3 rounded ${selectedDate === date ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
                                        onClick={() => handleDateClick(date)}
                                    >
                                        {new Date(date).toLocaleDateString()}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="w-full md:w-2/3 bg-gray-800 p-4 rounded-lg shadow">
                        <div className='flex justify-between items-center mb-4'>
                            <h2 className="text-xl font-semibold mb-4">Leads Report</h2>
                            <div className='flex space-x-2'>
                                <button onClick={handlePrint} className="p-2 bg-blue-600 rounded hover:bg-blue-700">
                                    <FaPrint />
                                </button>
                                <button onClick={handlePdf} className="p-2 bg-blue-600 rounded hover:bg-blue-700">
                                    <FaFilePdf />
                                </button>
                                <button onClick={handleExcel} className="p-2 bg-blue-600 rounded hover:bg-blue-700">
                                    <FaFileExcel />
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-between items-center mb-4 ">
                            <input
                                type="text"
                                placeholder="Search by name, email, or contact..."
                                className="p-2 rounded w-full bg-gray-700 text-white focus:outline-none"
                                value={search}
                                onChange={handleSearch}
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full border border-gray-700">
                                <thead>
                                    <tr className="bg-gray-700 text-left">
                                        <th className="px-4 py-2 whitespace-nowrap">No</th>
                                        <th className="px-4 py-2 whitespace-nowrap">Allocated Date</th>
                                        <th className="px-4 py-2 whitespace-nowrap">Lead Details</th>
                                        <th className="px-4 py-2 whitespace-nowrap">Status</th>
                                        <th className="px-4 py-2 whitespace-nowrap">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLeads.map((item, idx) => (
                                        <tr key={item.id || idx} className="hover:bg-gray-600 cursor-pointer">
                                            <td className="px-4 py-2 whitespace-nowrap">{idx + 1}</td>
                                            <td className="px-4 py-2 whitespace-nowrap">{new Date(item.databank.allocated_date).toLocaleDateString()}</td>
                                            <td className="px-4 py-2 whitespace-nowrap space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <FaUser /> {item.databank?.lead?.name}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FaEnvelope /> {item.databank?.lead?.email}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FaPhoneAlt /> {item.databank?.lead?.contact}
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 whitespace-nowrap">{item.response_status || 'No Update'}</td>
                                            <td className="px-4 py-2 whitespace-nowrap">
                                                <div className='flex justify-center items-center'>
                                                    <FaFileAlt
                                                        onClick={() => navigate(`/lead_report_details/${item.id}`,{state:{leadId:item.lead}})}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredLeads.length === 0 && (
                                <p className="text-center text-gray-400 mt-6">
                                    No leads found for the selected date or search query.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
