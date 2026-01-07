import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Link } from 'react-router-dom';
import config from "../../../../../utils/config";

const EmployeeScheduleList = forwardRef((props, ref) => {
  const [scheduleList, setScheduleList] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const userId = localStorage.getItem("user_id");

  const getCurrentDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  };

  const fetchSchedules = async (fdate, edate) => {
    try {
      const requestBody = {
        fdate: fdate || getCurrentDate(),
        edate: edate || getCurrentDate(),
      };

      const response = await fetch(`${config.baseurl}fetch_employee_schedules/${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      setScheduleList(data);
    } catch (error) {
      console.error("Error fetching schedule data:", error);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this schedule?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(`${config.baseurl}delete_tl_schedule/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Refresh the list
        fetchSchedules(fromDate, toDate);
      } else {
        console.error("Failed to delete schedule");
      }
    } catch (error) {
      console.error("Error deleting schedule:", error);
    }
  };

  const updateStatus = async (id) => {
    try {
      const response = await fetch(`${config.baseurl}update_tl_schedule_status/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (response.ok) {
        // Refresh list after updating
        fetchSchedules(fromDate, toDate);
      } else {
        console.error("Failed to update schedule status");
      }
    } catch (error) {
      console.error("Error updating schedule status:", error);
    }
  };
  

  // Expose fetch function to parent
  useImperativeHandle(ref, () => ({
    refreshScheduleList: () => {
      fetchSchedules(fromDate, toDate);
    }
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchSchedules(fromDate, toDate);
  };

  useEffect(() => {
    fetchSchedules('', '');
  }, []);

  const formatTo12Hour = (timeStr) => {
    if (!timeStr) return '';
    const [hour, minute] = timeStr.split(':');
    const h = parseInt(hour, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 === 0 ? 12 : h % 12;
    return `${formattedHour}:${minute} ${ampm}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="col-span-1 xl:col-span-2">
      <div style={{ backgroundColor: "#191c24" }} className="text-white rounded-lg shadow p-4">
        <h4 className="font-semibold mb-4">Employee Schedule List</h4>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-wrap items-end gap-2 mb-4">
            <div>
              <label>From</label>
              <input
                type="date"
                className="form-input w-full h-9 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                name="fdate"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div>
              <label>To</label>
              <input
                type="date"
                className="form-input w-full h-9 bg-gray-800 text-white text-sm font-semibold p-2 rounded"
                name="edate"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <div className="pb-1">
              <button type="submit" className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                <i className="mdi mdi-magnify text-sm"></i>
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-4">
  {scheduleList.length === 0 ? (
    <p className="text-center text-gray-400">No schedules found.</p>
  ) : (
    scheduleList.map(schedule => (
      <div key={schedule.id} className="bg-[#222733] p-4 rounded-lg flex flex-col md:flex-row">
        <div className="flex items-start justify-between w-full">
          
          {/* Left Section: Name, Date, Time */}
          <div className="mb-2 md:mb-0 w-full md:w-auto">
            <p className={`font-medium ${schedule.schedule_status === 'completed' ? 'line-through text-gray-400' : ''}`}>
              {schedule.employee_name}
            </p>
            <p className={`font-medium mt-2 ${schedule.schedule_status === 'completed' ? 'line-through text-gray-400' : ''}`}>
              {formatDate(schedule.schedule_date)}
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                checked={schedule.schedule_status === 'completed'}
                onChange={() => updateStatus(schedule.id)}
              />
              <span className="text-sm">
                Time - {formatTo12Hour(schedule.start_time)} to {formatTo12Hour(schedule.end_time)}
              </span>
            </div>
          </div>

          {/* Right Section: Head, Content, Icons */}
          <div className="flex-1 px-4">
            <h6 className={`text-lg font-semibold ${schedule.schedule_status === 'completed' ? 'line-through text-gray-400' : ''}`}>
              {schedule.schedule_head}
            </h6>

            <div className="flex items-start gap-2 mt-2">
              <p className={`${schedule.schedule_status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                {schedule.todo_content}
              </p>
              <div className="flex items-center space-x-2">
                <Link to={`/edit-employee-schedule/${schedule.id}`} className="text-blue-400 hover:text-blue-600">
                  <i className="mdi mdi-pencil"></i>
                </Link>
                <button
                  onClick={() => handleDelete(schedule.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <i className="mdi mdi-close-box"></i>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    ))
  )}
</div>

      </div>
    </div>
  );
});

export default EmployeeScheduleList;
