import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import GoToTop from "./utils/GoToTop";
import "./index.css";
import Login from './Components/Login_and_Register/Login';
import Business_Register from "./Components/Login_and_Register/Business_Register";
import AdminRoute from "./Routes/AdminRoute";
import Admin_dashboard from './Components/Admin/Admin_dashboard';
import DataManagerRoute from "./Routes/DataManagerRoute";
import Manager_dashboard from './Components/Data_Manger/Manager_dashboard';
import HeadRoute from "./Routes/HeadRoute";
import Head_dashboard from './Components/Digital_Marketing_Head/Head_dashboard';
import ExecutiveRoute from "./Routes/ExecutiveRoute";
import Executive_dashboard from './Components/Executive/Executive_dashboard';
import TeamLeadRoute from "./Routes/TeamLeadRoute";
import Team_lead_dashboard from './Components/Team_Lead/Team_lead_dashboard';
import TelecallerRoute from "./Routes/TelecallerRoute";
import Telecaller_dashboard from './Components/Telecaller/Telecaller_dashboard';
import Logout from './Components/Login_and_Register/Logout';

import Departments from './Components/Admin/Company/Departments';
import Designations from './Components/Admin/Company/Designations';
import Login_requests from './Components/Admin/Company/Login_requests';
import Employee_Register from './Components/Login_and_Register/Employee_Register';

import Head_Work from './Components/Digital_Marketing_Head/Head_work';
import Task_we_provide from './Components/Digital_Marketing_Head/Task_we_Provide';
import Edit_Task from './Components/Digital_Marketing_Head/Edit_task';
import Register_Client from './Components/Digital_Marketing_Head/Register_client';
import Work_Register from './Components/Digital_Marketing_Head/Work_register';
import Lead_Field from './Components/Digital_Marketing_Head/Lead_field';

import Ex_Schedule from './Components/Executive/Ex_schedule';
import Executive_ViewSchedule from './Components/Executive/Executive_viewschedule';
import Executive_Leave from './Components/Executive/Executive_leave';
import Executive_Actiontaken from './Components/Executive/Executive_action';
import Executive_Feedback from './Components/Executive/Executive_feedback';
import Executive_Complaints from './Components/Executive/Executive_complaints';

import Head_leave from './Components/Digital_Marketing_Head/Head_leave';
import Leave_request from './Components/Digital_Marketing_Head/Leave_request';
import Head_actiontaken from './Components/Digital_Marketing_Head/Head_actiontaken';
import Head_feedback from './Components/Digital_Marketing_Head/Head_feedback';
import Head_complaints from './Components/Digital_Marketing_Head/Head_complaints';
import Head_Myschedule from './Components/Digital_Marketing_Head/Head_myschedule';
import Head_Employees from './Components/Digital_Marketing_Head/Head_scheduleemployees';
import Head_ScheduleFilter from './Components/Digital_Marketing_Head/Head_schedule_filter';

import HeadEmployeeSection from './Components/Digital_Marketing_Head/EmployeeSection/HeadEmployeeSection';
import HeadViewEmployees from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewEmployees';
import HeadAllocateExecutive from './Components/Digital_Marketing_Head/EmployeeSection/HeadAllocateExecutive';
import HeadViewAllocatedList from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewAllocatedList';
import HeadEmployFeedback from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewFeedbacks';
import HeadEmployLeaves from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewEmployeeLeaves';
import HeadEmploySchedules from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewEmployeeSchedules';
import HeadEmployAction from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewEmployeeActions';
import HeadEmployComplaints from './Components/Digital_Marketing_Head/EmployeeSection/HeadViewEmployeeComplaints';

import Schedule from './Components/Team_Lead/Schedule/Schedule';
import EditSchedule from './Components/Team_Lead/Schedule/My_Schedules/My_day_list/EditSchedule';
import Employee_Schedule from './Components/Team_Lead/Schedule/Employes/Components/Employee_Schedule';
import TLLeave from './Components/Team_Lead/Leave/TLLeave';
import ActionTakenTL from './Components/Team_Lead/Action_Taken/ActionTakenTL';
import ActionEditPage from './Components/Team_Lead/Action_Taken/ActionEditPage';
import EditEmployeeSchedule from './Components/Team_Lead/Schedule/Employes/Components/EditEmployeeSchedule';
import TLFeedback from './Components/Team_Lead/Messages/Feedback/TLFeedback';
import ComplaintsTL from './Components/Team_Lead/Messages/Complaints/Complaints';

import HR_leave from './Components/Telecaller/HR_leave';
import HR_actiontaken from './Components/Telecaller/HR_actiontaken';
import HR_feedback from './Components/Telecaller/HR_feedback';
import HR_complaints from './Components/Telecaller/HR_complaints';

import TLEmployeeSection from './Components/Team_Lead/EmployeeSection/TLEmployeeSection';
import TLViewEmployees from './Components/Team_Lead/EmployeeSection/TLViewEmployees';
import TLEmployLeaves from './Components/Team_Lead/EmployeeSection/TLEmployLeaves';
import TLEmploySchedules from './Components/Team_Lead/EmployeeSection/TLEmployeeSchedules';
import TLEmployAction from './Components/Team_Lead/EmployeeSection/TLEmployAction';
import TLEmployFeedback from './Components/Team_Lead/EmployeeSection/TLEmployFeedback';
import TLEmployComplaints from './Components/Team_Lead/EmployeeSection/TLEmployComplaints';

import Work_allocate from './Components/Digital_Marketing_Head/Work_allocate';
import Detailed_allocated_work from './Components/Digital_Marketing_Head/Detailed_allocated_work';
import Assign_to_executive from './Components/Digital_Marketing_Head/Assign_to_executive';

import Head_WeeklyProgress from './Components/Digital_Marketing_Head/WorkSection/Head_WeeklyProgress';
import Head_MontlyProgress from './Components/Digital_Marketing_Head/WorkSection/Head_MontlyProgress';

import Executive_WorkSection from './Components/Executive/WorkSection/Executive_WorkSection';
import Executive_WeeklyProgress from './Components/Executive/WorkSection/Executive_WeeklyProgress';
import Executive_MonthlyProgress from './Components/Executive/WorkSection/Executive_MonthlyProgress';

import Team_Lead_ProgressSection from './Components/Team_Lead/ProgressSection/Team_Lead_ProgressSection';
import Team_lead_WeeklyProgress from './Components/Team_Lead/ProgressSection/Team_lead_WeeklyProgress';
import Team_lead_MonthlyProgress from './Components/Team_Lead/ProgressSection/Team_lead_MonthlyProgress';

import Team_Lead_WorkSection from './Components/Team_Lead/WorkSection/Team_Lead_WorkSection';
import Team_Lead_IndividualWork from './Components/Team_Lead/WorkSection/IndividalWork/Team_Lead_IndividualWork';
import Team_Lead_NewWork from './Components/Team_Lead/WorkSection/IndividalWork/Team_Lead_NewWork';
import Team_Lead_OngoingWork from './Components/Team_Lead/WorkSection/IndividalWork/Team_Lead_OngoingWork';
import Team_Lead_CompletedWork from './Components/Team_Lead/WorkSection/IndividalWork/Team_Lead_CompletedWork';
import AddDailyWork from './Components/Team_Lead/WorkSection/IndividalWork/AddDailyWork';
import ViewDailyWork from './Components/Team_Lead/WorkSection/IndividalWork/ViewDailyWork';
import AddDailyWork_Main from './Components/Team_Lead/WorkSection/IndividalWork/AddDailyWork_Main';
import AddLeads from './Components/Team_Lead/WorkSection/IndividalWork/AddLeads';
import Viewcompleteddailywork from './Components/Team_Lead/WorkSection/IndividalWork/viewcompleteddailywork';

import Team_Lead_WorkAllocate from './Components/Team_Lead/WorkSection/Team_Lead_WorkAllocate';
import Team_Lead_WorkProgress from './Components/Team_Lead/WorkSection/Team_Lead_WorkProgress';
import Team_Lead_PendingWorks from './Components/Team_Lead/WorkSection/Team_Lead_PendingWorks';
import Team_Lead_CompletedWorks from './Components/Team_Lead/WorkSection/Team_Lead_CompletedWorks';

import AdminEmployees from './Components/Admin/AdminEmployees/AdminEmployees';
import AdminViewEmployees from './Components/Admin/AdminEmployees/AdminViewEmployees';
import AdminEmpAllocatedlist from './Components/Admin/AdminEmployees/AdminEmpAllocatedlist';
import AdminEmployeeLeaves from './Components/Admin/AdminEmployees/AdminEmployeeLeaves';
import AdminEmployeeSchedules from './Components/Admin/AdminEmployees/AdminEmployeeSchedules';
import AdminEmployeeActions from './Components/Admin/AdminEmployees/AdminEmployeeActions';
import AdminEmployeeFeedbacks from './Components/Admin/AdminEmployees/AdminEmployeeFeedbacks';
import AdminEmployeeComplaints from './Components/Admin/AdminEmployees/AdminEmployeeComplaints';
import AdminResignedEmployees from './Components/Admin/AdminEmployees/AdminResignedEmployees';

import Executive_NewWork from './Components/Executive/WorkSection/Executive_NewWork';
import Executive_OngoingWorks from './Components/Executive/WorkSection/Executive_OngoingWorks';
import Executive_Add_DailyWork from './Components/Executive/WorkSection/Executive_Add_DailyWork';
import Executive_Add_Lead_DailyWork from './Components/Executive/WorkSection/Executive_Add_Lead_DailyWork';
import Executive_LeadDailyWork from './Components/Executive/WorkSection/Executive_LeadDailyWork'
import Executive_Lead_category from './Components/Executive/WorkSection/Executive_Lead_category';
import Executive_AddLead from './Components/Executive/WorkSection/Executive_AddLead';
import Executive_CompletedWorks from './Components/Executive/WorkSection/Executive_CompletedWorks';

import HeadLeads from './Components/Digital_Marketing_Head/LeadDataSection/HeadLeads';
import HeadLeadDataList from './Components/Digital_Marketing_Head/LeadDataSection/HeadLeadDataList';
import HeadLeadsTransfer from './Components/Digital_Marketing_Head/LeadDataSection/HeadLeadsTransfer';
import HeadTransferredLeads from './Components/Digital_Marketing_Head/LeadDataSection/HeadTransferredLeads';

import Manager_Data_Bank from './Components/Data_Manger/Dashboard/Manager_Data_Bank';
import Manager_Allocation_Leads from './Components/Data_Manger/Dashboard/Manager_Allocation_Leads'
import Manager_Follow_up from './Components/Data_Manger/Dashboard/Manager_Follow_up';
import Lead_Tracker from './Components/Data_Manger/Dashboard/Lead_Tracker';

import Manager_HR from './Components/Data_Manger/EmployeeSection/Manager_HR'
import Manager_Data_Executive from './Components/Data_Manger/EmployeeSection/Manager_Data_Executives'
import Add_followup_status from './Components/Data_Manger/Dashboard/Add_followup_status';
import Remove_Allocation from './Components/Data_Manger/Dashboard/Remove_Allocation';
 
import Lead_Trackers from './Components/Data_Manger/Dashboard/Lead_Trackers';

import HR_Dashboard from './Components/Telecaller/Dashboard/HR_Dashboard';
import HR_All_Leads from './Components/Telecaller/Dashboard/HR_All_Leads';
import HR_Followup_leads from './Components/Telecaller/Dashboard/HR_Followup_leads';
import Followup_Update from './Components/Telecaller/Dashboard/Followup_Update';
import HR_Waste_leads from './Components/Telecaller/Dashboard/HR_Waste_leads';
import Followup_Details from './Components/Telecaller/Dashboard/Followup_Details';
import HR_Closed_Leads from './Components/Telecaller/Dashboard/HR_Closed_Leads';
import Closed_Details from './Components/Telecaller/Dashboard/Closed_Details';
import HR_Leads_Report from './Components/Telecaller/Dashboard/HR_Leads_Report';
import LeadReport_Details from './Components/Telecaller/Dashboard/LeadReport_Details';

import HeadLeadsTracker from './Components/Digital_Marketing_Head/LeadDataSection/HeadLeadsTracker'
import TrackerDetails from './Components/Digital_Marketing_Head/LeadDataSection/TrackerDetails';
import HeadWasteLeads from './Components/Digital_Marketing_Head/LeadDataSection/HeadWasteLeads';
import WasteDetails from './Components/Digital_Marketing_Head/LeadDataSection/WasteDetails';
import HeadDataManager from './Components/Digital_Marketing_Head/LeadDataSection/HeadDataManager';
import DataMgrDetails from './Components/Digital_Marketing_Head/LeadDataSection/DataMgrDetails';
import Head_Repeated_Leads from './Components/Digital_Marketing_Head/LeadDataSection/Head_Repeated_Leads';
import RepeatedLeadDetails from './Components/Digital_Marketing_Head/LeadDataSection/RepeatedLeadDetails';
import HeadReport from './Components/Digital_Marketing_Head/LeadDataSection/HeadReport';

import Manager_Reports from './Components/Data_Manger/Dashboard/Manager_Reports';
import Manager_Notifications from './Components/Data_Manger/Dashboard/Manager_Notifications';
import Today_New_Lead from './Components/Data_Manger/Dashboard/Today_New_Lead';
import Today_Allocation from './Components/Data_Manger/Dashboard/Today_Allocation';
import FollowupLeads from './Components/Data_Manger/Dashboard/FollowupLeads';
import Manager_Employees from './Components/Data_Manger/Dashboard/Manager_Employees';
import HrLeadAllocationDetails from './Components/Data_Manger/Dashboard/HrLeadAllocationDetails';

import Manager_Clients from './Components/Data_Manger/Dashboard/Manager_Clients';
import Followup_Tracker from './Components/Data_Manger/Dashboard/Followup_Tracker';
import Platform_Management from './Components/Data_Manger/Dashboard/Platform_Management';
import Online_Platform from './Components/Data_Manger/Dashboard/Online_Platform';
import PlatformReport from './Components/Data_Manger/Dashboard/PlatformReport';
import Waste_Data_Management from './Components/Data_Manger/Dashboard/Waste_Data_Management';
import Wasted_Data_Check from './Components/Data_Manger/Dashboard/Wasted_Data_Check';
import Approved_Waste_Data from './Components/Data_Manger/Dashboard/Approved_Waste_Data';
import Manager_Repeat_Data from './Components/Data_Manger/RepeatData/Manager_Repeat_Data';


 
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
        <GoToTop />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/business_register" element={<Business_Register />} />
          <Route path="/employee_register" element={<Employee_Register />} />

          <Route element={<AdminRoute />}>
          <Route path="/admin_dashboard" element={<Admin_dashboard />} />
          <Route path="/department" element={<Departments />} />
          <Route path="/designation" element={<Designations />} />
          <Route path="/login_request" element={<Login_requests />} />
		  
		  <Route path="/Admin_Employees" element={<AdminEmployees />} />
		  <Route path="/admin_view_employees" element={<AdminViewEmployees />} />
	  	  <Route path="/admin_emp_allocatedlist" element={<AdminEmpAllocatedlist />} />
		  <Route path="/admin_employee_leave" element={<AdminEmployeeLeaves />} />
		  <Route path="/admin_employee_schedules" element={<AdminEmployeeSchedules />} />
		  <Route path="/admin_employee_actions" element={<AdminEmployeeActions />} />
		  <Route path="/admin_employee_feedbacks" element={<AdminEmployeeFeedbacks />} />
		  <Route path="/admin_employee_complaints" element={<AdminEmployeeComplaints />} />
		  <Route path="/admin_resigned_employees" element={<AdminResignedEmployees />} />
          </Route>

          <Route element={<DataManagerRoute />}>
          <Route path="/data_manager_dashboard"element={<Manager_dashboard />}/>
          {/* Dashboard Section */}
          <Route path="/data_manager_data_bank" element={<Manager_Data_Bank />}/>
          <Route path="/data_manager_allocation_leads" element={<Manager_Allocation_Leads />}/>
          <Route path="/lead_tracker/:id" element={<Lead_Tracker />}/>
          <Route path="/data_manager_follow_up" element={<Manager_Follow_up />}/>
          <Route path='/add_followup_status' element={<Add_followup_status/>}/>
          <Route path='/remove_allocation' element={<Remove_Allocation/>}/>

          {/* Employee Section */}
          <Route path='/data_manager_hr' element={<Manager_HR/>}/>
          <Route path='/data_manager_data_executive' element={<Manager_Data_Executive/>}/>

		  <Route path="/lead_trackers/:id" element={<Lead_Trackers />}/>
		  
		  <Route path='/data_manager_reports' element={<Manager_Reports/>}/>
          <Route path='/data_manager_notifications' element={<Manager_Notifications/>}/>
          <Route path='/today_new_lead' element={<Today_New_Lead/>}/>
          <Route path='/today_allocation' element={<Today_Allocation/>}/>
          <Route path='/today_followup_leads' element={<FollowupLeads/>}/>
          <Route path='/data_manager_employees' element={<Manager_Employees/>}/>
          <Route path='/hr_lead_allocation_details/:id' element={<HrLeadAllocationDetails/>}/>
		  
		  <Route path='/data_manager_clients' element={<Manager_Clients/>}/>
          <Route path='/followup_tracker/:id' element={<Followup_Tracker/>}/>
          <Route path='/data_manager_platform_management' element={<Platform_Management/>}/>
          <Route path='/social_media_platform/:id' element={<Online_Platform/>}/>
          <Route path='/platform_report' element={<PlatformReport/>}/>
          <Route path='/wasted_data_mgnt' element={<Waste_Data_Management/>}/>
          <Route path='/waste_data_check' element={<Wasted_Data_Check/>}/>
          <Route path='/approved_waste_data' element={<Approved_Waste_Data/>}/>
          <Route path='/manager_repeat_data' element={<Manager_Repeat_Data/>}/>


		  
		  </Route>

          <Route element={<HeadRoute />}>
          <Route path="/digital_marketing_head_dashboard" element={<Head_dashboard />}/>
		  <Route path="/head_work" element={<Head_Work />} />
          <Route path="/work_task" element={<Task_we_provide />} />
          <Route path="/edit_task/:taskId" element={<Edit_Task />} />
          <Route path="/register_client" element={<Register_Client />} />
          <Route path="/work_register" element={<Work_Register/>} />
          <Route path="/lead_field" element={<Lead_Field/>} /> 

          <Route path="/head_weekly_progress" element={<Head_WeeklyProgress />} />
          <Route path="/head_monthly_progress" element={<Head_MontlyProgress />} />
		  
		  <Route path="/head_leave" element={<Head_leave />}/>
		  <Route path="/leave_request" element={<Leave_request />}/>
          <Route path="/head_action" element={<Head_actiontaken />}/>
          <Route path="/head_feedback" element={<Head_feedback />}/>
          <Route path="/head_complaints" element={<Head_complaints />}/>
		  
		  <Route path="/head_myschedule" element={<Head_Myschedule/>} />
		  <Route path="/head_employees" element={<Head_Employees/>} />
		  <Route path="/head_schedule_filter" element={<Head_ScheduleFilter/>} />
		  
		  <Route path="/digital_marketing_head_dashboard" element={<Head_dashboard />}/>
          <Route path="/head_employee_section" element={<HeadEmployeeSection />}/>
          <Route path="/head_view_employees" element={<HeadViewEmployees />}/>
          <Route path="/head_allocate_employees" element={<HeadAllocateExecutive />}/>
          <Route path="/head_view_allocated_list" element={<HeadViewAllocatedList />}/>
          <Route path="/head_view_feedbacks" element={<HeadEmployFeedback />}/>
          <Route path="/head_employee_leaves" element={<HeadEmployLeaves />}/>
          <Route path="/head_employee_schedules" element={<HeadEmploySchedules />}/>
          <Route path="/head_employee_action" element={<HeadEmployAction />}/>
          <Route path="/head_employee_complaints" element={<HeadEmployComplaints />}/>
		  
		  <Route path='/head_leads_tracker' element={<HeadLeadsTracker/>}/>
          <Route path='/tracker_details/:id' element={<TrackerDetails/>}/>
          <Route path='/head_waste_leads' element={<HeadWasteLeads/>}/>
          <Route path='/waste_details/:id' element={<WasteDetails/>}/>
          <Route path='/data_manager' element={<HeadDataManager/>}/>
          <Route path='/details_dm/:id' element={<DataMgrDetails/>}/>
          <Route path='/head_repeated_leads' element={<Head_Repeated_Leads/>}/>
          <Route path='/repeated_lead_details/:id' element={<RepeatedLeadDetails/>}/>
          <Route path='/reports' element={<HeadReport/>}/>
		  
		  <Route path='/head_leads' element={<HeadLeads/>}/>
          <Route path='/head_lead_data_list' element={<HeadLeadDataList/>}/>
          <Route path='/head_leads_transfer' element={<HeadLeadsTransfer/>}/>
          <Route path='/head_transferred_leads' element={<HeadTransferredLeads/>}/>
          </Route>

          <Route element={<ExecutiveRoute />}>
          <Route path="/executive_dashboard" element={<Executive_dashboard />}/>
		  <Route path="/ex_schedule" element={<Ex_Schedule />} />
          <Route path="/executive_view_schedule" element={<Executive_ViewSchedule />}/>
          <Route path="/executive_leave" element={<Executive_Leave />} />
          <Route path="/executive_actiontaken" element={<Executive_Actiontaken />} />
		  <Route path="/executive_feedback" element={<Executive_Feedback />} />
		  <Route path="/executive_complaints" element={<Executive_Complaints />} />
          <Route path="/executive_worksection" element={<Executive_WorkSection />} />
          <Route path="/executive_weekly_progress" element={<Executive_WeeklyProgress />} />
          <Route path="/executive_monthly_progress" element={<Executive_MonthlyProgress />} />
		  
		  <Route path="/executive_worksection" element={<Executive_WorkSection />} />
          <Route path='/executive_new_work' element={<Executive_NewWork/>}/>
          <Route path='/executive_ongoing_work' element={<Executive_OngoingWorks/>}/>
          <Route path='/executive_add_dailywork' element={<Executive_Add_DailyWork/>}/>
          <Route path='/executive_add_lead_dailywork' element={<Executive_Add_Lead_DailyWork/>}/>
          <Route path='/executive_lead_daily_work' element={<Executive_LeadDailyWork/>}/>
          <Route path='/executive_lead_category' element={<Executive_Lead_category/>}/>
          <Route path='/executive_add_lead' element={<Executive_AddLead/>}/>
          <Route path='/executive_completed_work' element={<Executive_CompletedWorks/>}/>

          </Route>

          <Route element={<TeamLeadRoute />}>
          <Route path="/team_lead_dashboard" element={<Team_lead_dashboard />}/>
          <Route path="/teamlead_progresssection" element={<Team_Lead_ProgressSection />} />
          <Route path="/teamlead_weekly_progress" element={<Team_lead_WeeklyProgress />} />
          <Route path="/teamlead_monthly_progress" element={<Team_lead_MonthlyProgress />} />
		  
		  <Route path='/team_lead_worksection' element={<Team_Lead_WorkSection />} />
		  <Route path='/tlindividual_work' element={<Team_Lead_IndividualWork />} />
		  <Route path='/tlnew_work' element={<Team_Lead_NewWork />} />
		  <Route path='/tlongoing_work' element={<Team_Lead_OngoingWork />} />
		  <Route path='/tlcompleted_work' element={<Team_Lead_CompletedWork />} />
		  <Route path='/tladddailywork' element={<AddDailyWork />} />
		  <Route path='/tlviewdailywork' element={<ViewDailyWork />} />
		  <Route path='/tladddailywork_main' element={<AddDailyWork_Main />} />
		  <Route path='/tladd_leads' element={<AddLeads />} />
		  <Route path='/tlcomlptviewdailywork' element={<Viewcompleteddailywork />} />
          </Route>

          <Route element={<TelecallerRoute />}>
          <Route path="/telecaller_dashboard" element={<Telecaller_dashboard />}/>
		  <Route path="/hr_leave" element={<HR_leave />}/>
          <Route path="/hr_action" element={<HR_actiontaken />}/>
          <Route path="/hr_feedback" element={<HR_feedback />}/>
          <Route path="/hr_complaints" element={<HR_complaints />}/>
		  
		  <Route path='/hr_dashboard' element={<HR_Dashboard/>}/>
          <Route path='/hr_all_leads' element={<HR_All_Leads/>}/>
          <Route path='/hr_followup_leads' element={<HR_Followup_leads/>}/>
          <Route path='/followup_update/:id' element={<Followup_Update/>}/>
          <Route path='/hr_waste_leads' element={<HR_Waste_leads/>}/>
          <Route path='/followup_details/:id' element={<Followup_Details/>}/>
          <Route path='/hr_closed_leads' element={<HR_Closed_Leads/>}/>
          <Route path='/closed_details/:id' element={<Closed_Details/>}/>
          <Route path='/hr_leads_report' element={<HR_Leads_Report/>}/>
          <Route path='/lead_report_details/:id' element={<LeadReport_Details/>}/>
		  
          </Route>
		  
		  <Route element={<Schedule />}>
          <Route path="/schedule" element={<Schedule />}/>
          </Route>
          <Route element={<EditSchedule/>}>
          <Route path="/edit-schedule/:id" element={<EditSchedule />}/>
          </Route>
          <Route element={<Employee_Schedule />}>
          <Route path="/employee_schedule" element={<Employee_Schedule />}/>
          </Route>
          <Route element={<EditEmployeeSchedule />}>
          <Route path="/edit-employee-schedule/:id" element={<EditEmployeeSchedule/>}/>
          </Route>
          <Route element={<TLLeave />}>
          <Route path="/tl_leave" element={<TLLeave />}/>
          </Route>
          <Route element={<ActionTakenTL />}>
          <Route path="/tl_action_taken" element={<ActionTakenTL />}/>
          </Route>
          <Route element={<ActionEditPage />}>
          <Route path="/tl_action_taken_editPage/:id/:userId" element={<ActionEditPage />}/>
          </Route>
          <Route element={<TLFeedback />}>
          <Route path="/feedbacktl" element={<TLFeedback />}/>
          </Route>
          <Route element={<ComplaintsTL />}>
          <Route path="/complaintstl" element={<ComplaintsTL/>}/>
          </Route>
		  <Route element={<TLEmployeeSection />}>
          <Route path="/tl_employees" element={<TLEmployeeSection />}/>
          </Route>
          <Route element={<TLViewEmployees />}>
          <Route path="/tl_view_employees" element={<TLViewEmployees />}/>
          </Route>
          <Route element={<TLEmployLeaves />}>
          <Route path="/tl_employee_leaves" element={<TLEmployLeaves />}/>
          </Route>
          <Route element={<TLEmploySchedules />}>
          <Route path="/tl_employee_schedules" element={<TLEmploySchedules/>}/>
          </Route>
          <Route element={<TLEmployAction />}>
          <Route path="/tl_employee_action" element={<TLEmployAction />}/>
          </Route>
          <Route element={<TLEmployFeedback />}>
          <Route path="/tl_employee_feedback" element={<TLEmployFeedback />}/>
          </Route>
          <Route element={<TLEmployComplaints />}>
          <Route path="/tl_employee_complaints" element={<TLEmployComplaints />}/>
          </Route>
		     	
		  <Route path="/work_allocate" element={<Work_allocate/>} />
		  <Route path="/detailed_allocated_work/:teamLeadId" element={<Detailed_allocated_work />}/>
		  <Route path="/assign_to_executive" element={<Assign_to_executive />}/>
		  
		  <Route path='/tlwork_allocate' element={<Team_Lead_WorkAllocate />} />
		  <Route path='/tlwork_progress' element={<Team_Lead_WorkProgress />} />
		  <Route path='/tlpending_work' element={<Team_Lead_PendingWorks />} />
		  <Route path='/tlcompleted_works' element={<Team_Lead_CompletedWorks />} />

		  

		  
          
        </Routes>
		
		
		
		
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>
    </>
  )
}

export default App
