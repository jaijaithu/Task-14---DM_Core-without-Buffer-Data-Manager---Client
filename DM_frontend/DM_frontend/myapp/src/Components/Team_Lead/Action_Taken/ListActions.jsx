import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from 'react-router-dom';
import config from "../../../utils/config";

const ViewActions = () => {
  const userId = localStorage.getItem("user_id");
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const response = await axios.get(`${config.baseurl}list_actions_by_tl/${userId}/`);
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
      <h2 className="text-xl font-semibold mb-4">Actions Taken</h2>

      {loading ? (
        <p>Loading...</p>
      ) : actions.length === 0 ? (
        <p className="text-gray-400">No actions found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th className="py-2 px-4 text-left">Date</th>
                <th className="py-2 px-4 text-left">Reason for action</th>
              </tr>
            </thead>
            <tbody>
              {actions.map((action, index) => (
                <tr key={index}>
                  {/* Date with edit icon */}
                  <td className="py-2 px-4">
                  <Link
                      to={`/tl_action_taken_editPage/${action.id}/${userId}`}
                      className="text-blue-400 flex items-center"
                    >
                      <span className="mdi mdi-pencil mdi-18px text-primary mr-2"></span>
                      {action.act_date}
                    </Link>
                  </td>

                  <td className="py-3 px-4">
                    <div className=" rounded-lg p-4">
                      <div className="flex items-start gap-4 border-b border-gray-700 pb-3 mb-3">
                        <div className="bg-red-600 p-2 rounded-full">
                          <i className="mdi mdi-file-document text-white"></i>
                        </div>
                        <div>
                          <h6 className="font-semibold">
                            {action.act_head} ({action.employee_name || 'N/A'})
                          </h6>
                          <p className="text-gray-400 text-sm mt-1">
                            {action.act_reason}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h6 className="font-semibold">Action</h6>
                        <p className="text-sm mt-2">
                          Taken by <span className="font-semibold">{action.from_name || 'N/A'}</span> on ({action.act_date || 'N/A'})
                        </p>
                        <p className="text-gray-400 text-sm mt-2">
                          {action.act_content}
                        </p>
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

export default ViewActions;
