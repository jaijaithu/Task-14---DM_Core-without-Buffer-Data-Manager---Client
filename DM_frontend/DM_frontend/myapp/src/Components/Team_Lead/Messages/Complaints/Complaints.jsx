import React, { useState } from 'react';
import Team_lead_sidebar from '../../Team_lead_sidebar';
import Team_lead_topbar from '../../Team_lead_topbar';
import Breadcrumb from '../../Schedule/Common/BreadCrumb';
import TLViewComplaints from './TLViewComplaints';
import TLComplaintsAction from './TLComplaintsAction';

function ComplaintsTL() {
  const [activeSection, setActiveSection] = useState('view');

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
            { label: 'Complaints', path: '/complaintstl' }
          ]}
        />

        {/* Page Content */}
        <div className="p-4">
          <div className="flex flex-col xl:flex-row ml-10 mr-5 gap-10">
            {/* Left Column - Menu Cards */}
            <div className="flex flex-col gap-6 w-full xl:w-1/4">
              <div
                className="cursor-pointer p-4 rounded-xl bg-gray-800 relative"
                onClick={() => setActiveSection('view')}
              >
                <h3 className="text-lg font-semibold">View Complaints</h3>
                <p className="text-sm text-gray-300 mt-4 mb-4">
                  Review complaints from your team members
                </p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>

              <div
                className="cursor-pointer p-4 rounded-xl bg-gray-800 relative"
                onClick={() => setActiveSection('action')}
              >
                <h3 className="text-lg font-semibold">Complaints Action</h3>
                <p className="text-sm text-gray-300 mt-4 mb-4">
                  Take necessary actions on complaints raised by your team member
                </p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>
            </div>

            {/* Right Column - Dynamic Component Rendering */}
            <div className="w-full xl:w-3/4 space-y-4">
              {activeSection === 'view' && <TLViewComplaints />}
              {activeSection === 'action' && <TLComplaintsAction />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplaintsTL;
