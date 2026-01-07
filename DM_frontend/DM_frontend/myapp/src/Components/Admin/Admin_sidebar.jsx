import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RiDashboardHorizontalFill } from "react-icons/ri";
import { MdSettings } from "react-icons/md";
import { FaTags } from "react-icons/fa";
import config from "../../utils/config";
import axios from "axios";
import { FaBuilding } from "react-icons/fa6";
import { IoMdArrowDropdown, IoMdArrowDropup } from "react-icons/io";
import { FaUsers } from "react-icons/fa";

function Admin_sidebar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminData, setAdminData] = useState("");
  const [isCompanyOpen, setIsCompanyOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const userId = localStorage.getItem("user_id");
  const role = localStorage.getItem("role");

  function toggleMenu() {
    setMenuOpen(!menuOpen);
  }

  useEffect(() => {
    // Fetch notifications for the distributor using Axios
    axios
      .get(`${config.baseurl}getAdminById/${userId}/`)
      .then((response) => {
        // Assuming your API response has a notifications field
        setAdminData(response.data.data);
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
    <div className="h-screen flex">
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
                <p className="text-sm font-semibold">
                  {adminData.company_name} 
                </p>
                <p className="text-xs text-gray-400">{role}</p>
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
              to="/admin_index"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <RiDashboardHorizontalFill className="text-red-500 w-3 h-3" />
              </div>
              <span className="text-md text-white font-semibold">
                Dashboard
              </span>
            </Link>
          </li>

          {/* Company (Collapsible) */}
          <li className="mb-2">
            <button
              className="flex items-center gap-4 w-full text-left"
              onClick={() => setIsCompanyOpen(!isCompanyOpen)}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-700 p-2 rounded-full">
                  <FaBuilding className="text-blue-500 w-3 h-3" />
                </div>
                <span className="text-md font-semibold">Company</span>
              </div>
              {isCompanyOpen ? <IoMdArrowDropup /> : <IoMdArrowDropdown />}
            </button>
            {isCompanyOpen && (
              <ul className="ml-8 mt-2 text-xs text-white">
                <Link to="/login_request">
                  <li className="mb-2 text-white">Login Requests</li>
                </Link>
                <Link to="/department">
                  <li className="mb-2 text-white">Departments</li>
                </Link>
                <Link to="/designation">
                  <li className="mb-2 text-white">Designations</li>
                </Link>
              </ul>
            )}
          </li>

          {/* Employees */}
          <li className="mb-2">
            <Link
              to="/Admin_Employees"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <FaUsers className="text-green-500 w-3 h-3" />
              </div>
              <span className="text-md font-semibold text-white">
                Employees
              </span>
            </Link>
          </li>

          {/* Data Bank */}
          <li className="mb-2">
            <Link
              to="/data_bank"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <FaTags className="text-orange-500 w-3 h-3" />
              </div>
              <span className="text-md font-semibold text-white">
                Data Bank
              </span>
            </Link>
          </li>

          {/* Lead Settings */}
          <li className="mb-2">
            <Link
              to="/data_bank"
              className="hover:text-gray-400 flex items-center gap-3"
            >
              <div className="bg-gray-700 p-2 rounded-full">
                <MdSettings className="text-white w-3 h-3" />
              </div>
              <span className="text-md font-semibold text-white">
                Lead Settings
              </span>
            </Link>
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

export default Admin_sidebar;
