import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";
import { FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import config from "../../utils/config";
import axios from "axios";

function Executive_viewSchedule() {
    const [schedules, setSchedules] = useState([]);
    const [employeeName, setEmployeeName] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [scheduleFilter, setScheduleFilter] = useState("All");  // Store the selected filter
    const [filteredSchedules, setFilteredSchedules] = useState([]);

    const userId = localStorage.getItem("user_id");

    useEffect(() => {
        // Fetch schedules and employee name
        axios.get(`${config.baseurl}All_employeeschedule/?user_id=${userId}`)
            .then(res => {
                setSchedules(res.data);
                axios.get(`${config.baseurl}getEmployeeById/${userId}/`)
                    .then(empRes => {
                        if (empRes.data.status && empRes.data.data.emp_name) {
                            setEmployeeName(empRes.data.data.emp_name);
                        }
                    })
                    .catch(empErr => console.error("Failed to fetch employee name:", empErr));
            })
            .catch(err => console.error("Failed to fetch schedules:", err));
    }, []);

    const handleSearch = () => {
        let url = `${config.baseurl}All_employeeschedule/?user_id=${userId}`;
        if (fromDate) url += `&from_date=${fromDate}`;
        if (toDate) url += `&to_date=${toDate}`;
    
        axios.get(url)
            .then(res => {
                setSchedules(res.data); // Just set the raw data here
            })
            .catch(err => {
                console.error("Failed to fetch filtered schedules:", err);
            });
    };
    

    useEffect(() => {
        if (!schedules.length) return;
    
        const currentDate = new Date();
        let filtered = [...schedules];
    
        if (scheduleFilter === "Upcoming Schedules") {
            filtered = filtered.filter(schedule => new Date(schedule.schedule_date) >= currentDate);
        } else if (scheduleFilter === "Completed Schedules") {
            filtered = filtered.filter(schedule =>
                schedule.schedule_status === "completed" &&
                new Date(schedule.schedule_date) < currentDate
            );
        }
        
    
        // No filter needed for "All"
        setFilteredSchedules(filtered);
    }, [scheduleFilter, schedules]);
    

    function formatTime(timeStr) {
        if (!timeStr) return "N/A";
        const [hours, minutes] = timeStr.split(":");
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    return (
        <div className="flex">
            <div className="md:w-52 md:fixed h-screen bg-gray-800">
                <Executive_sidebar />
            </div>
            <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden">
                <Executive_topbar />
                <div className="flex items-center text-sm text-white mb-4 mt-4 m-3">
                    <Link to="/executive_dashboard" className="text-gray-400">Dashboard</Link>
                    <span className="mx-1">/</span>
                    <span className="text-gray-200">Scheduled Task</span>
                </div>

                <div className="bg-[#191c24] p-4 m-3 rounded-lg">
                    <h2 className="text-lg font-semibold text-white mb-4 mt-2">Scheduled Task List</h2>
                    {/* Filters */}
                    <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                        <div>
                            <label className="text-white block mb-1">From Date</label>
                            <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-white block mb-1">To Date</label>
                            <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                            />
                        </div>
                        <div className="flex items-end">
                            <button className="px-4 py-3 bg-blue-600 rounded-md text-white"
                                onClick={handleSearch}
                            >
                                <FiSearch />
                            </button>
                        </div>
                        <div>
                            <label className="text-white block mb-1">Filter by Schedule</label>
                            <select
                                className="w-full p-2 bg-gray-800 text-gray-300 rounded-md"
                                value={scheduleFilter}
                                onChange={(e) => {
                                    setScheduleFilter(e.target.value);
                                    setTimeout(() => handleSearch(), 0);
                                }}
                                                    >
                                <option value="All">All</option>
                                <option value="Upcoming Schedules">Upcoming Schedules</option>
                                <option value="Completed Schedules">Completed Schedules</option>
                            </select>
                        </div>
                    </div>

                    {/* Table */}
                    <h2 className="text-lg font-semibold text-white mb-4 mt-2">Schedules ({employeeName || ""})</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-gray-400">
                            <thead>
                                <tr className="text-gray-400">
                                    <th className="border-b border-gray-700 px-4 py-2">Date</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Time</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Scheduled Task</th>
                                    <th className="border-b border-gray-700 px-4 py-2">Task Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSchedules.map((item, index) => (
                                    <tr key={index}>
                                        <td className="border-b border-gray-700 px-4 py-2">
                                            {item.schedule_date || "N/A"}
                                        </td>
                                        <td className="border-b border-gray-700 px-4 py-2">
                                            {formatTime(item.start_time)} to {formatTime(item.end_time)}
                                        </td>
                                        <td className="border-b border-gray-700 px-4 py-2">
                                            <span className="font-semibold text-gray-400">{item.schedule_head || ""}</span><br />
                                            {item.todo_content || ""}
                                        </td>
                                        <td className="border-b border-gray-700 px-4 py-2 capitalize">
                                            {item.schedule_status}
                                        </td>
                                    </tr>
                                ))}
                                {filteredSchedules.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center py-4 text-gray-400">
                                            No schedules found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Executive_viewSchedule;
