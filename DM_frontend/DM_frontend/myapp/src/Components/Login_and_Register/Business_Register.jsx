import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCircleInfo } from "react-icons/fa6";
import { toast } from "react-toastify";
import config from "../../utils/config";
import axios from "axios";
import { FaSpinner } from "react-icons/fa";

const Business_Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    companyName: "",
    companyID: "",
    contactNo: "",
    email: "",
    location: "",
    website: "",
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState("");

  const phoneRequirements = /^[0-9]{10}$/;
  const passwordRequirements =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const emailRequirements = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const websiteRequirements =
    /^(https?:\/\/)?([\w.-]+)+(:\d+)?(\/[\w./?%&=-]*)?$/;
  const companyIdRequirements = /^[A-Z0-9_-]{8,20}$/;

  const validateField = (name, value) => {
    let error = "";
    if (name === "contactNo" && !phoneRequirements.test(value)) {
      error = "Contact number must be 10 digits.";
    } else if (name === "email" && !emailRequirements.test(value)) {
      error = "Invalid email format.";
    } else if (name === "password" && !passwordRequirements.test(value)) {
      error =
        "Password must be at least 8 characters, include a number, a special character (@$!%*?&), and a letter.";
    } else if (
      name === "website" &&
      value &&
      !websiteRequirements.test(value)
    ) {
      error = "Invalid website URL.";
    } else if (
      name === "companyID" &&
      value &&
      !companyIdRequirements.test(value)
    ) {
      error =
        "Company ID must be 8 characters, and can only contain uppercase letters, numbers, underscores (_), and dashes (-), with no spaces (Ex: COMPAN-1)";
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "email" && prev.username === prev.email
        ? { username: value }
        : {}),
      // Only update username if the user hasn't manually changed it
    }));

    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let newErrors = {};

    // Validate each field
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    // If there are errors, update state and show error toast
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix all errors before submitting!", {
        position: "top-right",
        autoClose: 2000,
      });
      return;
    }

    setIsLoading(true);

    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      formDataToSend.append(key, formData[key]);
    });

    axios
      .post(`${config.baseurl}adminReg_action/`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((response) => {
        if (response.data?.status === true) {
          toast.success("Registration Successful!", {
            position: "top-right",
            autoClose: 3000,
          });

          setErrors({});
          navigate(`/`);
        } else {
          toast.error(response.data?.message || "Something went wrong!", {
            position: "top-right",
            autoClose: 3000,
          });
        }
      })
      .catch((error) => {
        if (error.response) {
          toast.error(error.response.data?.message || "An error occurred!", {
            position: "top-right",
            autoClose: 3000,
          });
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-slate-300 p-2 sm:p-8"
      style={{
        backgroundImage: `url("/images/Login_bg.jpg")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="text-white bg-black shadow-lg rounded-sm p-4 sm:p-10 max-w-xl w-full">
        <h2 className="text-xl font-bold text-left mb-4">Business Register</h2>

        <form onSubmit={handleSubmit}>
          {/* First Name & Last Name */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Company Owner*
              </label>
              <input
                type="text"
                name="firstName"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                placeholder="First Name"
                onChange={handleChange}
                required
              />
            </div>

            <div className="flex items-end">
              <input
                type="text"
                name="lastName"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                placeholder="Last Name"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Company Name & ID */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1">
              Company Name*
            </label>
            <input
              type="text"
              name="companyName"
              className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="block text-xs font-medium mb-1">
              Company Identifier ID*
            </label>
            <input
              type="text"
              name="companyID"
              className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
              onChange={handleChange}
              required
            />
            {errors.companyID && (
              <small className="text-red-500 text-[10px]">
                {errors.companyID}
              </small>
            )}
          </div>

          {/* Contact No & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Contact No*
              </label>
              <input
                type="text"
                name="contactNo"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
                required
              />
              {errors.contactNo && (
                <small className="text-red-500 text-[10px]">
                  {errors.contactNo}
                </small>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email*</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
                required
              />
              {errors.email && (
                <small className="text-red-500 text-[10px]">
                  {errors.email}
                </small>
              )}
            </div>
          </div>

          {/* Location & Website URL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Location*
              </label>
              <input
                type="text"
                name="location"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Website URL
              </label>
              <input
                type="text"
                name="website"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
              />
              {errors.website && (
                <small className="text-red-500 text-[10px]">
                  {errors.website}
                </small>
              )}
            </div>
          </div>

          {/* Username & Password */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
            <div>
              <label className="block text-xs font-medium mb-1">
                Username*
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
                required
              />
              <small className="text-blue-500 flex items-center gap-1 text-[10px]">
                <FaCircleInfo /> Info: Use email id as user name
              </small>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Password*
              </label>
              <input
                type="password"
                name="password"
                className="w-full px-3 py-2 sm:px-4 sm:py-2 focus:border rounded-sm focus:outline-none focus:border-[#0066CC] text-white transition duration-200 ease-in-out text-xs bg-gray-800 focus:bg-white focus:text-black"
                onChange={handleChange}
                required
              />
              {errors.password && (
                <small className="text-red-500 text-[10px]">
                  {errors.password}
                </small>
              )}
            </div>
          </div>

          <div className="mb-4">
            <button
              type="submit"
              className="w-full bg-[#0066CC] text-white py-2 rounded-sm hover:bg-[#004080] transition-colors duration-200 text-xs"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-1">
                  <FaSpinner className="animate-spin mr-2" /> Processing...
                </div>
              ) : (
                "Register"
              )}
            </button>
          </div>

          <div className="text-center mt-4">
            <p className="text-xs text-white relative inline-block">
              Already have an Account?{" "}
              <span
                className="text-[#0066CC] hover:underline cursor-pointer"
                onClick={() => navigate("/")}
              >
                Sign In
              </span>
            </p>
          </div>

          <div className="text-center mt-4">
            <p className="text-xs text-white relative inline-block">
              By creating an account you are accepting our{" "}
              <span
                className="text-[#0066CC] hover:underline cursor-pointer"
                onClick={() => navigate("/")}
              >
                Terms & Conditions
              </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Business_Register;
