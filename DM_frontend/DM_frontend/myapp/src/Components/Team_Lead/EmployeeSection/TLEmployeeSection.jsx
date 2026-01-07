import React from 'react';
import { Link } from 'react-router-dom';
import Team_lead_sidebar from '../Team_lead_sidebar';
import Team_lead_topbar from '../Team_lead_topbar';
import Breadcrumb from '../Schedule/Common/BreadCrumb';

function TLEmployeeSection() {
  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>

      {/* Main content */}
      <div className="md:ml-52 w-full flex flex-col bg-black text-white min-h-screen">
        <Team_lead_topbar />

        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/team_lead_dashboard' },
            { label: 'Employees', path: '/tl_employees' }
          ]}
        />

        {/* Page Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            {/* View Employees */}
            <Link to="/tl_view_employees" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">View Employees</h4>
                    <p className="text-sm text-gray-400">
                      To view all employees in different departments / designations
                    </p>
                  </div>
                  <div className="text-green-500 text-3xl">
                    <span className="mdi mdi-account-multiple"></span>
                  </div>
                </div>
              </div>
            </Link>

            {/* Leaves */}
            <Link to="/tl_employee_leaves" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Leaves</h4>
                    <p className="text-sm text-gray-400">
                      The list of all employees leave details
                    </p>
                  </div>
                  <div className="text-red-500 text-3xl">
                    <span className="mdi mdi-calendar-remove"></span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/tl_employee_schedules" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Schedules</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees schedules
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-calendar-text icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/tl_employee_action" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Action taken</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees actions taken
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-gesture-double-tap icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>


            <Link to="/tl_employee_feedback" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Feedback</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees Feedbacks
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-message-text-outline icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>


            <Link to="/tl_employee_complaints" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Complaints</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees complaints
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-account-alert icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>


            <Link to="/tl_work_progress" className="hover:opacity-90">
              <div className="bg-gray-800 rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Works</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees works
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-briefcase-check icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>

          </div>
        </div>
      </div>
    </div>
  );
}

export default TLEmployeeSection;
