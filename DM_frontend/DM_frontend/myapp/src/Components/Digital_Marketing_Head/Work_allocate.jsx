import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import config from "../../utils/config";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import "react-toastify/dist/ReactToastify.css";
import Head_sidebar from "./Head_sidebar";
import Head_topbar from "./Head_topbar";
import { MdClose } from "react-icons/md";
import Add_work_allocate from "./Add_work_allocate";
import Larger_Modal from "../modals/Larger_Modal";

function Work_allocate() {
  const [filteredWorkAssign, setFilteredWorkAssign] = useState([]);

  const [isWorkAllocateModal, setIsWorkAllocateModal] = useState(false);

  const userId = localStorage.getItem("user_id");
  const [load, setLoad] = useState(true);
  const navigate = useNavigate();

  const handleOpendWorkAllocatedModal = (work_regId, workAsgnId) => {
    localStorage.setItem("work_regId", work_regId);
    localStorage.setItem("workAsgnId", workAsgnId);
    console.log("work_regId:", work_regId);
    console.log("workAsgnId:", workAsgnId);
    setIsWorkAllocateModal(true);
  };

  const handleCloseWorkAllocatedModal = () => {
    setIsWorkAllocateModal(false); // Close the modal
    setLoad((prev) => !prev); // Refresh data or trigger any necessary updates
  };

  useEffect(() => {
    const fetchWorkAssign = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_work_assign/${userId}`
        );
        if (response.data?.status === true) {
          setFilteredWorkAssign(response.data.data);
        } else {
          console.error("Failed to fetch clientTask:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching clientTask:", error);
      }
    };

    fetchWorkAssign();
  }, [load]);


  const handleRemoveTeamLead = (empId, workAssignId) => {
    toast(
      ({ closeToast }) => (
        <div className="p-3 bg-gray-900 text-white rounded-md shadow-lg">
          <p className="text-sm font-semibold">
            Are you sure, you want to remove the Team Lead?
          </p>
          <p className="text-xs text-gray-400 mb-3">
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-sm text-xs"
              onClick={() =>
                confirmRemoveTeamLead(empId, workAssignId, closeToast)
              }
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

  const confirmRemoveTeamLead = async (empId, workAssignId, closeToast) => {
    closeToast(); // Close the toast after clicking "Yes"

    try {
      const response = await axios.delete(
        `${config.baseurl}delete_work_allocated/${workAssignId}/${empId}`
      );
      console.log(`${config.baseurl}delete_work_allocated/${workAssignId}/${empId}`);

      if (response.data.status) {
        toast.success("Team Lead Removed successfully!", {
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
                    <h2 className="text-md font-semibold mb-4">
                      Our Clients for Work
                    </h2>
                  </div>

                  

                  <div className="flex items-center flex-wrap gap-4 space-x-2 text-xs">
                    {/* Search Bar */}
                    <div className="flex items-center border border-gray-500 rounded-md px-2 py-1 w-full md:w-auto">
                      <input
                        type="text"
                        className="bg-transparent text-white outline-none w-full"
                        id="search"
                        autoComplete="off"
                        placeholder="Search..."
                        onKeyUp={searchTable}
                      />
                      <MdClose className="text-red-500 cursor-pointer" onClick={clearSearch} />
                    </div>

                    <button className="p-2 px-4 rounded-lg bg-gray-900 text-white flex items-center focus:outline-none">
                      <span>➕</span> {/* Plus icon */}
                      <span
                        className="ml-2"
                        onClick={() => {
                          navigate(`/assign_to_executive`);
                        }}
                      >
                        Assign To Executive
                      </span>
                    </button>
                  </div>
                </div>
                {filteredWorkAssign.length > 0 ? (
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full min-w-max" id="WorkTable">
                      <thead>
                        <tr className="bg-[#191c24] text-white">
                          <th className="py-2 px-2 border-b border-gray-700">
                            SNo.
                          </th>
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
                            Progress
                          </th>
                          <th className="py-2 px-2 border-b border-gray-700">
                            Allocated Team Lead
                          </th>
                          <th className="py-2 border-b border-gray-700">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredWorkAssign.map((work, index) => (
                          <tr
                            key={work.id}
                            className="text-gray-300 border-b border-gray-700"
                          >
                            <td className="py-4 text-center">{index + 1}</td>

                            <td className="py-4 text-center">
                              <div className="flex flex-col items-center space-y-2">
                                <div
                                  key={index}
                                  className="flex items-center space-x-2"
                                >
                                  {work.client_profile ? (
                                    <img
                                      src={`${config.imgurl}/media/${work.client_profile}`} // Adjust URL if needed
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
                                    {work.client_name}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {work.work_create_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              {work.work_end_date || "N/A"}
                            </td>

                            <td className="py-4 px-2 md:px-0 text-center">
                              <div className="relative w-full bg-gray-200 h-4 flex items-center justify-center">
                                {/* Show "0%" at the center when progress is 0 */}
                                {work.work_progress === 0 && (
                                  <span className="absolute text-xs z-10 font-bold text-black">
                                    0%
                                  </span>
                                )}

                                <div
                                  className="absolute top-0 left-0 h-4 bg-blue-500 text-white text-xs font-bold flex items-center justify-center px-3 transition-all duration-300"
                                  style={{
                                    width:
                                      work.work_progress > 0
                                        ? `${work.work_progress}%`
                                        : "0%",
                                    visibility:
                                      work.work_progress > 0
                                        ? "visible"
                                        : "hidden",
                                  }}
                                >
                                  {work.work_progress > 0
                                    ? `${work.work_progress}%`
                                    : ""}
                                </div>
                              </div>
                            </td>

                            <td className="py-4 text-center">
                              {work.allocated_emp &&
                              work.allocated_emp.length > 0 ? (
                                <div className="flex flex-col items-center space-y-2">
                                  {work.allocated_emp.map(
                                    (emp, index) => (
                                      <div
                                        key={index}
                                        className="flex items-center space-x-2"
                                      >
                                        {emp.emp_profile ? (
                                          <img
                                            src={`${config.imgurl}/${emp.emp_profile}`} // Adjust URL if needed
                                            alt="Employee Profile"
                                            className="w-10 h-10 rounded-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                                            <span className="text-gray-500 text-[10px]">
                                              No Image
                                            </span>
                                          </div>
                                        )}
                                        <span
                                          className="text-xs font-semibold cursor-pointer"
                                          onClick={() => {
                                            localStorage.setItem(
                                              "workAsgnId",
                                              work.work_assign_id
                                            ); // Save to localStorage
                                            navigate(
                                              `/detailed_allocated_work/${emp.id}`
                                            ); // Navigate to detailed view
                                          }}
                                        >
                                          {emp.emp_name}
                                        </span>
                                        <button
                                          onClick={() =>
                                            handleRemoveTeamLead(
                                              emp.id,
                                              work.id
                                            )
                                          }
                                          className="text-red-600 hover:text-red-800 text-sm cursor-pointer"
                                        >
                                          <MdDeleteOutline />
                                        </button>
                                      </div>
                                    )
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs px-3 py-1 rounded-md font-bold text-yellow-600 hover:text-yellow-700 border border-yellow-700">
                                  Not Allocated
                                </span>
                              )}
                            </td>

                            <td className="py-4 text-center">
                              <span
                                className=" py-1 px-3 rounded-md text-xs font-bold text-blue-600 cursor-pointer hover:text-blue-700 border border-blue-700"
                                onClick={() =>
                                  handleOpendWorkAllocatedModal(
                                    work.id,
                                    work.id
                                  )
                                }
                              >
                                <span className="text-[10px]">
                                  Single Allocate \ Group Allocate
                                </span>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-400">No Work found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Add Work Allocate */}
      <Larger_Modal
        isOpen={isWorkAllocateModal}
        onClose={handleCloseWorkAllocatedModal}
      >
        <Add_work_allocate onWorkAllocated={handleCloseWorkAllocatedModal} />
      </Larger_Modal> 
    </>
  );
}

export default Work_allocate;
