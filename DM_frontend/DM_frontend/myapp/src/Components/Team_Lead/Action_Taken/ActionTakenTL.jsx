import React, { useState } from 'react';
import Team_lead_sidebar from '../Team_lead_sidebar';
import Team_lead_topbar from '../Team_lead_topbar';
import Breadcrumb from '../Schedule/Common/BreadCrumb';
import TakeAction from './TakeAction';
import ViewActions from './ListActions';
import ActionReceived from './ActionReceived';

function ActionTakenTL() {
  const [activeSection, setActiveSection] = useState('apply');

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
            { label: 'Action Taken', path: '/tl_action_taken' }
          ]}
        />

        {/* Page Content */}
        <div className="p-4">
          <div className="flex flex-col xl:flex-row ml-10 mr-5 gap-10">
            {/* Left Column - Menu Cards */}
            <div className="flex flex-col gap-6 w-full xl:w-1/4">
              <div 
                className={`cursor-pointer p-4 rounded-xl bg-gray-800 relative`}
                onClick={() => setActiveSection('apply')}
              >
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Take Action</h3>
                  <p className="text-green-500 ml-2 mb-0 font-medium">+5%</p>
                </div>
                <p className="text-sm text-gray-300 mt-4 mb-4">Address team issues promptly</p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>

              <div 
                className={`cursor-pointer p-4 rounded-xl bg-gray-800 relative`}
                onClick={() => setActiveSection('myleave')}
              >
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Actions Taken</h3>
                  <p className="text-green-500 ml-2 mb-0 font-medium">+8.3%</p>
                </div>
                <p className="text-sm text-gray-300 mt-4 mb-4">Actions taken against your team</p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>

              <div 
                className={`cursor-pointer p-4 rounded-xl bg-gray-800 relative`}
                onClick={() => setActiveSection('management')}
              >
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Actions Received</h3>
                  <p className="text-red-500 ml-2 mb-0 font-medium">-1.2%</p>
                </div>
                <p className="text-sm text-gray-300 mt-4 mb-4">View actions against you</p>
                <span className="mdi mdi-arrow-bottom-left icon-item absolute top-2 right-2 text-red-500 text-2xl"></span>
              </div>
            </div>

            {/* Right Column - Dynamic Component Rendering */}
            <div className="w-full xl:w-3/4 space-y-4">
              {activeSection === 'apply' && <TakeAction />}
              {activeSection === 'myleave' && <ViewActions />}
              {activeSection === 'management' && <ActionReceived />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ActionTakenTL;
