from rest_framework import serializers
from Registration_Login.models import *
import json

class LogRegister_DetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = LogRegister_Details
        fields = '__all__'

class BusinessRegister_DetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessRegister_Details
        fields = '__all__'

class DepartmentRegister_DetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = DepartmentRegister_Details
        fields = '__all__'

class DesignationRegister_DetailsSerializer(serializers.ModelSerializer):
    dept_name = serializers.CharField(source='dept_id.dept_name', read_only=True)

    class Meta:
        model = DesignationRegister_Details
        fields = '__all__'

class EmployeeRegister_DetailsSerializer(serializers.ModelSerializer):
    desg_name = serializers.CharField(source='emp_designation_id.desig_name', read_only=True)
    dept_name = serializers.CharField(source='emp_department_id.dept_name', read_only=True)
    dashboard = serializers.CharField(source='emp_designation_id.dashboard_id', read_only=True)

    class Meta:
        model = EmployeeRegister_Details
        fields = '__all__'
        
class WorkTaskSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Work_Task
        fields = '__all__'

class ClientRegisterSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = ClientRegister
        fields = '__all__'


class WorkRegisterSerializer(serializers.ModelSerializer):
    clientId = ClientRegisterSerializer()
    client_name = serializers.CharField(source='clientId.client_name', read_only=True)
    client_profile = serializers.CharField(source='clientId.client_profile', read_only=True)
    allocated_emp = EmployeeRegister_DetailsSerializer(many=True, read_only=True)
    work_assign_id = serializers.SerializerMethodField()

    class Meta:
        model = WorkRegister
        fields = [
            'id', 'wcompId', 'clientId', 'allocated_emp', 'tasks', 'work_discription',
            'work_file', 'work_create_time', 'work_create_date', 'work_end_date',
            'work_progress', 'work_allocate_status', 'work_status',
            'client_name', 'client_profile', 'work_assign_id'
        ]

    def get_work_assign_id(self, obj):
        work_assign = WorkAssign.objects.filter(work_register=obj).first()
        return work_assign.id if work_assign else None

class ClientTask_RegisterSerializer(serializers.ModelSerializer):
    client_Id  = ClientRegisterSerializer() 
    class Meta:
        model = ClientTask_Register
        fields = '__all__'


class LeadCategory_RegisterSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = LeadCategory_Register
        fields = '__all__'

class LeadFieldRegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadField_Register
        fields = '__all__'
        
class FeedbackSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name', read_only=True)
    
    class Meta:
        model = Feedback
        fields = '__all__'

class ComplaintsSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name', read_only=True)
    
    class Meta:
        model = Complaint
        fields = '__all__'

class ActionTakenSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name', read_only=True)
    
    class Meta:
        model = ActionTaken
        fields = '__all__'

class EmployeeLeaveSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name', read_only=True)
    
    class Meta:
        model = EmployeeLeave
        fields = '__all__'

class EmployeeScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployeeSchedule
        fields = '__all__'
        
class LeadCateogryTeamAllocateSerializer(serializers.ModelSerializer):
    lead_category_name = serializers.CharField(source='lead_category.lead_collection_for', read_only=True)
    
    class Meta:
        model = LeadCateogry_TeamAllocate
        fields = '__all__'        
        
class WorkAssignSerializer(serializers.ModelSerializer):
    team_lead_name = serializers.CharField(source='team_lead.emp_name', read_only=True)
    client_name = serializers.CharField(source='client.client_name', read_only=True)
    client_profile = serializers.CharField(source='client.client_profile', read_only=True)
    lead_categories = serializers.SerializerMethodField()
    client_task = ClientTask_RegisterSerializer(many=True, read_only=True)
    is_assigned = serializers.SerializerMethodField() # added in addition
    allocated_employees = serializers.SerializerMethodField()

    class Meta:
        model = WorkAssign
        fields = '__all__'
        extra_fields = ['team_lead_name', 'client_name', 'client_profile', 'lead_categories', 'co_worker_names', 'is_assigned']
        
    def get_lead_categories(self, obj):
        lead_cats = LeadCateogry_TeamAllocate.objects.filter(work_assign=obj)
        return LeadCateogryTeamAllocateSerializer(lead_cats, many=True).data
    
    def get_co_worker_name(self,obj):
        return [emp.emp_name for emp in obj.co_workers.all()]
    
    def get_allocated_employees(self, obj):
        allocations = AllocationDetails.objects.filter(team_lead=obj.team_lead)
        return AllocationDetailsSerializer(allocations, many=True).data

    def get_is_assigned(self, obj):
        return TaskAssign.objects.filter(work_assign=obj).exists()

class TaskAssignSerializer(serializers.ModelSerializer): 
    executive_name = serializers.SerializerMethodField()
    client_task_name = serializers.SerializerMethodField()
    client_name = serializers.SerializerMethodField()
    client_id = serializers.SerializerMethodField()
    work_title = serializers.SerializerMethodField()
    lead_categories = serializers.SerializerMethodField()
    social_media_targets = serializers.SerializerMethodField()
    team_lead_name = serializers.SerializerMethodField()

    class Meta:
        model = TaskAssign
        fields = '__all__'

    def get_executive_name(self, obj):
        return obj.executive.emp_name if obj.executive else ""

    def get_client_task_name(self, obj):
        return obj.client_task.task_name if obj.client_task else ""

    def get_client_name(self, obj):
        return obj.work_assign.client.client_name if obj.work_assign and obj.work_assign.client else ""

    def get_client_id(self, obj):
        return obj.work_assign.client.id if obj.work_assign and obj.work_assign.client else None  # 👈 Getter

    def get_work_title(self, obj):
        return str(obj.work_assign) if obj.work_assign else ""

    def get_social_media_targets(self, obj):
        if not obj.work_assign:
            return []
        targets = []
        for platform in ['instagram', 'facebook', 'twitter']:
            value = getattr(obj.work_assign, f"{platform}_target", None)
            if value:
                targets.append({'platform_name': platform.capitalize(), 'target': value})
        return targets

    def get_lead_categories(self, obj):
        if obj.work_assign:
            allocations = LeadCateogry_TeamAllocate.objects.filter(work_assign=obj.work_assign)
            categories = []
            seen_ids = set()
            for alloc in allocations:
                category = alloc.lead_category
                if category and category.id not in seen_ids:
                    categories.append({
                        'id': category.id,
                        'name': category.lead_collection_for
                    })
                    seen_ids.add(category.id)
            return categories
        return []

    def get_team_lead_name(self, obj):
        if obj.work_assign and obj.work_assign.team_lead: 
            return obj.work_assign.team_lead.emp_name
        return ""

class LeadCateogryAssignSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadCategory_Assign
        fields = '__all__'
        
class WorkProgressSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name', read_only=True)

    class Meta:
        model = WorkProgress
        fields = ['id', 'employee_name', 'from_date', 'to_date', 'description',
            'progress_type', 'progress', 'status', 'file']

class SocialMediaSerializer(serializers.ModelSerializer):
    assigned_target = serializers.SerializerMethodField()

    class Meta:
        model = SocialMediaPromotion
        fields = [
            'id',
            'platform',
            'target_achieved',
            'achieved_text',
            'urls',
            'screenshots',
            'remarks',
            'created_at',
            'assigned_target',  # 🎯 This is the original assigned target from task
        ]

    def get_assigned_target(self, obj):
        task_assign = getattr(obj.task_detail, 'task_assign', None)
        if not task_assign:
            return 0

        platform_map = {
            'facebook': 'facebook_target',
            'instagram': 'instagram_target',
            'twitter': 'twitter_target'
        }

        platform = obj.platform.lower()
        field_name = platform_map.get(platform)
        return getattr(task_assign, field_name, 0) if field_name else 0
        
class TaskDetailsSerializer(serializers.ModelSerializer): 
    social_promotions = serializers.SerializerMethodField()
    client_task_name = serializers.SerializerMethodField()  # ✅ Add this line

    class Meta:
        model = TaskDetails
        fields = '__all__'
        extra_fields = ['client_task_name']  # optional

    def get_social_promotions(self, obj):
        task_assign = getattr(obj, 'task_assign', None)
        if not task_assign:
            return []

        allowed_platforms = []
        if getattr(task_assign, 'facebook_target', 0) > 0:
            allowed_platforms.append('Facebook')
        if getattr(task_assign, 'instagram_target', 0) > 0:
            allowed_platforms.append('Instagram')
        if getattr(task_assign, 'twitter_target', 0) > 0:
            allowed_platforms.append('Twitter')

        promotions = obj.social_promotions.filter(platform__in=allowed_platforms)
        return SocialMediaSerializer(promotions, many=True).data

    def get_client_task_name(self, obj):  # ✅ Fetch from related TaskAssign → ClientTask_Register
        try:
            return obj.task_assign.client_task.task_name
        except AttributeError:
            return ""

class LeadCategoryAssignSerializer(serializers.ModelSerializer):
    social_media_platforms = serializers.SerializerMethodField()
    leadCategory_id = serializers.SerializerMethodField()
    leadCategory_name = serializers.SerializerMethodField()
    client_name = serializers.SerializerMethodField()

    class Meta:
        model = LeadCategory_Assign
        fields = '__all__'

    def get_social_media_platforms(self, obj):
        try:
            if obj.social_media_platforms:
                return json.loads(obj.social_media_platforms)
        except Exception as e:
            print(f"❗ JSON decode error: {e}")
        return [
            {"platform_name": "Instagram", "target": 0},
            {"platform_name": "Facebook", "target": 0},
            {"platform_name": "Twitter", "target": 0},
        ]
    
    def get_leadCategory_id(self, obj):
        if obj.team_allocation and obj.team_allocation.lead_category:
            return obj.team_allocation.lead_category.id
        return None

    def get_leadCategory_name(self, obj):
        if obj.team_allocation and obj.team_allocation.lead_category:
            return obj.team_allocation.lead_category.lead_collection_for
        return ""

    def get_client_name(self, obj):
        if (
            obj.team_allocation and 
            obj.team_allocation.work_assign and 
            obj.team_allocation.work_assign.client
        ):
            return getattr(obj.team_allocation.work_assign.client, 'client_name', '')
        return ""
        
class EmployeeRegisterSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='emp_department_id.dept_name', read_only=True)
    designation_name = serializers.CharField(source='emp_designation_id.desig_name', read_only=True)
    class Meta:
        model = EmployeeRegister_Details
        fields = '__all__'
        
class AllocationDetailsSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.emp_name',read_only = True)

    class Meta:
        model = AllocationDetails
        fields = ['id', 'employee', 'team_lead', 'allocate_status', 'allocation_date', 'employee_name'] 
        
class LeadDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadDetails
        fields = '__all__'

class LeadSerializer(serializers.ModelSerializer):
    details = LeadDetailsSerializer(many=True, read_only=True, source='leaddetails_set')
    collected_by_name = serializers.CharField(source='collected_by.emp_name', read_only=True)
    client_name = serializers.CharField(
        source='task_assign.client_task.client_Id.client_name', read_only=True
    )
    client_id = serializers.IntegerField(
        source='task_assign.client_task.client_Id.id', read_only=True
    )
    lead_category_name = serializers.SerializerMethodField()

    class Meta:
        model = Leads
        fields = '__all__'
        extra_fields = [
            'details',
            'collected_by_name',
            'client_name',
            'client_id',              # ✅ added here
            'lead_category_name',
        ]

    def get_field_names(self, declared_fields, info):
        expanded_fields = super().get_field_names(declared_fields, info)
        if hasattr(self.Meta, 'extra_fields'):
            return expanded_fields + self.Meta.extra_fields
        return expanded_fields

    def get_lead_category_name(self, obj):
        if obj.lead_category:
            return obj.lead_category.lead_collection_for
        return None
        
class DataBankSerializer(serializers.ModelSerializer):
    lead = LeadSerializer(read_only=True)
    hr_details = EmployeeRegister_DetailsSerializer(source='hr', many=False, read_only=True)    
    
    class Meta:    
        model = DataBank
        fields = '__all__'
        extra_fields = ['telecaller_id','telecaller_name']

class PlatformsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Platforms
        fields = '__all__'

class PlatformDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformData
        fields = '__all__'
        
class FollowupStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = FollowupStatus
        fields = '__all__'

class FollowupDetailsSerializer(serializers.ModelSerializer):
    company = BusinessRegister_DetailsSerializer(read_only = True)
    telecaller = EmployeeRegister_DetailsSerializer(read_only = True)
    databank = serializers.SerializerMethodField()

    class Meta:
        model = FollowupDetails
        fields = '__all__'

    def get_databank(self, obj):
        databank = DataBank.objects.filter(lead=obj.lead).first()
        if databank:
            return DataBankSerializer(databank).data
        return None

class FollowupHistorySerializer(serializers.ModelSerializer):
    lead_name = serializers.CharField(source = 'lead.name', read_only=True)
    company_name = serializers.CharField(source = 'company.company_name', read_only=True)
    telecaller_name = serializers.CharField(source='telecaller.emp_name',read_only=True)

    class Meta:
        model = FollowupHistory
        fields = '__all__'

class LeadAssignedToTCSerializer(serializers.ModelSerializer):
    databank = DataBankSerializer(read_only = True)
    telecaller_name = serializers.CharField(source='telecaller.emp_name',read_only=True)

    class Meta:
        model = LeadAssignedToTC
        fields = '__all__'
        
class LeadCallRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadCallRecord
        fields = '__all__'

class WasteLeadSerializer(serializers.ModelSerializer):
    assignment = LeadAssignedToTCSerializer(read_only = True)
    telecaller_info = serializers.SerializerMethodField()
    
    class Meta:
        model = WasteLead
        fields = '__all__'

    def get_telecaller_info(self, obj):
        if obj.telecaller:
            return {
                "id": obj.telecaller.id,
                "name": obj.telecaller.emp_name  # adjust field name if different
            }
        return None