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

function Departments() {
  const [activeTab, setActiveTab] = useState("departments"); // Default view
  const [departments, setDepartments] = useState([]);

  const [deptName, setDeptName] = useState("");
  const [deptDescription, setDeptDescription] = useState("");
  const userId = localStorage.getItem("user_id");
  const [load, setLoad] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState({
    id: "",
    dept_name: "",
    dept_description: "",
  });

  // Call this function inside useEffect when the component mounts
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_departments/${userId}`
        );
        if (response.data?.status === true) {
          setDepartments(response.data.data);
        } else {
          console.error("Failed to fetch departments:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    fetchDepartments();
  }, [load]);

  const handleAddDepartment = () => {
    if (!deptName.trim()) {
      toast.error("Department name is required!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("dept_name", deptName);
    formDataToSend.append("dept_description", deptDescription || ""); // Allow empty description

    axios
      .post(`${config.baseurl}add_department/${userId}`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((response) => {
        if (response.data?.status === true) {
          toast.success("Department added successfully!", {
            position: "top-right",
            autoClose: 3000,
          });

          setDeptName("");
          setDeptDescription("");
          setActiveTab("departments"); // Switch tab after success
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

  const handleEdit = async (deptId) => {
    try {
      const response = await axios.get(
        `${config.baseurl}detailed_department/${deptId}`
      );

      if (response.data.status) {
        const department = response.data.data; // Assuming API returns department details

        // Update state with fetched department data
        setSelectedDepartment({
          id: department.id,
          dept_name: department.dept_name || "",
          dept_description: department.dept_content || "",
        });

        setIsModalOpen(true);
      }
    } catch (error) {
      console.error("Error fetching department details:", error);
    }
  };

  const handleEditDepartment = () => {
    if (selectedDepartment?.id) {
      const formDataToSend = new FormData();
      formDataToSend.append("dept_name", selectedDepartment.dept_name);
      formDataToSend.append(
        "dept_description",
        selectedDepartment.dept_description
      );

      axios
        .put(
          `${config.baseurl}edit_department/${selectedDepartment.id}`,
          formDataToSend,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        )
        .then((response) => {
          if (response.data?.status === true) {
            toast.success("Department updated successfully!", {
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

  const handleDelete = (deptId) => {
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
              onClick={() => confirmDelete(deptId, closeToast)}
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

  const confirmDelete = async (deptId, closeToast) => {
    closeToast(); // Close the toast after clicking "Yes"

    try {
      const response = await axios.delete(
        `${config.baseurl}delete_department/${deptId}`
      );

      if (response.data.status) {
        toast.success("Department deleted successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        // Update state
        setDepartments((prevDepartments) =>
          prevDepartments.filter((dept) => dept.id !== deptId)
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
              {/* Departments Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Departments</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("departments")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  View all registered departments of your company
                </p>
              </div>

              {/* Add Departments Box */}
              <div style={{ backgroundColor: "#191c24" }} className="bg-gray-800 w-full sm:w-72 h-32 cursor-pointer rounded-sm flex flex-col justify-center px-6 mx-auto">
                <div className="flex items-center justify-between w-full">
                  <p className="text-md font-bold text-white">Add Department</p>
                  <div
                    className="bg-green-300 p-2 rounded-lg"
                    onClick={() => setActiveTab("add_department")}
                  >
                    <FaArrowUpRightFromSquare className="text-green-600 w-3 h-3" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Register a new department for the company
                </p>
              </div>
            </div>

            {/* Right Side - Content */}
            <div style={{ backgroundColor: "#191c24" }} className="w-full sm:w-2/3 p-4 md:p-6 bg-gray-800 rounded-md">
              {activeTab === "departments" ? (
                // Departments List
                <div>
                  <h2 className="text-md font-semibold mb-4">Departments</h2>
                  {departments.length > 0 ? (
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full min-w-max">
                        <thead>
                          <tr className="bg-gray-800 text-white">
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              S.No
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Register Date
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Department Name
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Status
                            </th>
                            <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {departments.map((dept, index) => (
                            <tr key={dept.id} className="text-gray-300">
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {index + 1}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {dept.dept_reg_date || "N/A"}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                {dept.dept_name}
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                <span
                                  className={`px-2 py-1 rounded-md text-xs font-bold ${
                                    dept.dept_active_status === "Active"
                                      ? "text-green-600 "
                                      : "text-red-600 "
                                  }`}
                                >
                                  {dept.dept_active_status}
                                </span>
                              </td>
                              <td className="py-2 px-2 sm:px-4 text-center">
                                <button
                                  className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-2 rounded-md mr-1 sm:mr-2"
                                  onClick={() => handleEdit(dept.id)}
                                >
                                  <FiEdit2 />
                                </button>
                                <button
                                  className="bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-md"
                                  onClick={() => handleDelete(dept.id)}
                                >
                                  <MdDeleteOutline />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">No departments found.</p>
                  )}
                </div>
              ) : (
                // Add Department Form
                <div>
                  <h2 className="text-md font-semibold mb-4">
                    Add a New Department
                  </h2>

                  {/* Input & Button Wrapper */}
                  <div className="flex items-center gap-2 mb-2 text-xs whitespace-nowrap">
                    <input
                      type="text"
                      placeholder="Department name"
                      value={deptName}
                      onChange={(e) => setDeptName(e.target.value)}
                      className="flex-1 p-2 bg-gray-700 text-white rounded-sm focus:outline-none"
                      required
                    />
                    <button
                      onClick={handleAddDepartment}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-sm flex-shrink-0"
                    >
                      Add
                    </button>
                  </div>

                  <textarea
                    placeholder="Small description about the department..."
                    value={deptDescription}
                    onChange={(e) => setDeptDescription(e.target.value)}
                    className="w-full p-2 bg-gray-700 text-white rounded-md focus:outline-none resize-none text-xs"
                    rows="5"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-30 backdrop-blur-sm z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-[90%] max-w-md shadow-lg text-white text-xs">
            <h2 className="text-lg font-semibold mb-4">Edit Department</h2>

            <input
              type="text"
              placeholder="Department Name"
              value={selectedDepartment.dept_name}
              onChange={(e) =>
                setSelectedDepartment({
                  ...selectedDepartment,
                  dept_name: e.target.value,
                })
              }
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            />

            <textarea
              placeholder="Department Description"
              value={selectedDepartment.dept_description}
              onChange={(e) =>
                setSelectedDepartment({
                  ...selectedDepartment,
                  dept_description: e.target.value,
                })
              }
              className="w-full p-2 bg-gray-700 rounded-md focus:outline-none resize-none"
              rows="4"
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                className="bg-gray-500 hover:bg-gray-600 px-4 py-2 rounded-md"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md"
                onClick={handleEditDepartment}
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

export default Departments;
