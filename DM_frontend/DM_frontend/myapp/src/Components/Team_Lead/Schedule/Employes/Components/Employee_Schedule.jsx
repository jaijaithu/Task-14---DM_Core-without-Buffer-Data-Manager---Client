import React, { useState, useRef } from 'react'
import Team_lead_sidebar from '../../../Team_lead_sidebar';
import Team_lead_topbar from '../../../Team_lead_topbar';
import Breadcrumb from '../../Common/BreadCrumb';
import EmployeeDaysList from './EmployeeDayList';
import EmployeeScheduleList from './EmployeeScheduleList';


function Employee_Schedule() {
  const employeeScheduleRef = useRef();

  const today = new Date()
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' })
  const formattedDate = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`


  const handleAfterNewSchedule = () => {
    // Call the child method to refresh list
    if (employeeScheduleRef.current) {
      employeeScheduleRef.current.refreshScheduleList();
    }
  };

  return (
    <div className="flex">
      <div className="md:w-52 md:fixed h-screen bg-gray-800">
        <Team_lead_sidebar />
      </div>

      <div className="md:ml-52 w-full flex flex-col bg-black text-white" style={{ minHeight: '100vh' }}>
        <Team_lead_topbar />
        <Breadcrumb
        items={[
            { label: 'Dashboard', path: '/team_lead_dashboard' },
            { label: 'Employee Day Schedule', path: '/employee_schedule' }
          ]}
        />
        
        <div className="p-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="col-span-1">
            <EmployeeDaysList dayName={dayName} formattedDate={formattedDate} onScheduleAdded={handleAfterNewSchedule} />
            </div>
            <EmployeeScheduleList ref={employeeScheduleRef} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Employee_Schedule
