import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import config from "../../utils/config";
import { toast } from "react-toastify";

function Add_work_allocate({ onWorkAllocated }) {
  const [formData, setFormData] = useState({
    team_lead: "",
    client_task: "",
    wad_task_category: "",
    criteria: "",
    work_type: "Group_work",
    from_date: "",
    due_date: "",
    target: 0,
    social_media_platforms: [],
    instagram_target: 0,
    facebook_target: 0,
    twitter_target: 0,
    description: "",
    file: null,

    avail_team_leads: [],
    avail_client_task: [],
    avail_wad_task_category: [],
  });

  const [Errors, setErrors] = useState("");
  const [load, setLoad] = useState(false);
  const userId = localStorage.getItem("user_id");
  const role = localStorage.getItem("role");
  const work_regId = localStorage.getItem("work_regId");
  const workAsgnId = localStorage.getItem("workAsgnId");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTeamLead = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_team_leads/${userId}`
        );
        if (response.data?.status === true) {
          setFormData((prevData) => ({
            ...prevData,
            avail_team_leads: response.data.data,
          }));
        } else {
          console.error("Failed to fetch Team Lead:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching Team Lead:", error);
      }
    };

    const fetchTasks = async () => {
      try {
        const response = await axios.get(
          `${config.baseurl}list_work_and_tasks/${userId}`
        );
        if (response.data?.status === true) {
          const allTasks = response.data.client_task_data;

          const matchedTasks = allTasks.filter(
            (task) => task.work_Id === parseInt(work_regId)
          );

          setFormData((prevData) => ({
            ...prevData,
            avail_client_task: matchedTasks,
          }));
        } else {
          console.error("Failed to fetch clientTask:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching clientTask:", error);
      }
    };

    fetchTasks();
    fetchTeamLead();
  }, [load]);

  const handleChange = async (e) => {
    const { name, value } = e.target;

    if (name === "client_task") {
      const selectedTaskId = parseInt(value);
      const selectedTask = formData.avail_client_task.find(
        (task) => task.id === selectedTaskId
      );

      if (selectedTask?.task_name === "Lead Collection") {
        try {
          const response = await axios.get(
            `${config.baseurl}list_work_and_tasks/${userId}`
          );

          if (response.data?.status === true) {
            const allTasksCategory = response.data.lead_collection;
            console.log(allTasksCategory);

            setFormData((prevData) => ({
              ...prevData,
              [name]: value,
              avail_wad_task_category: allTasksCategory,
            }));
          } else {
            console.error("Failed to fetch clientTask:", response.data.message);
          }
        } catch (error) {
          console.error("Error fetching lead_collection tasks:", error);
        }
      } else {
        // Clear if not Lead Collection
        setFormData((prevData) => ({
          ...prevData,
          [name]: value,
          avail_wad_task_category: [],
          wad_task_category: "",
        }));
      }
    } else {
      // Generic field update
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Convert dates
    const startDate = new Date(formData.from_date);
    const endDate = new Date(formData.due_date);

    // Validate: Start date must not be after end date
    if (
      formData.from_date &&
      formData.due_date &&
      startDate > endDate
    ) {
      toast.error("Start date cannot be greater than end date!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (
      !formData.team_lead ||
      !formData.client_task ||
      !formData.from_date
    ) {
      toast.error("Please fill all required fields.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (
      formData.client_task === "Lead Collection" &&
      formData.wad_task_category === ""
    ) {
      toast.error("Please Select a Lead Category!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    // Prepare form data
    const formDataToSend = new FormData();
    formDataToSend.append("team_lead", formData.team_lead);
    formDataToSend.append("client_task", formData.client_task);
    formDataToSend.append("wad_task_category", formData.wad_task_category);
    formDataToSend.append("criteria", formData.criteria);
    formDataToSend.append("work_type", formData.work_type);
    formDataToSend.append("from_date", formData.from_date);
    formDataToSend.append("due_date", formData.due_date);
    formDataToSend.append("target", formData.target);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("instagram_target", formData.instagram_target);
    formDataToSend.append("facebook_target", formData.facebook_target);
    formDataToSend.append("twitter_target", formData.twitter_target);

    // Append platforms as a JSON string if needed
    formDataToSend.append("social_media_platforms",JSON.stringify(formData.social_media_platforms));
    // Append file if available
    if (formData.file) {formDataToSend.append("file", formData.file);
      
    }

    const toastId = toast.loading("Submitting work allocation...", {
      position: "top-right",
    });

    try {
      const response = await axios.post(
        `${config.baseurl}add_work_allocation/${work_regId}`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data?.status === true) {
        toast.update(toastId, {
          render: "Work allocation added successfully!",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        if (onWorkAllocated) {
          onWorkAllocated();
        }
      } else {
        toast.update(toastId, {
          render: response.data?.message || "Something went wrong!",
          type: "error",
          isLoading: false,
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.update(toastId, {
        render: error.response?.data?.message || "An error occurred!",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleClear = () => {
    setFormData((prevData) => ({
      ...prevData, // keep existing fetched arrays
      team_lead: "",
      client_task: "",
      wad_task_category: "",
      criteria: "",
      work_type: "",
      from_date: "",
      due_date: "",
      target: 0,
      social_media_platforms: [],
      description: "",
      file: null,
    }));
  };

  return (
    <form
      onSubmit={handleSubmit} 
      className="p-4 text-xs mt-4 max-w-4xl text-white bg-gray-800 mx-auto shadow-lg rounded-lg"
      style={{ backgroundColor: "#191c24" }}
    >
      <h2 className="text-xl font-semibold mb-6 text-center text-white">
        Work Allocate Form
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-white">Team Lead Name</label>
          <div className="flex gap-2">
            <select
              name="team_lead"
              value={formData.team_lead}
              onChange={handleChange}
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
              required
            >
              <option selected hidden>
                select a Team Lead
              </option>
              {formData.avail_team_leads.map((tl) => (
                <option key={tl.id} value={tl.id}>
                  {tl.emp_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-white">Select Task to Team Lead</label>
          <div className="flex gap-2">
            <select
              name="client_task"
              value={formData.client_task}
              onChange={handleChange}
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
              required
            >
              <option selected hidden>
                select Task
              </option>
              {formData.avail_client_task.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.task_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-white">Select Task Category</label>
          <div className="flex gap-2">
            <select
              name="wad_task_category"
              value={formData.wad_task_category}
              onChange={handleChange}
              className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
              required={formData.client_task === "Lead Collection"}
            >
              <option value="" disabled hidden>
                {formData.avail_wad_task_category.length > 0
                  ? "Select Categories"
                  : "Select Lead Collection"}
              </option>
              {formData.avail_wad_task_category.map((task_cat) => (
                <option key={task_cat.id} value={task_cat.id}>
                  {task_cat.lead_collection_for}
                </option>
              ))}
            </select>
          </div>
        </div>

        {formData.wad_task_category && (
          <div className="md:col-span-3">
            <label className="text-white">Criteria</label>
            <textarea
              name="criteria"
              value={formData.criteria}
              onChange={handleChange}
              className="w-full p-2 mb-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="For example, Email and phone number should be valid"
              rows={2}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="mb-4">
          <label className="text-white block mb-2">Work Type</label>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1 text-white text-xs">
              <input
                type="radio"
                name="work_type"
                value="Single_work"
                checked={formData.work_type === "Single_work"}
                onChange={handleChange}
                className="accent-blue-500"
              />
              Single Work
            </label>
            <label className="flex items-center gap-1 text-white text-xs">
              <input
                type="radio"
                name="work_type"
                value="Group_work"
                checked={formData.work_type === "Group_work"}
                onChange={handleChange}
                className="accent-blue-500"
              />
              Group Work
            </label>
          </div>
        </div>

        <div>
          <label className="text-white">Start Date</label>
          <input
            type="date"
            name="from_date"
            value={formData.from_date}
            onChange={handleChange}
            className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="text-white">Due Date</label>
          <input
            type="date"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            className="w-full p-2 mb-3 bg-gray-700 rounded-md focus:outline-none"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 items-end mb-4">
        {/* Total Target */}
        <div>
          <label className="text-white block mb-2">Total Target</label>
          <input
            type="number"
            name="target"
            value={formData.target}
            onChange={handleChange}
            className="w-full p-2 bg-gray-700 rounded-md focus:outline-none mb-3"
            required
          />
        </div>

        {/* Social Media Platforms */}
        <div>
          <label className="text-white block mb-2">
            Select Social Media Platforms
          </label>
          <div className="flex flex-wrap gap-4 text-xs text-white mb-3">
            {["Instagram", "Facebook", "Twitter"].map((platform) => {
              const stateKey = `${platform.toLowerCase()}_target`;

              return (
                <div key={platform} className="flex flex-col items-start">
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      value={platform}
                      checked={formData.social_media_platforms.includes(platform)}
                      onChange={(e) => {
                        const { value, checked } = e.target;
                        setFormData((prev) => {
                          const updatedPlatforms = checked
                            ? [...prev.social_media_platforms, value]
                            : prev.social_media_platforms.filter((item) => item !== value);
                          return {
                            ...prev,
                            social_media_platforms: updatedPlatforms,
                            [stateKey]: checked ? prev[stateKey] : 0,
                          };
                        });
                      }}
                      className="accent-blue-500"
                    />
                    {platform}
                  </label>

                  {formData.social_media_platforms.includes(platform) && (
                    <input
                      type="number"
                      min="0"
                      placeholder="Target"
                      value={formData[stateKey] || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          [stateKey]: Number(e.target.value),
                        }))
                      }
                      className="mt-1 p-1 w-18 text-xs rounded bg-gray-700 text-white border border-gray-600"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* File Upload */}
        <div>
          <label className="text-white block mb-2">File</label>
          <input
            type="file"
            name="file"
            onChange={(e) =>
              setFormData({ ...formData, file: e.target.files[0] })
            }
            className="w-full p-2 bg-gray-700 rounded-md focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-white">More About Work</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full mt-1 p-2 mb-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="More About Work...."
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={handleClear}
          className="mt-4 w-full hover:bg-gray-500 text-gray-500 hover:text-white border-2 border-gray-500 font-semibold py-2 px-6 rounded-lg transition duration-300"
        >
          Clear
        </button>
        <button
          type="submit"
          className="mt-4 w-full hover:bg-blue-500 text-blue-500 hover:text-white border-2 border-blue-500 font-semibold py-2 px-6 rounded-lg transition duration-300"
        >
          Allocate
        </button>
      </div>
    </form>
  );
}

export default Add_work_allocate;
