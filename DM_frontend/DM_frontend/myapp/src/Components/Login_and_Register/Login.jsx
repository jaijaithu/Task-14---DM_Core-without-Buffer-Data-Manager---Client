import React, { useState, useEffect, useRef } from "react";
import config from "../../utils/config";
import { toast } from "react-toastify";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { IoIosBusiness } from "react-icons/io";
import { FaUserPlus } from "react-icons/fa";
import { FaSpinner } from "react-icons/fa";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState("");

  const navigate = useNavigate();

  const HandleLogin = (e) => {
    e.preventDefault();

    setIsLoading(true);

    const loginData = {
      email: email,
      password: password,
    };

    axios
      .post(`${config.baseurl}login/`, loginData)
      .then((res) => {
        if (res.data.status) {
          // Success toast
          toast.success(`Welcome ${res.data.role}!`, { autoClose: 1500 });

          // Save user data
          localStorage.setItem("user_id", res.data.user);
          localStorage.setItem("access", res.data.token);
          localStorage.setItem("role", res.data.role);

          // Redirect user
          if (res.data.redirect) {
            navigate(`/${res.data.redirect}`);
          }
        } else {
          // Error toast
          toast.error(res.data.message);

          if (res.data.redirect) {
            localStorage.setItem("user_id", res.data.user);
            localStorage.setItem("company", res.data.company);
            navigate(`/${res.data.redirect}`);
          }
        }
      })
      .catch((err) => {
        // Handle API errors
        if (err.response && err.response.data) {
          toast.error(err.response.data.message);

          if (err.response.data.redirect) {
            navigate(`/${err.response.data.redirect}`);
          }
        } else {
          toast.error("Something went wrong. Please try again.");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <>
      <div
        className="min-h-screen flex items-center justify-center bg-slate-300 p-2 sm:p-8"
        style={{
          backgroundImage: `url("/images/Login_bg.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="text-white bg-black shadow-lg rounded-sm p-4 sm:p-10 max-w-md w-full">
          <h2 className="text-xl sm:text-xl font-bold text-left text-white mb-2 sm:mb-2">
            Login
          </h2>

          <form>
            {/* Username Input */}
            <div className="mb-4 sm:mb-6">
              <label
                htmlFor="email"
                className="block text-white text-xs font-medium mb-2"
              >
                Email*
              </label>
              <input
                type="email"
                id="email"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password Input */}
            <div className="mb-1 sm:mb-1">
              <label
                htmlFor="password"
                className="block text-white text-xs font-medium mb-2"
              >
                Password*
              </label>
              <input
                type="password"
                id="password"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {/* Forgot Password */}
            <div className="text-right mb-4">
              <button
                type="button" // Change this to prevent form submission
                className="text-xs text-[#0066CC] hover:underline transition duration-200"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <div className="mb-4">
              <button
                type="submit"
                className="w-full bg-[#0066CC] text-white py-2 sm:py-2 px-4 rounded-sm hover:bg-[#004080] transition-colors duration-200 text-xs"
                onClick={HandleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-1">
                    <FaSpinner className="animate-spin mr-2" /> Processing...
                  </div>
                ) : (
                  "Login"
                )}
              </button>
            </div>
          </form>

          <div className="text-center mt-4">
            <p className="text-xs text-white relative inline-block">
              Don't have an Account?{" "}
              <span
                className="text-[#0066CC] hover:underline cursor-pointer"
                onClick={() => navigate("business_register")}
              >
                Sign Up
              </span>
            </p>

            {/* Buttons below */}
            <div className="mt-3 flex justify-center gap-1">
              <button
                className="w-full flex items-center justify-center gap-2 bg-[#37599e] text-white py-2 sm:py-2 px-4 rounded-sm hover:bg-[#004080] transition-colors duration-200 text-xs sm:whitespace-nowrap"
                onClick={() => navigate("business_register")}
              >
                <IoIosBusiness className="text-base" /> Business Register
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 bg-[#e65736] text-white py-2 sm:py-2 px-3 rounded-sm hover:bg-[#b3432a] transition-colors duration-200 text-xs sm:whitespace-nowrap"
                onClick={() => navigate("employee_register")}
              >
                <FaUserPlus className="text-base" /> Employee Register
              </button>
            </div>
          </div>

          {/* Register Link */}
          <div className="text-center mt-4">
            <p className="text-center text-xs text-white mt-4 relative inline-block">
              Register as Business Distributor?{" "}
              <span
                className="text-[#0066CC] hover:underline cursor-pointer"
                onClick={() => navigate("business_register")}
              >
                Sign Up
              </span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
