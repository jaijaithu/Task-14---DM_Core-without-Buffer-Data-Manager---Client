import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MdNotifications,
  MdArrowDropDown,
  MdLogout,
  MdSettings,
} from "react-icons/md";
import config from "../../utils/config";
import axios from "axios";
import { IoIosMail } from "react-icons/io";

function Admin_topbar({ left }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [adminData, setAdminData] = useState("");
  const navigate = useNavigate();
  const userId = localStorage.getItem("user_id");

  const toggleDropdown = () => {
    // Toggle the dropdown
    setDropdownOpen(!dropdownOpen);
  };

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
  const marginLeftClass = left ? `md:ml-${left}` : "ml-4";
   
  // #263043

  return (
    <header style={{ backgroundColor: "#191c24" }} className="bg--800 text-white p-4 flex items-center justify-between shadow-md">
      {/* Website title */}
      <div
        className={`text-md font-semibold text-center ml-4 ${marginLeftClass}`}
      >
        {/* ADMIN */}
      </div>

      {/* Right section */}
      <div className="flex items-center space-x-6 mr-4">
        <div className="relative">
          <IoIosMail
            size={24}
            className="cursor-pointer text-white hover:text-blue-600 transition-colors duration-300"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <MdNotifications
            size={24}
            className="cursor-pointer text-white hover:text-blue-600 transition-colors duration-300"
          />
        </div>

        {/* Profile picture and user info */}
        <div className="relative">
          <div
            className="flex items-center cursor-pointer"
            onClick={toggleDropdown}
          >
            {/* Profile picture */}
            <img
              src="https://www.shutterstock.com/image-vector/contact-person-illustration-outline-style-260nw-1865466544.jpg"
              alt="Profile"
              className="h-8 w-8 rounded-full object-cover shadow-lg hover:shadow-2xl transition-shadow duration-300"
            />

            {/* First and Last Name */}
            <span className="ml-3 text-white font-medium text-sm capitalize">
              {adminData.owner_fname} {adminData.owner_lname}
            </span>

            {/* Dropdown arrow */}
            <MdArrowDropDown size={24} className="ml-2 text-white" />
          </div>

          {/* Dropdown menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-5 w-40 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-lg shadow-xl border border-gray-700 z-20 text-xs nunito">
              <ul style={{ backgroundColor: "#191c24" }} className="py-1">
                <li className="px-4 py-1 flex items-center space-x-2 cursor-pointer transition duration-200">
                  <span className="font-medium text-gray-300">Profile</span>
                </li>
                <hr className="border-t border-gray-600 mx-2 my-1" />
                <li className="px-4 py-1 flex items-center space-x-2 cursor-pointer transition duration-200">
                  <div className="bg-gray-700 p-2 rounded-full">
                    <MdSettings className="text-green-500 w-3 h-3" />
                  </div>
                  <span className="font-medium text-gray-300">Settings</span>
                </li>
                <hr className="border-t border-gray-600 mx-2 my-1" />
                <li
                  className="px-4 py-1 flex items-center space-x-2 cursor-pointer transition duration-200"
                  onClick={() => navigate("/logout")}
                >
                  <div
                    className="bg-gray-700 p-2 rounded-full"
                    onClick={() => navigate("logout")}
                  >
                    <MdLogout className="text-red-500 w-3 h-3" />
                  </div>
                  <span className="font-medium text-gray-300">Logout</span>
                </li>
                <hr className="border-t border-gray-600 mx-2 my-1" />
                <li className="px-4 py-1 flex items-center space-x-2 cursor-pointer transition duration-200">
                  <span className="font-medium text-gray-300">
                    Advanced Settings
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Admin_topbar;
