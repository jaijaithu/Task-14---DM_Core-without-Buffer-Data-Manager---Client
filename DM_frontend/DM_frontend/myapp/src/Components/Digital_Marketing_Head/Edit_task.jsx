import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaEdit, FaRegTimesCircle } from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";



function Edit_Task() {
    const [taskName, setTaskName] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [tasks, setTasks] = useState([]);
    const userId = localStorage.getItem("user_id");
    const token = localStorage.getItem("access");
    const { taskId } = useParams(); 
    const navigate = useNavigate();
    useEffect(() => {
        if (taskId) {
            fetchTaskDetails(taskId);
        }
    }, [taskId]);

    const fetchTaskDetails = async (taskId) => {
        try {
            const response = await axios.get(`${config.baseurl}gettask/${taskId}/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
    
            console.log("API Response:", response.data);  // Debugging
    
            if (response.data.status) {
                setTaskName(response.data.data.task_name);
                setTaskDescription(response.data.data.task_discription);
            } else {
                toast.error("Failed to load task details");
            }
        } catch (error) {
            console.error("Error fetching task details:", error);
            toast.error(`Error loading task: ${error.response?.data?.message || error.message}`);
        }
    };

    const updateTask = async () => {
        try {
            const response = await axios.put(
                `${config.baseurl}gettask/${taskId}/`,
                {
                    task_name: taskName,
                    task_discription: taskDescription
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.status) {
                toast.success("Task updated successfully!");

              
               
                    navigate("/work_task");
           
            } else {
                toast.error("Failed to update task");
            }
        } catch (error) {
            console.error("Error updating task:", error);
            toast.error(`Error updating task: ${error.response?.data?.message || error.message}`);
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
            <Link to="/work_task" className="text-gray-400 ">
                Work Task
            </Link>
           </div> 
                {/* Container for Task Input & Table */}
                <div className="flex flex-col md:flex-row p-6 text-white gap-4">

                    {/* Task Form Section */}
                    <div className="w-full md:w-3/3 flex flex-col gap-4">
                        <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full h-auto p-4 rounded-sm flex flex-col">
                            <p className="text-white mb-2">Task Name*</p>
                            <input type="text" placeholder="Enter Task Name" className="w-full p-2 text-xs text-gray-300 rounded-sm border border-gray-500 mb-3"
                                 value={taskName} 
                                 onChange={(e) => setTaskName(e.target.value)} 
                                 />

                            <textarea placeholder="Enter Task Description" 
                             value={taskDescription}
                             onChange={(e) => setTaskDescription(e.target.value)}
                                className="w-full p-2 h-20 text-xs text-gray-300 rounded-sm border border-gray-500 mb-3"></textarea>

                            <button className="text-blue-500 font-bold py-1 px-4 text-sm rounded-sm border border-blue-500 hover:bg-blue-500 hover:text-white transition duration-300 mx-auto block"
                            onClick={updateTask}
                                >
                                Edit Task
                            </button>
                        </div>
                    </div>

                    
                        

                </div>
            </div>
        </div>
    );
}

export default Edit_Task;
