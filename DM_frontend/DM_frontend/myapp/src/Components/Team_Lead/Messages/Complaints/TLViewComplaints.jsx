import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from 'react-router-dom';
import config from "../../../../utils/config";

const TLViewComplaints = () => {
  const userId = localStorage.getItem("user_id");
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const response = await axios.get(`${config.baseurl}list_complaints_by_tl/${userId}/`);
        setActions(response.data || []);
      } catch (error) {
        console.error("Error fetching actions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActions();
  }, [userId]);

  return (
    <div className="bg-[#191c24] text-white rounded-xl shadow p-6 mb-4">
      <h2 className="text-xl font-semibold mb-4">Complaints view</h2>

      {loading ? (
        <p>Loading...</p>
      ) : actions.length === 0 ? (
        <p className="text-gray-400">No complaints found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th className="py-2 px-4 text-left">Date</th>
                <th className="py-2 px-4 text-left">Complaints</th>
              </tr>
            </thead>
            <tbody>
              {actions.map((action, index) => (
                <tr key={index}>
                  {/* Date with edit icon */}
                  <td className="py-2 px-4">
                      {action.act_date}
                  </td>

                  {/* Reason for action with card-like layout */}
                  <td className="py-3 px-4">
                    <div className=" rounded-lg p-4">
                      <div className="flex items-start gap-4 border-b border-gray-700 pb-3 mb-3">
                        <div className="bg-red-600 p-2 rounded-full">
                          <i className="mdi mdi-file-document text-white"></i>
                        </div>
                        <div>
                          <p className="text-gray-400 mt-1">
                            {action.act_head}
                          </p>
                          <p className="text-gray-400 text-sm mt-1">
                            {action.act_content}
                          </p>
                        </div>
                      </div>

                      <div>
                      {action.act_action && action.act_action.trim() !== '' 
                            ? action.act_action 
                            : 'No Action Taken'}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TLViewComplaints;
