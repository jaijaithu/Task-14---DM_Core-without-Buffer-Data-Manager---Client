import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";

import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FiSearch } from "react-icons/fi";


function Head_scheduleemployee() {
 
const userId = localStorage.getItem("user_id");
const [todaySchedule, setTodaySchedule] = useState([]);
const [completed, setCompleted] = useState([]);
const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");
const [searchTerm, setSearchTerm] = useState("");
const [employeeList, setEmployeeList] = useState([]);
const [filterEmployeeId, setFilterEmployeeId] = useState("");




const today = new Date();
const day = today.toLocaleDateString("en-US", { weekday: "long" });
const dateStr = today.toLocaleDateString("en-US", {
year: "numeric",
month: "long",
day: "numeric",
});

   const formatTo12Hour = (timeStr) => {
    if (!timeStr) return "";
    const [hour, minute] = timeStr.split(":");
    const date = new Date();
    date.setHours(parseInt(hour), parseInt(minute));
    
    let options = { hour: '2-digit', minute: '2-digit', hour12: true };
    let formatted = date.toLocaleTimeString([], options);
    
    
    return formatted.replace(/am|pm/i, match => match.toUpperCase());
  };

  const fetchTodaySchedule = () => {
  axios.get(`${config.baseurl}get_today_schedule/`, {
    params: {
      user_id: userId,  
      
    },
  })
    .then((res) => {
      setTodaySchedule(res.data);  
      if (res.data.length === 0) toast.info("No schedule found for today.");
    })
    .catch((err) => {
      console.error(err);
      toast.error("Failed to fetch today's schedule");
    });
};


 
  const fetchemployees = () => {
    axios.get(`${config.baseurl}get_allemployees/`, {
      params: { user_id: userId }
    })
    .then((res) => {
      setEmployeeList(res.data);
    })
    .catch((err) => {
      console.error(err);
      toast.error("Failed to load employee list");
    });
  };
  
  
  useEffect(() => {
    fetchTodaySchedule();
    fetchemployees();
  }, []);

  
  
  useEffect(() => {
  
    const storedCompletedSchedules = JSON.parse(localStorage.getItem('completedSchedules')) || [];
    setCompleted(storedCompletedSchedules); 
  }, []);
  
  
  
  
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: "",
    employeeId: ""
  });
  
 
const [appliedEmployeeId, setAppliedEmployeeId] = useState('');

const fetchFilteredSchedules = () => {
    axios.get(`${config.baseurl}get_filtered_schedules/`, {
      params: {
        user_id: userId,
        employee_id: filterEmployeeId || undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined
      },
    })
      .then((res) => {
        setTodaySchedule(res.data);
        if (res.data.length === 0) toast.info("No schedules found.");
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch filtered schedules");
      });
  };
  

  const handleSearchClick = () => {
    setAppliedEmployeeId(filterEmployeeId);
    setAppliedFilters({
      searchTerm,
      employeeId: filterEmployeeId,
      fromDate,
      toDate
    });
  
    console.log("Sending filters:", {
      user_id: userId,
      employee_id: filterEmployeeId,
      from_date: fromDate,
      to_date: toDate
    });
  
    if (filterEmployeeId || fromDate || toDate) {
      fetchFilteredSchedules();
    }
  };
  
  
  

  const filteredSchedules = todaySchedule.filter(schedule => {
    // Only apply search filter (not employee/date again)
    if (!searchTerm) return true;
  
    return (
      schedule.emp_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      schedule.schedule_head?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      schedule.todo_content?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      formatTo12Hour(schedule.start_time)?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      formatTo12Hour(schedule.end_time)?.toLowerCase().includes(searchTerm.toLowerCase())    
    );
  });
  
  
  



    return (
        <div className="flex">
            {/* Sidebar */}
            <div className="md:w-52 md:fixed h-screen bg-gray-800">
                <Head_sidebar />
            </div>

            {/* Main Content */}
            <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
                <Head_topbar />
                <div className="flex items-center text-sm text-white mb-4 mt-4  m-3">
            <Link to="/digital_marketing_head_dashboard" className="text-gray-400 ">
                Dashboard
            </Link>
            <span className="mx-1">/</span>
            <span className="text-gray-200">Schedule Filter</span>
           </div>             
           <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800 rounded-lg">
      
        <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
  <h2 className="text-lg font-semibold text-white">Employee Schedule Filter</h2>

  
</div>
<div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
<div>
<label className="text-white block mb-1">Select Employee</label>
<select
  name="employee"
  value={filterEmployeeId}
  onChange={e => setFilterEmployeeId(e.target.value)}
  className="w-full p-2 bg-gray-800 text-white rounded-md focus:outline-none resize-none text-xs"
>
  <option hidden>Select employee</option>
  {employeeList.map(emp => (
    <option key={emp.id} value={emp.id}>
      {emp.emp_name}
    </option>
  ))}
</select>
</div>
<div>
    <label className="text-white block mb-1">From Date</label>
    <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md py-3 "
      value={fromDate}
      onChange={(e) => setFromDate(e.target.value)}
    
    />
</div>
<div>
    <label className="text-white block mb-1">To Date</label>
    <input type="date" className="w-full p-2 bg-gray-800 text-gray-300 rounded-md py-3 "
         value={toDate}
         onChange={(e) => setToDate(e.target.value)}
    />
</div>

<div className="flex items-end">
    <button className="px-4 py-3 bg-blue-600 rounded-md text-white"
         onClick={handleSearchClick}
    >
        <FiSearch />
    </button>
</div>

</div>
<div>
<h3 className="text-white text-base font-semibold mb-3">
  Schedules {appliedEmployeeId && (
    <>
      (
      {
        employeeList.find(emp => emp.id.toString() === appliedEmployeeId)?.emp_name || "Selected Employee"
      }
      )
    </>
  )}
</h3>


</div>
        {/* Responsive Table */}
        <div className="overflow-x-auto">
    
            <table className="w-full min-w-max text-xs [&_td]:text-xs">
            <thead>
                <tr className="text-white">
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Scheduled Date and Time</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Scheduled Task</th>
                
               
                </tr>
            </thead>
            <tbody>
     {filteredSchedules.length > 0 ? (
             filteredSchedules.map((schedule, index) => (
               <tr key={index} className="text-gray-300 border-b border-gray-700">
                 <td className="py-2 px-2 sm:px-4">
             <span className={completed.includes(schedule.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-300 font-semibold text-xs'}>
             {schedule.schedule_date ? new Date(schedule.schedule_date).toLocaleDateString('en-US', {
             year: 'numeric',
             month: 'long',
             day: 'numeric'
           }) : "N/A"}
     
                   </span> <br />
             <div className="flex items-center gap-2 mt-2">
                     
                     <span className={completed.includes(schedule.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-300  text-xs'}>
                       Time - {formatTo12Hour(schedule.start_time)} to {formatTo12Hour(schedule.end_time)}
                     </span>
                   </div>
                 
                 
             </td>
                
                 <td className="py-2 px-2 sm:px-4">
                 <strong> <span className= 'text-gray-300 font-semibold text-xs'>
                       {schedule.schedule_head}
                     </span></strong>
             
               <div className={completed.includes(schedule.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-300  text-xs'}>({schedule.emp_name})</div>
                   <div className="text-gray-400">{schedule.todo_content}</div>
                 </td>
                
               </tr>
             ))
       ) : (
         <tr>
           <td colSpan="4" className="text-center text-gray-400 py-4">No schedule found.</td>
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

export default Head_scheduleemployee;
