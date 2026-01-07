import React from 'react';
import { Link } from 'react-router-dom';
import Admin_sidebar from "../Admin_sidebar";
import Admin_topbar from "../Admin_topbar";
// import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';


function AdminEmployees() {
  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Admin_sidebar />
      </div>

      <div className="md:ml-52 w-full flex flex-col bg-black text-white min-h-screen">
        <Admin_topbar />

        {/* <Breadcrumb
        items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Employees', path: '/head_employee_section' }
          ]}
        /> */}

        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            <Link to="/admin_view_employees" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className=" rounded-lg shadow p-6 min-h-[150px]">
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

            <Link to="/admin_emp_allocatedlist" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Allocated List</h4>
                    <p className="text-sm text-gray-400">
                    The list of employees who have allocated
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-account-multiple-plus icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/admin_employee_leave" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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

            <Link to="/admin_employee_schedules" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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

            <Link to="/admin_employee_actions" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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


            <Link to="/admin_employee_feedbacks" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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


            <Link to="/admin_employee_complaints" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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


            <Link to="" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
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

            <Link to="/admin_resigned_employees" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Resigned</h4>
                    <p className="text-sm text-gray-400">
                    The list of all employees who have resigned
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-account-multiple-minus icon-item"></span>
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

export default AdminEmployees;
