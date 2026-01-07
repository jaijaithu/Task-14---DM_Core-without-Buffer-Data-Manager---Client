import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../utils/config";
import { FiCheckCircle } from "react-icons/fi";
import { MdCancel } from "react-icons/md";
import Admin_sidebar from "../Admin_sidebar";
import Admin_topbar from "../Admin_topbar";
import { toast } from "react-toastify";

function Login_requests() {
  const [employees, setEmployees] = useState([]);
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    axios
      .get(`${config.baseurl}list_pending_employees/${userId}`)
      .then((response) => {
        if (response.data.status) {
          setEmployees(response.data.data);
        }
      })
      .catch((error) => console.error("Error fetching login requests:", error));
  }, [userId]);

  const handleApprove = (employeeId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">Approve Employee?</p>
          <p className="text-xs text-gray-400 mb-3">
            This will allow the employee to log in.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() => confirmApprove(employeeId, closeToast)}
            >
              Yes, Approve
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
        autoClose: 5000,
        closeOnClick: false,
        closeButton: false,
        hideProgressBar: false,
        theme: "dark",
      }
    );
  };

  const confirmApprove = async (employeeId, closeToast) => {
    closeToast(); // Close the toast after confirmation

    try {
      const response = await axios.put(
        `${config.baseurl}approve_employee/${employeeId}`
      );

      if (response.data.status) {
        toast.success("Employee approved successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        // Update state to remove approved employee
        setEmployees((prevEmployees) =>
          prevEmployees.filter((emp) => emp.id !== employeeId)
        );
      } else {
        toast.error(response.data.message || "Failed to approve employee.", {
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

  const handleReject = (employeeId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">Are you sure?</p>
          <p className="text-xs text-gray-400 mb-3">
            This action will delete the employee's request.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() => confirmReject(employeeId, closeToast)}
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

  const confirmReject = async (employeeId, closeToast) => {
    closeToast(); // Close the toast after confirmation

    try {
      const response = await axios.delete(
        `${config.baseurl}reject_employee/${employeeId}`
      );

      if (response.data.status) {
        toast.success("Employee request rejected successfully!", {
          position: "top-right",
          autoClose: 3000,
        });

        // Update state to remove rejected employee
        setEmployees((prevEmployees) =>
          prevEmployees.filter((emp) => emp.id !== employeeId)
        );
      } else {
        toast.error(response.data.message || "Failed to reject employee.", {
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
          <div style={{ backgroundColor: "#191c24" }} className="p-4 m-3 bg-gray-800">
            <h2 className="text-lg font-semibold text-white mb-4">
              Login Requests
            </h2>
            <div className="overflow-x-auto text-xs">
              <table className="w-full min-w-max">
                <thead>
                  <tr className=" text-white">
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      S.No
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Full Name
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Email
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Phone
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Designation
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Dashboard
                    </th>
                    <th className="py-2 px-2 sm:px-4 border-b border-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length > 0 ? (
                    employees.map((employee, index) => (
                      <tr
                        key={employee.id}
                        className="text-gray-300 text-center"
                      >
                        <td className="py-2 px-2">{index + 1}</td>
                        <td className="py-2 px-2">{employee.emp_name}</td>
                        <td className="py-2 px-2">{employee.emp_email}</td>
                        <td className="py-2 px-2">{employee.emp_contact_no}</td>
                        <td className="py-2 px-2">{employee.desg_name}</td>
                        <td className="py-2 px-2">
                          {employee.dashboard.replace(/_/g, " ")} Dashboard
                        </td>

                        <td className="py-2 px-2 flex justify-center space-x-2">
                          <button
                            onClick={() => handleApprove(employee.id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded-md flex items-center"
                          >
                            <FiCheckCircle className="mr-1" /> Approve
                          </button>
                          <button
                            onClick={() => handleReject(employee.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded-md flex items-center"
                          >
                            <MdCancel className="mr-1" /> Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-2 px-4 text-center text-gray-400"
                      >
                        No pending login requests
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login_requests;
