import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";
import { CiCirclePlus } from "react-icons/ci";
import "react-toastify/dist/ReactToastify.css";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { FaDownload } from "react-icons/fa";
import { MdClose } from "react-icons/md";

function Detailed_allocated_work() {
  const { teamLeadId } = useParams();
  const [workAllocated, setWorkAllocated] = useState([]);
  const [filteredWorkAllocated, setFilteredWorkAllocated] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddLCModalOpen, setIsAddLCModalOpen] = useState(false);
  const [isEditLCModalOpen, setIsEditLCModalOpen] = useState(false);
  const userId = localStorage.getItem("user_id");
  const workAsgnId = localStorage.getItem("workAsgnId");
  const work_regId = localStorage.getItem("work_regId");
  console.log("workAsgnId:", workAsgnId);
  console.log("work_regId:", work_regId);
  const [load, setLoad] = useState(true);
  const navigate = useNavigate();

  const [addLeadCategory, setAddLeadCategory] = useState({
    team_lead_name: "",
    work_assign: "",
    client_task: "",
    wad_task_category: [],
    from_date: "",
    due_date: "",
    target: 0,
    description: "",
    file: null,

    wad_task_category_options: [],
  });

  const [editLeadCategory, setEditLeadCategory] = useState({
    team_lead_name: "",
    lead_category: "",
    client_task: "",
    from_date: "",
    due_date: "",
    target: 0,
    description: "",
    file: null,
  });

  const handleAddLeadCategoryClick = async (leadId, work_assign) => {
    try {
      console.log("leadId:", leadId);
      const response = await axios.get(
        `${config.baseurl}get_lead_collection_fields/${leadId}`
      );
    
      const options = response.data.data.map((item) => ({
        id: item.id,
        name: item.lead_collection_for,
      }));

      setAddLeadCategory((prev) => ({
        ...prev,
        team_lead_name: filteredWorkAllocated[0]?.team_lead_name || "N/A",
        wad_task_category_options: options,
        client_task: leadId,
        work_assign: work_assign,
      }));

      setIsAddLCModalOpen(true);
    } catch (error) {
      console.error("Error fetching work_tasks_options:", error);
    }
  };


  useEffect(() => {
  const fetchWorkAssign = async () => {
    try {
      const response = await axios.get(
        `${config.baseurl}detailed_work_allocated/${teamLeadId}/${workAsgnId}`
      );
      if (response.data?.status === true) {
        // Don't wrap in another array!
        setWorkAllocated(response.data.data);
        setFilteredWorkAllocated(response.data.data);
      } else {
        console.error("Failed to fetch work assignments:", response.data.message);
      }
    } catch (error) {
      console.error("Error fetching work assignments:", error);
    }
  };

  fetchWorkAssign();
}, [load]);



  const handleAddLeadCategorySubmit = async (e) => {
    e.preventDefault();

    const startDate = new Date(addLeadCategory.from_date);
    const endDate = new Date(addLeadCategory.due_date);

    // Date validation
    if (
      addLeadCategory.from_date &&
      addLeadCategory.due_date &&
      startDate > endDate
    ) {
      toast.error("Start date cannot be greater than end date!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    // Basic required fields validation
    if (
      !addLeadCategory.team_lead_name ||
      addLeadCategory.target === 0 ||
      addLeadCategory.wad_task_category.length === 0 ||
      !addLeadCategory.from_date
    ) {
      toast.error("Please fill all required fields.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }
    

    const tlId = filteredWorkAllocated[0]?.team_lead;

    const formDataToSend = new FormData();
    formDataToSend.append("team_lead", tlId);
    formDataToSend.append("client_task", addLeadCategory.client_task);
    formDataToSend.append("work_assign", addLeadCategory.work_assign);
    formDataToSend.append(
      "wad_task_category",
      JSON.stringify(addLeadCategory.wad_task_category)
    );
    formDataToSend.append("from_date", addLeadCategory.from_date);
    formDataToSend.append("due_date", addLeadCategory.due_date);
    formDataToSend.append("target", addLeadCategory.target);
    formDataToSend.append("description", addLeadCategory.description);

    // Append file if available
    if (addLeadCategory.file) {
      formDataToSend.append("file", addLeadCategory.file);
    }

    const toastId = toast.loading("Submitting Lead Collection...", {
      position: "top-right",
    });

    try {
      const response = await axios.post(
        `${config.baseurl}add_lead_category_assign/${workAsgnId}`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data?.status === true) {
        toast.update(toastId, {
          render: "Lead Category added successfully!",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        // Reset or close modal if needed
        setIsAddLCModalOpen(false);
        setAddLeadCategory({
          team_lead_name: "",
          wad_task_category: [],
          from_date: "",
          due_date: "",
          target: 0,
          description: "",
          wad_task_category_options: [],
        });

        setLoad(!load);
      } else {
        toast.update(toastId, {
          render: response.data?.message || "Something went wrong!",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.update(toastId, {
        render: error.response?.data?.message || "An error occurred!",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };
  

  const handleDeleteAllocateWork = (workAllcId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">
            Are you sure, you want to remove the Work?
          </p>
          <p className="text-xs text-gray-400 mb-3">
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() => confirmRemoveTeamLead(workAllcId, closeToast)}
            >
              Yes, Delete
            </button>
            <button
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded-sm text-xs"
              onClick={closeToast}
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        position: "top-right",
        autoClose: 5000, // Auto-close after 5 seconds
        closeOnClick: false,
        closeButton: false,
        hideProgressBar: false, // Show progress bar
        progressClassName: "custom-progress-bar", // Custom progress bar class
        theme: "dark",
      }
    );
  };

  const confirmRemoveTeamLead = async (workAllcId, closeToast) => {
    closeToast(); // Close the toast after clicking "Yes"

    try {
      const response = await axios.delete(
        `${config.baseurl}delete_team_lead_allocated_work/${workAllcId}`
      );

      if (response.data.status) {
        toast.success("Allocated Work for Team Lead Deleted successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        setLoad(!load);
      } else {
        toast.error(response.data.message || "Failed to delete task.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred!", {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleLeadCategoryDelete = (lcId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">
            Are you sure, you want to remove the Lead Category?
          </p>
          <p className="text-xs text-gray-400 mb-3">
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() => confirmRemoveLeadCategory(lcId, closeToast)}
            >
              Yes, Delete
            </button>
            <button
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded-sm text-xs"
              onClick={closeToast}
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        position: "top-right",
        autoClose: 5000, // Auto-close after 5 seconds
        closeOnClick: false,
        closeButton: false,
        hideProgressBar: false, // Show progress bar
        progressClassName: "custom-progress-bar", // Custom progress bar class
        theme: "dark",
      }
    );
  };

  const confirmRemoveLeadCategory = async (lcId, closeToast) => {
    closeToast(); // Close the toast after clicking "Yes"

    try {
      const response = await axios.delete(
        `${config.baseurl}delete_lead_category/${lcId}`
      );

      if (response.data.status) {
        toast.success("Lead Category removed successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        setLoad(!load);
      } else {
        toast.error(response.data.message || "Failed to delete task.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred!", {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleEditLeadCategoryClick = async (leadCatAsgnId) => {
    try {
      const response = await axios.get(
        `${config.baseurl}detailed_lead_category_assign/${leadCatAsgnId}`
      );

      setEditLeadCategory((prev) => ({
        ...prev,
        team_lead_name: filteredWorkAllocated[0]?.team_lead_name || "N/A",
        client_task: leadCatAsgnId,
        lead_category: response.data.data.lead_category_name,
        from_date: response.data.data.from_date,
        due_date: response.data.data.due_date,
        target: response.data.data.target,
        description: response.data.data.description,
        file: response.data.data.file,
      }));

      setIsEditLCModalOpen(true);
    } catch (error) {
      console.error("Error fetching work_tasks_options:", error);
    }
  };

  const handleDownloadLeadCategoryAssign = async () => {
    if (!editLeadCategory.file) return;

    try {
      const response = await fetch(
        `${config.imgurl}/${editLeadCategory.file}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = editLeadCategory.file.split("/").pop(); // Extract filename
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("File download failed:", error);
    }
  };

  const handleEditLeadCategorySubmit = async (e) => {
    e.preventDefault();

    const startDate = new Date(editLeadCategory.from_date);
    const endDate = new Date(editLeadCategory.due_date);

    // Date validation
    if (
      editLeadCategory.from_date &&
      editLeadCategory.due_date &&
      startDate > endDate
    ) {
      toast.error("Start date cannot be greater than end date!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }
    

    const tlId = filteredWorkAllocated[0]?.team_lead;

    const formDataToSend = new FormData();
    formDataToSend.append("team_lead", tlId);
    formDataToSend.append("wadAllocateId", editLeadCategory.client_task);
    formDataToSend.append("lead_category", editLeadCategory.lead_category);
    formDataToSend.append("from_date", editLeadCategory.from_date);
    formDataToSend.append("due_date", editLeadCategory.due_date);
    formDataToSend.append(
      "target",
      editLeadCategory.target
    );
    formDataToSend.append("description", editLeadCategory.description);
    if (editLeadCategory.file) {
      formDataToSend.append("file", editLeadCategory.file);
    }

    const toastId = toast.loading("Submitting Lead Collection...", {
      position: "top-right",
    });

    try {
      const response = await axios.put(
        `${config.baseurl}edit_lead_category_assign/`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data?.status === true) {
        toast.update(toastId, {
          render: "Lead Collection Updated successfully!",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        // Reset or close modal if needed
        setIsEditLCModalOpen(false);
        setEditLeadCategory({
          team_lead_name: "",
          wad_task_category: [],
          from_date: "",
          due_date: "",
          target: 0,
          description: "",
          wad_task_category_options: [],
        });

        setLoad(!load);
      } else {
        toast.update(toastId, {
          render: response.data?.message || "Something went wrong!",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.update(toastId, {
        render: error.response?.data?.message || "An error occurred!",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  function searchTable(){
    var rows = document.querySelectorAll('#WorkTable tbody tr');
    var val = document.getElementById('search').value.trim().replace(/ +/g, ' ').toLowerCase();
    rows.forEach(function(row) {
      var text = row.textContent.replace(/\s+/g, ' ').toLowerCase();
      row.style.display = text.includes(val) ? '' : 'none';
    });
  }

  function clearSearch() {
    document.getElementById('search').value = '';
    searchTable(); // This will show all rows again
  }

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Head_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Head_topbar />
          <div className="flex flex-wrap lg:flex-nowrap p-6 py-6 text-white gap-4 md:gap-4">
            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full p-4 md:p-6 bg-gray-800 rounded-md">
              <div>
                <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                  {/* Left side: Search */}
                  <div className="flex items-center space-x-2 mb-4 md:mb-0">
                    <h2 className="text-md font-semibold">
                      <div className="text-md font-semibold">
                        Task Allocated -{" "}
                        <span className="">
                          {filteredWorkAllocated[0]?.team_lead_name || "N/A"}
                        </span>
                      </div>
                    </h2>
                  </div>

                  <div className="flex items-center flex-wrap gap-4 space-x-2 text-xs">
                    {/* Search Bar */}
                    <div className="relative">
                      <input
                        type="text" 
                        id="search"
                        autoComplete="off"
                        onKeyUp={searchTable}
                        style={{ backgroundColor: "#191c24" }}
                        className="p-2 pr-10 rounded-lg border border-gray-600 bg-gray-800 text-gray-300 focus:outline-none"
                        placeholder="Search..."
                      />

                      <span className="absolute inset-y-0 right-2 flex items-center cursor-pointer text-red-500">
                        <MdClose onClick={clearSearch} />
                      </span>
                    </div>
                  </div>
                </div>
                {filteredWorkAllocated.length > 0 ? (
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full min-w-max" id="WorkTable">
                      <thead>
                        <tr style={{ backgroundColor: "#191c24" }} className="bg-gray-800 text-white">
                          <th className="py-2 px-2 border-b border-gray-700">
                            Delete/No
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Assigned Date
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Task Start Date
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Task Due Date
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Target
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Work Type
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Task List
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredWorkAllocated.map((workAllc, index) => (
                          <tr
                            key={workAllc.id}
                            className="text-gray-300 border-b border-gray-700"
                          >
                            <td className="py-4 text-center text-xs">
                              <div
                                className="cursor-pointer flex items-center justify-center space-x-1 py-1 rounded-md font-bold text-red-600 hover:text-red-700 border border-red-700"
                                onClick={() =>
                                  handleDeleteAllocateWork(workAllc.id)
                                }
                              >
                                <MdDeleteOutline className="text-red-600 hover:text-red-800 text-sm " />
                                <span>Assignment Work - {index + 1}</span>
                              </div>
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {workAllc.assign_date
                                ? new Date(workAllc.assign_date)
                                    .toISOString()
                                    .split("T")[0]
                                : "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {workAllc.from_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {workAllc.due_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {workAllc.target || "0"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {workAllc.work_type
                                ? workAllc.work_type.replace(/_/g, " ")
                                : "N/A"}
                            </td>

                            <td className="py-4 text-center text-xs font-bold">
                              <div className="flex flex-col items-center space-y-1">
                                <span className="flex items-center gap-1">
                                  {workAllc.client_task?.some((task) => task.task_name === "Lead Collection") ? (
                                    <>
                                      <CiCirclePlus
                                        className="text-lg cursor-pointer text-green-600"
                                        onClick={() => {
                                          const leadCollectionTask = workAllc.client_task.find(
                                            (task) => task.task_name === "Lead Collection"
                                          );
                                          if (leadCollectionTask) {
                                            handleAddLeadCategoryClick(leadCollectionTask.id, workAllc.id);
                                          }
                                        }}
                                      />
                                      <span>Lead Collection</span>
                                    </>
                                  ) : (
                                    <span>{workAllc.client_task?.[0]?.task_name || "N/A"}</span>
                                  )}
                                </span>


                                {workAllc.client_task?.some(task => task.task_name === "Lead Collection") &&
                                  workAllc.lead_categories?.length > 0 ? (
                                    workAllc.lead_categories.map((category, index) => (
                                      <div
                                        key={index}
                                        className="flex gap-2 items-center justify-center text-xs font-medium mb-1 w-full"
                                      >
                                        <div className="flex gap-2">
                                          <button
                                            onClick={() => handleEditLeadCategoryClick(category.id)}
                                            className="text-blue-500 hover:text-blue-700"
                                          >
                                            <FiEdit2 />
                                          </button>
                                          <button
                                            onClick={() => handleLeadCategoryDelete(category.id)}
                                            className="text-red-500 hover:text-red-700"
                                          >
                                            <MdDeleteOutline />
                                          </button>
                                        </div>
                                        <span className="text-center">{category.lead_category_name}</span>
                                      </div>
                                    ))
                                  ) : null}


                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-400">No Work Allocated</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isAddLCModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50 overflow-y-auto p-4 scrollbar-hidden">
          <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs max-h-[95vh] overflow-y-auto scrollbar-hidden">
            <button
              onClick={() => {
                setAddLeadCategory({
                  team_lead_name: "",
                  wad_task_category: [],
                  from_date: "",
                  due_date: "",
                  target: 0,
                  description: "",
                });
                setIsAddLCModalOpen(false);
              }}
              className="text-gray-100 float-right text-3xl"
            >
              &times;
            </button>
            <h2 className="text-[16px] font-semibold mb-4">
              Allocate Lead Collection Task To Team Lead
            </h2>

            {/* Team Lead Name */}
            <label className="block mb-1 text-xs">Team Lead Name</label>
            <input
              type="text"
              value={addLeadCategory.team_lead_name}
              onChange={(e) =>
                setAddLeadCategory({
                  ...addLeadCategory,
                  team_lead_name: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder="Ex: Team-Lead-1"
              required
              readOnly
            />

            {/* Task Category (Multi-select comma-separated or tags UI if needed) */}
            <div className="mb-3">
              <label className="block mb-1 text-sm">
                Check Lead Category To Team Lead
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 rounded-md">
                {addLeadCategory.wad_task_category_options.map((task) => (
                  <label
                    key={task.id}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      value={task.id}
                      checked={addLeadCategory.wad_task_category.includes(
                        task.id
                      )}
                      onChange={(e) => {
                        const taskId = task.id;
                        setAddLeadCategory((prev) => ({
                          ...prev,
                          wad_task_category: e.target.checked
                            ? [...(prev.wad_task_category || []), taskId]
                            : prev.wad_task_category.filter(
                                (id) => id !== taskId
                              ),
                        }));
                      }}
                      className="hidden"
                    />
                    <div className="w-4 h-4 flex items-center justify-center border-2 border-blue-500 rounded">
                      {addLeadCategory.wad_task_category.includes(task.id) && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="white"
                          className="w-3 h-3"
                        >
                          <path
                            fillRule="evenodd"
                            d="M20.707 5.293a1 1 0 0 1 0 1.414l-11 11a1 1 0 0 1-1.414 0l-5-5a1 1 0 1 1 1.414-1.414L9 15.586l10.293-10.293a1 1 0 0 1 1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <span className="text-white">{task.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Start Date */}
            <label className="block mb-1 text-xs">Start Date*</label>
            <input
              type="date"
              value={addLeadCategory.from_date}
              onChange={(e) =>
                setAddLeadCategory({
                  ...addLeadCategory,
                  from_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* End Date */}
            <label className="block mb-1 text-xs">End Date*</label>
            <input
              type="date"
              value={addLeadCategory.due_date}
              onChange={(e) =>
                setAddLeadCategory({
                  ...addLeadCategory,
                  due_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* Total Target */}
            <label className="block mb-1 text-xs">Total Target*</label>
            <input
              type="number"
              value={addLeadCategory.target}
              onChange={(e) =>
                setAddLeadCategory({
                  ...addLeadCategory,
                  target: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder="Ex: 100"
              required
            />

            {/* Description */}
            <label className="block mb-1 text-xs">More</label>
            <textarea
              placeholder="Details about the lead category..."
              value={addLeadCategory.description}
              onChange={(e) =>
                setAddLeadCategory({
                  ...addLeadCategory,
                  description: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none resize-none mb-3"
              rows="4"
            />

            {/* File Upload */}
            <div>
              <label className="text-white block mb-2">File</label>
              <input
                type="file"
                name="file"
                onChange={(e) =>
                  setAddLeadCategory({
                    ...addLeadCategory,
                    file: e.target.files[0],
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2">
              <button
                className="mt-4 w-full hover:bg-gray-500 text-gray-500 hover:text-white border-2 border-gray-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={() =>
                  setAddLeadCategory({
                    wad_task_category: [],
                    from_date: "",
                    due_date: "",
                    target: 0,
                    description: "",
                  })
                }
              >
                Clear
              </button>
              <button
                className="mt-4 w-full hover:bg-green-500 text-green-500 hover:text-white border-2 border-green-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={handleAddLeadCategorySubmit}
              >
                Save
              </button>
              <button
                className="mt-4 w-full hover:bg-red-500 text-red-500 hover:text-white border-2 border-red-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={() => {
                  setAddLeadCategory({
                    team_lead_name: "",
                    wad_task_category: [],
                    from_date: "",
                    due_date: "",
                    target: 0,
                    description: "",
                  });
                  setIsAddLCModalOpen(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isEditLCModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50 overflow-y-auto p-4 scrollbar-hidden">
          <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs max-h-[95vh] overflow-y-auto scrollbar-hidden">
            <button
              onClick={() => {
                setEditLeadCategory({
                  team_lead_name: "",
                  wad_task_category: [],
                  from_date: "",
                  due_date: "",
                  target: 0,
                  description: "",
                });
                setIsEditLCModalOpen(false);
              }}
              className="text-gray-100 float-right text-3xl"
            >
              &times;
            </button>
            <h2 className="text-[16px] font-semibold mb-4">
              Edit Lead Category
            </h2>

            {/* Team Lead Name */}
            <label className="block mb-1 text-xs">Team Lead Name</label>
            <input
              type="text"
              value={editLeadCategory.team_lead_name}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  team_lead_name: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder="Ex: Team-Lead-1"
              required
              readOnly
            />

            {/* Team Lead Name */}
            <label className="block mb-1 text-xs">Lead Category</label>
            <input
              type="text"
              value={editLeadCategory.lead_category}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  lead_category: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder=""
              required
              readOnly
            />

            {/* Start Date */}
            <label className="block mb-1 text-xs">Start Date*</label>
            <input
              type="date"
              value={editLeadCategory.from_date}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  from_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* End Date */}
            <label className="block mb-1 text-xs">End Date*</label>
            <input
              type="date"
              value={editLeadCategory.due_date}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  due_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* Total Target */}
            <label className="block mb-1 text-xs">Total Target*</label>
            <input
              type="number"
              value={editLeadCategory.target}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  target: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder="Ex: 100"
              required
            />

            {/* Description */}
            <label className="block mb-1 text-xs">More</label>
            <textarea
              placeholder="Details about the lead category..."
              value={editLeadCategory.description}
              onChange={(e) =>
                setEditLeadCategory({
                  ...editLeadCategory,
                  description: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none resize-none mb-3"
              rows="4"
            />

            <div>
              <label className="block text-sm mb-1">File</label>
              <div className="flex items-center gap-3 flex-nowrap">
                <input
                  type="file"
                  onChange={(e) =>
                    setEditLeadCategory({
                      ...editLeadCategory,
                      file: e.target.files[0],
                    })
                  }
                  className="p-2 bg-gray-700 rounded-md focus:outline-none w-52 sm:w-64 md:w-auto"
                />

                {/* Show Download Icon if a file exists */}
                {editLeadCategory.file && (
                  <button
                    onClick={handleDownloadLeadCategoryAssign}
                    className="text-blue-500 hover:text-blue-700 text-xl"
                  >
                    <FaDownload />
                  </button>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2">
              <button
                className="mt-4 w-full hover:bg-gray-500 text-gray-500 hover:text-white border-2 border-gray-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={() =>
                  setEditLeadCategory({
                    wad_task_category: [],
                    from_date: "",
                    due_date: "",
                    target: 0,
                    description: "",
                  })
                }
              >
                Clear
              </button>
              <button
                className="mt-4 w-full hover:bg-green-500 text-green-500 hover:text-white border-2 border-green-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={handleEditLeadCategorySubmit}
              >
                Save
              </button>
              <button
                className="mt-4 w-full hover:bg-red-500 text-red-500 hover:text-white border-2 border-red-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={() => {
                  setEditLeadCategory({
                    team_lead_name: "",
                    wad_task_category: [],
                    from_date: "",
                    due_date: "",
                    target: 0,
                    description: "",
                  });
                  setIsEditLCModalOpen(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Detailed_allocated_work;
