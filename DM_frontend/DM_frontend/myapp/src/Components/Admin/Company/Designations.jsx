import React, { useState, useEffect } from "react";
import axios from "axios";
import Admin_sidebar from "../Admin_sidebar";
import Admin_topbar from "../Admin_topbar";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import config from "../../../utils/config";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";
import "react-toastify/dist/ReactToastify.css";

function Designations() {
  const [activeTab, setActiveTab] = useState("designations"); // Default view
  const [designations, setDesignations] = useState([]);

  const [formData, setFormData] = useState({
    department: "",
    dashboard: "",
    designation: "",
    description: "",

    departments: [],
  });
  const userId = localStorage.getItem("user_id");
  const [load, setLoad] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDesignation, setSelectedDesignation] = useState({
    id: "",
    desg_name: "",
    desg_description: "",
    desg_dashboard: "",
    department: "", // Stores department ID
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Call this function inside useEffect when the component mounts
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_departments/${userId}`
        );

        if (
          response.data?.status === true &&
          Array.isArray(response.data.data)
        ) {
          setFormData((prevData) => ({
            ...prevData,
            departments: response.data.data, // Assuming the departments array is inside `data`
          }));
        } else {
          console.error("Failed to fetch departments:", response.data?.message);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    const fetchDesignationo = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_designations/${userId}`
        );
        if (response.data?.status === true) {
          setDesignations(response.data.data);
        } else {
          console.error("Failed to fetch departments:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    fetchDesignationo();

    fetchDepartments();
  }, [load]);

  const handleAddDesignation = () => {
    if (
      !formData.department.trim() ||
      !formData.dashboard.trim() ||
      !formData.designation.trim()
    ) {
      toast.error("Department, Dashboard, and Designation are required!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("department", formData.department);
    formDataToSend.append("dashboard", formData.dashboard);
    formDataToSend.append("designation", formData.designation);
    formDataToSend.append("description", formData.description || ""); // Allow empty description

    axios
      .post(`${config.baseurl}add_designation/${userId}`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((response) => {
        if (response.data?.status === true) {
          toast.success("Designation added successfully!", {
            position: "top-right",
            autoClose: 3000,
          });

          setFormData({
            department: "",
            dashboard: "",
            designation: "",
            description: "",
          });

          setActiveTab("designations"); // Switch tab after success
          setLoad(!load);
        } else {
          toast.error(response.data?.message || "Something went wrong!", {
            position: "top-right",
            autoClose: 3000,
          });
        }
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "An error occurred!", {
          position: "top-right",
          autoClose: 3000,
        });
      });
  };

  const handleEdit = async (desgId) => {
    try {
      const response = await axios.get(
        `${config.baseurl}detailed_designation/${desgId}`
      );

      if (response.data.status) {
        const designation = response.data.data; // Assuming API returns designation details

        setSelectedDesignation({
          id: designation.id,
          desg_name: designation.desig_name || "",
          desg_description: designation.desig_content || "",
          desg_dashboard: designation.dashboard_id || "",
          department: designation.dept_id || "",
        });

        setIsModalOpen(true);
      }
    } catch (error) {
      console.error("Error fetching designation details:", error);
    }
  };

  const handleEditDesignation = () => {
    if (selectedDesignation?.id) {
      const formDataToSend = new FormData();
      formDataToSend.append("desg_name", selectedDesignation.desg_name);
      formDataToSend.append(
        "desg_description",
        selectedDesignation.desg_description
      );
      formDataToSend.append(
        "desg_dashboard",
        selectedDesignation.desg_dashboard
      );
      formDataToSend.append("department", selectedDesignation.department);

      axios
        .put(
          `${config.baseurl}edit_designation/${selectedDesignation.id}`,
          formDataToSend,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        )
        .then((response) => {
          if (response.data?.status === true) {
            toast.success("Designation updated successfully!", {
              position: "top-right",
              autoClose: 3000,
            });

            setIsModalOpen(false); // Close modal
            setLoad(!load); // Trigger data reload
          } else {
            toast.error(response.data?.message || "Something went wrong!", {
              position: "top-right",
              autoClose: 3000,
            });
          }
        })
        .catch((error) => {
          toast.error(error.response?.data?.message || "An error occurred!", {
            position: "top-right",
            autoClose: 3000,
          });
        });
    }
  };

  const handleDelete = (desgId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">Are you sure?</p>
          <p className="text-xs text-gray-400 mb-3">
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() => confirmDelete(desgId, closeToast)}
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

  const confirmDelete = async (desgId, closeToast) => {
    closeToast(); // Close the toast after clicking "Yes"

    try {
      const response = await axios.delete(
        `${config.baseurl}delete_designation/${desgId}`
      );

      if (response.data.status) {
        toast.success("Designation deleted successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        // Update state
        setDesignations((prevDepartments) =>
          prevDepartments.filter((dept) => dept.id !== desgId)
        );
      } else {
        toast.error(response.data.message || "Failed to delete department.", {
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

  return (
    <>
      <div className="flex">
        <div className="md:w-52 md:fixed h-screen bg-gray-800">
          <Admin_sidebar />
        </div>
        <div
          className="md:ml-52 w-full flex flex-col bg-black"
          style={{ minHeight: "100vh" }}
        >
          <Admin_topbar />
          <div className="flex flex-wrap p-6 text-white gap-4 md:gap-0">
            {/* Left Side - Options */}
            <div className="w-full sm:w-1/2 lg:w-1/3 flex flex-col gap-4 ">
              {/* Designations Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Designations</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("designations")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  View all designations under every department
                </p>
              </div>

              {/* Add Designations Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">
                    Add Designations
                  </p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("add_desgination")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Add designation to all registered departments
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
              {activeTab === "designations" ? (
                // Designations List
                <div>
                  <h2 className="text-md font-semibold mb-4">Designations</h2>
                  {designations.length > 0 ? (
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full min-w-max">
                        <thead>
                          <tr className="bg-gray-800 text-white">
                            <th className="py-2 px-2 sm:px-4 border-b border-black">
                              S.No
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-black">
                              Designation Name
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-black">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(
                            designations.reduce((acc, desg) => {
                              if (!acc[desg.department]) {
                                acc[desg.department] = {
                                  dept_name: desg.dept_name,
                                  designations: [],
                                };
                              }
                              acc[desg.department].designations.push(desg);
                              return acc;
                            }, {})
                          ).map(
                            (
                              [desgId, { dept_name, designations }],
                              deptIndex
                            ) => (
                              <React.Fragment key={desgId}>
                                {/* Department Header */}
                                <tr className="bg-gray-700 text-white">
                                  <td
                                    colSpan="5"
                                    className="py-2 px-2 sm:px-4 text-center "
                                  >
                                    Department :{" "}
                                    <span className="font-bold text-sm">
                                      {dept_name}
                                    </span>
                                  </td>
                                </tr>

                                {/* Designations under the department */}
                                {designations.map((desg, index) => (
                                  <tr key={desg.id} className="text-gray-300">
                                    <td className="py-2 px-2 sm:px-4 text-center">
                                      {deptIndex + 1}.{index + 1}
                                    </td>
                                    <td className="py-2 px-2 sm:px-4 text-center">
                                      {desg.desig_name}
                                    </td>
                                    <td className="py-2 px-2 sm:px-4 text-center">
                                      <button
                                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-2 rounded-md mr-1 sm:mr-2"
                                        onClick={() => handleEdit(desg.id)}
                                      >
                                        <FiEdit2 />
                                      </button>
                                      <button
                                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-md"
                                        onClick={() => handleDelete(desg.id)}
                                      >
                                        <MdDeleteOutline />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">No designations found.</p>
                  )}
                </div>
              ) : (
                // Add Designation Form
                <div>
                  <h2 className="text-md font-semibold mb-4">
                    Add Designation
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
                    <div>
                      <label className="text-white">Select Department*</label>
                      <div className="flex gap-2">
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleChange}
                          className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                          required
                        >
                          <option selected hidden>
                            select department
                          </option>
                          {formData.departments.map((department) => (
                            <option key={department.id} value={department.id}>
                              {department.dept_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-white">Allocate Dashboard*</label>
                      <select
                        name="dashboard"
                        value={formData.dashboard}
                        onChange={handleChange}
                        className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                        required
                      >
                        <option selected hidden>
                          select dashboard
                        </option>
                        <option value="Digital_Marketing_Head">
                          Digital Marketing Head
                        </option>
                        <option value="Team_Lead">Team Lead</option>
                        <option value="Executive">Executive</option>
                        <option value="Data_Manager">Data Manager</option>
                        <option value="Telecaller">HR\Telecaller</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-5 text-xs">
                    <label className="block text-white mb-1">
                      Designation*
                    </label>
                    <input
                      type="text"
                      name="designation"
                      placeholder=""
                      value={formData.designation}
                      onChange={handleChange}
                      className="w-full p-2 bg-gray-700 text-white rounded-sm focus:outline-none"
                      required
                    />
                  </div>

                  <textarea
                    placeholder="Small description about the designation..."
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                    rows="5"
                  />

                  <div className="flex justify-center mt-4">
                    <button
                      onClick={handleAddDesignation}
                      className="bg-green-600 text-xs hover:bg-green-700 text-white px-4 py-2 rounded-sm flex-shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs">
            <h2 className="text-lg font-semibold mb-4">Edit Designation</h2>

            {/* Select Department */}
            <div className="mb-3">
              <label className="block text-white mb-1">
                Select Department*
              </label>
              <select
                value={selectedDesignation.department}
                onChange={(e) =>
                  setSelectedDesignation({
                    ...selectedDesignation,
                    department: e.target.value,
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none text-xs"
              >
                <option hidden>Select Department</option>
                {formData.departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.dept_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Select Dashboard */}
            <div className="mb-3">
              <label className="block text-white mb-1">
                Allocate Dashboard*
              </label>
              <select
                value={selectedDesignation.desg_dashboard}
                onChange={(e) =>
                  setSelectedDesignation({
                    ...selectedDesignation,
                    desg_dashboard: e.target.value,
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none text-xs"
              >
                <option hidden>Select Dashboard</option>
                <option value="Digital_Marketing_Head">
                  Digital Marketing Head
                </option>
                <option value="Team_Lead">Team Lead</option>
                <option value="Executive">Executive</option>
                <option value="Data_Manager">Data Manager</option>
                <option value="Telecaller">Telecaller</option>
              </select>
            </div>

            {/* Designation Name */}
            <div className="mb-3">
              <label className="block text-white mb-1">Designation Name*</label>
              <input
                type="text"
                placeholder="Enter designation name"
                value={selectedDesignation.desg_name}
                onChange={(e) =>
                  setSelectedDesignation({
                    ...selectedDesignation,
                    desg_name: e.target.value,
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none"
              />
            </div>

            {/* Designation Description */}
            <div>
              <textarea
                placeholder="Enter designation description..."
                value={selectedDesignation.desg_description}
                onChange={(e) =>
                  setSelectedDesignation({
                    ...selectedDesignation,
                    desg_description: e.target.value,
                  })
                }
                className="w-full p-2 bg-gray-700 rounded-md focus:outline-none resize-none"
                rows="4"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="bg-gray-500 hover:bg-gray-600 px-4 py-2 rounded-md"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md"
                onClick={handleEditDesignation}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Designations;
