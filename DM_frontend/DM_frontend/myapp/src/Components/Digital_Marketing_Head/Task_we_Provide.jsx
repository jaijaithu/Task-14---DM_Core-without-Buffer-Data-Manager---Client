import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaEdit, FaRegTimesCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";


function Task_we_Provide() {
    const [taskName, setTaskName] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [tasks, setTasks] = useState([]);
    const userId = localStorage.getItem("user_id");
    const token = localStorage.getItem("access");
    const navigate = useNavigate();

    const handleEditTask = (taskId) => {
        navigate(`/edit_task/${taskId}`);
    };
    

    // Fetch tasks
    const fetchTasks = async () => {
        try {
            const response = await axios.get(`${config.baseurl}get_tasks/?user_id=${userId}`);
            if (response.data.status === true) {
                setTasks(response.data.data);  // No need to add default task manually
            } else {
                toast.error("Failed to fetch tasks");
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    };
    

    

    // Fetch tasks when component mounts
    useEffect(() => {
        fetchTasks();
    }, []);

    // Add Task Function
    const handleAddTask = async () => {
    if (!taskName.trim()) {
        toast.error("Task name is required!", { position: "top-right", autoClose: 3000 });
        return;
    }

    try {
        const response = await axios.post(
            `${config.baseurl}add_task/`, 
            {
                task_name: taskName,
                task_discription: taskDescription,
                user_id:userId,
              
            }, 
        );

        if (response.data?.status === true) {
            toast.success("Task added successfully!", { position: "top-right", autoClose: 3000 });
            setTaskName("");
            setTaskDescription("");
            fetchTasks(); // Refresh task list
        } else {
            alert(response.data.message);
        }
    } catch (error) {
        console.error("Error adding task:", error.response?.data || error);
    }
};

    const handleDeleteTask = async (taskId) => {
        if (taskId === "default") return; 
    
        if (!window.confirm("Are you sure you want to delete this task?")) return;
    
        try {
            const response = await axios.delete(`${config.baseurl}delete_task/${taskId}/`);
    
            if (response.data?.status === true) {
                toast.success("Task deleted successfully!", { position: "top-right", autoClose: 3000 });
                fetchTasks(); // Refresh task list
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Error deleting task:", error);
            toast.error("Failed to delete task");
        }
    };
    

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
            <span className="text-gray-200">Work Task</span>
           </div>             
                <div className="flex flex-col md:flex-row p-6 text-white gap-4">
              
                    {/* Task Form Section */}
                    <div className="w-full md:w-1/3 flex flex-col gap-4">
                        <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full h-auto p-4 rounded-sm flex flex-col">
                            <p className="text-white mb-2">Task Name*</p>
                            <input type="text" placeholder="Enter Task Name" className="w-full p-2 text-xs text-gray-300 rounded-sm border border-gray-500 mb-3"
                                value={taskName} onChange={(e) => setTaskName(e.target.value)} />
                            <textarea placeholder="Enter Task Description" value={taskDescription}
                                onChange={(e) => setTaskDescription(e.target.value)}
                                className="w-full p-2 h-20 text-xs text-gray-300 rounded-sm border border-gray-500 mb-3"></textarea>
                            <button className="text-blue-500 font-bold py-1 px-4 text-sm rounded-sm border border-blue-500 hover:bg-blue-500 hover:text-white transition duration-300 mx-auto block"
                                onClick={handleAddTask}>
                                Add Task
                            </button>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="w-full md:w-2/3 flex flex-col">
                        <div style={{ backgroundColor: "#191c24" }} className="p-4 md:p-6 bg-gray-800 rounded-md w-full">
                            <h2 className="text-white text-lg font-semibold mb-2">Work Task List</h2>
                            <div className="text-xs">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-800 text-white">
                                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">No</th>
                                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Action</th>
                                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Task Name</th>
                                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tasks.length > 0 ? (
                                             tasks.map((task, index) => {
                                                const isDefaultTask = task.task_name === "Lead Collection";
                                                return (
                                                <tr key={task.id} className=" text-gray-300">
                                                    <td className="py-2 px-2 sm:px-4 border-b border-gray-600 text-left">{index + 1}</td>
                                                    <td className="py-2 px-2 sm:px-4 border-b border-gray-600 text-left">
                                                    <div className="flex items-center gap-2">
                            <FaEdit
                                className={`cursor-pointer ${
                                    isDefaultTask ? "text-gray-500 opacity-50 cursor-not-allowed" : "text-blue-500"
                                }`}
                                onClick={() => !isDefaultTask && handleEditTask(task.id)}
                            />
                            <FaRegTimesCircle
                                className={`cursor-pointer ${
                                    isDefaultTask ? "text-gray-500 opacity-50 cursor-not-allowed" : "text-red-500"
                                }`}
                                onClick={() => !isDefaultTask && handleDeleteTask(task.id)}
                            />
                        </div>
                                            </td>
                                     
                                                    <td className="py-2 px-2 sm:px-4 border-b border-gray-600 text-left">{task.task_name}</td>
                                                    <td className="py-2 px-2 sm:px-4 border-b border-gray-600 text-left">{task.task_discription}</td>
                                                </tr>
                                             );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="3" className="py-4 text-center text-gray-500">
                                                    No tasks available
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Task_we_Provide;
