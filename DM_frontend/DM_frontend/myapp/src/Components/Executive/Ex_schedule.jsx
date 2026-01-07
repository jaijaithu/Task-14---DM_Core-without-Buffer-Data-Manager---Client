
import { Link, useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { MdGroups, MdOutlineWork } from "react-icons/md";
import { FaEdit, FaRegTimesCircle, } from "react-icons/fa";

import Executive_sidebar from "./Executive_sidebar";
import Executive_topbar from "./Executive_topbar";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";

function Executive_Schedule() {
const navigate = useNavigate();
const userId = localStorage.getItem("user_id");

const [showForm, setShowForm] = useState(false);
const [editshowForm, setEditShowForm] = useState(false);
const [scheduleDate, setScheduleDate] = useState("");
const [startTime, setStartTime] = useState("");
const [endTime, setEndTime] = useState("");
const [scheduleHead, setScheduleHead] = useState("");
const [todoContent, setTodoContent] = useState("");
const [scheduleList, setScheduleList] = useState([]);
const [completed, setCompleted] = useState([]);
const [editingSchedule, setEditingSchedule] = useState(null);
const [editingTask, setEditingTask] = useState(null);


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
  
  // Capitalize AM/PM
  return formatted.replace(/am|pm/i, match => match.toUpperCase());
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

const fetchSchedule = async () => {
  try {
    const res = await axios.get(`${config.baseurl}get_employee_schedule/${userId}/`);
    setScheduleList(res.data);
  } catch (err) {
    console.error("Error fetching schedule", err);
  }
};

useEffect(() => {
  if (userId) {
    fetchSchedule();
  }
}, [userId]);


const handleSubmit = async () => {
  // Initialize an error message to track missing fields
  let missingFields = [];

  // Check each required field and add to the missingFields array if empty
  if (!scheduleDate) missingFields.push("Schedule Date");
  if (!startTime) missingFields.push("Start Time");
  if (!endTime) missingFields.push("End Time");
  if (!scheduleHead) missingFields.push("Task Head");

  // If there are any missing fields, show a custom error message
  if (missingFields.length > 0) {
    toast.error(`Please fill out the following required fields: ${missingFields.join(", ")}`);
    return;
  }

  const payload = {
    schedule_date: scheduleDate,
    start_time: startTime,
    end_time: endTime,
    schedule_head: scheduleHead,
    todo_content: todoContent,
    user_id: userId,
  };
  console.log("Payload to send:", payload);

  try {
    const res = await axios.post(`${config.baseurl}employee_schedule_details/`, payload);
    console.log("Scheduled:", res.data);

    toast.success("Schedule added successfully!");

    // Reset form fields
    setScheduleDate("");
    setStartTime("");
    setEndTime("");
    setScheduleHead("");
    setTodoContent("");
    setShowForm(false);
    fetchSchedule();

  } catch (error) {
    console.error("Error creating schedule", error);
    if (error.response && error.response.data.error) {
      toast.error(error.response.data.error);
    } else {
      toast.error("Failed to add schedule.");
    }
  }
};

const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this Schedule?")) return;
  try {
 
    const response = await axios.delete(`${config.baseurl}delete_schedule/${id}/`);

    if (response.status === 200) {
    
      setScheduleList(scheduleList.filter((item) => item.id !== id));
      toast.success("Schedule deleted successfully!");
    } else {
      toast.error("Failed to delete schedule.");
    }
  } catch (error) {
    console.error("Error deleting schedule", error);
    toast.error("Failed to delete schedule.");
  }
};

const handleEditClick = (schedule) => {
  if (completed.includes(schedule.id)) {
    toast.info("This schedule is completed and cannot be edited.");
    return;
  }
  setEditingSchedule(schedule);
  setScheduleDate(schedule.schedule_date);
  setStartTime(schedule.start_time);
  setEndTime(schedule.end_time);
  setScheduleHead(schedule.schedule_head);
  setTodoContent(schedule.todo_content);
  setEditShowForm(true);
  setShowForm(false);
};

const handleEditSubmit = async () => {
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
      fetchSchedule(); 
      setEditShowForm(false); 
      setEditingSchedule(null); 
      // Clear form fields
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



  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Executive_sidebar />
        </div>
        <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden ">

          <Executive_topbar />
        <div className="flex items-center text-sm text-white mb-4 mt-4  m-3">
            <Link to="/executive_dashboard" className="text-gray-400 ">
                Dashboard
            </Link>
            <span className="mx-1">/</span>
            <span className="text-gray-200">Day Schedule</span>
            </div> 
            <div className="w-full md:w-3/3 flex flex-col gap-4 p-6 ">
            {showForm && (
  <div style={{ backgroundColor: "#191c24" }} className="p-6 rounded-md mb-4 space-y-4">
    <h2 className="text-white text-lg font-semibold">Schedule Your Day</h2>

    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
      <div className="flex flex-col">
        <input
          type="date"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={scheduleDate}
          onChange={(e) => setScheduleDate(e.target.value)}
          required
        />
      </div>
    </div>

    <div className="flex flex-col md:flex-row gap-4">
      <div className="flex-1">
        <input
          type="time"
          className="w-full bg-gray-800 text-white p-2 rounded text-xs"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />
      </div>
      <div className="flex-1">
        <input
          type="time"
          className="w-full bg-gray-800 text-white p-2 rounded text-xs"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          required
        />
      </div>
      <div className="md:w-[60px] hidden md:block">
        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded"
          onClick={handleSubmit}
        >
          Add
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="flex flex-col">
        <input
          type="text"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={startTime ? formatTo12Hour(startTime) : ""}
          readOnly
        />
      </div>
      <div className="flex flex-col">
        <input
          type="text"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={endTime ? formatTo12Hour(endTime) : ""}
          readOnly
        />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-1 gap-4 items-end">
      <div className="flex flex-col md:col-span-2">
        <input
          type="text"
          placeholder="Enter task head.."
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={scheduleHead}
          onChange={(e) => setScheduleHead(e.target.value)}
          required
        />
      </div>
    </div>

    <div className="flex flex-col">
      <textarea
        placeholder="Enter task.."
        className="bg-gray-800 text-white p-2 rounded min-h-[100px] text-xs"
        value={todoContent}
        onChange={(e) => setTodoContent(e.target.value)}
      ></textarea>
    </div>
    <div className="flex md:hidden">
 
  <button
    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded mt-4"
    onClick={handleSubmit}
  >
    Add
  </button>
</div>
  </div>
)}
 {editshowForm && (
  <div style={{ backgroundColor: "#191c24" }} className="p-6 rounded-md mb-4 space-y-4">
    <h2 className="text-white text-lg font-semibold">Edit Schedule Your Day</h2>

    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
      <div className="flex flex-col">
        <input
          type="date"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={scheduleDate}
          onChange={(e) => setScheduleDate(e.target.value)}
          required
        />
      </div>
    </div>

    <div className="flex flex-col md:flex-row gap-4">
      <div className="flex-1">
        <input
          type="time"
          className="w-full bg-gray-800 text-white p-2 rounded text-xs"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />
      </div>
      <div className="flex-1">
        <input
          type="time"
          className="w-full bg-gray-800 text-white p-2 rounded text-xs"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          required
        />
      </div>
      <div className="md:w-[60px] hidden md:block">
        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded"
          onClick={handleEditSubmit}
        >
          Edit
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="flex flex-col">
        <input
          type="text"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={startTime ? formatTo12Hour(startTime) : ""}
          readOnly
        />
      </div>
      <div className="flex flex-col">
        <input
          type="text"
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={endTime ? formatTo12Hour(endTime) : ""}
          readOnly
        />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-1 gap-4 items-end">
      <div className="flex flex-col md:col-span-2">
        <input
          type="text"
          placeholder="Enter task head.."
          className="bg-gray-800 text-white p-2 rounded text-xs"
          value={scheduleHead}
          onChange={(e) => setScheduleHead(e.target.value)}
          required
        />
      </div>
    </div>

    <div className="flex flex-col">
      <textarea
        placeholder="Enter task.."
        className="bg-gray-800 text-white p-2 rounded min-h-[100px] text-xs"
        value={todoContent}
        onChange={(e) => setTodoContent(e.target.value)}
      ></textarea>
    </div>

    <div className="flex md:hidden">
 
 <button
   className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded mt-4"
   onClick={handleEditSubmit}
 >
   Edit
 </button>
</div>
  </div>
)}



</div>           
    <div className="flex flex-col md:flex-row p-6 text-white gap-4">
           

<div className="w-full md:w-1/3 flex flex-col gap-4">
  <div style={{ backgroundColor: "#191c24" }} className="p-4 rounded-md flex flex-col gap-3">
    <div className="flex justify-between items-center">
      <h2 className="text-white text-lg font-semibold">My Days List</h2>
      <button
  onClick={() => {
    if (!editshowForm) setShowForm(!showForm);
  }}
  className={`text-white p-1 rounded px-3 ${
    showForm ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"
  } ${editshowForm ? "opacity-50 cursor-not-allowed" : ""}`}
  disabled={!!editshowForm}
>
  {showForm ? "−" : "+"}
</button>


    </div>

    <div className="bg-gray-600 p-3 rounded-md flex justify-between items-center">
      <span className="font-semibold">{day}</span>
      <span className="text-sm text-gray-300">{dateStr}</span>
    </div>
    
  </div>
</div>
<div className="w-full md:w-2/3 flex flex-col">
  <div style={{ backgroundColor: "#191c24" }} className="p-4 md:p-6 rounded-md">
    <h2 className="text-white text-lg font-semibold mb-4">My Schedule List</h2>

    {scheduleList.length > 0 ? (
      scheduleList.map((item, index) => (
        <div
          key={index}
          className="flex flex-col gap-2 border-b border-gray-700 py-4 mb-2"
        >

         
          <div className="flex w-full items-stretch">

           
            <div className="w-1/3 flex flex-col gap-2 pr-4">
              <span className={completed.includes(item.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-400 text-xs'}>
                {dateStr}
              </span>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  className="mt-0.5"
                  checked={completed.includes(item.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleCheckboxChange(item.id);
                  }}
                />
                <span className={completed.includes(item.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-400 text-xs'}>
                  Time - {formatTo12Hour(item.start_time)} to {formatTo12Hour(item.end_time)}
                </span>
              </div>
            </div>

            <div className="w-px bg-gray-600"></div>

           
            <div className="w-1/2 flex flex-col gap-2 pl-4">
              <div className="flex items-center gap-2">
                <span className={completed.includes(item.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-400 font-semibold text-xs'}>
                  {item.schedule_head}
                </span>
                <button 
                  onClick={() => handleEditClick(item)}
                  disabled={completed.includes(item.id)}
                  className={`btn-edit ${completed.includes(item.id) ? 'btn-disabled text-blue-400' : 'text-blue-400 hover:text-blue-500 text-sm'}`}
                >
                  <FaEdit size={12} />
                </button>
                <button 
                  className="text-red-400 hover:text-red-500 text-sm"
                  onClick={() => handleDelete(item.id)}
                >
                  <FaRegTimesCircle size={12} />
                </button>
              </div>

              <span className={completed.includes(item.id) ? 'line-through text-gray-500 text-xs' : 'text-gray-400 text-xs'}>
                {item.todo_content}
              </span>
            </div>

          </div>

        </div>
      ))
    ) : (
      <div className="text-gray-400 text-sm">No schedules found for today.</div>
    )}
  </div>
</div>





        
                        </div>
                    </div>
                </div>
    </>
  );
}

export default Executive_Schedule;
