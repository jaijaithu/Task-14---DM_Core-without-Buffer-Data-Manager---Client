import React from "react";
import config from "../../../../utils/config";
import { IoClose } from "react-icons/io5";

export default function OngoingTaskDetails({ isOpen, onClose, work }) {
  if (!isOpen || !work) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 bg-opacity-60 flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-[#191c24] rounded-xl w-full max-w-md p-6 relative max-md:mt-60 mt-38">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Task Details</h2>
          <button onClick={onClose}>
            <IoClose
              size={20}
              className="text-red-500 hover:text-red-600 cursor-pointer"
            />
          </button>
        </div>
        <div className="space-y-4 text-sm text-white">
          <div>
            <label className="block mb-1 font-semibold">Client Name:</label>
            <input
              type="text"
              readOnly
              value={work.client_name || ""}
              className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
            />
          </div>
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">
                Allocated Date:
              </label>
              <input
                type="text"
                readOnly
                value={work.allocated_date || ""}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">Accepted Date:</label>
              <input
                type="text"
                readOnly
                value={work.accepted_date || ""}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold">Task Name:</label>
            <input
              type="text"
              readOnly
              value={work.task_name || ""}
              className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
            />
          </div>
          {work.category && (
            <div>
              <label className="block mb-1 font-semibold">Category:</label>
              <input
                type="text"
                readOnly
                value={work.category}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          )}
          <div>
            <label className="block mb-1 font-semibold">
              Task Description:
            </label>
            <textarea
              readOnly
              value={work.description || ""}
              rows={3}
              className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
            />
          </div>
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">Start Date:</label>
              <input
                type="text"
                readOnly
                value={work.start_date || ""}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">End Date:</label>
              <input
                type="text"
                readOnly
                value={work.end_date || ""}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">Target:</label>
              <input
                type="text"
                readOnly
                value={work.target}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
            <div className="w-1/2">
              <label className="block mb-1 font-semibold">Achieved:</label>
              <input
                type="text"
                readOnly
                value={work.target_achieved}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          </div>
          {work.instagram_target > 0 && (
            <div>
              <label className="block mb-1 font-semibold">
                Instagram Target:
              </label>
              <input
                type="text"
                readOnly
                value={work.instagram_target}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          )}
          {work.twitter_target > 0 && (
            <div>
              <label className="block mb-1 font-semibold">X Target:</label>
              <input
                type="text"
                readOnly
                value={work.twitter_target}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          )}
          {work.facebook_target > 0 && (
            <div>
              <label className="block mb-1 font-semibold">
                Facebook Target:
              </label>
              <input
                type="text"
                readOnly
                value={work.facebook_target}
                className="w-full bg-[#2c2f3a] text-white px-3 py-2 rounded outline-none"
              />
            </div>
          )}
          <div>
            <label className="block mb-1 font-semibold">File:</label>
            {work.file && (
              <button
                onClick={() => {
                  const url = `${config.imgurl}${work.file}`;
                  const filename = work.file.split("/").pop();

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
                className="px-2 py-1 rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-sm cursor-pointer"
              >
                Download File
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
