import React, { useState } from 'react';
import Team_lead_sidebar from '../../Team_lead_sidebar';
import Team_lead_topbar from '../../Team_lead_topbar';
import Breadcrumb from '../../Schedule/Common/BreadCrumb';
import TLAddFeedback from './TLAddFeedback';
import TLViewFeedback from './TLViewFeedback';

function TLFeedback() {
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
            { label: 'Feedback', path: '/feedbacktl' }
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
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Feedback View</h3>
                  <p className="text-green-500 ml-2 mb-0 font-medium">+11%</p>
                </div>
                <p className="text-sm text-gray-300 mt-4 mb-4">Review feedback added</p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>

              <div
                className="cursor-pointer p-4 rounded-xl bg-gray-800 relative"
                onClick={() => setActiveSection('add')}
              >
                <div className="flex items-center gap-x-2">
                  <h3 className="text-lg font-semibold">Add Feedback</h3>
                  <p className="text-green-500 ml-2 mb-0 font-medium">+3.5%</p>
                </div>
                <p className="text-sm text-gray-300 mt-4 mb-4">Provide constructive feedback and suggestions</p>
                <span className="mdi mdi-arrow-top-right icon-item absolute top-2 right-2 text-green-500 text-2xl"></span>
              </div>
            </div>

            {/* Right Column - Dynamic Component Rendering */}
            <div className="w-full xl:w-3/4 space-y-4">
              {activeSection === 'view' && <TLViewFeedback />}
              {activeSection === 'add' && <TLAddFeedback />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TLFeedback;
