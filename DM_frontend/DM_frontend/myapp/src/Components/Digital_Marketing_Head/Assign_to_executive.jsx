import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { SiPolkadot } from "react-icons/si";
import { TbCircleDotted } from "react-icons/tb";
import "react-toastify/dist/ReactToastify.css";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";

function Assign_to_executive() {
  const [allAllocatedWork, setAllAllocatedWork] = useState([]);
  const [selectedWork, setSelectedWork] = useState(null);
  const [filteredAllAllocatedWork, setFilteredAllAllocatedWork] = useState([]);

  const [isWorkAllocateDetails, setIsWorkAllocateDetails] = useState(false);
  const [isAssignWork, setIsAssignWork] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const userId = localStorage.getItem("user_id");
  const [load, setLoad] = useState(true);
  const navigate = useNavigate();

  const [assignExecutive, setAssignExecutive] = useState({
    workAsgnId: "",
    clientTaskRegId: [], // Changed from "" to array
    tasks: "",
    lead_category_id: "",
    select_employees: [],
    start_date: "",
    end_date: "",
    wad_total_target: 0,
    description: "",
    file: "",
    employees_options: [],
    lead_category_options: [],
  });


  useEffect(() => {
    const fetchWorkAssign = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_work_allocated/${userId}`
        );
        if (response.data?.status === true) {
          setAllAllocatedWork(response.data.data);
          setFilteredAllAllocatedWork(response.data.data);
        } else {
          console.error("Failed to fetch clientTask:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching clientTask:", error);
      }
    };

    
    const fetchExecutive = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_executive/${userId}`
        );
        if (response.data?.status === true) {
          setAssignExecutive((prevData) => ({
            ...prevData,
            employees_options: response.data.data,
          }));
        } else {
          console.error("Failed to fetch Team Lead:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching Team Lead:", error);
      }
    };

    fetchExecutive();
    fetchWorkAssign();
  }, [load]);

  const handleSearchChange = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query) {
      const filteredAllAllocatedWork = allAllocatedWork.filter(
        (allAllcWork) => {
          const matchesClientName = allAllcWork.client_name
            ?.toLowerCase()
            .includes(query);

          const matchesStartDate = allAllcWork.from_date
            ?.toLowerCase()
            .includes(query);

          const matchesEndDate = allAllcWork.due_date
            ?.toLowerCase()
            .includes(query);

          const matchesTeamLead = allAllcWork.team_lead_name
            ?.toLowerCase()
            .includes(query);

          const matchesTaskName = allAllcWork.task_name
            ?.toLowerCase()
            .includes(query);

          const matchesLeadCategory = Array.isArray(
            allAllcWork?.lead_categories
          )
            ? allAllcWork.lead_categories.some((cat) =>
                (cat?.lead_category_name || "").toLowerCase().includes(query)
              )
            : false;

          return (
            matchesClientName ||
            matchesStartDate ||
            matchesEndDate ||
            matchesTeamLead ||
            matchesTaskName ||
            matchesLeadCategory
          );
        }
      );

      setFilteredAllAllocatedWork(filteredAllAllocatedWork);
    } else {
      setFilteredAllAllocatedWork(allAllocatedWork); // Reset
    }
  };




  const handleAssignExecutiveSubmit = async (e) => {
  e.preventDefault();

  console.log("🧠 assignExecutive values:", assignExecutive);
  console.log("🧠 workAsgnId:", assignExecutive.workAsgnId);
  console.log("🧠 clientTaskRegId:", assignExecutive.clientTaskRegId);
  console.log("🧠 select_employees:", assignExecutive.select_employees);
  console.log("🧠 start_date:", assignExecutive.start_date);
  console.log("🧠 end_date:", assignExecutive.end_date);
  console.log("🧠 lead_category_id:", assignExecutive.lead_category_id);

  const startDate = new Date(assignExecutive.start_date);
  const endDate = new Date(assignExecutive.end_date);

  // Validate dates
  if (assignExecutive.start_date && assignExecutive.end_date && startDate > endDate) {
    toast.error("Start date cannot be greater than end date!", {
      position: "top-right",
      autoClose: 3000,
    });
    return;
  }

  // Validate required fields
  if (
    assignExecutive.wad_total_target === 0 ||
    assignExecutive.select_employees.length === 0 ||
    !assignExecutive.start_date
  ) {
    toast.error("Please fill all required fields.", {
      position: "top-right",
      autoClose: 3000,
    });
    return;
  }

  const toastId = toast.loading("Submitting Task Allocation...", {
    position: "top-right",
  });

  const formDataToSend = new FormData();
  formDataToSend.append("tasks", assignExecutive.tasks);
  formDataToSend.append("workAsgnId", assignExecutive.workAsgnId);

  // Send client task IDs as array of integers (JSON string)
  // formDataToSend.append(
  //   "clientTaskRegId",
  //   JSON.stringify(assignExecutive.clientTaskRegId?.map((task) => task.id))
  // );

  formDataToSend.append("start_date", assignExecutive.start_date || "");
  formDataToSend.append("end_date", assignExecutive.end_date || "");
  formDataToSend.append("wad_total_target", assignExecutive.wad_total_target);
  formDataToSend.append("description", assignExecutive.description || "");

  // Send selected employee IDs as JSON array
  formDataToSend.append(
    "select_employees",
    JSON.stringify(assignExecutive.select_employees)
  );

  if (assignExecutive.tasks.includes("Lead Collection")) {
    formDataToSend.append("lead_category", assignExecutive.lead_category_id);
  }

  if (assignExecutive.file) {
    formDataToSend.append("file", assignExecutive.file);
  }

  try {
    const response = await axios.post(
      `${config.baseurl}work_assign_to_executives/${userId}`,
      formDataToSend,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (response?.data?.status === true) {
      toast.update(toastId, {
        render: response.data.message || "Task Allocation successful!",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

      setIsAssignWork(false);

      // Reset form state
      setAssignExecutive({
        workAsgnId: "",
        clientTaskRegId: [],
        tasks: "",
        lead_category_id: "",
        select_employees: [],
        start_date: "",
        end_date: "",
        wad_total_target: 0,
        description: "",
        file: "",
        employees_options: [],
        lead_category_options: [],
      });

      setLoad((prev) => !prev);
    } else {
      toast.update(toastId, {
        render: response.data?.message || "Something went wrong!",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  } catch (error) {
    console.error("Submission error:", error);
    const errMsg = error.response?.data;

    toast.update(toastId, {
      render: errMsg?.message || error.message || "An unexpected error occurred!",
      type: "error",
      isLoading: false,
      autoClose: 3000,
    });
  }
};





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
          <div  className="flex flex-wrap lg:flex-nowrap p-6 py-6 text-white gap-4 md:gap-4">
            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full p-4 md:p-6 bg-gray-800 rounded-md">
              <div>
                <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                  {/* Left side: Search */}
                  <div className="flex items-center space-x-2 mb-4 md:mb-0">
                    <h2 className="text-md font-semibold mb-4">
                      Task To Assign
                    </h2>
                  </div>

                  <div className="flex items-center flex-wrap gap-4 space-x-2 text-xs">
                    {/* Search Bar */}
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={handleSearchChange} // Update state on input change
                        className="p-2 pr-10 rounded-lg border border-gray-600 bg-gray-800 text-gray-300 focus:outline-none"
                        placeholder="Search..."
                      />

                      <span className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                        🔍 {/* Search icon */}
                      </span>
                    </div>
                  </div>
                </div>
                {filteredAllAllocatedWork.length > 0 ? (
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full min-w-max">
                      <thead>
                        <tr style={{ backgroundColor: "#191c24" }} className="bg-gray-800 text-white">
                          <th className="py-2 border-b border-gray-700">
                            Client Name
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Start Date
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Due Date
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Team Lead
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Task Details
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Tasks
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAllAllocatedWork.map((allAllcWork, index) => (
                          <tr
                            key={allAllcWork.id}
                            className="text-gray-300 border-b border-gray-700"
                          >
                            <td className="py-4 text-center">
                              <div className="flex flex-col items-center space-y-2">
                                <div
                                  key={index}
                                  className="flex items-center space-x-2"
                                >
                                  {allAllcWork.client_profile ? (
                                    <img
                                      src={`${config.imgurl}/media/${allAllcWork.client_profile}`} // Adjust URL if needed
                                      alt="Client Profile"
                                      className="w-10 h-10 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                                      <span className="text-gray-500 text-[10px]">
                                        No Image
                                      </span>
                                    </div>
                                  )}
                                  <span className="text-xs font-semibold cursor-pointer">
                                    {allAllcWork.client_name}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {allAllcWork.from_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {allAllcWork.due_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {allAllcWork.team_lead_name || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              <span
                                className="text-xs px-3 py-1 rounded-md font-bold text-blue-600 hover:text-blue-700 border border-blue-700 cursor-pointer"
                                onClick={() => {
                                  setSelectedWork(allAllcWork); // set clicked work item
                                  setIsWorkAllocateDetails(true); // open modal
                                }}
                              >
                                View
                              </span>
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {allAllcWork.work_type === "Group_work" && (
                                <>
                                  <span className="flex items-center justify-center gap-1">
                                    <SiPolkadot className="text-xs" />
                                    {allAllcWork.client_task?.map((task) => (
                                      <span key={task.id} >
                                        {task.task_name}
                                      </span>
                                    ))}
                                  </span>

                                  {allAllcWork.client_task?.some(task => task.task_name === "Lead Collection") &&
                                    allAllcWork.lead_categories?.length > 0 && (
                                      allAllcWork.lead_categories.map((category, index) => (
                                        <div
                                          key={index}
                                          className="flex gap-2 items-center justify-center text-xs font-medium mb-1 w-full"
                                        >
                                          <TbCircleDotted />
                                          <span className="text-center">
                                            {category.lead_category_name}
                                          </span>
                                        </div>
                                      ))
                                    )}
                                </>
                              )}
                            </td>

                            
                            <td className="py-4 px-2 md:px-0 text-center">
                              <span
                                className="text-xs px-3 py-1 rounded-md font-bold text-blue-600 hover:text-blue-700 border border-blue-700 cursor-pointer"
                                // onClick={() => {
                                //   if (allAllcWork.work_type === "Group_work") {
                                //     setSelectedWork(allAllcWork);
                                //     setIsAssignWork(true);

                                //     setAssignExecutive((prev) => ({
                                //       ...prev,
                                //       tasks: allAllcWork.client_task?.map((task) => task.task_name).join(", ") || "",
                                //       start_date: allAllcWork.from_date || "",
                                //       end_date: allAllcWork.due_date || "",
                                //       lead_category_options: allAllcWork.client_task?.some(
                                //         (task) => task.task_name === "Lead Collection"
                                //       ) && allAllcWork.lead_categories?.length > 0
                                //         ? allAllcWork.lead_categories
                                //         : [],
                                //       workAsgnId: allAllcWork.wad_work_asg_Id,
                                //       clientTaskRegId: allAllcWork.client_task?.map((task) => task.id) || [],
                                //     }));
                                //   }
                                // }}


                                onClick={() => {
  console.log("Clicked Assign on work item:", allAllcWork);  // Debugging

  if (allAllcWork.work_type === "Group_work") {
    setSelectedWork(allAllcWork);
    setIsAssignWork(true);

    setAssignExecutive((prev) => ({
      ...prev,
      tasks: allAllcWork.client_task?.map((task) => task.task_name).join(", ") || "",
      start_date: allAllcWork.from_date || "",
      end_date: allAllcWork.due_date || "",
      lead_category_options: allAllcWork.client_task?.some(
        (task) => task.task_name === "Lead Collection"
      ) && allAllcWork.lead_categories?.length > 0
        ? allAllcWork.lead_categories
        : [],
      workAsgnId: allAllcWork.id,
      clientTaskRegId: allAllcWork.client_task?.map((task) => task.id) || [],
    }));
  }
}}


                              >
                                Assign
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-400">No Allocated Work found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isWorkAllocateDetails && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50 overflow-y-auto p-4 scrollbar-hidden">
          <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs max-h-[95vh] overflow-y-auto scrollbar-hidden">
            <button
              onClick={() => {
                setIsWorkAllocateDetails(false);
              }}
              className="text-gray-100 float-right text-3xl"
            >
              &times;
            </button>
            <h2 className="text-[16px] font-semibold mb-4">Task Details</h2>

            <div className="text-sm space-y-4">
              <div>
                <h4 className="text-gray-400 font-semibold text-xs uppercase mb-1">
                  Client Name
                </h4>
                <p className="text-white ml-2">
                  {selectedWork.client_name || "N/A"}
                </p>
              </div>

              <div>
                <h4 className="text-gray-400 font-semibold text-xs uppercase mb-1">
                  Task
                </h4>
                <div className="text-white ml-2">
                  {selectedWork.client_task?.length > 0 ? (
                    selectedWork.client_task.map((task, index) => (
                      <p key={index}>{task.task_name || "N/A"}</p>
                    ))
                  ) : (
                    <p>N/A</p>
                  )}
                </div>

                {selectedWork.client_task?.some(task => task.task_name === "Lead Collection") &&
                  selectedWork.lead_categories?.length > 0 &&
                  selectedWork.lead_categories.map((category, index) => (
                    <div key={index} className="text-center">
                      <span className="flex ml-3 items-center gap-1 text-white">
                        <TbCircleDotted />
                        <span>{category.lead_category_name}</span>
                      </span>
                    </div>
                  ))}
              </div>


              <div>
                <h4 className="text-gray-400 font-semibold text-xs uppercase mb-1">
                  Allocated Date
                </h4>
                <p className="text-white ml-2">
                  {selectedWork.assign_date
                    ? new Date(selectedWork.assign_date)
                        .toISOString()
                        .split("T")[0]
                    : "N/A"}
                </p>
              </div>

              <div>
                <h4 className="text-gray-400 font-semibold text-xs uppercase mb-1 ">
                  Task Description
                </h4>
                <p className="text-gray-300 ml-2">
                  {selectedWork.description || "No description"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAssignWork && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50 overflow-y-auto p-4 scrollbar-hidden">
          <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs max-h-[95vh] overflow-y-auto scrollbar-hidden">
            <button
              onClick={() => {
                setAssignExecutive({
                  tasks: "",
                  select_employees: [],
                  start_date: "",
                  end_date: "",
                  wad_total_target: 0,
                  description: "",
                  file: "",
                });
                setIsAssignWork(false);
              }}
              className="text-gray-100 float-right text-3xl"
            >
              &times;
            </button>

            <h2 className="text-[16px] font-semibold mb-4">
              Assign to Employees
            </h2>

            {/* Task Selector or Text */}

            <div className="mb-3">
              <label className="block mb-1 text-xs">Task</label>
              <select
                value={assignExecutive.tasks}
                onChange={(e) =>
                  setAssignExecutive({
                    ...assignExecutive,
                    tasks: e.target.value,
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none"
              >
                <option value="" selected hidden>
                  Select Task
                </option>
                <option value={assignExecutive.tasks}>
                  {assignExecutive.tasks}
                </option>
              </select>
            </div>

            {/* Lead Category Dropdown */}
            {assignExecutive.tasks === "Lead Collection" && (
              <div className="mb-3">
                <label className="block mb-1 text-xs">Lead Category</label>
                <select
                  value={assignExecutive.lead_category_id}
                  onChange={(e) =>
                    setAssignExecutive((prev) => ({
                      ...prev,
                      lead_category_id: e.target.value,
                    }))
                  }
                  className="w-full p-2 bg-gray-700 rounded-md focus:outline-none text-white"
                >
                  <option value="" hidden>
                    Select Lead Category
                  </option>
                  {assignExecutive.lead_category_options.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.lead_category_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Select Employees */}
            <div className="mb-3">
              <label className="block mb-1 text-sm">Select Employees*</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 rounded-md">
                {assignExecutive.employees_options?.map((emp) => (
                  <label
                    key={emp.id}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      value={Number(emp.id)}
                      checked={assignExecutive.select_employees.includes(
                        Number(emp.id)
                      )}
                      onChange={(e) => {
                        const id = Number(emp.id); // make sure it's a number
                        setAssignExecutive((prev) => ({
                          ...prev,
                          select_employees: e.target.checked
                            ? [...prev.select_employees, id]
                            : prev.select_employees.filter((n) => n !== id),
                        }));
                      }}
                      className="hidden"
                    />
                    <div className="w-4 h-4 flex items-center justify-center border-2 border-blue-500 rounded">
                      {assignExecutive.select_employees.includes(
                        Number(emp.id)
                      ) && (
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
                    <span className="text-white">{emp.emp_name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Start Date */}
            <label className="block mb-1 text-xs">Start Date*</label>
            <input
              type="date"
              value={assignExecutive.start_date}
              onChange={(e) =>
                setAssignExecutive({
                  ...assignExecutive,
                  start_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* End Date */}
            <label className="block mb-1 text-xs">End Date*</label>
            <input
              type="date"
              value={assignExecutive.end_date}
              onChange={(e) =>
                setAssignExecutive({
                  ...assignExecutive,
                  end_date: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              required
            />

            {/* Total Target */}
            <label className="block mb-1 text-xs">Total Target*</label>
            <input
              type="number"
              value={assignExecutive.wad_total_target}
              onChange={(e) =>
                setAssignExecutive({
                  ...assignExecutive,
                  wad_total_target: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
              placeholder="Ex: 100"
              required
            />

            {/* Description */}
            <label className="block mb-1 text-xs">Description</label>
            <textarea
              placeholder="Add task details..."
              value={assignExecutive.description}
              onChange={(e) =>
                setAssignExecutive({
                  ...assignExecutive,
                  description: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none resize-none mb-3"
              rows="4"
            />

            {/* File Upload (if applicable) */}
            <label className="block mb-1 text-xs">Upload File</label>
            <input
              type="file"
              onChange={(e) =>
                setAssignExecutive({
                  ...assignExecutive,
                  file: e.target.files[0],
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
            />

            {/* Buttons */}
            <div className="flex justify-end gap-2">
              <button
                className="mt-4 w-full hover:bg-green-500 text-green-500 hover:text-white border-2 border-green-500 font-semibold py-2 px-4 rounded-lg transition duration-300"
                onClick={handleAssignExecutiveSubmit}
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Assign_to_executive;
