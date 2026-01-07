import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../../utils/config";
import { useLocation, useNavigate } from "react-router-dom";
import Team_lead_topbar from "../../Team_lead_topbar";
import Team_lead_sidebar from "../../Team_lead_sidebar";
import Breadcrumb from "../../Schedule/Common/BreadCrumb";

export default function AddDailyWork() {
  const location = useLocation();

  const selectedWork =
    location.state?.selectedWork ||
    location.state ||
    JSON.parse(localStorage.getItem("selectedWork"));

  const [totalAchieved, setTotalAchieved] = useState(0);
  const navigate = useNavigate();

  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [formData, setFormData] = useState({
    taskName: "",
    category: "",
    date: new Date().toISOString().split("T")[0],
    title: "",
    description: "",
    file: null,
    target: 0,
    achieved_target: 0,
    socialPromotions: {
      instagram: {
        achieved_text: "",
        urls: [""],
        screenshots: null,
        remarks: "",
        social_target: 0,
      },
      x: {
        achieved_text: "",
        urls: [""],
        screenshots: null,
        remarks: "",
        social_target: 0,
      },
      facebook: {
        achieved_text: "",
        urls: [""],
        screenshots: null,
        remarks: "",
        social_target: 0,
      },
    },
  });

  useEffect(() => {
    if (selectedWork) {
      localStorage.setItem("selectedWork", JSON.stringify(selectedWork));
    }
  }, [selectedWork]);

  useEffect(() => {
    if (selectedWork) {
      setFormData((prev) => ({
        ...prev,
        taskName: selectedWork.task_name || "",
        category: selectedWork.category || "",
        target: selectedWork.target || 0,
        achieved_target: selectedWork.target_achieved || 0,
        socialPromotions: {
          instagram: {
            ...prev.socialPromotions.instagram,
            // Don't set social_target here, let it be empty initially
          },
          x: {
            ...prev.socialPromotions.x,
            // Don't set social_target here, let it be empty initially
          },
          facebook: {
            ...prev.socialPromotions.facebook,
            // Don't set social_target here, let it be empty initially
          },
        },
      }));
    }
  }, [selectedWork]);

  useEffect(() => {
    if (selectedWork?.id) {
      axios
        .get(`${config.baseurl}getachievedtarget/${selectedWork.id}/`)
        .then((res) => {
          setTotalAchieved(res.data.total_achieved || 0);
        })
        .catch((err) => {
          console.error("Error fetching total achieved:", err);
        });
    }
  }, [selectedWork?.id]);

  const remainingTarget = Math.max(0, selectedWork?.target - totalAchieved);

  const handleAddUrlField = React.useCallback((platform) => {
    setFormData((prev) => ({
      ...prev,
      socialPromotions: {
        ...prev.socialPromotions,
        [platform]: {
          ...prev.socialPromotions[platform],
          urls: [...prev.socialPromotions[platform].urls, ""],
        },
      },
    }));
  }, []);

  const handleRemoveUrlField = React.useCallback((platform, index) => {
    setFormData((prev) => {
      const newUrls = [...prev.socialPromotions[platform].urls];
      newUrls.splice(index, 1);
      return {
        ...prev,
        socialPromotions: {
          ...prev.socialPromotions,
          [platform]: {
            ...prev.socialPromotions[platform],
            urls: newUrls,
          },
        },
      };
    });
  }, []);

  const handlePromotionUrlChange = React.useCallback(
    (platform, index, value) => {
      setFormData((prev) => {
        const newUrls = [...prev.socialPromotions[platform].urls];
        newUrls[index] = value;
        return {
          ...prev,
          socialPromotions: {
            ...prev.socialPromotions,
            [platform]: {
              ...prev.socialPromotions[platform],
              urls: newUrls,
            },
          },
        };
      });
    },
    []
  );

  const handlePromotionChange = React.useCallback((platform, key, value) => {
    setFormData((prev) => ({
      ...prev,
      socialPromotions: {
        ...prev.socialPromotions,
        [platform]: {
          ...prev.socialPromotions[platform],
          [key]: value,
        },
      },
    }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.achieved_target) {
      toast.warning(
        "Please fill all required fields (Title, Description, Target Achieved)"
      );
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("work_assign_id", selectedWork.id);
      formDataToSend.append("title", formData.title);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("target", formData.target);
      formDataToSend.append("achieved_target", formData.achieved_target);
      if (formData.file) {
        formDataToSend.append("file", formData.file);
      }

      // Add social promotions data if any fields are filled
      Object.entries(formData.socialPromotions).forEach(([platform, promo]) => {
        if (
          promo.urls.some((url) => url.trim().length > 0) ||
          promo.achieved_text ||
          promo.remarks ||
          promo.screenshots ||
          promo.social_target > 0
        ) {
          formDataToSend.append(
            "promotions",
            JSON.stringify({
              platform,
              achieved_text: promo.achieved_text,
              urls: promo.urls.filter((u) => u),
              remarks: promo.remarks,
              target: promo.social_target,
            })
          );

          if (promo.screenshots) {
            formDataToSend.append(`${platform}_screenshot`, promo.screenshots);
          }
        }
      });

      const response = await axios.post(
        `${config.baseurl}submit-dailywork/`,
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success("Daily work submitted successfully!");
      console.log(response.data);
      navigate(-1);
    } catch (error) {
      console.error("Error submitting daily work:", error);
      toast.error("Failed to submit daily work");
    }
  };

  // Get the actual target for a platform from selectedWork
  const getPlatformTarget = (platform) => {
    switch (platform) {
      case "instagram":
        return selectedWork?.instagram_target || 0;
      case "x":
        return selectedWork?.twitter_target || 0;
      case "facebook":
        return selectedWork?.facebook_target || 0;
      default:
        return 0;
    }
  };

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>
      <div className="md:ml-52 w-full flex flex-col bg-black min-h-screen">
        <Team_lead_topbar />

        <Breadcrumb
          items={[
            { label: "Individual Work", path: "/tlindividual_work" },
            { label: "Ongoing Work", path: "/tlongoing_work" },
            {
              label: "Add Daily Work",
              path: "/tladddailywork",
              disabled: true,
            },
          ]}
        />

        <div className="p-4 sm:p-6">
          <form onSubmit={handleSubmit}>
            <div
              style={{ backgroundColor: "#191c24" }}
              className="rounded-lg p-4 sm:p-6"
            >
              <h2 className="text-xl font-semibold mb-4 text-white">
                Add Daily Work
              </h2>
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="w-full md:w-1/3">
                  <label className="block text-sm text-white mb-1">Task</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.taskName}
                    className="w-full bg-[#2c2f3a] text-gray-400 px-3 py-2 rounded outline-none"
                  />
                </div>
                {formData.category && (
                  <div className="w-full md:w-1/3">
                    <label className="block text-sm text-white mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={formData.category}
                      className="w-full bg-[#2c2f3a] text-gray-400 px-3 py-2 rounded outline-none"
                    />
                  </div>
                )}
                <div className="w-full md:w-1/3">
                  <label className="block text-sm text-white mb-1">Date</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.date}
                    className="w-full bg-[#2c2f3a] text-gray-400 px-3 py-2 rounded outline-none"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm text-white mb-1">Title</label>
                <input
                  type="text"
                  placeholder="Enter title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm text-white mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your daily work"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                />
              </div>
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="w-full md:w-1/2">
                  <label className="block text-sm text-white mb-1">
                    Target Achieved
                  </label>
                  <input
                    type="number"
                    placeholder="Enter target achieved"
                    value={formData.achieved_target}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 0;
                      if (value <= remainingTarget) {
                        setFormData({ ...formData, achieved_target: value });
                      } else {
                        toast.warning(
                          `You can only enter up to ${remainingTarget} more`
                        );
                      }
                    }}
                    className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                  />
                </div>
                <div className="w-full md:w-1/2">
                  <label className="block text-sm text-white mb-1">
                    Attach File
                  </label>
                  <input
                    type="file"
                    onChange={(e) =>
                      setFormData({ ...formData, file: e.target.files[0] })
                    }
                    className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 
                    file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-gray-200 bg-[#2c2f3a] rounded text-sm"
                  />
                </div>
              </div>

              <hr className="my-6 border-gray-600" />

              <h3 className="text-lg font-semibold text-white mb-4">
                Platform Promotions
              </h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedWork?.instagram_target > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform("instagram")}
                    className={`px-3 py-2 rounded text-sm ${
                      selectedPlatform === "instagram"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-800 text-white hover:bg-gray-700 cursor-pointer"
                    }`}
                  >
                    Instagram Promotion
                  </button>
                )}

                {selectedWork?.twitter_target > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform("x")}
                    className={`px-3 py-2 rounded text-sm ${
                      selectedPlatform === "x"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-800 text-white hover:bg-gray-700 cursor-pointer"
                    }`}
                  >
                    X Promotion
                  </button>
                )}

                {selectedWork?.facebook_target > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform("facebook")}
                    className={`px-3 py-2 rounded text-sm ${
                      selectedPlatform === "facebook"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-800 text-white hover:bg-gray-700 cursor-pointer"
                    }`}
                  >
                    Facebook Promotion
                  </button>
                )}
              </div>

              {selectedPlatform && getPlatformTarget(selectedPlatform) > 0 && (
                <div className="space-y-4 mb-6">
                  <div className="mb-4">
                    <label className="block text-sm text-white mb-1">
                      Target for{" "}
                      {selectedPlatform.charAt(0).toUpperCase() +
                        selectedPlatform.slice(1)}
                    </label>

                    <input
                      type="number"
                      placeholder="Enter achieved target"
                      value={
                        formData.socialPromotions[selectedPlatform]
                          .social_target || ""
                      }
                      onChange={(e) =>
                        handlePromotionChange(
                          selectedPlatform,
                          "social_target",
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                    />

                    <p className="text-sm text-gray-300 mt-1">
                      The total assigned target for{" "}
                      <span className="capitalize">{selectedPlatform}</span> is{" "}
                      <span className="text-white font-semibold">
                        {getPlatformTarget(selectedPlatform)}
                      </span>
                      .
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm text-white mb-1">
                      Achieved Text
                    </label>
                    <input
                      type="text"
                      placeholder="Enter achieved text"
                      value={
                        formData.socialPromotions[selectedPlatform]
                          .achieved_text
                      }
                      onChange={(e) =>
                        handlePromotionChange(
                          selectedPlatform,
                          "achieved_text",
                          e.target.value
                        )
                      }
                      className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                    />
                  </div>
                  {formData.socialPromotions[selectedPlatform].urls.map(
                    (url, index) => (
                      <div className="mb-2">
                        <label className="block text-white font-medium mb-1">
                          URLs
                        </label>
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Enter URL"
                            value={url}
                            onChange={(e) =>
                              handlePromotionUrlChange(
                                selectedPlatform,
                                index,
                                e.target.value
                              )
                            }
                            className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                          />
                          {index === 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleAddUrlField(selectedPlatform)
                              }
                              className="bg-green-600 text-white px-3 py-2 rounded"
                            >
                              +
                            </button>
                          )}
                          {index !== 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveUrlField(selectedPlatform, index)
                              }
                              className="bg-red-600 text-white px-3 py-2 rounded"
                            >
                              –
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  )}
                  <div>
                    <label className="block text-sm text-white mb-1">
                      Screenshot Upload
                    </label>
                    <input
                      type="file"
                      onChange={(e) =>
                        handlePromotionChange(
                          selectedPlatform,
                          "screenshots",
                          e.target.files[0]
                        )
                      }
                      className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 
                      file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-gray-200 bg-[#2c2f3a] rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-white mb-1">
                      Remarks
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Enter remarks"
                      value={
                        formData.socialPromotions[selectedPlatform].remarks
                      }
                      onChange={(e) =>
                        handlePromotionChange(
                          selectedPlatform,
                          "remarks",
                          e.target.value
                        )
                      }
                      className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
                    />
                  </div>
                </div>
              )}
              <div className="flex justify-center mt-6">
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
                >
                  Submit
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
