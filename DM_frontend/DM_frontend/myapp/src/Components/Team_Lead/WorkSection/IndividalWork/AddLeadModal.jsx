import React, { useState } from "react";
import { MdClose } from "react-icons/md";
import axios from "axios";
import config from "../../../../utils/config";
import { toast } from "react-toastify";

export default function AddLeadModal({
  isOpen,
  onClose,
  onSuccess,
  clientname,
  taskname,
  category,
  fieldNames = [],
}) {
  const dynamicFields = fieldNames.slice(4);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    leadSource: "",
  });

  const [dynamicData, setDynamicData] = useState({});
  const date = new Date().toISOString().split("T")[0];
  const time = new Date().toTimeString().split(" ")[0];
  const [errors, setErrors] = useState({
    contact: "",
    email: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "contact") {
      if (!/^\d{10}$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          contact: "Contact must be 10 digits",
        }));
      } else {
        setErrors((prev) => ({ ...prev, contact: "" }));
      }
    }

    if (name === "email") {
      if (!value.endsWith("@gmail.com")) {
        setErrors((prev) => ({
          ...prev,
          email: "Email must end with @gmail.com",
        }));
      } else {
        setErrors((prev) => ({ ...prev, email: "" }));
      }
    }
  };

  const handleDynamicChange = (e, field) => {
    setDynamicData({ ...dynamicData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("user_id");
    const payload = {
      name: formData.name,
      email: formData.email,
      contact: formData.contact,
      lead_source: formData.leadSource,
      task_name: taskname,
      client_name: clientname,
      category: category,
      date,
      time,
      dynamic_fields: Object.entries(dynamicData).map(
        ([field_name, field_value]) => ({
          field_name,
          field_value,
        })
      ),

      collected_by: userId,
    };

    try {
      const response = await axios.post(
        `${config.baseurl}submitleaddetails/`,
        payload
      );
      console.log("Lead created:", response.data);
      toast.success("Lead created successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error creating lead:", error);
      toast.error("Failed to create lead. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex justify-center items-start pt-10 px-4 overflow-y-auto">
      <div className="bg-[#191c24] text-white rounded-xl p-6 w-full max-w-2xl relative shadow-xl mb-3">
        <h2 className="text-xl font-semibold mb-5">Add New Lead Details ({" "}{category}{" "})</h2>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-red-500 hover:text-red-400"
        >
          <MdClose size={20} />
        </button>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 rounded-lg bg-gray-800 text-white border ${
                  errors.email ? "border-red-500" : "border-gray-700"
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter email"
                required
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Contact Number *
              </label>
              <input
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                className={`w-full px-4 py-2 rounded-lg bg-gray-800 text-white border ${
                  errors.contact ? "border-red-500" : "border-gray-700"
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter contact number"
                required
              />
              {errors.contact && (
                <p className="text-red-500 text-xs mt-1">{errors.contact}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Lead Source *
              </label>
              <select
                name="leadSource"
                value={formData.leadSource}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choose...</option>
                <option value="social_media">Social Media</option>
                <option value="referrals">Referrals</option>
                <option value="email_campaigns">Email Campaigns</option>
                <option value="website_signup">Website Signup</option>
                <option value="paid_ads">Paid Ads</option>
                <option value="events&webinars">Events & Webinars</option>
                <option value="cold_outreach">Cold Outreach</option>
                <option value="organic_search">Organic Search</option>
              </select>
            </div>

            {dynamicFields.map((field, index) => (
              <div key={index}>
                <label className="block text-sm font-medium mb-1">
                  {field} *
                </label>
                <input
                  type="text"
                  value={dynamicData[field] || ""}
                  onChange={(e) => handleDynamicChange(e, field)}
                  className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Enter ${field}`}
                  required
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="mt-6 w-full flex items-center justify-center text-sm py-2 px-4 rounded-lg border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}
