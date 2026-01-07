import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import config from "../../../../utils/config";
import { IoClose } from "react-icons/io5";

export default function ViewSocialMedia({ isOpen, onClose, work }) {
  const [socialData, setSocialData] = useState([]);

  useEffect(() => {
    const fetchSocialData = async () => {
      if (isOpen && work?.id) {
        try {
          const response = await axios.get(
            `${config.baseurl}getsocialmedia/${work.id}/`
          );
          if (response.data) {
            setSocialData(response.data);
            console.log("Social Media Data:", response.data);
          }
        } catch (error) {
          toast.error("Failed to fetch social media data");
          console.error("Failed to fetch social media data:", error);
        }
      }
    };

    fetchSocialData();
  }, [isOpen, work]);

  if (!isOpen || !work) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex justify-center items-start p-4">
      <div className="bg-[#191c24] rounded-xl w-full max-w-2xl p-6 mt-10 relative">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Social Media Details</h2>
          <button onClick={onClose}>
            <IoClose
              size={20}
              className="text-red-500 hover:text-red-600 cursor-pointer"
            />
          </button>
        </div>

        {socialData.length === 0 ? (
          <p className="text-white text-sm">No social media data available.</p>
        ) : (
          <div className="space-y-6 text-white text-sm max-h-[80vh] overflow-y-auto pr-2">
            {socialData.map((entry) => (
              <div
                key={entry.id}
                className="p-4 bg-[#2c2f3a] rounded-lg border border-gray-700"
              >
                <h3 className="text-3xl font-bold mb-4 text-white capitalize">
                  {entry.platform_name}
                </h3>

                <div className="flex items-center gap-2 mb-3">
                  <span className="min-w-[150px] font-semibold text-gray-300">
                    Achieved Promotion:
                  </span>
                  <div className="flex-1 bg-gray-800 px-3 py-2 rounded border border-gray-600">
                    {entry.promotions || "-"}
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="min-w-[150px] font-semibold text-gray-300">
                    Target Achieved:
                  </span>
                  <div className="flex-1 bg-gray-800 px-3 py-2 rounded border border-gray-600">
                    {entry.target_achieved || 0}
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="min-w-[150px] font-semibold text-gray-300">
                    Remarks:
                  </span>
                  <div className="flex-1 bg-gray-800 px-3 py-2 rounded border border-gray-600">
                    {entry.remarks || "-"}
                  </div>
                </div>

                <div className="mb-3">
                  <p className="font-semibold text-gray-300 mb-1">URLs:</p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-blue-400">
                    {(entry.urls || []).length > 0 ? (
                      entry.urls.map((url, index) => (
                        <li key={index}>
                          <a
                            href={
                              url.startsWith("http") ? url : `https://${url}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline break-words"
                          >
                            {url}
                          </a>
                        </li>
                      ))
                    ) : (
                      <li className="text-gray-400">No URLs</li>
                    )}
                  </ul>
                </div>

                <div className="mb-1">
                  <p className="font-semibold text-gray-300 mb-1">
                    Screenshot:
                  </p>
                  {entry.file ? (
                    <button
                      onClick={() => {
                        const url = `${config.imgurl}${entry.file}`;
                        const filename = entry.file.split("/").pop();

                        fetch(url)
                          .then((response) => response.blob())
                          .then((blob) => {
                            const blobUrl = window.URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = blobUrl;
                            a.download = filename;
                            a.click();
                            window.URL.revokeObjectURL(blobUrl);
                          })
                          .catch((error) => {
                            console.error("Download failed:", error);
                          });
                      }}
                      className="px-3 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-sm"
                    >
                      Download Screenshot
                    </button>
                  ) : (
                    <p className="text-gray-400">No screenshot available.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
