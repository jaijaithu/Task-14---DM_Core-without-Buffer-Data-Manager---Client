from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.
class LogRegister_Details(AbstractUser):
    ROLE_CHOICES = [
        ('Admin', 'Admin'),
        ('Digital_Marketing_Head', 'Digital_Marketing_Head'),
        ('Team_Lead', 'Team_Lead'),
        ('Executive', 'Executive'),
        ('Data_Manager', 'Data_Manager'),
        ('Telecaller', 'Telecaller')
    ]
    
    log_username = models.CharField(max_length=25, unique=True)
    log_email = models.EmailField(unique=True, null=True, blank=True)
    log_password = models.CharField(max_length=255)  # Store hashed passwords
    log_date = models.DateField(auto_now_add=True)
    log_time = models.TimeField(auto_now_add=True)
    position = models.CharField(max_length=50, choices=ROLE_CHOICES, null=True, blank=True)
    is_staff = models.BooleanField(default=False)
    active_status = models.BooleanField(default=True)  

class DistributorRegister_Details(models.Model):
    logdis = models.ForeignKey(LogRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    dis_name = models.CharField(max_length=255, null=True, blank=True)
    dis_contact_no = models.CharField(max_length=20, null=True, blank=True, unique=True)
    dis_email = models.EmailField(unique=True, null=True, blank=True)
    dis_agencies = models.TextField(null=True, blank=True)
    dis_profile = models.FileField(upload_to='distributors/profiles/', null=True, blank=True)
    dis_file = models.FileField(upload_to='distributors/files/', null=True, blank=True)
    dis_address1 = models.CharField(max_length=255, null=True, blank=True)
    dis_address2 = models.CharField(max_length=255, null=True, blank=True)
    dis_address3 = models.CharField(max_length=255, null=True, blank=True)
    dis_pin = models.CharField(max_length=10, null=True, blank=True)
    dis_location = models.CharField(max_length=255, null=True, blank=True)
    dis_district = models.CharField(max_length=255, null=True, blank=True)
    dis_state = models.CharField(max_length=255, null=True, blank=True)
    dis_active_status = models.BooleanField(default=True)
    dis_reg_date = models.DateField(auto_now_add=True)

class BusinessRegister_Details(models.Model):
    log = models.ForeignKey(LogRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    distributor = models.ForeignKey(DistributorRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    owner_fname = models.CharField(max_length=255, null=True, blank=True)
    owner_lname = models.CharField(max_length=255, null=True, blank=True)
    company_name = models.CharField(max_length=255, null=True, blank=True)
    contact_no = models.CharField(max_length=20, null=True, blank=True, unique=True)
    company_email = models.EmailField(unique=True, null=True, blank=True)
    company_image = models.FileField(upload_to='business/images/', null=True, blank=True)
    company_website = models.CharField(max_length=255, null=True, blank=True)
    company_address1 = models.CharField(max_length=255, null=True, blank=True)
    company_address2 = models.CharField(max_length=255, null=True, blank=True)
    company_address3 = models.CharField(max_length=255, null=True, blank=True)
    company_pin = models.CharField(max_length=10, null=True, blank=True)
    company_location = models.CharField(max_length=255, null=True, blank=True)
    company_district = models.CharField(max_length=255, null=True, blank=True)
    company_state = models.CharField(max_length=255, null=True, blank=True)
    company_active_status = models.BooleanField(default=True)
    reg_date = models.DateField(auto_now_add=True)
    company_identify_Id = models.CharField(max_length=50, unique=True)
    
    def __str__(self):
        return self.company_name
    
    
class DepartmentRegister_Details(models.Model):
    brd_id = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    dept_name = models.CharField(max_length=255, null=True, blank=True)
    dept_status = (
        ('Active','Active'),
        ('Inactive','Inactive'),
    )
    dept_active_status = models.CharField(max_length=100,null=True,choices=dept_status,default='Active')
    dept_content = models.TextField(null=True, blank=True)
    dept_reg_date = models.DateField(auto_now_add=True, null=True)

class DesignationRegister_Details(models.Model):
    desig_brd_id = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    dept_id = models.ForeignKey(DepartmentRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    ROLE_CHOICES = [
        ('Digital_Marketing_Head', 'Digital_Marketing_Head'),
        ('Team_Lead', 'Team_Lead'),
        ('Executive', 'Executive'),
        ('Data_Manager', 'Data_Manager'),
        ('Telecaller', 'Telecaller')
    ]
    dashboard_id = models.CharField(max_length=50, choices=ROLE_CHOICES,null=True, blank=True)
    desig_name = models.CharField(max_length=255, null=True, blank=True)
    desig_content = models.TextField(null=True, blank=True)
    desg_status = (
        ('Active','Active'),
        ('Inactive','Inactive'),
    )
    desig_active_status = models.CharField(max_length=100,null=True,choices=desg_status,default='Active')
    desig_reg_date = models.DateField(auto_now_add=True, null=True)

class EmployeeRegister_Details(models.Model):
    logreg_id = models.ForeignKey(LogRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    emp_comp_id = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    emp_department_id = models.ForeignKey(DepartmentRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    emp_designation_id = models.ForeignKey(DesignationRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    emp_name = models.CharField(max_length=255, null=True, blank=True)
    emp_regId = models.CharField(max_length=50, unique=True, null=True, blank=True)
    emp_contact_no = models.CharField(max_length=20, null=True, blank=True, unique=True)
    emp_email = models.EmailField(null=True, blank=True, unique=True)
    emp_profile = models.ImageField(upload_to='employee_profiles/', null=True, blank=True)
    emp_file = models.FileField(upload_to='employee_documents/', null=True, blank=True)
    emp_address1 = models.CharField(max_length=255, null=True, blank=True)
    emp_address2 = models.CharField(max_length=255, null=True, blank=True)
    emp_address3 = models.CharField(max_length=255, null=True, blank=True)
    emp_pin = models.CharField(max_length=10, null=True, blank=True)
    emp_location = models.CharField(max_length=255, null=True, blank=True)
    emp_district = models.CharField(max_length=255, null=True, blank=True)
    emp_state = models.CharField(max_length=255, null=True, blank=True)
    emp_status = (
        ('Approved','Approved'),
        ('Pending','Pending'),
    )
    emp_active_status = (
        ('Active','Active'),
        ('Inactive','Inactive'),
    )
    emp_active_status = models.CharField(max_length=100,null=True,choices=emp_active_status)
    emp_verify_status = models.CharField(max_length=100,null=True,choices=emp_status)
    emp_reg_date = models.DateField(auto_now_add=True, null=True)
    
class Work_Task(models.Model):
    comp_taskid = models.ForeignKey( BusinessRegister_Details,on_delete=models.CASCADE, null=True, blank=True)
    task_name = models.CharField(max_length=255,null=True, blank=True)
    task_discription = models.TextField(null=True, blank=True)
    task_add_time = models.DateTimeField(auto_now_add=True)
    task_status = models.IntegerField(choices=[(0, 'Pending'), (1, 'In Progress'), (2, 'Completed')], default=0)
    task_add_date = models.DateField(auto_now_add=True)

class ClientRegister(models.Model):
    compId = models.ForeignKey( BusinessRegister_Details,on_delete=models.CASCADE, null=True, blank=True)
    client_name = models.CharField(max_length=255)
    client_email_primary = models.EmailField(blank=True, null=True)
    client_email_alter = models.EmailField(blank=True, null=True)
    client_phone = models.CharField(max_length=20)
    client_phone_alter = models.CharField(max_length=20, blank=True, null=True)
    client_address1 = models.CharField(max_length=255, blank=True, null=True)
    client_address2 = models.CharField(max_length=255, blank=True, null=True)
    client_address3 = models.CharField(max_length=255, blank=True, null=True)
    client_place = models.CharField(max_length=100, blank=True, null=True)
    client_district = models.CharField(max_length=100, blank=True, null=True)
    client_state = models.CharField(max_length=100, blank=True, null=True)
    client_profile = models.ImageField(upload_to='clients/profiles/', blank=True, null=True)
    client_bussiness_name = models.CharField(max_length=255)
    client_bussiness_email_primary = models.EmailField(blank=True, null=True)
    client_bussiness_email_alter = models.EmailField(blank=True, null=True)
    client_bussiness_phone = models.CharField(max_length=20)
    client_bussiness_phone_alter = models.CharField(max_length=20, blank=True, null=True)
    client_bussiness_website = models.URLField(blank=True, null=True)
    client_bussiness_address1 = models.CharField(max_length=255, blank=True, null=True)
    client_bussiness_address2 = models.CharField(max_length=255, blank=True, null=True)
    client_bussiness_address3 = models.CharField(max_length=255, blank=True, null=True)
    client_bussiness_place = models.CharField(max_length=100, blank=True, null=True)
    client_bussiness_district = models.CharField(max_length=100, blank=True, null=True)
    client_bussiness_state = models.CharField(max_length=100, blank=True, null=True)
    client_bussiness_file = models.FileField(upload_to='clients/business_files/', blank=True, null=True)
    bussiness_logo = models.ImageField(upload_to='clients/logos/', blank=True, null=True)
    more_discription = models.TextField(blank=True, null=True)
    client_add_time = models.DateTimeField(auto_now_add=True)
    client_status = models.BooleanField(default=True)
    work_reg_status = models.BooleanField(default=True)
    client_reg_date = models.DateTimeField(auto_now_add=True)
    

    def __str__(self):
        return self.client_name
    

class WorkRegister(models.Model):
    wcompId = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    clientId = models.ForeignKey(ClientRegister, on_delete=models.CASCADE,null=True, blank=True)
    allocated_emp = models.ManyToManyField(EmployeeRegister_Details, blank=True)
    tasks = models.CharField(max_length=255, blank=True, null=True)
    work_discription = models.TextField(blank=True, null=True)
    work_file = models.FileField(upload_to='work_files/', blank=True, null=True)
    work_create_time = models.DateTimeField(auto_now_add=True)
    work_create_date = models.DateField(blank=True, null=True)
    work_end_date = models.DateField(blank=True, null=True)
    work_progress = models.IntegerField(default=0)  # 0–100 %
    ALLOCATE_STATUS_CHOICES = (
        (0, 'Not Allocated'),
        (1, 'Allocated'),
    )
    WORK_STATUS_CHOICES = (
        (0, 'Pending'),
        (1, 'In Progress'),
        (2, 'Completed'),
    )
    work_allocate_status = models.IntegerField(choices=ALLOCATE_STATUS_CHOICES, default=0)
    work_status = models.IntegerField(choices=WORK_STATUS_CHOICES, default=0)


class ClientTask_Register(models.Model):
    cTcompId = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    client_Id = models.ForeignKey(ClientRegister, on_delete=models.CASCADE,  null=True, blank=True)
    work_Id = models.ForeignKey(WorkRegister, on_delete=models.CASCADE, null=True, blank=True)
    task_name = models.CharField(max_length=255, null=True, blank=True)
    task_discription = models.TextField( null=True, blank=True)
    task_file = models.FileField(upload_to='client_task_files/', blank=True, null=True)
    task_allocate_status = models.IntegerField(default=0, help_text='0: Not Allocated, 1: Allocated')
    task_total_progress = models.IntegerField(default=0, help_text='Percentage progress (0-100)')
    task_status = models.IntegerField(default=0, help_text='0: Pending, 1: In Progress, 2: Completed')
    task_create_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.task_name} - {self.client_Id}"
    
class LeadCategory_Register(models.Model):
    cTaskId = models.ForeignKey(ClientTask_Register, on_delete=models.CASCADE,  null=True, blank=True)
    lc_assign_date = models.DateField(auto_now_add=True)
    lead_collection_for = models.CharField(max_length=255, null=True, blank=True)
    lc_discription = models.TextField( null=True, blank=True)
    lc_target = models.PositiveIntegerField()
    lc_target_achived = models.PositiveIntegerField(default=0)
    lc_file = models.FileField(upload_to='lead_files/', blank=True, null=True)
    lc_progress = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.lead_collection_for} ({self.cTaskId})"

class LeadField_Register(models.Model):
    field_clientId = models.ForeignKey(ClientRegister, on_delete=models.CASCADE, null=True, blank=True)
    field_work_regId = models.ForeignKey(WorkRegister, on_delete=models.CASCADE, null=True, blank=True)
    field_lead_category = models.ForeignKey(LeadCategory_Register, on_delete=models.CASCADE, null=True, blank=True)
    field_name = models.CharField(max_length=255, null=True, blank=True)
    field_discription = models.TextField(null=True, blank=True)
    field_add_time = models.DateTimeField(auto_now_add=True)
    FIELD_STATUS_CHOICES = [
        (0, 'Inactive'),
        (1, 'Active'),
    ]
    field_status = models.IntegerField(choices=FIELD_STATUS_CHOICES, default=1)
    field_add_date = models.DateField(auto_now_add=True)

class EmployeeSchedule(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    employee = models.ForeignKey('EmployeeRegister_Details', on_delete=models.CASCADE, null=True, blank=True)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    schedule_head = models.CharField(max_length=255, null=True, blank=True)
    todo_content = models.TextField(null=True, blank=True)
    log_time = models.TimeField(auto_now_add=True, null=True, blank=True)
    schedule_date = models.DateField(null=True, blank=True)
    schedule_status = models.CharField(max_length=20,choices=STATUS_CHOICES,default='pending')

    def __str__(self):
        return f"{self.emp} - {self.schedule_head or 'Schedule'} ({self.schedule_status})"
    
class Feedback(models.Model):
    employee = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)  # Receiver of feedback
    from_id = models.IntegerField(default=0)  # ID of the person giving feedback
    from_name = models.CharField(max_length=255, null=True, blank=True)  # Name of the sender
    feedback_content = models.TextField(null=True, blank=True)  # Feedback content
    feedback_date = models.DateField(auto_now=True, null=True, blank=True)  # Feedback date

    def __str__(self):
        return f"Feedback by {self.from_name or 'Unknown'} to {self.employee}"
    
class Complaint(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('resolved', 'Resolved'),
        ('rejected', 'Rejected'),
    )

    employee = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True) # Employee who submitted the complaint
    compaint_head = models.CharField(max_length=255, null=True, blank=True) # Title or subject of the complaint
    compaint_content = models.TextField(null=True, blank=True)  # Detailed complaint content
    complaint_date = models.DateField(auto_now_add=True, null=True)
    action = models.TextField(null=True, blank=True) # Action taken on complaint (if any)
    action_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending') # Current status of the complaint

    def str(self):
        return f"Complaint by {self.employee} - {self.get_status_display()}"
    
class ActionTaken(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )
    
    employee = models.ForeignKey(EmployeeRegister_Details,on_delete=models.CASCADE,null=True,blank=True)
    from_id = models.IntegerField(default=0) # ID of the person who took the action
    from_name = models.CharField(max_length=255,null=True,blank=True) # Name of the person who took the action
    act_reason = models.TextField(null=True,blank=True) # Reason for the action
    act_head = models.CharField(max_length=255,null=True,blank=True) # Short title/headline of the action
    act_content = models.TextField(null=True,blank=True) # Detailed description of the action
    action_date = models.DateField(null=True,blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return f"Action on {self.employee} - {self.title or 'No Title'}"
    
class EmployeeLeave(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'), 
        ('approved', 'Approved'), 
        ('rejected', 'Rejected'),
    )
    
    employee = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    leave_type = models.CharField(max_length=255, null=True, blank=True)
    reason = models.TextField(null=True, blank=True)
    number_of_days = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    applied_date = models.DateField(auto_now_add=True, null=True)
    status_changed_date = models.DateField(null=True, blank=True)
    request_file = models.FileField(upload_to='leave/files/', null=True, blank=True)

    def __str__(self):
        return f"Leave Request by {self.employee} ({self.start_date} to {self.end_date})"

class WorkAssign(models.Model):
    company = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    client = models.ForeignKey(ClientRegister, on_delete=models.CASCADE, null=True, blank=True)
    work_register = models.ForeignKey(WorkRegister, on_delete=models.CASCADE, null=True, blank=True)
    team_lead = models.ForeignKey(EmployeeRegister_Details,on_delete=models.CASCADE,null=True,blank=True,related_name='allocated_tl')
    client_task = models.ManyToManyField(ClientTask_Register, related_name='task_allocated')
    co_workers = models.ManyToManyField(EmployeeRegister_Details, related_name='co_works_allocated')
    criteria = models.TextField(blank=True, null=True)
    work_type_status = (
        ('Group_work','Group_work'),
        ('Single_work','Single_work'),
    )
    work_type = models.CharField(max_length=100,null=True,choices=work_type_status,default='Group_work')
    from_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    target = models.IntegerField(default=0)
    social_media_platforms = models.CharField(max_length=255, blank=True, null=True)
    instagram_target = models.IntegerField(default=0)
    facebook_target = models.IntegerField(default=0)
    twitter_target = models.IntegerField(default=0)
    description = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='work/files', null=True, blank=True)
    progress = models.IntegerField(default=0)
    assign_date = models.DateField(auto_now=True, null=True, blank=True)
    status = models.IntegerField(default=0)
    target_achieved = models.IntegerField(default=0)

    def __str__(self):
        return f"Assignment for {self.client} - Progress: {self.progress}%"
    
class LeadCateogry_TeamAllocate(models.Model):
    team_lead = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    lead_category = models.ForeignKey(LeadCategory_Register, on_delete=models.CASCADE, null=True, blank=True)
    work_assign = models.ForeignKey(WorkAssign, on_delete=models.CASCADE, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    from_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    target = models.IntegerField(default=0)
    target_achieved = models.IntegerField(default=0)
    file = models.FileField(upload_to='work/files', null=True, blank=True)
    progress = models.IntegerField(default=0)
    status = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.team_lead} assigned to {self.lead_category} (Progress: {self.progress}%)"

class TaskAssign(models.Model):
    work_assign = models.ForeignKey(WorkAssign, on_delete=models.CASCADE, null=True, blank=True)
    executive = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    client_task = models.ForeignKey(ClientTask_Register, on_delete=models.CASCADE, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='work/files', null=True, blank=True)
    progress = models.IntegerField(default=0)
    allocate_date = models.DateField(null=True, blank=True)
    start_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    target = models.IntegerField(default=0)
    target_achieved = models.IntegerField(default=0)
    status = models.IntegerField(default=0)
    accept_status = models.IntegerField(default=0)
    accept_date = models.DateField(null=True, blank=True)
    type = models.IntegerField(default=0)
    instagram_target = models.IntegerField(default=0)
    facebook_target = models.IntegerField(default=0)
    twitter_target = models.IntegerField(default=0)


    def __str__(self):
        return f"Task {self.task} assigned to {self.worker}"
    
class LeadCategory_Assign(models.Model):
    executive = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    team_allocation = models.ForeignKey(LeadCateogry_TeamAllocate, on_delete=models.CASCADE, null=True, blank=True)
    task_assign = models.ForeignKey(TaskAssign, on_delete=models.CASCADE, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    from_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    target = models.IntegerField(default=0)
    target_achieved = models.IntegerField(default=0)
    file = models.FileField(upload_to='work/files', null=True, blank=True)
    progress = models.IntegerField(default=0)
    status = models.IntegerField(default=0)
    social_media_platforms = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.executive} - {self.team_allocation_id}"
        
class WorkProgress(models.Model):
    employee = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    add_date = models.DateField(auto_now=True, null=True)
    from_date = models.DateField(null=True, blank=True)
    to_date = models.DateField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    progress_type = models.CharField(max_length=255, null=True, blank=True)
    progress = models.IntegerField(default=0)
    status = models.IntegerField(default=0)
    file = models.JSONField(default=list)

    def __str__(self):
        return f"{self.worker} - {self.progress}% on {self.add_date}"

class TaskDetails(models.Model):
    is_category = models.BooleanField(default=False)
    work_assign = models.ForeignKey(WorkAssign, null=True, blank=True, on_delete=models.CASCADE)
    category_assign = models.ForeignKey(LeadCateogry_TeamAllocate, null=True, blank=True, on_delete=models.CASCADE)
    task_assign = models.ForeignKey(TaskAssign, on_delete=models.CASCADE, null=True, blank=True) 
    collect_date = models.DateField(auto_now=True, null=True, blank=True)
    title = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='daily_work/files/', null=True, blank=True)
    target = models.IntegerField(default=0)
    achieved_target = models.IntegerField(default=0)
    verified_target = models.IntegerField(default=0)
    status = models.IntegerField(default=0)

    def _str_(self):
        return f"{self.title or 'Task Detail'}"

class Leads(models.Model):
    work = models.ForeignKey(WorkRegister, on_delete=models.CASCADE, null=True, blank=True)
    collected_by = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    task_assign = models.ForeignKey(TaskAssign, on_delete=models.CASCADE, null=True, blank=True)
    lead_category = models.ForeignKey(LeadCategory_Register, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    contact = models.CharField(max_length=255, null=True, blank=True)
    source = models.CharField(max_length=255, null=True, blank=True)
    added_date = models.DateField(auto_now_add=True, null=True, blank=True)
    added_time = models.TimeField(auto_now_add=True, null=True, blank=True)
    waste_data = models.IntegerField(default=0)
    waste_data_reason = models.TextField(null=True, blank=True)
    status = models.IntegerField(default=0)
    transfer_date = models.DateField(auto_now_add=True, null=True, blank=True)
    transfer_status = models.IntegerField(default=0)
    incomplete_status = models.IntegerField(default=0)
    target_update_status = models.IntegerField(default=0)
    repeated_status = models.IntegerField(default=0)

    def __str__(self):
        return self.name or "Unnamed Lead"
    
class LeadDetails(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    field_name = models.CharField(max_length=255, null=True, blank=True)
    field_data = models.CharField(max_length=855, null=True, blank=True)

    def __str__(self):
        return f"{self.field_name}: {self.field_data}"

class SocialMediaPromotion(models.Model):
    task_detail = models.ForeignKey(TaskDetails, on_delete=models.CASCADE, null=True, blank=True, related_name='social_promotions')
    work_assign = models.ForeignKey(WorkAssign, on_delete=models.CASCADE, null=True, blank=True)
    category_assign = models.ForeignKey(LeadCateogry_TeamAllocate, on_delete=models.SET_NULL, null=True, blank=True)
    platform = models.CharField(max_length=20)
    target_achieved = models.IntegerField(default=0)
    achieved_text = models.TextField(null=True, blank=True)
    urls = models.TextField(null=True, blank=True)
    screenshots = models.FileField(upload_to='uploads/social/screenshots/', null=True, blank=True)
    remarks = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return f"{self.platform.capitalize()} Promotion for TaskDetail {self.task_detail_id}"
        
class AllocationDetails(models.Model):
    employee = models.ForeignKey(EmployeeRegister_Details,on_delete=models.CASCADE,null=True,blank=True)  # The employee being allocated
    team_lead = models.ForeignKey(EmployeeRegister_Details,on_delete=models.CASCADE,related_name="allocated_employees",null=True,blank=True) 
    # The team lead to whom the employee is allocated
    allocate_status = models.IntegerField(default=0)
    allocation_date = models.DateField(auto_now_add=True, null=True, blank=True)

    def _str_(self):
        return f"{self.employee} -> {self.team_lead} ({self.allocate_status})"
        
class DataBank(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    generated_data = models.DateField(auto_now_add=True, null=True, blank=True)
    used_count = models.IntegerField(default=0)
    lead_allocate_status = models.IntegerField(default=0)
    current_status = models.CharField(max_length=150, default='No Update')
    allocated_date = models.DateField(null=True, blank=True)
    followup_date = models.DateField(null=True, blank=True)
    lead_status = models.CharField(max_length=150, default='Not Attended')

    def __str__(self):
        return f'{self.lead} - {self.lead_status}'
    
class Platforms(models.Model):
    company = models.ForeignKey(BusinessRegister_Details,on_delete=models.CASCADE, null=True, blank=True)
    created_date = models.DateField(auto_now_add=True, null=True, blank=True)
    platform_name = models.CharField(max_length=150, default='')
    platform_total_count = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.platform_name} ({self.platform_total_count})"
    
class PlatformData(models.Model):
    company = models.ForeignKey(BusinessRegister_Details,on_delete=models.CASCADE,null=True,blank=True)
    data_add_date = models.DateField(auto_now_add=True, null=True, blank=True)
    platform_name = models.CharField(max_length=150, default='')
    platform_data_count = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.platform_name} - {self.platform_data_count}"

class FollowupStatus(models.Model):
    status_name = models.CharField(max_length=150, default='')
    company = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return self.status_name

class FollowupDetails(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    telecaller = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    response_date = models.DateField(auto_now_add=True, null=True, blank=True)
    response = models.TextField(default='', null=True, blank=True)
    next_followup_date = models.DateField(null=True, blank=True)
    response_status = models.CharField(max_length=150, default='')

    def __str__(self):
        return f"{self.lead} - {self.response_status}"

class FollowupHistory(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(BusinessRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    telecaller = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    allocated_date = models.DateField(null=True, blank=True)
    note = models.TextField(default='', null=True, blank=True)
    final_status = models.CharField(max_length=150, default='')

    def __str__(self):
        return f"{self.lead} - {self.final_status}"
        
class LeadAssignedToTC(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    databank = models.ForeignKey(DataBank, on_delete=models.CASCADE, null=True, blank=True)
    telecaller = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    response = models.CharField(max_length=255, default='', null=True, blank=True)
    reason = models.CharField(max_length=255, default='', null=True, blank=True)
    assign_date = models.DateField(auto_now_add=True, null=True, blank=True)
    allocate_time = models.TimeField(default='00:00:00')
    update_date = models.DateField(null=True, blank=True)
    next_update_date = models.DateField(null=True, blank=True)
    update_action = models.IntegerField(default=0)
    status = models.IntegerField(default=0)
    client = models.ForeignKey(ClientRegister, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return f"{self.lead} - {self.telecaller}"
        
class LeadCallRecord(models.Model):
    assignment = models.ForeignKey(LeadAssignedToTC,on_delete=models.CASCADE, null=True, blank=True)
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    record_date = models.DateField(auto_now_add=True, null=True, blank=True)
    record_time = models.TimeField(auto_now_add=True, null=True, blank=True)
    record_file = models.FileField(upload_to='record/', null=True, blank=True)

    def __str__(self):
        return f"{self.lead} - {self.record_date}{self.record_time}"
     
class WasteLead(models.Model):
    lead = models.ForeignKey(Leads, on_delete=models.CASCADE, null=True, blank=True)
    assignment = models.ForeignKey(LeadAssignedToTC, on_delete=models.CASCADE, null=True, blank=True)
    databank = models.ForeignKey(DataBank, on_delete=models.CASCADE, null=True, blank=True)
    client = models.ForeignKey(ClientRegister, on_delete=models.CASCADE, null=True, blank=True)
    telecaller = models.ForeignKey(EmployeeRegister_Details, on_delete=models.CASCADE, null=True, blank=True)
    waste_marked_date = models.DateField(auto_now_add=True, null=True, blank=True)
    reason = models.TextField(default='', blank=True)
    status = models.IntegerField(default=0)
    head_reason = models.TextField(default='', blank=True)
    confirmation = models.IntegerField(default=0)

    def __str__(self):
        return f"WasteLead - {self.lead}"