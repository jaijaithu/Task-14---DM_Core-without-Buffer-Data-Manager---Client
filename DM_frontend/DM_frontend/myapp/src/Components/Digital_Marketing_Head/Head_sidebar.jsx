import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTags } from "react-icons/fa";
import config from "../../utils/config";
import axios from "axios";
import { RiDashboardHorizontalFill } from "react-icons/ri";
import { FaUsers, FaCalendarAlt, FaClipboardList } from "react-icons/fa";
import {
  MdOutlineWork,
  MdOutlineMessage,
  MdOutlineFeedback,
  MdSettings,
} from "react-icons/md";
import { IoMdArrowDropup, IoMdArrowDropdown } from "react-icons/io";

function Head_sidebar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLeadDataOpen, setIsLeadDataOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const userId = localStorage.getItem("user_id");
  const role = localStorage.getItem("role");
  const [empData, setEmpData] = useState("");

  function toggleMenu() {
    setMenuOpen(!menuOpen);
  }

  useEffect(() => {
      // Fetch notifications for the distributor using Axios
      axios
        .get(`${config.baseurl}getEmployeeById/${userId}/`)
        .then((response) => {
          // Assuming your API response has a notifications field
          setEmpData(response.data.data);
        })
        .catch((error) => console.error("Error fetching notifications:", error));
    }, []);
  
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (menuRef.current && !menuRef.current.contains(event.target)) {
          setProfileMenuOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

  return (
    <div className="h-screen flex overflow-y-auto scrollbar-hidden">
      {/* Sidebar */}
      <div style={{ backgroundColor: "#191c24" }}
        className={`bg-gray-800 text-white w-52 p-4 flex flex-col transition-transform transform ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:static top-0 left-0 h-full z-50`}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center mb-6">
          {/* <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-400 to-blue-500 shadow-2xl animate-pulse">
            DM Core
          </div> */}
          <div className="text-2xl font-bold text-transparent bg-clip-text bg-white from-gray-400 to-blue-500 shadow-2xl ">
            DM Core
          </div>
        </div>

        {/* Profile Section */}
        <div className="relative" ref={menuRef}>
          {/* Profile Section */}
          <div style={{ backgroundColor: "#191c24" }} className="flex items-center justify-between p-2 rounded-md mb-6 bg-gray-800 text-white">
            <div className="flex items-center gap-2">
              {/* Profile Image */}
              <img
                src="https://static.vecteezy.com/system/resources/previews/005/544/718/original/profile-icon-design-free-vector.jpg"
                alt="Profile"
                className="w-10 h-10 rounded-full border border-white"
              />
              {/* User Info */}
              <div>
              <p className="text-sm font-semibold">{empData.emp_name}</p>
                <p className="text-xs text-gray-400">
                  {role.replace(/_/g, " ")}
                </p>
              </div>
            </div>

            {/* Three Dots Button */}
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="text-gray-400 hover:text-white focus:outline-none"
            >
              ⋮
            </button>
          </div>

          {/* Dropdown Menu */}
          {profileMenuOpen && (
            <div style={{ backgroundColor: "#191c24" }} className="absolute right-0 top-11 mt-1 w-36 bg-gray-900 border border-gray-700 text-white rounded-md shadow-lg py-2 z-50">
              <button className="block px-4 py-2 text-xs hover:bg-gray-700 w-full text-left">
                Account Settings
              </button>
              <button className="block px-4 py-2 text-xs hover:bg-gray-700 w-full text-left">
                Change Password
              </button>
            </div>
          )}
        </div>

        <p className="mb-5">Navigation</p>
        {/* Sidebar Menu */}

        <ul className="text-sm text-white nunito">
          {/* Dashboard */}
          <li className="mb-2">
            <Link
              to="#admin_index"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <RiDashboardHorizontalFill className="text-red-500 w-4 h-4" />
              </div>
              <span className="text-md text-white font-semibold">
                Dashboard
              </span>
            </Link>
          </li>

          {/* Works */}
          <li className="mb-2">
            <Link
              to="/head_work"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <MdOutlineWork className="text-blue-500 w-4 h-4" />
              </div>
              <span className="text-md font-semibold text-white">Works</span>
            </Link>
          </li>

          {/* Lead Data */}
          <li className="mb-2">
            <button
              className="flex items-center gap-4 w-full text-left"
              onClick={() => setIsLeadDataOpen(!isLeadDataOpen)}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-700 p-2 rounded-full">
                  <MdSettings className="text-green-500 w-4 h-4" />
                </div>
                <span className="text-md font-semibold">Lead Data</span>
              </div>
              {isLeadDataOpen ? <IoMdArrowDropup /> : <IoMdArrowDropdown />}
            </button>
            {isLeadDataOpen && (
              <ul className="ml-8 mt-2 text-xs text-white">
                <Link to="/head_leads">
                  <li className="mb-2 text-white">Leads</li>
                </Link>
                <Link to="/head_leads_transfer">
                  <li className="mb-2 text-white">Leads Transfer</li>
                </Link>
                <Link to="/head_transferred_leads">
                  <li className="mb-2 text-white">Transferred Leads</li>
                </Link>
                <Link to="/head_leads_tracker">
                  <li className="mb-2 text-white">Leads Tracker</li>
                </Link>
                <Link to="/head_waste_leads">
                  <li className="mb-2 text-white">Waste Leads</li>
                </Link>
                <Link to="/head_repeated_leads">
                  <li className="mb-2 text-white">Repeated Leads</li>
                </Link>
                <Link to="/reports">
                  <li className="mb-2 text-white">Reports</li>
                </Link>
              </ul>
            )}
          </li>

          {/* Employees */}
          <li className="mb-2">
            <Link
              to="/head_employee_section"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <FaUsers className="text-orange-500 w-4 h-4" />
              </div>
              <span className="text-md font-semibold text-white">
                Employees
              </span>
            </Link>
          </li>

          {/* Schedule */}
          <li className="mb-2">
            <button
              className="flex items-center gap-4 w-full text-left"
              onClick={() => setIsScheduleOpen(!isScheduleOpen)}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-700 p-2 rounded-full">
                  <FaCalendarAlt className="text-yellow-500 w-4 h-4" />
                </div>
                <span className="text-md font-semibold">Schedule</span>
              </div>
              {isScheduleOpen ? <IoMdArrowDropup /> : <IoMdArrowDropdown />}
            </button>
            {isScheduleOpen && (
              <ul className="ml-8 mt-2 text-xs text-white">
                <Link to="/head_myschedule">
                  <li className="mb-2 text-white">My Schedule</li>
                </Link>
                <Link to="/head_employees">
                  <li className="mb-2 text-white">Employees</li>
                </Link>
                <Link to="/head_schedule_filter">
                  <li className="mb-2 text-white">Schedule Filter</li>
                </Link>
              </ul>
            )}
          </li>

          {/* Leave */}
          <li className="mb-2">
            <button
              className="flex items-center gap-4 w-full text-left"
              onClick={() => setIsLeaveOpen(!isLeaveOpen)}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-700 p-2 rounded-full">
                  <FaClipboardList className="text-purple-500 w-4 h-4" />
                </div>
                <span className="text-md font-semibold">Leave</span>
              </div>
              {isLeaveOpen ? <IoMdArrowDropup /> : <IoMdArrowDropdown />}
            </button>
            {isLeaveOpen && (
              <ul className="ml-8 mt-2 text-xs text-white">
                <Link to="/head_leave">
                  <li className="mb-2 text-white">My Leave</li>
                </Link>
                <Link to="/leave_request">
                  <li className="mb-2 text-white">Leave Request</li>
                </Link>
              </ul>
            )}
          </li>

          {/* Actions Taken */}
          <li className="mb-2">
            <Link
              to="/head_action"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <MdOutlineWork className="text-cyan-500 w-4 h-4" />
              </div>
              <span className="text-md font-semibold text-white">
                Actions Taken
              </span>
            </Link>
          </li>

          {/* Messages */}
          <li className="mb-2">
            <button
              className="flex items-center gap-4 w-full text-left"
              onClick={() => setIsMessagesOpen(!isMessagesOpen)}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-700 p-2 rounded-full">
                  <MdOutlineMessage className="text-teal-500 w-4 h-4" />
                </div>
                <span className="text-md font-semibold">Messages</span>
              </div>
              {isMessagesOpen ? <IoMdArrowDropup /> : <IoMdArrowDropdown />}
            </button>
            {isMessagesOpen && (
              <ul className="ml-8 mt-2 text-xs text-white">
                <Link to="/head_feedback">
                  <li className="mb-2 text-white">Feedback</li>
                </Link>
                <Link to="/head_complaints">
                  <li className="mb-2 text-white">Complaints</li>
                </Link>
              </ul>
            )}
          </li>
        </ul>
      </div>

      {/* Toggle Button - Moves with Sidebar */}
      <div
        onClick={toggleMenu}
        className={`md:hidden absolute top-3 left-0 p-2 text-white cursor-pointer z-50 rounded-md transition-all ${
          menuOpen ? "translate-x-52" : "translate-x-0"
        }`}
      >
        {menuOpen ? "✕" : "☰"}
      </div>

      {/* Overlay - Click outside to close */}
      {menuOpen && (
        <div
          className="fixed inset-0  bg-opacity-50 z-40 md:hidden"
          onClick={toggleMenu}
        ></div>
      )}
    </div>
  );
}

export default Head_sidebar;
