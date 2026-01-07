import React from 'react';
import { Link } from 'react-router-dom';
import Head_sidebar from '../Head_sidebar';
import Head_topbar from '../Head_topbar';
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb';


function HeadEmployeeSection() {
  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Head_sidebar />
      </div>

      <div className="md:ml-52 w-full flex flex-col bg-black text-white min-h-screen">
        <Head_topbar />

        <Breadcrumb
        items={[
            { label: 'Dashboard', path: '/digital_marketing_head_dashboard' },
            { label: 'Employees', path: '/head_employee_section' }
          ]}
        />

        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            <Link to="/head_view_employees" className="hover:opacity-90">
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

            <Link to="/head_allocate_employees" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Allocate</h4>
                    <p className="text-sm text-gray-400">
                    Allocate employees to team lead for work split
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-account-network icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/head_view_allocated_list" className="hover:opacity-90">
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

            <Link to="" className="hover:opacity-90">
              <div style={{ backgroundColor: "#191c24" }} className="rounded-lg shadow p-6 min-h-[150px]">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Perfomance</h4>
                    <p className="text-sm text-gray-400">
                    To check the work perfomance of employees
                    </p>
                  </div>
                  <div className="text-yellow-500 text-3xl">
                    <span className="mdi mdi-chart-areaspline icon-item"></span>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/head_employee_leaves" className="hover:opacity-90">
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

            <Link to="/head_employee_schedules" className="hover:opacity-90">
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

            <Link to="/head_employee_action" className="hover:opacity-90">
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


            <Link to="/head_view_feedbacks" className="hover:opacity-90">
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


            <Link to="/head_employee_complaints" className="hover:opacity-90">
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

            <Link to="" className="hover:opacity-90">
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

export default HeadEmployeeSection;
