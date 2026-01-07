import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaEdit, FaRegTimesCircle ,FaCalendarPlus,FaCalendarDay  } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FiSearch } from "react-icons/fi";


function Head_scheduleemployee() {
 
  const userId = localStorage.getItem("user_id");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
   const [scheduleDate, setScheduleDate] = useState("");
   const [startTime, setStartTime] = useState("");
   const [endTime, setEndTime] = useState("");
   const [scheduleHead, setScheduleHead] = useState("");
   const [todoContent, setTodoContent] = useState("");
   const [todaySchedule, setTodaySchedule] = useState([]);
   const [completed, setCompleted] = useState([]);
  const [editingSchedule, setEditingSchedule] = useState(null);
 
  const [searchTerm, setSearchTerm] = useState("");
   const [employeeList, setEmployeeList] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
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
      user_id: userId,  // from localStorage or context
      
    },
  })
    .then((res) => {
      setTodaySchedule(res.data);  // Update state with all schedules for today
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check if all fields are filled
    if (!selectedEmployeeId || !scheduleDate || !startTime || !endTime || !scheduleHead) {
      toast.error("Please fill all required fields");
      return;
    }
  
    const payload = {
      employee: selectedEmployeeId,
      start_time: startTime,
      end_time: endTime,
      schedule_date: scheduleDate, 
      schedule_head: scheduleHead,
      todo_content: todoContent
    };
    
  
    // Post the new schedule
    axios.post(`${config.baseurl}create_employeeschedule/`, payload)
      .then((res) => {
        toast.success("Schedule created successfully!");
  
        fetchTodaySchedule(); 
  
        setIsModalOpen(false);
        handleReset();
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to create schedule");
      });
  };
  

  const handleCheckboxChange = async (id) => {
    try {
      const isCurrentlyCompleted = completed.includes(id);
      const newStatus = isCurrentlyCompleted ? "pending" : "completed";
  
    
      const updatedCompleted = isCurrentlyCompleted
        ? completed.filter((item) => item !== id) 
        : [...completed, id]; 
  
      setCompleted(updatedCompleted);
  
   
      localStorage.setItem('completedSchedules', JSON.stringify(updatedCompleted));
  
   
      const response = await axios.put(`${config.baseurl}update_schedule_status/${id}/`, {
        status: newStatus,
      });
  
      if (response.status === 200) {
      
      } else {
        console.warn("Status update failed.");
      }
  
    } catch (error) {
      console.error("Error updating schedule status", error);
    }
  };
  
  
  useEffect(() => {
  
    const storedCompletedSchedules = JSON.parse(localStorage.getItem('completedSchedules')) || [];
    setCompleted(storedCompletedSchedules); 
  }, []);
  
  const handleReset = () => {
    setSelectedEmployeeId("");
    setScheduleDate("");
    setStartTime("");
    setEndTime("");
    setScheduleHead("");
    setTodoContent("");
  };
  

  
  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this Schedule?")) return;
    try {
   
      const response = await axios.delete(`${config.baseurl}delete_schedule/${id}/`);
  
      if (response.status === 200) {
      
        setTodaySchedule(todaySchedule.filter((item) => item.id !== id));
        toast.success("Schedule deleted successfully!");
      } else {
        toast.error("Failed to delete schedule.");
      }
    } catch (error) {
      console.error("Error deleting schedule", error);
      toast.error("Failed to delete schedule.");
    }
  };
  useEffect(() => {
    console.log('Selected Employee ID changed:', selectedEmployeeId);
  }, [selectedEmployeeId]);

  const handleEditClick = (schedule) => {
    if (completed.includes(schedule.id)) {
      toast.info("This schedule is completed and cannot be edited.");
      return;
    }
    setEditingSchedule(schedule);
    setSelectedEmployeeId(schedule.employee || ""); // just ID is enough for select box
    setScheduleDate(schedule.schedule_date);
    setStartTime(schedule.start_time);
    setEndTime(schedule.end_time);
    setScheduleHead(schedule.schedule_head);
    setTodoContent(schedule.todo_content);
    setIsEditModalOpen(true); // Only open edit modal
   
   
  };
  
  
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingSchedule) return;
  
    let missingFields = [];
    if (!scheduleDate) missingFields.push("Schedule Date");
    if (!startTime) missingFields.push("Start Time");
    if (!endTime) missingFields.push("End Time");
    if (!scheduleHead) missingFields.push("Task Head");
  
    if (missingFields.length > 0) {
      toast.error(`Please fill out the following required fields: ${missingFields.join(", ")}`);
      return;
    }
  
    const updatedData = {
      employee: selectedEmployeeId,
      schedule_date: scheduleDate,
      start_time: startTime,
      end_time: endTime,
      schedule_head: scheduleHead,
      todo_content: todoContent,
      user_id: userId,
    };
  
    try {
      const res = await axios.put(`${config.baseurl}update_schedule/${editingSchedule.id}/`, updatedData);
      if (res.status === 200) {
        toast.success("Schedule updated successfully!");
        fetchTodaySchedule(""); 
        setIsEditModalOpen(false); 
        setEditingSchedule(null); 
        setSelectedEmployeeId("");

        setScheduleDate("");
        setStartTime("");
        setEndTime("");
        setScheduleHead("");
        setTodoContent("");
        
      } else {
        toast.error("Failed to update schedule.");
      }
    } catch (error) {
      console.error("Error updating schedule", error);
      toast.error("Error occurred while updating.");
    }
  };
  
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: "",
    employeeId: ""
  });
  
 
const [appliedEmployeeId, setAppliedEmployeeId] = useState('');

// 🔍 Clicking the search icon will apply the employee filter
const handleSearchClick = () => {
  setAppliedEmployeeId(filterEmployeeId);
};

const filteredSchedules = todaySchedule.filter(schedule => {
  const matchesSearch = (
    schedule.emp_name.toLowerCase().includes(searchTerm.toLowerCase()) || // Search Employee Name
    schedule.schedule_head.toLowerCase().includes(searchTerm.toLowerCase()) || // Task
    schedule.todo_content.toLowerCase().includes(searchTerm.toLowerCase()) || // Todo
    formatTo12Hour(schedule.start_time).toLowerCase().includes(searchTerm.toLowerCase()) || // Start
    formatTo12Hour(schedule.end_time).toLowerCase().includes(searchTerm.toLowerCase())     // End
  );

  const matchesEmployee = appliedEmployeeId
    ? schedule.employee === parseInt(appliedEmployeeId)
    : true;

  return matchesSearch && matchesEmployee;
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
            <span className="text-gray-200">Employee Day Schedule</span>
           </div>             
           <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800 rounded-lg">
      
        <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
  <h2 className="text-lg font-semibold text-white">Employee Day Schedule</h2>

  <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
 
    <div className="flex gap-3">
  <button className="flex items-center gap-2 px-4 py-2 text-xs text-green-500 border border-green-500 rounded-full hover:bg-green-500 hover:text-white transition font-medium"
  onClick={() => {
    handleReset();          
    setEditingSchedule(null); 
    setIsModalOpen(true);     
  }}
  >
    <FaCalendarPlus className="text-base" />
    Schedule Employee Day
  </button>

  <button
  className="flex items-center gap-2 px-4 py-2 text-xs text-blue-400 border border-blue-400 rounded-full hover:bg-blue-500 hover:text-white transition font-medium"
  onClick={() => {
    setSearchTerm("");
    setFilterEmployeeId("");
    setAppliedEmployeeId(""); 
  }}
  
>
  <FaCalendarDay className="text-base" />
  Today Schedule
</button>

</div>
    {/* Search input */}
    <input
      type="text"
      placeholder="Search here..."
      className="p-2 text-sm text-gray-300 rounded-md border border-gray-500 w-full sm:w-auto"
      value={searchTerm}
  onChange={e => setSearchTerm(e.target.value)}
    />
  </div>
</div>
<div className="mb-4 grid grid-cols-1 md:grid-cols-5 gap-4 text-xs">
<select
  name="employee"
  value={filterEmployeeId}
  onChange={e => setFilterEmployeeId(e.target.value)}
  className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
>
  <option hidden>Select employee</option>
  {employeeList.map(emp => (
    <option key={emp.id} value={emp.id}>
      {emp.emp_name}
    </option>
  ))}
</select>

<div className="flex items-end">
    <button className="px-4 py-3 bg-blue-600 rounded-md text-white"
     onClick={handleSearchClick} 
    >
        <FiSearch />
    </button>
</div>
<div></div>
</div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
            <table className="w-full min-w-max text-xs [&_td]:text-xs">
            <thead>
                <tr className="text-white">
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Date\Time</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Employee Name</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Task\Description</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Action</th>
               
                </tr>
            </thead>
            <tbody>
      {filteredSchedules.length > 0 ? (
        filteredSchedules.map((schedule, index) => (
          <tr key={index} className="text-gray-300 border-b border-gray-700">
            <td className="py-2 px-2 sm:px-4">
        <span className={completed.includes(schedule.id) ? 'line-through text-red-500 text-xs' : 'text-gray-300 font-semibold text-xs'}>
        {schedule.schedule_date ? new Date(schedule.schedule_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) : "N/A"}

              </span> <br />
        <div className="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  className="mt-0.5"
                  checked={completed.includes(schedule.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleCheckboxChange(schedule.id);
                  }}
                />
                <span >
                  Time - {formatTo12Hour(schedule.start_time)} to {formatTo12Hour(schedule.end_time)}
                </span>
              </div>
            
            
        </td>
            <td className="py-2 px-2 sm:px-4">{schedule.emp_name}</td>
            <td className="py-2 px-2 sm:px-4">
            <strong> <span className={completed.includes(schedule.id) ? 'line-through text-red-500 text-xs' : 'text-gray-300 font-semibold text-xs'}>
                  {schedule.schedule_head}
                </span></strong>
          <br />
              <div className="text-gray-400">{schedule.todo_content}</div>
            </td>
             <td className="py-4 px-2 sm:px-4 text-white align-top">
                 
              <div  className="flex gap-2 mt-4 ml-4">
                <button className="text-blue-400 hover:text-blue-600"
               onClick={() => handleEditClick(schedule)}
                >
                <FaEdit size={12} />
                </button>
                <button className="text-red-400 hover:text-red-600"
                  onClick={() => handleDelete(schedule.id)}
                >
                <FaRegTimesCircle size={12} />
              
                </button>
              </div>
            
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
      {isModalOpen && (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
            <form className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto" 
            onSubmit={handleSubmit }
                style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}>
            
            <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                type="button"
            >
                <FaRegTimesCircle size={18} />
            </button>

            <h2 className="text-lg font-semibold text-white mb-4">Schedule Employee Day</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-3">
            <div>
                        <label className="text-sm text-white">Select Employee *</label>
                        <select
                      name="employee"
                        value={selectedEmployeeId}
                        onChange={(e) => setSelectedEmployeeId(e.target.value)}
                      className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                      required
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
                        <label className="text-sm text-white">Date *</label>
                        <input 
                            type="date" 
                            name="date" 
                           className="p-2 w-full bg-gray-700 text-white  text-xs" 
                           value={scheduleDate}
                           onChange={(e) => setScheduleDate(e.target.value)}
                        />
                    </div>

                 
                    <div>
                        <label className="text-sm text-white">Time Start *</label>
                        <input 
                            type="time" 
                            name="time_start" 
                            required 
                           className="p-2 w-full bg-gray-700 text-white  text-xs" 
                           value={startTime}
                           onChange={(e) => setStartTime(e.target.value)}
                        />
                       
                    </div>
                    <div>
                        <label className="text-sm text-white">Time end *</label>
                        <input 
                            type="time" 
                            name="time_end" 
                           required
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              
                    <div>
                     
                        <input 
                            type="text" 
                            name="time_start" 
                            value={startTime ? formatTo12Hour(startTime) : ""}
                            required 
                           readOnly
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                       
                    </div>
                    <div>
                        
                        <input 
                            type="text" 
                            name="time_end" 
                           readOnly
                            value={endTime ? formatTo12Hour(endTime) : ""}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                    </div>

            
            <div className="mb-4">
              <label className="text-sm text-white">To do ?</label>
              <input
                type="text"
                name="lead_collection_for"
               placeholder="Add a new task"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 "
                value={scheduleHead}
                onChange={(e) => setScheduleHead(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">To do Details ?</label>
             
              <textarea
                name="lc_discription"
                placeholder="Give a description of task.."
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
                value={todoContent}
                onChange={(e) => setTodoContent(e.target.value)}
              />
            </div>


      <div className="flex justify-center space-x-3 pt-4">
      <button
      type="button"
      onClick={handleReset}
      className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md"
      >
      Clear
      </button>
        <button
          type="submit"
          className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
        >
          Add To Do
        </button>
        <button
          type="button"
          onClick={() => setIsModalOpen(false)}
          className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
        >
          Close
        </button>
      </div>
    </form>
  </div>
)}

{isEditModalOpen && (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
            <form className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto" 
         onSubmit={handleEditSubmit}
                style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}>
            
            <button 
                onClick={() => setIsEditModalOpen(false)}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                type="button"
            >
                <FaRegTimesCircle size={18} />
            </button>

            <h2 className="text-lg font-semibold text-white mb-4">Edit Schedule Employee Day</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-3">
            <div>
                        <label className="text-sm text-white">Select Employee *</label>
                        <select
  name="employee"
  value={selectedEmployeeId}
  onChange={(e) => setSelectedEmployeeId(e.target.value)}
  className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
  required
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
                        <label className="text-sm text-white">Date *</label>
                        <input 
                            type="date" 
                            name="date" 
                           className="p-2 w-full bg-gray-700 text-white  text-xs" 
                           value={scheduleDate}
                           onChange={(e) => setScheduleDate(e.target.value)}
                        />
                    </div>

                 
                    <div>
                        <label className="text-sm text-white">Time Start *</label>
                        <input 
                            type="time" 
                            name="time_start" 
                            required 
                           className="p-2 w-full bg-gray-700 text-white  text-xs" 
                           value={startTime}
                           onChange={(e) => setStartTime(e.target.value)}
                        />
                       
                    </div>
                    <div>
                        <label className="text-sm text-white">Time end *</label>
                        <input 
                            type="time" 
                            name="time_end" 
                           required
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              
                    <div>
                     
                        <input 
                            type="text" 
                            name="time_start" 
                            value={startTime ? formatTo12Hour(startTime) : ""}
                            required 
                           readOnly
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                       
                    </div>
                    <div>
                        
                        <input 
                            type="text" 
                            name="time_end" 
                           readOnly
                            value={endTime ? formatTo12Hour(endTime) : ""}
                            className="p-2 w-full bg-gray-700 text-white  text-xs" 
                        />
                    </div>

                    </div>

            
            <div className="mb-4">
              <label className="text-sm text-white">To do ?</label>
              <input
                type="text"
                name="lead_collection_for"
               placeholder="Add a new task"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 "
                value={scheduleHead}
                onChange={(e) => setScheduleHead(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">To do Details ?</label>
             
              <textarea
                name="lc_discription"
                placeholder="Give a description of task.."
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
                value={todoContent}
                onChange={(e) => setTodoContent(e.target.value)}
              />
            </div>


      <div className="flex justify-center space-x-3 pt-4">
     
        <button
          type="submit"
          className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => setIsEditModalOpen(false)}
          className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
        >
          Close
        </button>
      </div>
    </form>
  </div>
)}

      
      </div>
    );
}

export default Head_scheduleemployee;
