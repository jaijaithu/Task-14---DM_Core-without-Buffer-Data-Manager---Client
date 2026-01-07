import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../utils/config";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaEdit, FaRegTimesCircle,FaDownload } from "react-icons/fa";
import { useNavigate,Link} from "react-router-dom";



function Work_Register() {
    const userId = localStorage.getItem("user_id");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isLeadModalOpen, setIsleadModalOpen] = useState(false);
    const [iseditLeadModalOpen, setIsEditleadModalOpen] = useState(false);
    const [editWorks, setEditworks] = useState([]);
    const [selectedWork, setSelectedWork] = useState(null);
    const [taskType, setTaskType] = useState("client");
    const [works, setWorks] = useState([]);
    const [clients, setClients] = useState([]);
    const [search, setSearch] = useState("");
    const [taskList, setTaskList] = useState([]);
    const [isEdittaskModalOpen, setIsEdittaskModalOpen] = useState(false);
    const [editTaskData, setEditTaskData] = useState(null);
    const [clientTaskId, setClientTaskId] = useState(null);
    const [leadData, setLeadData] = useState(null);
    const [leadDataMap, setLeadDataMap] = useState({});
    const [leadCategoryData, setLeadCategoryData] = useState(null);
    const [editLeadCategoryData, setEditLeadCategoryData] = useState(null);
    const [isLeadCategoryFetched, setIsLeadCategoryFetched] = useState(false);
   
    const navigate = useNavigate()
    const fileInputRef = useRef(null);

    const fetchWorkRegisters = async () => {
        try {
            const res = await axios.get(`${config.baseurl}all_clients/`, {
                params: { user_id: userId }
            });
    
            if (res.data.status) {
                setWorks(res.data.data);
                fetchLeadCategoryForLeadTasks(res.data.data);
            } else {
                toast.error(res.data.message || "Something went wrong.");
            }
        } catch (err) {
            toast.error("Failed to fetch work register data");
        }
    };
    useEffect(() => {
        fetchWorkRegisters();
    }, []);

    
    const fetchLeadCategoryForLeadTasks = async (worksList) => {
      let allLeadCategoryData = {};
      for (const work of worksList) {
        const clientId = work.clientId?.id;
        if (!work.tasks || !clientId) continue;
    
        const tasks = work.tasks.split(',');
        for (const task of tasks) {
          const taskName = task.trim();
          if (taskName.toLowerCase().includes("lead collection")) {
            try {
              const leadCategoryRes = await fetch(
                `${config.baseurl}lead_category_details/?client_id=${clientId}&task_name=${encodeURIComponent(taskName)}`
              );
              const leadCategoryJson = await leadCategoryRes.json();
    
              if (Array.isArray(leadCategoryJson)) {
                allLeadCategoryData[`${clientId}_${taskName}`] = leadCategoryJson;
              }
            } catch (error) {
              console.error(`Failed to fetch lead category for task: ${taskName}`, error);
            }
          }
        }
      }
    
      setLeadDataMap(allLeadCategoryData);
    };
    
    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      };

      const filteredWorks = works.filter((work) =>
        work.clientId?.client_name?.toLowerCase().includes(search.toLowerCase())
      );

      const fetchClients = () => {
        if (!userId) return;
        axios.get(`${config.baseurl}get_clients/?user_id=${userId}`)
          .then(res => {
            if (res.data.status) {
              setClients(res.data.data);
            }
          })
          .catch(err => console.error(err));
      };

      useEffect(() => {
        fetchClients();
      }, [userId]);

      const handleDeleteClient = async (clientId) => {
        if (!window.confirm("Are you sure you want to delete this client work?")) return;
    
        try {
            const response = await axios.delete(`${config.baseurl}delete_clientwork/${clientId}/`);
    
            if (response.data?.status === true) {
                toast.success("Client work deleted successfully!", {
                    position: "top-right",
                    autoClose: 3000
                });
    
                // Remove the deleted work from the `works` state
                setWorks(prevWorks => prevWorks.filter(work => work.id !== clientId));
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Error deleting client work:", error);
            toast.error("Failed to delete client work");
        }
    };
    
    const [editFormData, setEditFormData] = useState({
        work_create_date: '',
        work_end_date: '',
        work_discription: '',
        work_file: null,
    });

    const handleDownload = async () => {
        try {
          const response = await fetch(editFormData.work_file);
          const blob = await response.blob();
      
          const blobUrl = window.URL.createObjectURL(blob);
      
          // Extract file name from URL
          const urlParts = editFormData.work_file.split('/');
          const originalFileName = urlParts[urlParts.length - 1] || 'downloaded_file';
      
          const tempLink = document.createElement('a');
          tempLink.href = blobUrl;
          tempLink.setAttribute('download', originalFileName); 
          tempLink.style.display = 'none';
          document.body.appendChild(tempLink);
          tempLink.click();
          document.body.removeChild(tempLink);
      
          window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
          console.error("File download failed:", error);
        }
      };

     
      

      const handleEditSubmit = async (e) => {
        e.preventDefault();
      
        const formData = new FormData();
        formData.append('work_create_date', editFormData.work_create_date);
        formData.append('work_end_date', editFormData.work_end_date);
        formData.append('work_discription', editFormData.work_discription);
      
        // only append file if it's a new upload
        if (editFormData.work_file && typeof editFormData.work_file !== 'string') {
          formData.append('work_file', editFormData.work_file);
        }
      
        try {
            const response = await fetch(`${config.baseurl}update_work_register/${editWorks.id}/`, {
                method: 'PUT',
                body: formData, 
              });
      
              if (response.ok) {
                const updatedData = await response.json();
                console.log("Update successful:", updatedData);
                toast.success("Work Register update successfully!", {
                    position: "top-right",
                    autoClose: 3000
                });
              
                setWorks(prevList =>
                  prevList.map(work =>
                    work.id === updatedData.id ? updatedData : work
                  )
                );
              
                setIsEditModalOpen(false);
              }
        } catch (error) {
          console.error("Error during update:", error);
        }
      };
      
      
    useEffect(() => {
   
     if (userId) {
      fetch(`${config.baseurl}get_tasks/?user_id=${userId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.status) {
            const dynamicTasks = data.data;
  
            const allTasks = [
             
              ...dynamicTasks,
            ];
  
            setTaskList(allTasks);
          } else {
            console.error("Error fetching tasks:", data.message);
          }
        })
        .catch((err) => {
          console.error("API error:", err);
        });
    }
  }, []);


  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const workformData = new FormData(e.target);
    workformData.append("user_id", userId);
    workformData.append("work_id", selectedWork?.id);
    workformData.append("client_id", selectedWork?.clientId?.id);
  
    const taskName =
      taskType === "client"
        ? workformData.get("client_task_name")
        : workformData.get("company_task_name");
  
    workformData.append("task_name", taskName);
    workformData.append("task_discription", workformData.get("work_description") || "");
  
    if (fileInputRef.current && fileInputRef.current.files.length > 0) {
      workformData.append("task_file", fileInputRef.current.files[0]);
    }
  
    try {
      const response = await fetch(`${config.baseurl}/create_client_task/`, {
        method: "POST",
        body: workformData,
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        // Show error message from backend
        toast.error(data.message || data.error || "Failed to create task.", {
          position: "top-right",
          autoClose: 3000,
        });
        return;
      }
  
      // Success toast
      toast.success("Task created successfully!", {
        position: "top-right",
        autoClose: 3000,
      });
  
      setIsModalOpen(false);
      fetchWorkRegisters();
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Something went wrong. Please try again.", {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleDeletetask = async (workId, taskName) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
        const response = await axios.delete(
            `${config.baseurl}delete_clienttask/${workId}/${encodeURIComponent(taskName)}/`
        );

        if (response.data?.status === true) {
            toast.success("Task deleted successfully!", {
                position: "top-right",
                autoClose: 3000
            });

            // Refresh the list
            fetchWorkRegisters();
        } else {
            toast.error(response.data.message || "Failed to delete Task");
        }
    } catch (error) {
        console.error("Error deleting Task:", error);
        toast.error("Failed to delete Task");
    }
};

const handletaskDownload = async () => {
        
  const fileUrl = `${config.baseurl}${editTaskData.task_file}`;

  try {
    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error("Failed to fetch file");
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const urlParts = fileUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];

    const tempLink = document.createElement('a');
    tempLink.href = blobUrl;
    tempLink.setAttribute('download', fileName);
    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("File download failed:", error);
    alert("Failed to download file. Check your backend or file URL.");
  }
};



const handleUpdate = async (e) => {
  e.preventDefault();
  const taskId = editTaskData?.client_task_id;
  const taskformData = new FormData();

  taskformData.append("task_name", editTaskData.task_name);
  taskformData.append("task_discription", editTaskData.task_discription);
  if (editTaskData.task_file) {
    taskformData.append("task_file", editTaskData.task_file);
  }

 
  if (!taskId && editTaskData.id) {
    taskformData.append("work_id", editTaskData.id);
  }

  try {
    const response = await fetch(`${config.baseurl}update_client_task/${taskId || 0}/`, {
      method: "PUT",
      body: taskformData,
    });

    if (!response.ok) {
      throw new Error("Failed to update or create task");
    }

    const result = await response.json();
    console.log("Task updated:", result);
    fetchWorkRegisters();
    setIsEdittaskModalOpen(false);
    toast.success("Task updated successfully!", {
      position: "top-right",
      autoClose: 3000,
    });

  } catch (error) {
    console.error("Error updating task:", error);
    toast.error("Update failed!", {
      position: "top-right",
      autoClose: 3000,
    });
  }
};




const handleLeadSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);

  if (!leadData || !leadData.cTaskId) {
    alert("Task ID is missing. Please try again.");
    return;
  }

  formData.append("cTaskId", leadData.cTaskId);

  try {
    const response = await fetch(`${config.baseurl}create_lead_category/`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      toast.success("Lead Category saved successfully!");
      setIsleadModalOpen(false);

      // Fetch updated work registers and lead category details after saving
      fetchWorkRegisters();  

    } else {
      alert("Error: " + JSON.stringify(data));
    }
  } catch (error) {
    console.error(error);
    alert("Something went wrong.");
  }
};


const handleDeleteLeadCat = async (catId, clientId, taskName) => {
  if (!window.confirm("Are you sure you want to delete this Lead Category?")) return;

  try {
    const response = await axios.delete(`${config.baseurl}delete_leadcategory/${catId}/`);

    if (response.data?.status === true) {
      toast.success("Lead Category deleted successfully!", {
        position: "top-right",
        autoClose: 3000,
      });

     
      setLeadDataMap((prev) => {
        const key = `${clientId}_${taskName}`;
        const updatedList = prev[key]?.filter((cat) => cat.id !== catId) || [];

        return {
          ...prev,
          [key]: updatedList,
        };
      });
    } else {
      toast.error(response.data.message);
    }
  } catch (error) {
    console.error("Error deleting Lead Category:", error);
    toast.error("Failed to delete Lead Category");
  }
};

const handleLeadFileDownload = async () => {
  try {
            
  const fileUrl = `${config.baseurl}${editLeadCategoryData.lc_file}`;
    

    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const urlParts = fileUrl.split('/');
    const originalFileName = urlParts[urlParts.length - 1] || 'downloaded_file';

    const tempLink = document.createElement('a');
    tempLink.href = blobUrl;
    tempLink.setAttribute('download', originalFileName);
    tempLink.style.display = 'none';

    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);

    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("File download failed:", error);
  }
};

const handleEditLeadSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("lead_collection_for", editLeadCategoryData.lead_collection_for || "");
  formData.append("lc_discription", editLeadCategoryData.lc_discription || "");
  formData.append("lc_target", editLeadCategoryData.lc_target || 0);
  
  // If it's a File object (newly selected), append it
  if (editLeadCategoryData.lc_file instanceof File) {
    formData.append("lc_file", editLeadCategoryData.lc_file);
  }

  try {
    const response = await fetch(`${config.baseurl}update_lead_category/${editLeadCategoryData.id}/`, {
      method: "PUT", 
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to update lead category");
      
    }

    const updatedData = await response.json();
    console.log("Updated successfully:", updatedData);

    toast.success("Lead Category Updated successfully!", {
      position: "top-right",
      autoClose: 3000,
    });

    fetchWorkRegisters();

    setIsEditleadModalOpen(false); // close modal
    
  } catch (error) {
    console.error("Error updating lead category:", error);
    toast.error("Update failed. Please try again.", {
      position: "top-right",
      autoClose: 3000,
    });
  }
};




    return (
        <div className="flex">
            {/* Sidebar */}
            <div className="md:w-52 md:fixed h-screen bg-gray-800">
                <Head_sidebar />
            </div>

            {/* Main Content */}
            <div className="md:ml-52 w-full flex flex-col bg-black min-h-[100dvh] overflow-hidden ">
                <Head_topbar />
                <div className="flex items-center text-sm text-white mb-4 mt-4 m-3">
            <Link to="/digital_marketing_head_dashboard" className="text-gray-400 ">
                Dashboard
            </Link>
            <span className="mx-1">/</span>
            <Link to="/work_register" className="text-gray-400 ">
                Work List
            </Link>
           </div> 
          
           <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800 rounded-lg">
        {/* Table with Search & Add Client Button */}
        <div className="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
            <h2 className="text-lg font-semibold text-white">Registered Client Works</h2>

            <div className="flex flex-col sm:flex-row items-center w-full sm:w-auto space-y-2 sm:space-y-0 sm:space-x-2">
            <input
                type="text"
                placeholder="Search here..."
                className="p-2 text-sm text-gray-300 rounded-md border border-gray-500 w-full sm:w-auto"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            
            </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
            <table className="w-full min-w-max text-xs [&_td]:text-xs">
            <thead>
                <tr className="text-white">
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Edit/Remove</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Client Name</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Start Date</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">End Date</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Progress</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Client Required Task List</th>
                <th className="py-2 px-2 sm:px-4 border-b border-gray-700 text-left">Work Status</th>
                </tr>
            </thead>
            <tbody>
            {filteredWorks.map((work, index) => (
        <tr key={index} className="text-white border-b border-gray-700">
            <td className="py-2 px-2 sm:px-4">
                <button className="text-blue-400 hover:text-blue-600 mr-2"
                onClick={() => {
                    setEditworks(work);
                    setEditFormData({
                        work_create_date: work.work_create_date || '',
                        work_end_date: work.work_end_date || '',
                        work_discription: work.work_discription || '',
                        work_file: work.work_file
                    ? `${config.baseurl}${work.work_file}`
                    : null,
                    });
                    setIsEditModalOpen(true);
                  
                  }}
                ><FaEdit /></button>
                <button className="text-red-400 hover:text-red-600" 
                 onClick={() => handleDeleteClient(work.id)}
                ><FaRegTimesCircle /></button>
            </td>
            <td className="py-2 px-2 sm:px-4">{work.clientId?.client_name || 'N/A'}</td>
            <td className="py-2 px-2 sm:px-4">{formatDate(work.work_create_date)}</td>
            <td className="py-2 px-2 sm:px-4">{formatDate(work.work_end_date )}</td>
            <td className="py-2 px-2 sm:px-4">
            <div className="w-full bg-gray-700  h-5">
                <div
                className="bg-red-500 h-5  text-xs text-center text-white"
                style={{ width: `${work.work_progress}%` }}
                >
                {work.work_progress}%
                </div>
            </div>
            </td>
            <td className="py-2 px-2 sm:px-4 align-top">
            <div className="text-xs space-y-2">
                <div className="flex gap-2 items-center mb-2">
                <span className="text-white font-medium text-xs">To Add More Task</span>
                <button className="w-6 h-6 flex items-center justify-center rounded-full border border-green-400 text-green-400 hover:bg-green-600 hover:text-white"
                  
                  onClick={() => {
                    setSelectedWork(work);

                    setIsModalOpen(true);
                  
                  }}
                  
                >
                    +
                
                </button>
                </div>
                <div className="space-y-2">
  {work.tasks
    ? work.tasks.split(',').map((task, index) => {
        const isLeadCollection = task.toLowerCase().includes('lead collection');
        const taskName = task.trim();

        return (
          <div key={index} className="text-white p-1 rounded text-xs space-y-1">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <span>
                  {index + 1}. {task.trim()}
                  {isLeadCollection && ' - for what?'}
                </span>

                {isLeadCollection && (
                  <button
                    className="text-yellow-500 hover:text-white px-2 py-0.5 rounded-full hover:bg-yellow-600 border border-yellow-600 text-xs"
                    onClick={async () => {
                      const clientId = work.clientId?.id;

                      try {
                        // Fetch Task Details
                        const taskResponse = await fetch(
                          `${config.baseurl}client-task-details/?client_id=${clientId}&task_name=${encodeURIComponent(taskName)}`
                        );
                        const taskDetails = await taskResponse.json();

                        // Fetch Lead Category Details
                        const leadCategoryResponse = await fetch(
                          `${config.baseurl}lead_category_details/?client_id=${clientId}&task_name=${encodeURIComponent(taskName)}`
                        );
                        const leadCategoryDetails = await leadCategoryResponse.json();

                      
                        setLeadDataMap((prev) => ({
                          ...prev,
                          [`${clientId}_${taskName}`]: leadCategoryDetails, 
                        }));
                        

                        setLeadCategoryData({
                      data: leadCategoryDetails, // now an array
                      taskName: taskName,
                      client: clientId,
                    });

                        

                        setIsLeadCategoryFetched(true); 
                        setLeadData({ cTaskId: taskDetails?.id }); 
                        setIsleadModalOpen(true); 
                      } catch (err) {
                        console.error('Failed to get task or lead category data:', err);
                        alert('Something went wrong while fetching data.');
                      }
                    }}
                  >
                    click
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <FaEdit
                  className="text-blue-400 hover:text-blue-600 cursor-pointer text-xs"
                  onClick={async () => {
                    const clientId = work.clientId?.id;

                    const response = await fetch(
                      `${config.baseurl}client-task-details/?client_id=${clientId}&task_name=${encodeURIComponent(taskName)}`
                    );
                    const taskDetails = await response.json();

                    setEditTaskData({
                      client_task_id: taskDetails?.id || null,
                      id: work.id,
                      client_name: work.clientId?.client_name || '',
                      task_name: taskName,
                      task_discription: taskDetails?.task_discription || '',
                      task_file: taskDetails?.task_file || null,
                    });

                    setClientTaskId(taskDetails?.id || null);
                    setIsEdittaskModalOpen(true);
                  }}
                />

                <FaRegTimesCircle
                  className="text-red-400 hover:text-red-600 cursor-pointer text-xs"
                  onClick={() => handleDeletetask(work.id, task.trim())}
                />
              </div>
            </div>
            {isLeadCollection &&
                  leadDataMap[`${work.clientId?.id}_${taskName}`] && (
                    <div className="pl-4 text-xs text-white space-y-3">
                      {leadDataMap[`${work.clientId?.id}_${taskName}`].length > 0 ? (
                      leadDataMap[`${work.clientId?.id}_${taskName}`].map((category, idx) => (
                        <div key={idx} className="space-y-1">
                          {/* Fields + for each category */}
                          <div
                             onClick={() => navigate(`/lead_field`)}
                            className="font-semibold text-violet-300 cursor-pointer"
                          >
                            Fields +
                          </div>

                          <div className="flex items-center space-x-2">
                            {/* Edit & Delete icons */}
                            <div className="flex items-center space-x-2">
                              <FaEdit
                                className="text-blue-400 hover:text-blue-600 cursor-pointer text-xs"
                                onClick={() => {
                                  setEditLeadCategoryData(category);
                                  setIsEditleadModalOpen(true);
                                }}
                              />
                              <FaRegTimesCircle
                                className="text-red-400 hover:text-red-600 cursor-pointer text-xs"
                                onClick={() =>
                                  handleDeleteLeadCat(category.id, work.clientId?.id, taskName)
                                }
                              />
                            </div>

                            {/* Category details */}
                            <div className="ml-2">
                              {category.lead_collection_for} (<strong>Target:</strong> {category.lc_target})
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-400 italic text-xs">No lead categories yet.</div>
                    )}
                    </div>
                                      )}

                                    </div>
                                  );
                                })
                              : <span className="text-gray-400 text-xs">N/A</span>}
                          </div>

            </div>
            </td>

           <td className="py-2 px-2 sm:px-4">
            <button className="text-yellow-500 py-1 px-3 text-sm rounded-sm border border-yellow-500 hover:bg-yellow-500 hover:text-white transition ">
            Waiting for Allocation</button>
            </td>
        </tr>
    ))}
            </tbody>
            </table>
        </div>
        </div>
      </div>
      {isModalOpen && (
            <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
                <form className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto" 
                onSubmit={handleSubmit}
                    style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}>
                
                <button 
                    onClick={() => setIsModalOpen(false)}
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                    type="button"
                >
                    <FaRegTimesCircle size={18} />
                </button>

                <h2 className="text-lg font-semibold text-white mb-4">Task Add Form</h2>
                
                <div className="mb-4">
                    <label className="text-sm text-white">Choose Task Type</label>
                    
                </div>
                <div className="mb-4 flex space-x-6">
                    
                    <label className="text-white flex items-center space-x-2">
                    <input
                        type="radio"
                        name="taskType"
                        value="client"
                        checked={taskType === "client"}
                        onChange={() => setTaskType("client")}
                    />
                    <span className="text-sm text-white ">Client Task Name</span>
                    </label>
                    <label className="text-white flex items-center space-x-2">
                    <input
                        type="radio"
                        name="taskType"
                        value="company"
                        checked={taskType === "company"}
                        onChange={() => setTaskType("company")}
                    />
                    <span className="text-sm text-white ">Company Task Name</span>
                    </label>
                </div>

                {/* Conditional Input or Dropdown */}
                {taskType === "client" ? (
            <div className="mb-4">
                <input
                type="text"
                name="client_task_name"
                placeholder="Enter task name..."
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
                />
            </div>
            ) : (
            <div className="mb-4">
                <select
                name="company_task_name"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
                >
                <option value="">Select Company Task</option>
                {taskList
                    .filter(task => {
                    // Filter out tasks already assigned to the selected work
                    if (!selectedWork || !selectedWork.tasks) return true;
                    return !selectedWork.tasks.split(',').map(t => t.trim().toLowerCase()).includes(task.task_name.toLowerCase());
                    })
                    .map((task, idx) => (
                    <option key={idx} value={task.task_name}>
                        {task.task_name}
                    </option>
                    ))}
                </select>
            </div>
            )}

                     <div className="mb-4">
                    <label className="text-sm text-white">Task Description</label>
                    <textarea
                    name="work_description"
                    className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
                    />
                </div>

                {/* File Upload */}
                <div className="mb-4">
                    <label className="text-sm text-white">File</label>
                    <input
                    type="file"
                    name="task_file"
                    ref={fileInputRef}
                    className="p-2 w-full bg-gray-700 text-white text-xs"
                    />
                </div>

                
                <div className="flex justify-center space-x-3 pt-4">
                    <button
                    type="reset"
                    className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md"
                    >
                    Clear
                    </button>
                    <button
                    type="submit"
                    className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                    >
                    Add Task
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

      {isEdittaskModalOpen &&  (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
          <form
            className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto"
            onSubmit={handleUpdate }
            style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <button
              onClick={() => setIsEdittaskModalOpen(false)}
              className="absolute top-3 right-3 text-red-500 hover:text-red-700"
              type="button"
            >
              <FaRegTimesCircle size={18} />
            </button>

            <h2 className="text-lg font-semibold text-white mb-4">Edit Client Task</h2>

            <div className="mb-4">
              <label className="text-sm text-white">client Name</label>
              <input
                type="text"
                name="client_name"
                value={editTaskData.client_name}
      
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Task Name</label>
              <input
                type="text"
                name="task_name"
                value={editTaskData.task_name}
                onChange={(e) =>
                  setEditTaskData({ ...editTaskData, task_name: e.target.value })
                }
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Task Description</label>
              <textarea
                name="task_discription"
                value={editTaskData?.task_discription || ''}
                onChange={(e) => setEditTaskData({ ...editTaskData, task_discription: e.target.value })}
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
              />
            </div>

            <div className="mb-4">
      
        
            <div className="relative">
                      <label className="text-sm text-white">File</label>
                      <div className="flex items-center space-x-2">
                          <input
                          type="file"
                          name="task_file"
                          onChange={(e) => setEditTaskData({ ...editTaskData, task_file: e.target.files[0] })}
                          className="p-2 w-full bg-gray-700 text-white text-xs"
                          />

                  {editTaskData.task_file && typeof editTaskData.task_file === "string" && (
                  <button
                  type="button"
                      onClick={handletaskDownload}
                      className="text-blue-500 border border-blue-500 text-white p-2 rounded hover:bg-blue-600"
                      title="Download File"
                  >
                      <FaDownload />
                  </button>
                  )}
        </div>
      </div>
      </div>


      <div className="flex justify-center space-x-3 pt-4">
        <button
          type="submit"
          className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
        >
          Update 
        </button>
        <button
          type="button"
          onClick={() => setIsEdittaskModalOpen(false)}
          className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
        >
          Close
        </button>
      </div>
    </form>
  </div>
)}

{isLeadModalOpen &&  (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
          <form
            className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto"
            onSubmit={handleLeadSubmit }
            style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <button
              onClick={() => setIsleadModalOpen(false)}
              className="absolute top-3 right-3 text-red-500 hover:text-red-700"
              type="button"
            >
              <FaRegTimesCircle size={18} />
            </button>

            <h2 className="text-lg font-semibold text-white mb-4">Lead Collection For ?</h2>

            <div className="mb-4">
              <label className="text-sm text-white">Collection Head *</label>
              <input
                type="text"
                name="lead_collection_for"
               
                   placeholder = "eg: Employees Interview"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Collection Description</label>
             
              <textarea
                name="lc_discription"
                
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Lead Target *</label>
              <input
                type="number"
                name="lc_target"
                
                
                 placeholder = "eg: 100"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
      
        
            <div className="relative">
              <label className="text-sm text-white">File</label>
              <div className="flex items-center space-x-2">
                  <input
                  type="file"
                  name="lc_file"
            
                  className="p-2 w-full bg-gray-700 text-white text-xs"
                  />

                  
        </div>
      </div>
      </div>


      <div className="flex justify-center space-x-3 pt-4">
      <button
      type="reset"
      className="px-4 py-2 text-yellow-500 text-sm border border-yellow-500 hover:bg-yellow-600 hover:text-white rounded-md"
      >
      Clear
      </button>
        <button
          type="submit"
          className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setIsleadModalOpen(false)}
          className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
        >
          Close
        </button>
      </div>
    </form>
  </div>
)}

{iseditLeadModalOpen &&  (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog" aria-modal="true">
          <form
            className="bg-gray-900 p-6 rounded-lg w-full max-w-md shadow-lg relative overflow-y-auto"
            onSubmit={handleEditLeadSubmit}
            style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <button
              onClick={() => setIsEditleadModalOpen(false)}
              className="absolute top-3 right-3 text-red-500 hover:text-red-700"
              type="button"
            >
              <FaRegTimesCircle size={18} />
            </button>

            <h2 className="text-lg font-semibold text-white mb-4">Edit Lead Collection For ?</h2>

            <div className="mb-4">
              <label className="text-sm text-white">Collection Head *</label>
              <input
                type="text"
                name="lead_collection_for"
                value={editLeadCategoryData?.lead_collection_for || ""}
                onChange={(e) =>
                  setEditLeadCategoryData((prev) => ({
                    ...prev,
                    lead_collection_for: e.target.value,
                  }))
                }
                   placeholder = "eg: Employees Interview"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Collection Description</label>
             
              <textarea
                name="lc_discription"
                value={editLeadCategoryData?.lc_discription || ""}
                onChange={(e) =>
                  setEditLeadCategoryData((prev) => ({
                    ...prev,
                    lc_discription: e.target.value,
                  }))
                }
                className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white">Lead Target *</label>
              <input
                type="number"
                name="lc_target"
                value={editLeadCategoryData?.lc_target || ""}
                onChange={(e) =>
                  setEditLeadCategoryData((prev) => ({
                    ...prev,
                    lc_target: e.target.value,
                  }))
                }
                
                 placeholder = "eg: 100"
                required
                className="p-2 w-full bg-gray-700 text-white text-xs mt-1 rounded"
              />
            </div>

            <div className="mb-4">
      
        
            <div className="relative">
                      <label className="text-sm text-white">File</label>
                      <div className="flex items-center space-x-2">
                      <input
                      type="file"
                      name="lc_file"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        setEditLeadCategoryData((prev) => ({
                          ...prev,
                          lc_file: file, // store file object
                        }));
                      }}
                      className="p-2 w-full bg-gray-700 text-white text-xs"
                    />
                    {editLeadCategoryData?.lc_file && typeof editLeadCategoryData.lc_file === "string" && (
                  <button
                    type="button"
                    onClick={handleLeadFileDownload}
                    className="text-blue-500 border border-blue-500 text-white p-2 rounded hover:bg-blue-600"
                    title="Download Existing File"
                  >
                    <FaDownload />
                  </button>
                )}


                  
        </div>
      </div>
      </div>


      <div className="flex justify-center space-x-3 pt-4">
    
        <button
          type="submit"
          className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
        >
          Update
        </button>
        <button
          type="button"
          onClick={() => setIsEditleadModalOpen(false)}
          className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all"
        >
          Close
        </button>
      </div>
    </form>
  </div>
)}



    {isEditModalOpen && (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-md flex justify-center items-center p-4" role="dialog"
        aria-modal="true">
                <form  onSubmit={handleEditSubmit}
               className="bg-gray-900 p-6 rounded-lg w-full max-w-md  shadow-lg relative overflow-y-auto" 
                    style={{ maxHeight: "90vh", scrollbarWidth: "none", msOverflowStyle: "none"  }}>
    
            
                <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                >
                    <FaRegTimesCircle size={18} />
                </button>
    
                
                <h2 className="text-lg font-semibold text-white mb-4 ">Work Edit Form</h2>
                
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                        <div>
                            <label className="text-sm text-white">Start Date</label>
                            <input 
                                type="date" 
                                name="work_create_date" 
                                placeholder="Enter Client Name" 
                                required
                                
                                className="p-2 w-full bg-gray-700 text-white  text-xs" 
                                value={editFormData.work_create_date}
                               onChange={(e) => setEditFormData({ ...editFormData, work_create_date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="text-sm text-white">End Date</label>
                            <input 
                                type="date" 
                                name="work_end_date" 
                                placeholder="Enter Client Name" 
                                required
                                className="p-2 w-full bg-gray-700 text-white  text-xs" 
                                value={editFormData.work_end_date}
                                onChange={(e) => setEditFormData({ ...editFormData, work_end_date: e.target.value })}
                            />
                        </div>
                        </div>
                        <div className="col-span-1 md:col-span-3">
                        <label className="text-sm text-white">More About Work</label>
                        <textarea 
                            name="work_discription" 
                            value={editFormData.work_discription}
                            onChange={(e) => setEditFormData({ ...editFormData, work_discription: e.target.value })}
                            className="p-2 w-full bg-gray-700 text-white text-xs h-24 resize-none"
                        />
                    </div>
    
                    <div className="relative">
                <label className="text-sm text-white">File</label>
                <div className="flex items-center space-x-2">
                    <input
                    type="file"
                    name="work_file"
                    onChange={(e) => setEditFormData({ ...editFormData, work_file: e.target.files[0] })}
                    className="p-2 w-full bg-gray-700 text-white text-xs"
                    />

            {editFormData.work_file && typeof editFormData.work_file === "string" && (
            <button
            type="button"
                onClick={handleDownload}
                className="text-blue-500 border border-blue-500 text-white p-2 rounded hover:bg-blue-600"
                title="Download File"
            >
                <FaDownload />
            </button>
            )}

                </div>
                </div>

                    
                        
                </div>
    
            
                <div className="flex justify-center space-x-3 pt-4">
                
              
                        <button type="submit" 
                        className="text-green-500 px-4 py-2 rounded text-sm border border-green-500 hover:bg-green-600 hover:text-white transition-all"
                        
                        >
                        Edit
                    </button>
                    <button type="button" onClick={() => setIsEditModalOpen(false)} 
                        className="text-red-500 px-4 py-2 rounded text-sm border border-red-500 hover:bg-red-600 hover:text-white transition-all">
                        Close
                    </button>
                    
                    
                </div>
                </form>
            </div>
             )}
        </div>
    );
}

export default Work_Register;
