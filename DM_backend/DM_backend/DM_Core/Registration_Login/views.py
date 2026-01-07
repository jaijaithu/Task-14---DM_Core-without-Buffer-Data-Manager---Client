#DMCORE React Kerala


from django.shortcuts import render
from .models import *
from django.http import HttpResponse, JsonResponse
from .serializers import *
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view
from django.contrib.auth import authenticate, login as auth_login
from rest_framework.authtoken.models import Token
from datetime import date, timedelta
import random, string
from datetime import date
from datetime import datetime
from rest_framework.views import APIView 
from django.utils import timezone 
from datetime import datetime, date
from django.db.models import Q
from django.db.models import Count
import json
import os
from django.conf import settings
from django.db.models import F
from django.db.models import Sum
import pandas as pd
from .models import WorkAssign, TaskAssign
from django.core.mail import EmailMessage
from django.utils.timezone import now
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

# Create your views here.
def Home(request):
    return HttpResponse('home')

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def adminReg_action(request):
    data = request.data.copy()  

    # Rename fields safely to match serializer
    data["log_username"] = data.get("username", "")  # Use .get() to avoid KeyError
    data["log_password"] = data.get("password", "")  
    data["log_email"] = data.get("email", "")  

    # Ensure username is provided
    if not data["log_username"]:
        return Response({"status": False, "message": "Username is required."}, status=status.HTTP_400_BAD_REQUEST)

    # Ensure password is provided
    if not data["log_password"]:
        return Response({"status": False, "message": "Password is required."}, status=status.HTTP_400_BAD_REQUEST)

    # Ensure email is provided
    if not data["log_email"]:
        return Response({"status": False, "message": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

    # Check if username already exists
    if LogRegister_Details.objects.filter(log_username=data["log_username"]).exists():
        return Response({"status": False, "message": "This username already exists. Sign up again."}, status=status.HTTP_400_BAD_REQUEST)

    # Check if email already exists
    if LogRegister_Details.objects.filter(log_email=data["log_email"]).exists():
        return Response({"status": False, "message": "This email already exists. Sign up again."}, status=status.HTTP_400_BAD_REQUEST)

    # Check if company_id already exists
    if BusinessRegister_Details.objects.filter(company_identify_Id=data.get("companyID", "")).exists():
        return Response({"status": False, "message": "This company ID already exists. Please use a unique company ID."}, status=status.HTTP_400_BAD_REQUEST)

    # Check if contact number already exists
    if BusinessRegister_Details.objects.filter(contact_no=data.get("contactNo", "")).exists():
        return Response({"status": False, "message": "This contact number is already registered. Please use a different one."}, status=status.HTTP_400_BAD_REQUEST)

    # Assign BusinessRegister_Details position
    data["position"] = "Admin"

    # Serialize the user data
    user_serializer = LogRegister_DetailsSerializer(data=data)
    if user_serializer.is_valid():
        user = user_serializer.save()
        user.set_password(data["log_password"])  # Hash password
        user.is_active = True  
        user.save()

        # Prepare admin data
        admin_data = {
            "log": user.id,
            "owner_fname": data.get("firstName", ""),
            "owner_lname": data.get("lastName", ""),
            "company_name": data.get("companyName", ""),
            "company_identify_Id": data.get("companyID", ""),
            "contact_no": data.get("contactNo", ""),
            "company_email": data["log_email"],  
            "company_location": data.get("location", ""),
            "company_website": data.get("website", ""),
        }

        # Generate authentication token
        token, _ = Token.objects.get_or_create(user=user)

        # Serialize and save admin data
        admin_serializer = BusinessRegister_DetailsSerializer(data=admin_data)
        if admin_serializer.is_valid():
            admin_serializer.save()
            return Response({"status": True, "data": admin_serializer.data, "token": token.key}, status=status.HTTP_201_CREATED)
        else:
            return Response({"status": False, "data": admin_serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    return Response({"status": False, "data": user_serializer.errors}, status=status.HTTP_400_BAD_REQUEST)



@api_view(["POST"])
def login(request):
    try:
        email = request.data.get("email", "").strip()
        password = request.data.get("password", "").strip()

        # Check if user exists in LogRegister_Details
        user = LogRegister_Details.objects.filter(log_email__iexact=email).first()
        
        if not user:
            return Response(
                {"status": False, "message": "Invalid email, try again"},
                status=status.HTTP_404_NOT_FOUND,
            )
        
        # Authenticate user
        auth_user = authenticate(username=user.log_username, password=password)
        
        if not auth_user:
            return Response(
                {"status": False, "message": "Invalid password, try again"},
                status=status.HTTP_401_UNAUTHORIZED,
            )


        # Check if user is an Admin (Business Owner)
        business = BusinessRegister_Details.objects.filter(log=user).first()
        
        if business:
            role = "Admin"
            redirect_url = "admin_dashboard"
        else:
            # Check if user is an Employee
            employee = EmployeeRegister_Details.objects.filter(logreg_id=user).first()
            
            if not employee:
                return Response(
                    {"status": False, "message": "Unauthorized access"},
                    status=status.HTTP_403_FORBIDDEN,
                )
            
            if employee.emp_verify_status == "Pending":
                return Response(
                    {"status": False, "message": "Your request is pending, cannot login."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            
            role = user.position if user.position else "Employee"
            redirect_url = f"{role.lower()}_dashboard"
        
        # Generate or retrieve authentication token
        token, _ = Token.objects.get_or_create(user=auth_user)
        
        # Successful login response
        auth_login(request, auth_user)
        return Response(
            {
                "status": True,
                "redirect": redirect_url,
                "role": role,
                "user": str(auth_user.id),
                "token": token.key,
            },
            status=status.HTTP_200_OK,
        )

    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
        
        
@api_view(["GET"])
def getAdminById(request, user_id):
    try:
        # Retrieve the admin with the given ID
        user = LogRegister_Details.objects.get(id=user_id)
        admin = BusinessRegister_Details.objects.get(log=user)
        
        # Check if the admin exists
        if admin:
            serializer = BusinessRegister_DetailsSerializer(admin)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        else:
            return JsonResponse({
                "status": False,
                "message": "BusinessRegister_Details not found."
            }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
@api_view(["POST"])
def add_department(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        admin = BusinessRegister_Details.objects.get(log=user)
        dept_name = request.data.get("dept_name")
        dept_description = request.data.get("dept_description")

        # Check if the department name already exists for the given admin
        if DepartmentRegister_Details.objects.filter(brd_id=admin, dept_name=dept_name).exists():
            return Response(
                {"status": False, "message": "Department name already exists!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create a new department with today's date and active status
        department = DepartmentRegister_Details.objects.create(
            brd_id=admin,
            dept_name=dept_name,
            dept_content=dept_description,
            dept_reg_date=date.today(),  
            dept_active_status="Active"  
        )

        return Response(
            {"status": True, "message": "Department added successfully!"},
            status=status.HTTP_201_CREATED
        )
    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
        
@api_view(["GET"])
def list_departments(request, user_id):
    user = LogRegister_Details.objects.get(id=user_id)
    admin = BusinessRegister_Details.objects.get(log=user)
    departments = DepartmentRegister_Details.objects.filter(brd_id= admin)
    serializer = DepartmentRegister_DetailsSerializer(departments, many=True)
    return Response(
        {"status": True, "data": serializer.data},
        status=status.HTTP_200_OK,
    )

@api_view(["DELETE"])
def delete_department(request, dept_id):
    try:
        department = DepartmentRegister_Details.objects.get(id=dept_id)
        
        # Delete all designations linked to this department
        DesignationRegister_Details.objects.filter(dept_id=department).delete()

        # Now delete the department
        department.delete()

        return Response(
            {"status": True, "message": "Department and related designations deleted successfully!"},
            status=status.HTTP_200_OK,
        )
    except DepartmentRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Department not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(["GET"])
def detailed_department(request, dept_id):
    try:
        department = DepartmentRegister_Details.objects.get(id=dept_id)
        serializer = DepartmentRegister_DetailsSerializer(department)
        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )
    except DepartmentRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Department not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(["PUT"])
def edit_department(request, dept_id):
    try:
        department = DepartmentRegister_Details.objects.get(id=dept_id)
        dept_name = request.data.get("dept_name")
        dept_description = request.data.get("dept_description")

        # Check if the new department name already exists for the same admin (excluding itself)
        if DepartmentRegister_Details.objects.filter(brd_id=department.brd_id, dept_name=dept_name).exclude(id=dept_id).exists():
            return Response(
                {"status": False, "message": "Department name already exists!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update department details
        department.dept_name = dept_name
        department.dept_content = dept_description
        department.save()

        return Response(
            {"status": True, "message": "Department updated successfully!"},
            status=status.HTTP_200_OK
        )
    except DepartmentRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Department not found!"},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
        
        
@api_view(["POST"])
def add_designation(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        admin = BusinessRegister_Details.objects.get(log=user)

        department_id = request.data.get("department")
        desg_name = request.data.get("designation")
        desg_description = request.data.get("description", "")
        desg_dashboard = request.data.get("dashboard")

        # Validate required fields
        if not department_id or not desg_name or not desg_dashboard:
            return Response(
                {"status": False, "message": "Department, Designation, and Dashboard are required!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if the department exists
        try:
            department = DepartmentRegister_Details.objects.get(id=department_id, brd_id=admin)
        except DepartmentRegister_Details.DoesNotExist:
            return Response(
                {"status": False, "message": "Department not found!"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if the designation name already exists under the same department
        if DesignationRegister_Details.objects.filter(dept_id=department, desig_name=desg_name).exists():
            return Response(
                {"status": False, "message": "Designation name already exists in this department!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create new designation
        designation = DesignationRegister_Details.objects.create(
            desig_brd_id=admin,
            dept_id=department,
            desig_name=desg_name,
            desig_content=desg_description,
            dashboard_id=desg_dashboard,
            desig_reg_date=date.today(),  # Set registration date to today
            desig_active_status="Active"  # Default status to Active
        )

        return Response(
            {"status": True, "message": "Designation added successfully!"},
            status=status.HTTP_201_CREATED
        )

    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(["GET"])
def list_designations(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        admin = BusinessRegister_Details.objects.get(log=user)

        designations = DesignationRegister_Details.objects.filter(desig_brd_id=admin)
        serializer = DesignationRegister_DetailsSerializer(designations, many=True)

        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )
    except LogRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "User not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except BusinessRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "BusinessRegister_Details not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(["DELETE"])
def delete_designation(request, desg_id):
    try:
        designation = DesignationRegister_Details.objects.get(id=desg_id)
        designation.delete()

        return Response(
            {"status": True, "message": "Designation deleted successfully!"},
            status=status.HTTP_200_OK,
        )
    except DesignationRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Designation not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(["GET"])
def detailed_designation(request, desg_id):
    try:
        designation = DesignationRegister_Details.objects.get(id=desg_id)
        serializer = DesignationRegister_DetailsSerializer(designation)

        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )
    except DesignationRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Designation not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

@api_view(["PUT"])
def edit_designation(request, desg_id):
    try:
        designation = DesignationRegister_Details.objects.get(id=desg_id)
        
        department_id = request.data.get("department")
        desg_name = request.data.get("desg_name")
        desg_description = request.data.get("desg_description", "")
        desg_dashboard = request.data.get("desg_dashboard")

        # Validate required fields
        if not department_id or not desg_name or not desg_dashboard:
            return Response(
                {"status": False, "message": "Department, Designation, and Dashboard are required!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if the department exists
        try:
            department = DepartmentRegister_Details.objects.get(id=department_id, brd_id=designation.desig_brd_id)
        except DepartmentRegister_Details.DoesNotExist:
            return Response(
                {"status": False, "message": "Department not found!"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if the new designation name already exists within the same department (excluding itself)
        if DesignationRegister_Details.objects.filter(dept_id=department, desig_name=desg_name).exclude(id=desg_id).exists():
            return Response(
                {"status": False, "message": "Designation name already exists in this department!"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update designation details
        designation.dept_id = department
        designation.desig_name = desg_name
        designation.desig_content = desg_description
        designation.dashboard_id = desg_dashboard
        designation.save()

        return Response(
            {"status": True, "message": "Designation updated successfully!"},
            status=status.HTTP_200_OK
        )

    except DesignationRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Designation not found!"},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
        
@api_view(["GET"])
def check_company(request, company_id):
    try:
        company = BusinessRegister_Details.objects.get(company_identify_Id=company_id)
        return Response({"exists": True, "company_id": company.id})  # Convert to string
    except BusinessRegister_Details.DoesNotExist:
        return Response({"exists": False})

@api_view(["GET"])
def get_departments(request, company_id):
    try:
        company = BusinessRegister_Details.objects.get(id=company_id)
        departments = DepartmentRegister_Details.objects.filter(brd_id=company).values("id", "dept_name")

        return Response({"departments": list(departments)}, status=status.HTTP_200_OK)
    except BusinessRegister_Details.DoesNotExist:
        return Response({"departments": []}, status=status.HTTP_404_NOT_FOUND)

@api_view(["GET"])
def get_designations(request, department_id):
    try:
        department = DepartmentRegister_Details.objects.get(id=department_id)
        designations = DesignationRegister_Details.objects.filter(dept_id=department).values("id", "desig_name")

        return Response({"designations": list(designations)}, status=status.HTTP_200_OK)
    except DepartmentRegister_Details.DoesNotExist:
        return Response({"designations": []}, status=status.HTTP_404_NOT_FOUND)

@api_view(["GET"])
def list_pending_employees(request, user_id):
    user = LogRegister_Details.objects.get(id=user_id)
    admin = BusinessRegister_Details.objects.get(log=user)
    employees = EmployeeRegister_Details.objects.filter(emp_comp_id=admin, emp_verify_status="Pending")
    serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
    return Response(
        {"status": True, "data": serializer.data},
        status=status.HTTP_200_OK,
    )

@api_view(["DELETE"])
def reject_employee(request, emp_id):
    try:
        emp = EmployeeRegister_Details.objects.get(id=emp_id)
        if emp.logreg_id:
            emp.logreg_id.delete()
        emp.delete()

        return Response(
            {"status": True, "message": "Employee request deleted successfully!"},
            status=status.HTTP_200_OK,
        )
    except EmployeeRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Employee not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )
    
@api_view(["PUT"])
def approve_employee(request, emp_id):
    try:
        emp = EmployeeRegister_Details.objects.get(id=emp_id)
        emp.emp_verify_status= "Approved"
        emp.save()

        return Response(
            {"status": True, "message": "Employee request approved successfully!"},
            status=status.HTTP_200_OK,
        )
    except EmployeeRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Employee not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )
    
@api_view(["GET"])
def getEmployeeById(request, user_id):
    try:
        # Retrieve the emp with the given ID
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        
        # Check if the emp exists
        if emp:
            serializer = EmployeeRegister_DetailsSerializer(emp)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        else:
            return JsonResponse({
                "status": False,
                "message": "EmployeeRegister_Details not found."
            }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        
        
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def employeeReg_action(request):
    data = request.data.copy()

    # Rename fields safely to match serializer
    data["log_username"] = data.get("username", "")  # Use .get() to avoid KeyError
    data["log_password"] = data.get("password", "")  
    data["log_email"] = data.get("email", "")  

    required_fields = ["companyID", "department", "designation"]
    missing_fields = [field for field in required_fields if not data.get(field) or str(data[field]).strip() == ""]

    
    if missing_fields:
        return Response(
            {"status": False, "message": f"Missing required fields: {', '.join(missing_fields)}"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    if LogRegister_Details.objects.filter(log_username=data["log_username"]).exists():
        return Response(
            {"status": False, "message": "This username already exists. Please try another."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    if LogRegister_Details.objects.filter(log_email=data["email"]).exists():
        return Response(
            {"status": False, "message": "This email is already registered. Please use a different email."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    if EmployeeRegister_Details.objects.filter(emp_contact_no=data["contactNo"]).exists():
        return Response(
            {"status": False, "message": "This contact number is already registered. Please use a different one."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    try:
        company = BusinessRegister_Details.objects.get(id=data["companyID"])
    except BusinessRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Invalid Company ID. Please enter a valid company."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    try:
        department = DepartmentRegister_Details.objects.get(id=data["department"])
    except DepartmentRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Invalid Department ID. Please enter a valid department."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    try:
        designation = DesignationRegister_Details.objects.get(id=data["designation"])
    except DesignationRegister_Details.DoesNotExist:
        return Response(
            {"status": False, "message": "Invalid Designation ID. Please enter a valid designation."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    data["position"] = designation.dashboard_id

    log_serializer = LogRegister_DetailsSerializer(data=data)
    if log_serializer.is_valid():
        log_user = log_serializer.save()
        log_user.set_password(data["log_password"])
        log_user.is_active = True
        log_user.save()
        
        token, _ = Token.objects.get_or_create(user=log_user)
        
        employee_data = {
            "logreg_id": log_user.id,
            "emp_comp_id": company.id,
            "emp_department_id": department.id,
            "emp_designation_id": designation.id,
            "emp_name": data.get("employeeName", ""),
            "emp_contact_no": data.get("contactNo", ""),
            "emp_email": data.get("email", ""),
            "emp_active_status": "Active",
            "emp_verify_status": "Pending",
        }
        
        employee_serializer = EmployeeRegister_DetailsSerializer(data=employee_data)
        if employee_serializer.is_valid():
            employee_serializer.save()
            return Response(
                {"status": True, "data": employee_serializer.data, "token": token.key},
                status=status.HTTP_201_CREATED,
            )
        else:
            return Response(
                {"status": False, "errors": employee_serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
    
    return Response(
        {"status": False, "errors": log_serializer.errors},
        status=status.HTTP_400_BAD_REQUEST,
    )
    
@api_view(["POST"])
def addTask(request):
    try:
        print("Incoming Data:", request.data)

        user_id = request.data.get("user_id")  # Assuming frontend sends this
        if not user_id:
            return Response({
                "status": False,
                "message": "User ID is required."
            }, status=status.HTTP_400_BAD_REQUEST)

        
        try:
            employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
            company = employee.emp_comp_id
        except EmployeeRegister_Details.DoesNotExist:
            return Response({
                "status": False,
                "message": "User not found or not linked to a company."
            }, status=status.HTTP_400_BAD_REQUEST)

        # Save task and inject company ID
        serializer = WorkTaskSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(comp_taskid=company)  
            return Response({
                "status": True,
                "message": "Task added successfully!",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response({
            "status": False,
            "message": "Validation failed",
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["GET"])
def AllTasks(request):
    try:
        user_id = request.query_params.get("user_id")
        if not user_id:
            return Response({
                "status": False,
                "message": "User ID is required"
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
            company = employee.emp_comp_id
        except EmployeeRegister_Details.DoesNotExist:
            return Response({
                "status": False,
                "message": "User not found or not linked to a company."
            }, status=status.HTTP_400_BAD_REQUEST)

       
        if not Work_Task.objects.filter(comp_taskid=company, task_name__iexact="Lead Collection").exists():
            Work_Task.objects.create(
                comp_taskid=company,
                task_name="Lead Collection",
                task_discription="Efficient lead collection is consistency of successful business growth."
            )

        # Now get all tasks
        tasks = Work_Task.objects.filter(comp_taskid=company)
        serializer = WorkTaskSerializer(tasks, many=True)

        return Response({
            "status": True,
            "message": "Tasks fetched successfully!",
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["DELETE"])
def delete_task(request, task_id):
    try:
        task = Work_Task.objects.get(id=task_id)
        task.delete()
        return Response({"status": True, "message": "Task deleted successfully"})
    except Work_Task.DoesNotExist:
        return Response({"status": False, "message": "Task not found"}, status=404)

@api_view(["GET", "PUT"])
def gettask(request, task_id):
    try:
        task = Work_Task.objects.get(id=task_id)

        if request.method == "GET":
            serializer = WorkTaskSerializer(task)
            return Response({"status": True, "data": serializer.data}, status=status.HTTP_200_OK)

        elif request.method == "PUT":
            serializer = WorkTaskSerializer(task, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response({"status": True, "message": "Task updated successfully!"}, status=status.HTTP_200_OK)
            return Response({"status": False, "errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

    except Work_Task.DoesNotExist:
        return Response({"status": False, "message": "Task not found!"}, status=status.HTTP_404_NOT_FOUND)
    

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])  
def create_client_register(request):
    print("Client data:", request.data)

    user_id = request.data.get("user_id")  # Get user_id from frontend (localStorage in React)

    if not user_id:
        return Response({
            "status": False,
            "message": "User ID is required."
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        # Get employee and company from user_id
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        company = employee.emp_comp_id
    except EmployeeRegister_Details.DoesNotExist:
        return Response({
            "status": False,
            "message": "Employee not found or not linked to a company."
        }, status=status.HTTP_400_BAD_REQUEST)

    serializer = ClientRegisterSerializer(data=request.data)
    
    if serializer.is_valid():
        # Save and inject company
        serializer.save(compId=company)
        return Response({
            "status": True, 
            "message": "Client registered successfully", 
            "data": serializer.data
        }, status=status.HTTP_201_CREATED)
    else:
        print("Validation errors:", serializer.errors)  
        return Response({
            "status": False, 
            "message": "Validation error", 
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_clients(request):
    user_id = request.query_params.get("user_id")

    if not user_id:
        return Response({"status": False, "message": "User ID is required"}, status=400)

    try:
        # Get the employee and their company
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        company = employee.emp_comp_id
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"status": False, "message": "Employee not found"}, status=404)

    # Get all clients belonging to this company
    clients = ClientRegister.objects.filter(compId=company)
    serializer = ClientRegisterSerializer(clients, many=True)

    return Response({
        "status": True,
        "data": serializer.data
    }, status=200)


@api_view(["DELETE"])
def delete_client(request, client_id):
    try:
        task = ClientRegister.objects.get(id=client_id)
        task.delete()
        return Response({"status": True, "message": "client deleted successfully"})
    except ClientRegister.DoesNotExist:
        return Response({"status": False, "message": "client not found"}, status=404)

@api_view(["PUT"])
def update_client(request, client_id):
    try:
        client = ClientRegister.objects.get(id=client_id)
    except ClientRegister.DoesNotExist:
        return Response({"error": "Client not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = ClientRegisterSerializer(client, data=request.data, partial=True)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    print(serializer.errors)  # See the exact error in console
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def create_work_register(request):
    print("Work data:", request.data)
    try:
        user_id = request.data.get("user_id")
        if not user_id:
            return Response({"status": False, "message": "User ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
            company = employee.emp_comp_id
        except EmployeeRegister_Details.DoesNotExist:
            return Response({"status": False, "message": "Employee not found or not linked to a company."}, status=status.HTTP_400_BAD_REQUEST)

        client_id = request.data.get("clientId")
        work_discription = request.data.get("work_discription")
        work_file = request.FILES.get("work_file")
        work_create_date = request.data.get("work_create_date")
        work_end_date = request.data.get("work_end_date")
        tasks = request.data.get("tasks", "")

        selected_emp_ids = request.data.getlist("allocated_emp")

        try:
            client_instance = ClientRegister.objects.get(id=client_id)
        except ClientRegister.DoesNotExist:
            return Response({"status": False, "message": "Client not found."}, status=status.HTTP_400_BAD_REQUEST)

        # Save the WorkRegister first
        work = WorkRegister.objects.create(
            wcompId=company,
            clientId=client_instance,
            work_discription=work_discription,
            work_file=work_file,
            work_create_date=work_create_date,
            work_end_date=work_end_date,
            tasks=tasks
        )

        # Allocate employees
        for emp_id in selected_emp_ids:
            try:
                emp = EmployeeRegister_Details.objects.get(id=emp_id)
                work.allocated_emp.add(emp)
            except EmployeeRegister_Details.DoesNotExist:
                continue

        # Create tasks in ClientTask_Register
        task_list = [t.strip() for t in tasks.split(',') if t.strip()]
        for task_name in task_list:
            ClientTask_Register.objects.create(
                task_name=task_name,
                work_Id=work,
                cTcompId=company ,
                client_Id=client_instance
            )

        return Response({"status": True, "message": "Work registered and tasks saved successfully!"}, status=status.HTTP_201_CREATED)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return Response({"status": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_registered_clients(request):
    registered_clients = WorkRegister.objects.values_list('clientId', flat=True).distinct()
    return Response({'registeredClientIds': list(registered_clients)})

@api_view(["GET"])
def Allclients(request):
    try:
        user_id = request.query_params.get("user_id")
        if not user_id:
            return Response({
                "status": False,
                "message": "User ID is required"
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
            company = employee.emp_comp_id
        except EmployeeRegister_Details.DoesNotExist:
            return Response({
                "status": False,
                "message": "User not found or not linked to a company."
            }, status=status.HTTP_400_BAD_REQUEST)

       
        clients = WorkRegister.objects.filter(wcompId=company)
        serializer = WorkRegisterSerializer(clients, many=True)

        return Response({
            "status": True,
            "message": "Tasks fetched successfully!",
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(["DELETE"])
def delete_clientwork(request, client_id):
    try:
        task = WorkRegister.objects.get(id=client_id)
        task.delete()
        return Response({"status": True, "message": "client deleted successfully"})
    except WorkRegister.DoesNotExist:
        return Response({"status": False, "message": "client not found"}, status=404)
    
@api_view(["PUT"])
@parser_classes([MultiPartParser, FormParser])
def update_work_register(request, client_id):
    try:
        client = WorkRegister.objects.get(id=client_id)
    except WorkRegister.DoesNotExist:
        return Response({"error": "Work not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = WorkRegisterSerializer(client, data=request.data, partial=True)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    print(serializer.errors)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def create_client_task(request):
    try:
        user_id = request.data.get("user_id")
        if not user_id:
            return Response({"status": False, "message": "User ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
            company = employee.emp_comp_id
        except EmployeeRegister_Details.DoesNotExist:
            return Response({"status": False, "message": "Employee not found or not linked to a company."}, status=status.HTTP_400_BAD_REQUEST)

        work = WorkRegister.objects.get(id=request.data['work_id'])
        client = ClientRegister.objects.get(id=request.data['client_id'])

        task_name = request.data['task_name']
        task_discription = request.data.get('task_discription', '')
        task_file = request.FILES.get('task_file', None)

       
        if work.tasks:
            existing_tasks = [t.strip() for t in work.tasks.split(",")]
            if task_name in existing_tasks:
                return Response({"status": False, "message": f"Task '{task_name}' already exists in this client task register."}, status=400)

       
        task = ClientTask_Register.objects.create(
            cTcompId=company,
            client_Id=client,
            work_Id=work,
            task_name=task_name,
            task_discription=task_discription,
            task_file=task_file
        )

      
        if work.tasks:
            work.tasks += f", {task_name}"
        else:
            work.tasks = task_name

        work.save()

        return Response({'message': 'Task created successfully'}, status=201)

    except Exception as e:
        return Response({'error': str(e)}, status=400)


@api_view(["DELETE"])
def delete_clienttask(request, work_id, task_name):
    try:
       
        ClientTask_Register.objects.filter(work_Id=work_id, task_name=task_name).delete()

        
        work = WorkRegister.objects.get(id=work_id)

        if work.tasks:
            
            tasks_list = [t.strip() for t in work.tasks.split(',')]
            
            
            tasks_list = [t for t in tasks_list if t.lower() != task_name.lower()]

           
            work.tasks = ', '.join(tasks_list)
            work.save()

        return Response({"status": True, "message": "Task deleted "})

    except WorkRegister.DoesNotExist:
        return Response({"status": False, "message": "WorkRegister not found"}, status=404)

    except Exception as e:
        return Response({"status": False, "message": f"An error occurred: {str(e)}"}, status=500)
    

@api_view(['GET'])
@parser_classes([MultiPartParser, FormParser])
def get_client_task_details(request):
    client_id = request.GET.get('client_id')
    task_name = request.GET.get('task_name')

    try:
        task = ClientTask_Register.objects.filter(
            client_Id=client_id,
            task_name=task_name
        ).first()

        if task:
            return Response({
                'id': task.id,  
                'task_discription': task.task_discription,
                'task_file': task.task_file.url if task.task_file else None
            })
        else:
            return Response({
                'id': None,
                'task_discription': '',
                'task_file': None
            })
    except Exception as e:
        return Response({'error': str(e)}, status=400)

@api_view(['PUT'])
def update_client_task(request, pk):
    try:
        task = ClientTask_Register.objects.get(pk=pk)
        is_new = False
    except ClientTask_Register.DoesNotExist:
        task = None
        is_new = True

    task_name = request.data.get('task_name')
    task_discription = request.data.get('task_discription', '')
    task_file = request.FILES.get('task_file')

    if is_new:
       
        try:
            work = WorkRegister.objects.get(pk=request.data.get('work_id'))
        except WorkRegister.DoesNotExist:
            return Response({"error": "Work ID not found"}, status=400)

        task = ClientTask_Register.objects.create(
            cTcompId=work.wcompId,
            client_Id=work.clientId,
            work_Id=work,
            task_name=task_name,
            task_discription=task_discription,
            task_file=task_file
        )
    else:
        old_name = task.task_name
        task.task_name = task_name
        task.task_discription = task_discription
        if task_file:
            task.task_file = task_file
        task.save()

        work = task.work_Id
        if work:
            task_list = [t.strip() for t in work.tasks.split(',')] if work.tasks else []
            updated_list = [task_name if t == old_name else t for t in task_list]
            work.tasks = ', '.join(updated_list)
            work.save()

    # If new, also add the new task name to WorkRegister.tasks if it's not already there
    if is_new and work:
        task_list = [t.strip() for t in work.tasks.split(',')] if work.tasks else []
        if task_name not in task_list:
            task_list.append(task_name)
            work.tasks = ', '.join(task_list)
            work.save()

    return Response({"message": "Task updated or created successfully", "id": task.id})

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def create_lead_category(request):
    
    serializer = LeadCategory_RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Lead Category created successfully", "data": serializer.data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def lead_category_details(request):
    client_id = request.GET.get('client_id')
    task_name = request.GET.get('task_name')

    if client_id and task_name:
        try:
            lead_categories = LeadCategory_Register.objects.filter(
                cTaskId__client_Id__id=client_id,
                cTaskId__task_name=task_name
            )

            if lead_categories.exists():
                serializer = LeadCategory_RegisterSerializer(lead_categories, many=True)
                return Response(serializer.data)
            else:
                return Response({"message": "No lead category found for this task."}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

    return Response({"error": "Missing parameters"}, status=400)

@api_view(["DELETE"])
def delete_leadcategory(request, cat_id):
    try:
        cat = LeadCategory_Register.objects.get(id=cat_id)
        cat.delete()
        return Response({"status": True, "message": "Category deleted successfully"})
    except LeadCategory_Register.DoesNotExist:
        return Response({"status": False, "message": "Category not found"}, status=404)
    
@api_view(["PUT"])
@parser_classes([MultiPartParser, FormParser])
def update_lead_category(request, pk):
    try:
        lead_cat = LeadCategory_Register.objects.get(pk=pk)
    except LeadCategory_Register.DoesNotExist:
        return Response({"error": "Lead Category not found"}, status=404)

    serializer = LeadCategory_RegisterSerializer(lead_cat, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=200)
    
    return Response(serializer.errors, status=400)

@api_view(['GET'])
def lead_collection_clients(request):
    user_id = request.GET.get("user_id")
    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        company = employee.emp_comp_id
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found or not linked to a company"}, status=400)

    # Get all LeadCategory_Register related to ClientTask_Register of the company
    lead_collections = LeadCategory_Register.objects.filter(
        cTaskId__cTcompId=company
    ).select_related('cTaskId__client_Id')

    data = [
    {
        "id": lead.id,  
        "lead_category_id": lead.id,
        "task_name": lead.cTaskId.task_name,
        "client_name": lead.cTaskId.client_Id.client_name if lead.cTaskId.client_Id else "",
        "client_id": lead.cTaskId.client_Id.id if lead.cTaskId.client_Id else None,  # ✅ Add this line
        "lead_collection_for": lead.lead_collection_for,
        "lc_progress": lead.lc_progress,
        "lc_target": lead.lc_target,
        "lc_target_achieved": lead.lc_target_achived,
    }
    for lead in lead_collections
]

    

    return Response(data,status=200)
    
@api_view(['POST'])
def add_lead_field(request):
    print("Incoming data:", request.data) 
    user_id = request.data.get('user_id')  # Get the user_id from the request
    if not user_id:
        return Response({"error": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        company = employee.emp_comp_id
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found or not linked to a company"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        data = request.data

        # Validate that the client belongs to the same company
        client = ClientRegister.objects.get(id=data['field_clientId'])
        if client.compId != company:
            return Response({"error": "Client does not belong to your company"}, status=status.HTTP_400_BAD_REQUEST)

        category = LeadCategory_Register.objects.get(id=data['field_lead_category'])

        if category.cTaskId and category.cTaskId.work_Id:
            work_reg = category.cTaskId.work_Id
        else:
            return Response({"error": "No Work Register found for the given Lead Category"}, status=status.HTTP_400_BAD_REQUEST)

        existing_fields = LeadField_Register.objects.filter(field_clientId=client, field_lead_category=category)
        if not existing_fields.exists():
            default_fields = [
                {"name": "Full Name", "desc": "Client's full name"},
                {"name": "Email", "desc": "Client's email address"},
                {"name": "Contact Number", "desc": "Client's phone"},
                {"name": "Source", "desc": "Lead source"},
            ]
            for field in default_fields:
                LeadField_Register.objects.create(
                    field_clientId=client,
                    field_lead_category=category,
                    field_work_regId=work_reg,
                    field_name=field["name"],
                    field_discription=field["desc"]
                )

        # Check if the field name already exists
        if LeadField_Register.objects.filter(
            field_clientId=client,
            field_lead_category=category,
            field_name__iexact=data.get('field_name')
        ).exists():
            return Response({"error": f"Field '{data.get('field_name')}' already exists "}, status=status.HTTP_400_BAD_REQUEST)

        # Check if the field is a default field
        default_field_names = ["Full Name", "Email", "Contact Number", "Source"]
        if data.get('field_name', '').strip().lower() in [name.lower() for name in default_field_names]:
            return Response({"error": f"'{data.get('field_name')}' already exists as a default field"},
                            status=status.HTTP_400_BAD_REQUEST)

        # Add the new field
        LeadField_Register.objects.create(
            field_clientId=client,
            field_lead_category=category,
            field_name=data.get('field_name'),
            field_discription=data.get('field_discription', ''),
            field_work_regId=work_reg
        )

        return Response({"message": "Field added successfully"}, status=status.HTTP_201_CREATED)
    
    except ClientRegister.DoesNotExist:
        return Response({"error": "Client not found"}, status=status.HTTP_404_NOT_FOUND)
    
    except LeadCategory_Register.DoesNotExist:
        return Response({"error": "Lead category not found"}, status=status.HTTP_404_NOT_FOUND)
    
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    

@api_view(['GET'])
def get_fields_for_category(request, category_id):
    try:
        fields = LeadField_Register.objects.filter(field_lead_category__id=category_id)
        data = [
            {
                "field_name": field.field_name,
                "field_description": field.field_discription,
            }
            for field in fields
        ]
        return Response(data, status=200)
    except Exception as e:
        return Response({"error": str(e)}, status=400)

@api_view(['POST'])
def employee_schedule_details(request):
    user_id = request.data.get("user_id")
    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=400)

    schedule_date = request.data.get("schedule_date")
    start_time = request.data.get("start_time")

    
    existing_schedule = EmployeeSchedule.objects.filter(
        employee=employee,
        schedule_date=schedule_date,
        start_time=start_time
    ).exists()

    if existing_schedule:
        return Response(
            {"error": "A schedule already exists for this date and time."},
            status=status.HTTP_400_BAD_REQUEST
        )

    schedule_data = {
        "schedule_date": schedule_date,
        "start_time": start_time,
        "end_time": request.data.get("end_time"),
        "schedule_head": request.data.get("schedule_head"),
        "todo_content": request.data.get("todo_content"),
        "employee": employee.id,
    }

    serializer = EmployeeScheduleSerializer(data=schedule_data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_employee_schedule(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        today = date.today()

        schedules = EmployeeSchedule.objects.filter(
            employee=employee,
            schedule_date=today
        ).order_by('start_time')

        serializer = EmployeeScheduleSerializer(schedules, many=True)
        return Response(serializer.data, status=200)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)
    
@api_view(['PUT'])
def update_schedule_status(request, schedule_id):
    try:
        schedule = EmployeeSchedule.objects.get(id=schedule_id)
    except EmployeeSchedule.DoesNotExist:
        return Response({"error": "Schedule not found"}, status=status.HTTP_404_NOT_FOUND)

    # Get the new status from the request
    new_status = request.data.get('status')

    if new_status not in ['pending', 'completed', 'cancelled']:
        return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)

    # Update the status of the schedule
    schedule.schedule_status = new_status
    schedule.save()

    return Response(EmployeeScheduleSerializer(schedule).data, status=status.HTTP_200_OK)

@api_view(["DELETE"])
def delete_schedule(request, schedule_id):
    try:
        schedule = EmployeeSchedule.objects.get(id=schedule_id)
        schedule.delete()
        return Response({"status": True, "message": "schedule deleted successfully"})
    except EmployeeSchedule.DoesNotExist:
        return Response({"status": False, "message": "schedule not found"}, status=404)
    
from django.shortcuts import get_object_or_404   
@api_view(["PUT"])
def update_schedule(request, schedule_id):
    schedule = get_object_or_404(EmployeeSchedule, id=schedule_id)
    serializer = EmployeeScheduleSerializer(schedule, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Schedule updated successfully",
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from django.utils.dateparse import parse_date

@api_view(["GET"])
def All_employeeschedule(request):
    user_id = request.query_params.get("user_id")  # Get user_id from query parameters

    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

    company_id = employee.emp_comp_id_id  # Get company ID
    
    if not company_id:
        return Response({"error": "Employee is not assigned to any company."}, status=400)

    employees = EmployeeRegister_Details.objects.filter(emp_comp_id=company_id)

    # Get all schedules for those employees
    schedules = EmployeeSchedule.objects.filter(employee__in=employees)

    # Handle date filters
    from_date = request.query_params.get("from_date")
    to_date = request.query_params.get("to_date")

    if from_date:
        schedules = schedules.filter(schedule_date__gte=parse_date(from_date)) 
    if to_date:
        schedules = schedules.filter(schedule_date__lte=parse_date(to_date))  

    serializer = EmployeeScheduleSerializer(schedules, many=True)
    return Response(serializer.data)


from datetime import datetime
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def Createemployeeleave(request):
    user_id = request.data.get("user_id")  

    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

    company_id = employee.emp_comp_id_id  
    if not company_id:
        return Response({"error": "Employee is not assigned to any company."}, status=400)

    # Now save the leave request
    data = request.data.copy()
    data['employee'] = employee.id  

    # Calculate the number_of_days if start_date and end_date are provided
    start_date = data.get('start_date')
    end_date = data.get('end_date')
    
    if start_date and end_date:
        start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        end_date = datetime.strptime(end_date, "%Y-%m-%d").date()
        
       
        number_of_days = (end_date - start_date).days + 1 
        data['number_of_days'] = number_of_days
    
    serializer = EmployeeLeaveSerializer(data=data)
    
    if serializer.is_valid():
        leave = serializer.save() 
        return Response({
            "message": "Leave request submitted successfully.",
            "data": EmployeeLeaveSerializer(leave).data
        }, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_employee_leaves(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        leaves = EmployeeLeave.objects.filter(employee=employee).order_by('-applied_date')
        serializer = EmployeeLeaveSerializer(leaves, many=True)
        return Response(serializer.data)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

@api_view(['GET'])
def get_actions_for_employee(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
        actions = ActionTaken.objects.filter(employee=employee).order_by('-action_date')
        serializer = ActionTakenSerializer(actions, many=True)
        return Response(serializer.data)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

class HeadLeaveView(APIView):
    def post(self, request):
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)

            # Copy request data and inject employee (foreign key)
            data = request.data.copy()
            data['employee'] = emp.id
            
            # Parse and calculate number_of_days
            start_date_str = data.get('start_date')
            end_date_str = data.get('end_date')

            if start_date_str and end_date_str:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
                end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
                if end_date < start_date:
                    return Response({'error': 'End date cannot be earlier than start date.'}, status=status.HTTP_400_BAD_REQUEST)

                number_of_days = (end_date - start_date).days + 1
                data['number_of_days'] = number_of_days

            serializer = EmployeeLeaveSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)

            # Get all leave records for the employee
            leaves = EmployeeLeave.objects.filter(employee=emp).order_by('-applied_date')
            serializer = EmployeeLeaveSerializer(leaves, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)
        
        
class HeadLeaveRequestsView(APIView):
    def get(self, request):
        status_filter = request.query_params.get('status', 'pending')

        if status_filter == 'approved':
            leave_requests = EmployeeLeave.objects.filter(status='approved').order_by('-id')
        elif status_filter == 'rejected':
            leave_requests = EmployeeLeave.objects.filter(status='rejected').order_by('-id')
        elif status_filter == 'all':
            leave_requests = EmployeeLeave.objects.all().order_by('-id')
        else:  # Default to pending
            leave_requests = EmployeeLeave.objects.filter(status='pending').order_by('-id')

        serializer = EmployeeLeaveSerializer(leave_requests, many=True)
        return Response({"pending_leave_requests": serializer.data}, status=status.HTTP_200_OK)
    
class HeadLeaveApprovalView(APIView):
    def post(self, request, leave_id):
        try:
            leave = EmployeeLeave.objects.get(id=leave_id)
        except EmployeeLeave.DoesNotExist:
            return Response({"error": "Leave request not found."}, status=status.HTTP_404_NOT_FOUND)

        # Corrected the typo in the key name to 'action'
        action = request.data.get("action")  # Expected actions: "approve" or "reject"

        # Validate the action value
        if action == "approve":
            leave.status = "Approved"
        elif action == "reject":
            leave.status = "Rejected"
        else:
            return Response({"error": "Invalid action. Use 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)

        # Update the status change date when the status is modified
        leave.status_changed_date = timezone.now().date()
        leave.save()

        return Response({"message": f"Leave has been {leave.status} successfully."}, status=status.HTTP_200_OK)


@api_view(["GET"])
def list_employee(request):
    try:
        employees = EmployeeRegister_Details.objects.all()
        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            "status": False,
            "message": "Error retrieving employee data",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
@api_view(["GET", "POST"])
def HeadActionTakenView(request):
    if request.method == "GET":
        try:
            actions = ActionTaken.objects.all().order_by('-action_date')
            serializer = ActionTakenSerializer(actions, many=True)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": False,
                "message": "Error fetching action records",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == "POST":
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()
        data['from_id'] = emp.id
        data['from_name'] = emp.emp_name

        serializer = ActionTakenSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status": True,
                "message": "Action record created successfully",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "status": False,
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT'])
def HeadActiontaken_edit(request, pk):
    try:
        action = ActionTaken.objects.get(id=pk)
    except ActionTaken.DoesNotExist:
        return Response({'detail': 'Action Taken not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        # Get the existing action data
        serializer = ActionTakenSerializer(action)
        return Response(serializer.data)

    elif request.method == 'PUT':
        # Update the action data
        serializer = ActionTakenSerializer(action, data=request.data)
        if serializer.is_valid():
            serializer.save()  # Save the updated action
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(["GET", "POST"])
def HeadFeedbackView(request):
    if request.method == "GET":
        try:
            feedbacks = Feedback.objects.all().order_by('-feedback_date')
            serializer = FeedbackSerializer(feedbacks, many=True)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": False,
                "message": "Error fetching action records",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == "POST":
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()
        data['from_id'] = emp.id
        data['from_name'] = emp.emp_name

        serializer = FeedbackSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status": True,
                "message": "feedback created successfully",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "status": False,
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
            
@api_view(["GET"])
def FilterFeedbackView(request):
    user_id = request.GET.get('user_id')
    selected_value = request.GET.get('value')

    if not user_id:
        return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)
    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

    try:
        if selected_value == '1':
            feedback_data = Feedback.objects.filter(from_id=emp.id).order_by('-id')
        else:
            feedback_data = Feedback.objects.filter(employee=emp).order_by('-id')

        serializer = FeedbackSerializer(feedback_data, many=True)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    
    except Exception as e:
        return Response({
            "status": False,
            "message": "Error filtering feedback",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["GET"])
def list_complaints(request):
    try:
        complaints = Complaint.objects.all()
        serializer = ComplaintsSerializer(complaints, many=True)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            "status": False,
            "message": "Error retrieving complaint data",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        
@api_view(["GET", "POST"])
def HeadComplaintView(request):
    if request.method == "GET":
        try:
            complaints = Complaint.objects.all().order_by('-complaint_date')
            serializer = ComplaintsSerializer(complaints, many=True)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": False,
                "message": "Error fetching complaints",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == "POST":
        complaint_id = request.data.get('complaint_id')
        action = request.data.get('action')

        if not complaint_id:
            return Response({'error': 'Complaint ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        if not action:
            return Response({'error': 'Action is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            complaint = Complaint.objects.get(id=complaint_id)
        except Complaint.DoesNotExist:
            return Response({'error': 'Complaint not found'}, status=status.HTTP_404_NOT_FOUND)

        # Update complaint fields
        complaint.action = action
        complaint.action_date = timezone.now().date()  # Today's date
        complaint.status = 'resolved'  # Always set to resolved
        complaint.save()

        serializer = ComplaintsSerializer(complaint)
        return Response({
            "status": True,
            "message": "Complaint resolved and action updated successfully",
            "data": serializer.data
        }, status=status.HTTP_200_OK)
        
@api_view(['POST'])
def schedule_task(request):
    user_id = request.data.get('employee') 

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data.copy()
    data['employee'] = employee.id 
    data['schedule_date'] = date.today()

    serializer = EmployeeScheduleSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def fetch_schedules(request,id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    fdate = request.data.get('fdate', str(date.today()))
    edate = request.data.get('edate', str(date.today()))
    print(employee.id)
    
    schedules = EmployeeSchedule.objects.filter(
        employee=employee, 
        schedule_date__range=[fdate, edate]
    )

    data = [
        {
            'id': s.id,
            'schedule_date': s.schedule_date,
            'start_time': s.start_time,
            'end_time': s.end_time,
            'schedule_head': s.schedule_head,
            'todo_content': s.todo_content,
            'schedule_status': s.schedule_status,
        }
        for s in schedules
    ]
    return Response(data)

@api_view(['GET'])
def edit_schedule(request, id):
    try:
        schedule = EmployeeSchedule.objects.get(id=id)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = EmployeeScheduleSerializer(schedule)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def update_tl_schedule(request, pk):
    user_id = request.data.get('emp_id')
    try:
        schedule = EmployeeSchedule.objects.get(id=pk)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data.copy()
    data['emp_id'] = employee.id  
    serializer = EmployeeScheduleSerializer(schedule, data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
def delete_tl_schedule(request, pk):
    try:
        print('hi')
        schedule = EmployeeSchedule.objects.get(pk=pk)
        schedule.delete()
        return Response({'message': 'Schedule deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

@api_view(['PATCH'])
def update_tl_schedule_status(request, pk):
    try:
        schedule = EmployeeSchedule.objects.get(pk=pk)
        schedule.schedule_status = 'completed' if schedule.schedule_status == 'pending' else 'pending'
        schedule.save()
        return Response({'message': 'Status updated successfully'}, status=status.HTTP_200_OK)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    

@api_view(['GET'])
def get_employees_under_tl(request, tl_id):
    try:
        team_lead = EmployeeRegister_Details.objects.get(logreg_id=tl_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        allocations = AllocationDetails.objects.filter(team_lead_id=team_lead.id)

        employees = [
            {
                "id": allocation.employee.id,
                "name": allocation.employee.emp_name
            }
            for allocation in allocations
            if allocation.employee is not None
        ]

        return Response({
            "team_lead_id": team_lead.id,
            "employees": employees
        })

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def schedule_employee_task(request):
    data = request.data.copy()
    data['schedule_date'] = date.today()
    serializer = EmployeeScheduleSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def fetch_employee_schedules(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', str(date.today()))
    edate = request.data.get('edate', str(date.today()))


    
    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)


    schedules = EmployeeSchedule.objects.filter(
        employee__id__in=employee_ids,
        schedule_date__range=[fdate, edate]
    )

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'employee_name': s.employee.emp_name,
            'schedule_date': s.schedule_date,
            'start_time': s.start_time,
            'end_time': s.end_time,
            'schedule_head': s.schedule_head,
            'todo_content': s.todo_content,
            'schedule_status': s.schedule_status,
        }
        for s in schedules
    ]

    return Response(data)

@api_view(['POST'])
def ApplyTLleave(request):
    user_id = request.data.get('employee') 

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data.copy()
    data['employee'] = employee.id 
    data['applied_date'] = date.today()
    try:
        start_date = datetime.strptime(data.get('start_date'), "%Y-%m-%d").date()
        end_date = datetime.strptime(data.get('end_date'), "%Y-%m-%d").date()
    except Exception as e:
        return Response({'error': 'Invalid date format. Expected YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

    if end_date < start_date:
        return Response({'error': 'End date cannot be before start date.'}, status=status.HTTP_400_BAD_REQUEST)

    data['number_of_days'] = (end_date - start_date).days + 1

    serializer = EmployeeLeaveSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def fetch_employee_leaves(request, id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()

    if fdate and edate:
        leaves = EmployeeLeave.objects.filter(
            employee=employee,
            start_date__lte=edate,
            end_date__gte=fdate
        )
    else:
        leaves = EmployeeLeave.objects.filter(employee=employee)

    data = [
        {
            'id': leave.id,
            'schedule_date': leave.applied_date,
            'leave_start_date': leave.start_date,
            'leave_end_date': leave.end_date,
            'leave_type': leave.leave_type,
            'leave_reason': leave.reason,
            'leave_status': leave.status,
        }
        for leave in leaves
    ]

    return Response(data)

@api_view(['POST'])
def fetch_employee_leaves_under_TL(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    leaves = EmployeeLeave.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        leaves = leaves.filter(employee__id=emp_id)

    if fdate and edate:
        leaves = leaves.filter(start_date__lte=edate, end_date__gte=fdate)

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.applied_date,
            'leave_start_date': s.start_date,
            'leave_end_date': s.end_date,
            'leave_type': s.leave_type,
            'leave_reason': s.reason,
            'leave_status': s.status,
            'no_of_days':s.number_of_days,
        }
        for s in leaves
    ]
    return Response(data)

@api_view(['POST'])
def action_taken_by_tl(request):
    user_id = request.data.get('user_id') 

    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data.copy()
    data['from_id'] = tl.id
    data['from_name'] = tl.emp_name
    data['action_date'] = date.today()

    

    serializer = ActionTakenSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_actions_by_tl(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)
    actions = ActionTaken.objects.filter(employee__id__in=employee_ids)

    data = []
    for s in actions:
        formatted_date = s.action_date.strftime('%B %d, %Y') if s.action_date else ''

        data.append({
            'id': s.id,
            'act_date': formatted_date,
            'employee_name':s.employee.emp_name,
            'from_name': s.from_name,
            'act_reason': s.act_reason,
            'act_head': s.act_head,
            'act_content': s.act_content
        })
    
    return Response(data)

@api_view(['GET'])
def get_action_details_tl(request, id):
    try:
        action = ActionTaken.objects.get(id=id)
    except ActionTaken.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = ActionTakenSerializer(action)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def update_action_by_tl(request,id):
    user_id = request.data.get('user_id')
    try:
        action = ActionTaken.objects.get(id=id)
    except ActionTaken.DoesNotExist:
        return Response({'error': 'Action not found'}, status=status.HTTP_404_NOT_FOUND)
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data.copy()
    data['from_id'] = tl.id
    data['from_name'] = tl.emp_name
    serializer = ActionTakenSerializer(action, data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def list_actions_of_tl(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    actions = ActionTaken.objects.filter(employee = tl.id)

    data = []
    for s in actions:
        formatted_date = s.action_date.strftime('%B %d, %Y') if s.action_date else ''

        data.append({
            'id': s.id,
            'act_date': formatted_date,
            'employee_name':s.employee.emp_name,
            'from_name': s.from_name,
            'act_reason': s.act_reason,
            'act_head': s.act_head,
            'act_content': s.act_content
        })
    
    return Response(data)

@api_view(['GET'])
def edit_employee_schedule(request, id):
    try:
        schedule = EmployeeSchedule.objects.get(id=id)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = EmployeeScheduleSerializer(schedule)
    data = serializer.data
    data['employee_name'] = schedule.employee.emp_name
    return Response(data, status=status.HTTP_200_OK)


@api_view(['PUT'])
def update_employee_schedule(request, pk):
    try:
        schedule = EmployeeSchedule.objects.get(id=pk)
    except EmployeeSchedule.DoesNotExist:
        return Response({'error': 'Schedule not found'}, status=status.HTTP_404_NOT_FOUND)
    data = request.data.copy()
    serializer = EmployeeScheduleSerializer(schedule, data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def TLAddFeedback(request):
    user_id = request.data.get('from_id')  
    employee_id = request.data.get('employee')
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        employee = EmployeeRegister_Details.objects.get(id=employee_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    data = request.data.copy()
    data['employee'] = employee.id
    data['from_id'] = tl.id
    data['from_name'] = tl.emp_name
    data['feedback_date'] = date.today()
    
    serializer = FeedbackSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def fetch_feedbacks_tl(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    feedbacks = Feedback.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        feedbacks = feedbacks.filter(employee__id=emp_id)

    if fdate and edate:
        try:
            fdate_obj = datetime.strptime(fdate, "%Y-%m-%d").date()
            edate_obj = datetime.strptime(edate, "%Y-%m-%d").date()
            feedbacks = feedbacks.filter(feedback_date__range=[fdate_obj, edate_obj])
        except ValueError:
            return Response({'error': 'Invalid date format. Expected YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'date': s.feedback_date,
            'feedback_content':s.feedback_content,
        }
        for s in feedbacks
    ]
    return Response(data)

@api_view(['GET'])
def list_complaints_by_tl(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)
    complaints = Complaint.objects.filter(employee__id__in=employee_ids)

    data = []
    for s in complaints:
        formatted_date = s.complaint_date.strftime('%B %d, %Y') if s.complaint_date else ''

        data.append({
            'complaint_id': s.id,
            'act_date': formatted_date,
            'employee_name':s.employee.emp_name,
            'act_action': s.action,
            'act_head': s.compaint_head,
            'act_content': s.compaint_content
        })
    
    return Response(data)

@api_view(['POST'])
def TLComplaintAction(request):
    try:
        user_id = request.data.get('user_id')
        complaint_id = request.data.get('complaint_id')
        act_action = request.data.get('act_action')

        if not all([user_id, complaint_id, act_action]):
            return Response({"error": "Missing required fields."}, status=status.HTTP_400_BAD_REQUEST)

        complaint = Complaint.objects.get(id=complaint_id)

        complaint.action = act_action
        complaint.action_date = date.today()
        complaint.save()

        serializer = ComplaintsSerializer(complaint)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except Complaint.DoesNotExist:
        return Response({"error": "Complaint not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class HRLeaveView(APIView):
    def post(self, request):
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)

            # Copy request data and inject employee (foreign key)
            data = request.data.copy()
            data['employee'] = emp.id
            
            # Parse and calculate number_of_days
            start_date_str = data.get('start_date')
            end_date_str = data.get('end_date')

            if start_date_str and end_date_str:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
                end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
                if end_date < start_date:
                    return Response({'error': 'End date cannot be earlier than start date.'}, status=status.HTTP_400_BAD_REQUEST)

                number_of_days = (end_date - start_date).days + 1
                data['number_of_days'] = number_of_days

            serializer = EmployeeLeaveSerializer(data=data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)

            # Get all leave records for the employee
            leaves = EmployeeLeave.objects.filter(employee=emp).order_by('-applied_date')
            serializer = EmployeeLeaveSerializer(leaves, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)
        
class HRActionView(APIView):
    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)

            # Get all leave records for the employee
            actions = ActionTaken.objects.filter(employee=emp).order_by('-action_date')
            serializer = ActionTakenSerializer(actions, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)
        
@api_view(["GET", "POST"])
def HRFeedbackView(request):
    if request.method == "GET":
        try:
            feedbacks = Feedback.objects.all().order_by('-feedback_date')
            serializer = FeedbackSerializer(feedbacks, many=True)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": False,
                "message": "Error fetching action records",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == "POST":
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()
        data['from_id'] = emp.id
        data['from_name'] = emp.emp_name

        serializer = FeedbackSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status": True,
                "message": "feedback created successfully",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "status": False,
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
            
@api_view(["GET"])
def HRFilterFeedbackView(request):
    user_id = request.GET.get('user_id')
    selected_value = request.GET.get('value')

    if not user_id:
        return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)
    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

    try:
        if selected_value == '1':
            feedback_data = Feedback.objects.filter(from_id=emp.id).order_by('-id')
        else:
            feedback_data = Feedback.objects.filter(employee=emp).order_by('-id')

        serializer = FeedbackSerializer(feedback_data, many=True)
        return Response({
            "status": True,
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    
    except Exception as e:
        return Response({
            "status": False,
            "message": "Error filtering feedback",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["GET", "POST"])
def HRComplaintView(request):
    if request.method == "GET":
        try:
            complaints = Complaint.objects.all().order_by('-complaint_date')
            serializer = ComplaintsSerializer(complaints, many=True)
            return Response({
                "status": True,
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": False,
                "message": "Error fetching action records",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == "POST":
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'User ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = LogRegister_Details.objects.get(id=user_id)
            emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        except LogRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee record not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()

        serializer = ComplaintsSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                "status": True,
                "message": "complaint created successfully",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "status": False,
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
@api_view(['GET'])
def get_employees(request):
    try:
        user_id = request.query_params.get("user_id")

        logged_emp = EmployeeRegister_Details.objects.get(logreg_id__id=user_id)
        company_id = logged_emp.emp_comp_id.id

        # Filter employees by company and designation
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company_id,
                emp_designation_id__dashboard_id__in=["Data_Manager", "Digital_Marketing_Head"]

        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response(serializer.data)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Logged-in employee not found"}, status=404)
    
@api_view(['POST'])
def add_feedback(request):
    from_user_id = request.data.get("user_id")  
    to_employee_id = request.data.get("employee_id") 
    feedback_content = request.data.get("feedback_content")

    if not from_user_id or not to_employee_id or not feedback_content:
        return Response({"error": "All fields are required."}, status=400)

    try:
        from_emp = EmployeeRegister_Details.objects.get(logreg_id=from_user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Sender employee not found."}, status=404)

    try:
        to_emp = EmployeeRegister_Details.objects.get(id=to_employee_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Target employee not found."}, status=404)

    feedback = Feedback.objects.create(
        employee=to_emp,
        from_id=from_emp.id,
        from_name=from_emp.emp_name,
        feedback_content=feedback_content
    )

    return Response({"message": "Feedback submitted successfully."}, status=status.HTTP_201_CREATED)

@api_view(['GET'])
def get_feedbacks(request):
    user_id = request.GET.get("user_id") 
    feedback_type = request.GET.get("type")

    if not user_id or not feedback_type:
        return Response({"error": "Missing parameters"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

    if feedback_type == "given":
        feedbacks = Feedback.objects.filter(from_id=employee.id)
    elif feedback_type == "received":
        feedbacks = Feedback.objects.filter(employee=employee)
    else:
        return Response({"error": "Invalid type"}, status=400)

    data = [{
        "from_name": f.from_name,
        "to_name": f.employee.emp_name if f.employee else "Unknown",
        "content": f.feedback_content,
        "date": f.feedback_date.strftime("%Y-%m-%d") if f.feedback_date else ""
    } for f in feedbacks]

    return Response(data, status=200)


@api_view(['POST'])
def add_complaint(request):
    user_id = request.data.get("user_id")
    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=400)

    complain_data = {
        "compaint_head":request.data.get("compaint_head"),
        "compaint_content": request.data.get("compaint_content"),
         "employee": employee.id,
    }

    serializer = ComplaintsSerializer(data=complain_data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_all_complaints(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=400)

    complaints = Complaint.objects.filter(employee=employee).order_by('-complaint_date')
    serializer = ComplaintsSerializer(complaints, many=True)
    return Response(serializer.data, status=200)

@api_view(['GET'])
def get_allemployees(request):
    try:
        user_id = request.query_params.get("user_id")

        logged_emp = EmployeeRegister_Details.objects.get(logreg_id__id=user_id)
        company_id = logged_emp.emp_comp_id.id

        # Filter employees by company and designation
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company_id,
                emp_designation_id__dashboard_id__in=["Data_Manager", "Team_Lead","Executive","Telecaller"]

        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response(serializer.data)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Logged-in employee not found"}, status=404)

@api_view(['POST'])
def create_employeeschedule(request):
    try:
        data = request.data
        emp_id = data.get("employee")
        employee = EmployeeRegister_Details.objects.get(id=emp_id)

        schedule = EmployeeSchedule.objects.create(
            employee=employee,
            start_time=data.get("start_time"),
            end_time=data.get("end_time"),
            schedule_date=data.get("schedule_date"),
            schedule_head=data.get("schedule_head"),
            todo_content=data.get("todo_content"),
        )

        serializer = EmployeeScheduleSerializer(schedule)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(["GET"])
def get_employeeschedule(request):
    user_id = request.query_params.get("user_id")

    if not user_id:
        return Response({"error": "User ID is required"}, status=400)

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

    # Filter only this employee's schedules
    schedules = EmployeeSchedule.objects.filter(employee=employee)


    from_date = request.query_params.get("from_date")
    to_date = request.query_params.get("to_date")

    if from_date:
        schedules = schedules.filter(schedule_date__gte=parse_date(from_date))
    if to_date:
        schedules = schedules.filter(schedule_date__lte=parse_date(to_date))

    serializer = EmployeeScheduleSerializer(schedules, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def get_today_schedule(request):
    try:
        user_id = request.query_params.get("user_id")
        employee_id = request.query_params.get("employee_id")
        today = date.today()

        logged_emp = EmployeeRegister_Details.objects.get(logreg_id__id=user_id)
        company_id = logged_emp.emp_comp_id.id

        filters = {
            "schedule_date": today,
            "employee__emp_comp_id": company_id,
        }

        if employee_id:
            filters["employee_id"] = employee_id

        allowed_roles = ["Data_Manager", "Team_Lead", "Executive", "Telecaller"]
        schedules = EmployeeSchedule.objects.filter(**filters).select_related("employee").filter(
            employee__emp_designation_id__dashboard_id__in=allowed_roles
        )

        serializer = EmployeeScheduleSerializer(schedules, many=True)
        data = serializer.data

        # Inject emp_name manually
        for i, sched in enumerate(schedules):
            data[i]["emp_name"] = sched.employee.emp_name if sched.employee else ""

        return Response(data)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Logged-in employee not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['GET'])
def get_filtered_schedules(request):
    try:
        user_id = request.query_params.get("user_id")
        employee_id = request.query_params.get("employee_id")
        from_date = request.query_params.get("from_date")
        to_date = request.query_params.get("to_date")

        logged_emp = EmployeeRegister_Details.objects.get(logreg_id__id=user_id)
        company_id = logged_emp.emp_comp_id.id

        filters = {
            "employee__emp_comp_id": company_id,
        }

        if employee_id:
            filters["employee__id"] = int(employee_id)

        if from_date:
            filters["schedule_date__gte"] = parse_date(from_date)
        if to_date:
            filters["schedule_date__lte"] = parse_date(to_date)
      


        allowed_roles = ["Data_Manager", "Team_Lead", "Executive", "Telecaller"]

        schedules = EmployeeSchedule.objects.filter(**filters).select_related("employee").filter(
            employee__emp_designation_id__dashboard_id__in=allowed_roles
        ).order_by("-schedule_date")

        serializer = EmployeeScheduleSerializer(schedules, many=True)
        data = serializer.data

        for i, sched in enumerate(schedules):
            data[i]["emp_name"] = sched.employee.emp_name if sched.employee else ""

        return Response(data)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Logged-in employee not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)
        
@api_view(['GET'])
def get_employees_under_tl_employee_section(request, tl_id):
    try:
        team_lead = EmployeeRegister_Details.objects.get(logreg_id=tl_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        allocations = AllocationDetails.objects.filter(team_lead_id=team_lead.id)

        employees = [
            {
                "id": allocation.employee.id,
                "name": allocation.employee.emp_name,
                "email":allocation.employee.emp_email,
                "phone":allocation.employee.emp_contact_no,
                "reg_date":allocation.employee.emp_reg_date,
                "dept":allocation.employee.emp_department_id.dept_name,
                "desig_name":allocation.employee.emp_designation_id.desig_name,
                "emp_active_status":allocation.employee.emp_active_status,
                "emp_verify_status":allocation.employee.emp_verify_status,
                "emp_regid":allocation.employee.emp_regId
            }
            for allocation in allocations
            if allocation.employee is not None
        ]

        return Response({
            "team_lead_id": team_lead.id,
            "employees": employees,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_employee_leaves_under_TL_section(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    leaves = EmployeeLeave.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        leaves = leaves.filter(employee__id=emp_id)

    if fdate and edate:
        leaves = leaves.filter(start_date__lte=edate, end_date__gte=fdate)

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.applied_date,
            'leave_start_date': s.start_date,
            'leave_end_date': s.end_date,
            'leave_type': s.leave_type,
            'leave_reason': s.reason,
            'leave_status': s.status,
            'no_of_days':s.number_of_days,
            'designation':s.employee.emp_designation_id.desig_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in leaves
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_schedules_under_TL_section(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)
    schedules = EmployeeSchedule.objects.filter(employee__in=employee_ids)
    if emp_id:
        schedules = schedules.filter(employee=emp_id)

    if fdate and edate:
        schedules = schedules.filter(schedule_date__range=[fdate, edate])

    data = [
        {
            'id': s.id,
            # 'employee_id': s.employee,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.schedule_date,
            'start_date': s.start_time,
            'end_date': s.end_time,
            'schedule_head': s.schedule_head,
            'schedule_content': s.todo_content,
            'schedule_status': s.schedule_status,
            'designation':s.employee.emp_designation_id.desig_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in schedules
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_action_under_TL_section(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    actions = ActionTaken.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        actions = actions.filter(employee__id=emp_id)

    if fdate and edate:
        actions = actions.filter(action_date__range=[fdate, edate])

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.action_date,
            'reason': s.act_reason,
            'head': s.act_head,
            'content':s.act_content,
            'leave_status': s.status,
            'designation':s.employee.emp_designation_id.desig_name,
            'taken_by':s.from_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in actions
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_feedback_under_TL_section(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    feedbacks = Feedback.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        feedbacks = feedbacks.filter(employee__id=emp_id)

    if fdate and edate:
        feedbacks = feedbacks.filter(feedback_date__range=[fdate, edate])

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'date': s.feedback_date,
            'from_name': s.from_name,
            'feedback': s.feedback_content,
            'designation':s.employee.emp_designation_id.desig_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in feedbacks
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_complaints_under_TL_section(request, id):
    try:
        tl = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    employee_ids = AllocationDetails.objects.filter(team_lead=tl).values_list('employee__id', flat=True)

    complaints = Complaint.objects.filter(employee__id__in=employee_ids)

    if emp_id:
        complaints = complaints.filter(employee__id=emp_id)

    if fdate and edate:
        complaints = complaints.filter(complaint_date__range=[fdate, edate])

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'date': s.complaint_date,
            'complaint': s.compaint_head,
            'content': s.compaint_content,
            'designation':s.employee.emp_designation_id.desig_name,
            'action':s.action,
            'action_date':s.action_date,
            'emp_id':s.employee.emp_regId
            
        }
        for s in complaints
    ]
    return Response(data)

@api_view(['GET'])
def get_employees_under_head_employee_section(request, tl_id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=tl_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        dept = EmployeeRegister_Details.objects.filter(emp_department_id=head.emp_department_id)
        employees = [
            {
                "id": dept.id,
                "name": dept.emp_name,
                "email":dept.emp_email,
                "dept":dept.emp_department_id.dept_name,
                "desig_name":dept.emp_designation_id.desig_name,
                "emp_regid":dept.emp_regId
            }
            for dept in dept
            if dept is not None
        ]

        return Response({
            "head_id": head.id,
            "employees": employees,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def fetch_designations_for_head(request,id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        desig = DesignationRegister_Details.objects.filter(dept_id=head.emp_department_id)
        designation = [
            {
                "desig_id": desig.id,
                "desig_name":desig.desig_name,
            }
            for desig in desig
            if desig is not None
        ]
        return Response({
            "head_id": head.id,
            "designation": designation,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def update_employee_designation_by_head(request, id):
    try:
        employee = EmployeeRegister_Details.objects.get(id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

    designation_id = request.data.get('designation_id')

    if not designation_id:
        return Response({'error': 'designation_id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        designation = DesignationRegister_Details.objects.get(id=designation_id)
    except DesignationRegister_Details.DoesNotExist:
        return Response({'error': 'Designation not found'}, status=status.HTTP_404_NOT_FOUND)
    
    log_id = employee.logreg_id_id
    try:
        user_object = LogRegister_Details.objects.get(id = log_id)
    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'user_object not found'}, status=status.HTTP_404_NOT_FOUND)
    
    try:
        employ_object = EmployeeRegister_Details.objects.get(logreg_id = user_object)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee_object not found'}, status=status.HTTP_404_NOT_FOUND)
    
    try:
        allocations = AllocationDetails.objects.filter(
            Q(employee=employ_object) | Q(team_lead=employ_object)
        )
        allocations.delete()
    except Exception as e:
        return Response({'error': f'Error deleting allocation records: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    position = designation.dashboard_id
    user_object.position = position
    user_object.save()
    employee.emp_designation_id = designation
    employee.save()

    return Response({'message': 'Designation updated successfully'}, status=status.HTTP_200_OK)

@api_view(['GET'])
def fetch_tl_for_head(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        team_lead_designation = DesignationRegister_Details.objects.get(desig_name__iexact="TEAM LEAD")
        team_leads = EmployeeRegister_Details.objects.filter(
            emp_department_id=head.emp_department_id,
            emp_designation_id=team_lead_designation
        )

        allocation_counts = AllocationDetails.objects.filter(
            team_lead__in=team_leads,
            allocate_status=1
        ).values('team_lead_id').annotate(count=Count('employee'))

        count_map = {item['team_lead_id']: item['count'] for item in allocation_counts}

        team_lead_list = [
            {
                "tl_id": emp.id,
                "tl_name": emp.emp_name,
                "count": count_map.get(emp.id, 0)
            }
            for emp in team_leads
        ]

        return Response({
            "head_id": head.id,
            "tl": team_lead_list,
        }, status=status.HTTP_200_OK)

    except DesignationRegister_Details.DoesNotExist:
        return Response({"error": "TEAM LEAD designation not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def fetch_employees_without_allocation_for_head(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        executive_designation = DesignationRegister_Details.objects.get(desig_name__iexact="EXECUTIVE")

        executives = EmployeeRegister_Details.objects.filter(
            emp_department_id=head.emp_department_id,
            emp_designation_id=executive_designation
        )

        allocated_employee_ids = AllocationDetails.objects.values_list('employee_id', flat=True)

        unallocated_executives = executives.exclude(id__in=allocated_employee_ids)

        employee_list = [
            {
                "employee_id": emp.id,
                "emp_name": emp.emp_name,
                "emp_dept":emp.emp_department_id.dept_name,
                "emp_desig":emp.emp_designation_id.desig_name
            }
            for emp in unallocated_executives
        ]

        return Response({
            "head_id": head.id,
            "employee": employee_list,
        }, status=status.HTTP_200_OK)

    except DesignationRegister_Details.DoesNotExist:
        return Response({"error": "EXECUTIVE designation not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def allocate_employees_for_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee (head) not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    team_lead_id = request.data.get('alocated_to')
    selected_emp_ids = request.data.get('selected_emp', [])

    if not team_lead_id or not selected_emp_ids:
        return Response({'error': 'Team lead and employee list are required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        team_lead = EmployeeRegister_Details.objects.get(id=team_lead_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team lead not found.'}, status=status.HTTP_400_BAD_REQUEST)

    for emp_id in selected_emp_ids:
        try:
            employee = EmployeeRegister_Details.objects.get(id=emp_id)
            AllocationDetails.objects.create(
                employee=employee,
                team_lead=team_lead,
                allocate_status=1,
                allocation_date=date.today()
            )
        except EmployeeRegister_Details.DoesNotExist:
            continue

    return Response({'message': 'Employees allocated successfully.'}, status=status.HTTP_201_CREATED)

@api_view(['GET'])
def fetch_employees_allocated_for_head(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        allocation = AllocationDetails.objects.filter(team_lead__emp_department_id = head.emp_department_id)

        employee_list = [
            {
                "allocation_id": emp.id,
                "emp_name": emp.employee.emp_name,
                "tl_name":emp.team_lead.emp_name,
                "emp_id":emp.employee_id
            }
            for emp in allocation
        ]

        return Response({
            "head_id": head.id,
            "employee": employee_list,
        }, status=status.HTTP_200_OK)

    except AllocationDetails.DoesNotExist:
        return Response({"error": "Allocation details not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def reallocate_employee_for_head(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee (head) not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    team_lead_id = request.data.get('alocated_to')
    selected_emp_ids = request.data.get('selected_emp')
    allocation_id = request.data.get('allocation_id')

    if not team_lead_id or not selected_emp_ids or not allocation_id:
        return Response({'error': 'Team lead, allocation id and employee id are required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        team_lead = EmployeeRegister_Details.objects.get(id=team_lead_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team lead not found.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        employee = EmployeeRegister_Details.objects.get(id=selected_emp_ids)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Employee not found.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        allocation = AllocationDetails.objects.get(id = allocation_id)
    except AllocationDetails.DoesNotExist:
        return Response({'error': 'Allocation not found.'}, status=status.HTTP_400_BAD_REQUEST)
    
    allocation.employee = employee
    allocation.team_lead = team_lead
    allocation.save()

    return Response({'message': 'Employees reallocated successfully.'}, status=status.HTTP_201_CREATED)

@api_view(['POST'])
def fetch_employee_feedback_under_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Head not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    emp_id = request.data.get('empId')
    filter_type = request.data.get('filterType', '')

    department_id = head.emp_department_id_id
    feedbacks = Feedback.objects.filter(employee__emp_department_id_id=department_id)

    if emp_id:
        feedbacks = feedbacks.filter(employee__id=emp_id)
    if filter_type =='all':
        feedbacks = feedbacks
    if filter_type == 'given':
        feedbacks = feedbacks.filter(from_name=head.emp_name)
    elif filter_type == 'received':
        feedbacks = feedbacks.filter(employee = head)

    data = [
        {
            'id': fb.id,
            'employee_id': fb.employee.id,
            'leave_employee_name': fb.employee.emp_name,
            'date': fb.feedback_date,
            'from_name': fb.from_name,
            'feedback': fb.feedback_content,
            'designation': fb.employee.emp_designation_id.desig_name,
            'emp_id': fb.employee.emp_regId
        }
        for fb in feedbacks
    ]

    return Response(data)

@api_view(['POST'])
def fetch_employee_leaves_under_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response(
            {'error': 'Team Lead not found for the given user ID.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    department_id = head.emp_department_id_id
    leaves = EmployeeLeave.objects.filter(employee__emp_department_id_id=department_id)

    if emp_id and not fdate and not edate:
        leaves = leaves.filter(employee__id=emp_id)
    elif fdate and edate:
        if emp_id:
            leaves = leaves.filter(employee__id=emp_id)
        leaves = leaves.filter(start_date__lte=edate, end_date__gte=fdate)
    else:
        today = str(date.today())
        leaves = leaves.filter(start_date__lte=today, end_date__gte=today)

    data = [
        {
            'id': leave.id,
            'employee_id': leave.employee.id,
            'leave_employee_name': leave.employee.emp_name,
            'applied_date': leave.applied_date,
            'leave_start_date': leave.start_date,
            'leave_end_date': leave.end_date,
            'leave_type': leave.leave_type,
            'leave_reason': leave.reason,
            'leave_status': leave.status,
            'no_of_days': leave.number_of_days,
            'designation': leave.employee.emp_designation_id.desig_name,
            'emp_id': leave.employee.emp_regId
        }
        for leave in leaves
    ]

    return Response(data, status=status.HTTP_200_OK)

@api_view(['POST'])
def fetch_employee_schedules_under_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)
    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    department_id = head.emp_department_id_id
    schedules = EmployeeSchedule.objects.filter(employee__emp_department_id_id=department_id)
    if emp_id and not fdate and not edate:
        schedules = schedules.filter(employee=emp_id)

    elif fdate and edate:
        if emp_id:
            schedules = schedules.filter(employee=emp_id)
        schedules = schedules.filter(schedule_date__range=[fdate, edate])

    else:
        today = str(date.today())
        schedules = schedules.filter(schedule_date = today)
    data = [
        {
            'id': s.id,
            # 'employee_id': s.employee,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.schedule_date,
            'start_date': s.start_time,
            'end_date': s.end_time,
            'schedule_head': s.schedule_head,
            'schedule_content': s.todo_content,
            'schedule_status': s.schedule_status,
            'designation':s.employee.emp_designation_id.desig_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in schedules
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_action_under_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    department_id = head.emp_department_id_id

    actions = ActionTaken.objects.filter(employee__emp_department_id_id=department_id)

    if emp_id and not fdate and not edate:
        actions = actions.filter(employee=emp_id)

    elif fdate and edate:
        if emp_id:
            actions = actions.filter(employee=emp_id)
        actions = actions.filter(action_date__range=[fdate, edate])

    else:
        today = str(date.today())
        actions = actions.filter(action_date = today)

    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'applied_date': s.action_date,
            'reason': s.act_reason,
            'head': s.act_head,
            'content':s.act_content,
            'leave_status': s.status,
            'designation':s.employee.emp_designation_id.desig_name,
            'taken_by':s.from_name,
            'emp_id':s.employee.emp_regId
            
        }
        for s in actions
    ]
    return Response(data)

@api_view(['POST'])
def fetch_employee_complaints_under_head_section(request, id):
    try:
        head = EmployeeRegister_Details.objects.get(logreg_id=id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Team Lead not found for the given user ID.'}, status=status.HTTP_400_BAD_REQUEST)

    fdate = request.data.get('fdate', '').strip()
    edate = request.data.get('edate', '').strip()
    emp_id = request.data.get('empId')

    department_id = head.emp_department_id_id

    complaints = Complaint.objects.filter(employee__emp_department_id_id=department_id)

    if emp_id and not fdate and not edate:
        complaints = complaints.filter(employee=emp_id)

    elif fdate and edate:
        if emp_id:
            complaints = complaints.filter(employee=emp_id)
        complaints = complaints.filter(complaint_date__range=[fdate, edate])

    else:
        today = str(date.today())
        complaints = complaints.filter(complaint_date = today)


    data = [
        {
            'id': s.id,
            'employee_id': s.employee.id,
            'leave_employee_name': s.employee.emp_name,
            'date': s.complaint_date,
            'complaint': s.compaint_head,
            'content': s.compaint_content,
            'designation':s.employee.emp_designation_id.desig_name,
            'action':s.action,
            'action_date':s.action_date,
            'emp_id':s.employee.emp_regId
            
        }
        for s in complaints
    ]
    return Response(data)

@api_view(["GET"])
def list_work_assign(request, user_id):
    user = LogRegister_Details.objects.get(id=user_id)
    emp = EmployeeRegister_Details.objects.get(logreg_id=user)
    work = WorkRegister.objects.filter(wcompId=emp.emp_comp_id)
    serializer = WorkRegisterSerializer(work, many=True)
    return Response(
        {"status": True, "data": serializer.data},
        status=status.HTTP_200_OK,
    )
    
@api_view(["GET"])
def list_team_leads(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        team_leads = EmployeeRegister_Details.objects.filter(
            emp_comp_id=emp.emp_comp_id,
            emp_verify_status="Approved",
            emp_active_status="Active",
            logreg_id__position="Team_Lead"
        )
        serializer = EmployeeRegister_DetailsSerializer(team_leads, many=True)
        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK
        )
    except LogRegister_Details.DoesNotExist:
        return Response({"status": False, "error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"status": False, "error": "Employee not found"}, status=status.HTTP_404_NOT_FOUND)
    
@api_view(["GET"])
def list_work_and_tasks(request, user_id):
    try:
        # Get user and employee details
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)

        # Fetch work entries related to the employee's company
        work_entries = WorkRegister.objects.filter(wcompId=emp.emp_comp_id)
        work_serializer = WorkRegisterSerializer(work_entries, many=True)

        # Fetch client tasks related to the employee's company
        client_tasks = ClientTask_Register.objects.filter(cTcompId=emp.emp_comp_id)
        task_serializer = ClientTask_RegisterSerializer(client_tasks, many=True)

        lead = LeadCategory_Register.objects.filter(cTaskId__in=client_tasks)
        lead_serializer = LeadCategory_RegisterSerializer(lead, many=True)

        # Return both sets of data in a single response
        return Response(
            {
                "status": True,
                "work_register": work_serializer.data,
                "client_task_data": task_serializer.data,
                "lead_collection": lead_serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    except LogRegister_Details.DoesNotExist:
        return Response({"status": False, "message": "User not found!"}, status=status.HTTP_400_BAD_REQUEST)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"status": False, "message": "Employee not found!"}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({"status": False, "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)    
    
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def add_work_allocation(request, work_regId):
    try:
        team_lead_id = request.data.get("team_lead")
        client_task_id = request.data.get("client_task")
        wad_lead_category = request.data.get("wad_task_category", "").strip()
        criteria = request.data.get("criteria", "").strip()
        work_type = request.data.get("work_type", "Group_work")
        from_date = request.data.get("from_date")
        due_date = request.data.get("due_date")
        target = request.data.get("target", 0)
        description = request.data.get("description", "").strip() or "No description provided"
        social_media_platforms = request.data.get("social_media_platforms")
        instagram_target = int(request.data.get("instagram_target", 0))
        facebook_target = int(request.data.get("facebook_target", 0))
        twitter_target = int(request.data.get("twitter_target", 0))
        file = request.FILES.get("file", None)

        # Validate and convert target
        try:
            target = int(target)
            if target < 0:
                raise ValueError
        except (ValueError, TypeError):
            return Response({"status": False, "message": "Target must be a valid positive integer."}, status=status.HTTP_400_BAD_REQUEST)

        # Fetch related objects
        try:
            task = ClientTask_Register.objects.get(id=client_task_id)
            team_lead = EmployeeRegister_Details.objects.get(id=team_lead_id)
            workReg = WorkRegister.objects.get(id=work_regId)
        except ObjectDoesNotExist:
            return Response({"status": False, "message": "Invalid Task, Team Lead, or Work Register ID."}, status=status.HTTP_400_BAD_REQUEST)

        # Update WorkRegister status
        workReg.allocated_emp.add(team_lead)
        workReg.work_allocate_status = 1
        workReg.save()

        # Create WorkAssign entry
        work_assign = WorkAssign.objects.create(
            company=workReg.wcompId,
            client=task.client_Id,
            work_register=workReg,
            team_lead=team_lead,
            criteria=criteria,
            work_type=work_type,
            from_date=from_date,
            due_date=due_date,
            target=target,
            social_media_platforms=social_media_platforms,
            instagram_target=instagram_target,
            facebook_target=facebook_target,
            twitter_target=twitter_target,
            description=description,
            file=file,
        )

        # Assign task
        work_assign.client_task.add(task)

        # Optional: create LeadCateogry_TeamAllocate entries
        if task.task_name == "Lead Collection" and wad_lead_category:
            try:
                categories = json.loads(wad_lead_category)
                if not isinstance(categories, list):
                    categories = [categories]
            except json.JSONDecodeError:
                categories = [wad_lead_category]

            for cat_id in categories:
                try:
                    lead_category = LeadCategory_Register.objects.get(id=cat_id)
                    LeadCateogry_TeamAllocate.objects.create(
                        team_lead=team_lead,
                        lead_category=lead_category,
                        work_assign=work_assign,
                        from_date=from_date,
                        due_date=due_date,
                        target=target,
                        description=description,
                        file=file,
                    )
                except LeadCategory_Register.DoesNotExist:
                    continue

        return Response({"status": True, "message": "Work allocation created successfully!"}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({"status": False, "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(["DELETE"])
def delete_work_allocated(request, workAsgnId, empId):
    try:
        work_reg = WorkRegister.objects.get(id=workAsgnId)
        employee = EmployeeRegister_Details.objects.get(id=empId)
        work_reg.allocated_emp.remove(employee)
        work_reg.save()
        
        work_assign = WorkAssign.objects.filter(work_register=work_reg,team_lead=employee)
        work_assign.delete()
        
        wa_obj = WorkAssign.objects.filter(work_register=work_reg)
        
        if wa_obj.exists():
            work_reg.work_allocate_status = 1
        else:
            work_reg.work_allocate_status = 0

        work_reg.save()

        return Response({"status": True, "message": "Employee removed successfully."})
    except Exception as e:
        return Response({"status": False, "message": str(e)}, status=400)

@api_view(["GET"])
def detailed_work_allocated(request, teamLeadId, workAsgnId):
    work_allocated = WorkAssign.objects.filter(team_lead=teamLeadId)

    # Filter by specific work assignment if not "0"
    # if str(workAsgnId) != "0":
    #     work_allocated = work_allocated.filter(id=workAsgnId)

    if not work_allocated.exists():
        return Response(
            {"status": False, "message": "No work assignments found!"},
            status=status.HTTP_404_NOT_FOUND,
        )

    serializer = WorkAssignSerializer(work_allocated, many=True)
    return Response(
        {"status": True, "data": serializer.data},
        status=status.HTTP_200_OK,
    )
    
@api_view(["DELETE"])
def delete_team_lead_allocated_work(request, workAllcId):
    try:
        workAllc = WorkAssign.objects.get(id=workAllcId)
        LeadCateogry_TeamAllocate.objects.filter(work_assign=workAllc).delete()

        workAllc.delete()

        return Response(
            {"status": True, "message": "Allocated Work For Team Lead deleted successfully!"},
            status=status.HTTP_200_OK,
        )
    except WorkAssign.DoesNotExist:
        return Response(
            {"status": False, "message": "Allocated Work For Team Lead not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )
    
@api_view(["GET"])
def get_lead_collection_fields(request, lcId):
    try:
        lc = LeadCategory_Register.objects.filter(cTaskId=lcId)
        if lc.exists():
            serializer = LeadCategory_RegisterSerializer(lc, many=True)
            return Response(
                {"status": True, "data": serializer.data},
                status=status.HTTP_200_OK,
            )
        else:
            return Response(
                {"status": False, "message": "Lead Collection not found!"},
                status=status.HTTP_404_NOT_FOUND,
            )
    except Exception as e:
        return Response(
            {"status": False, "message": str(e)},
            status=status.HTTP_400_BAD_REQUEST,
        )    
    
@api_view(["DELETE"])
def delete_lead_category(request, lcId):
    try:
        # Fetch the WorkAllocateDetails entry
        lca = LeadCateogry_TeamAllocate.objects.get(id=lcId)
        lca.delete()

        return Response({"status": True, "message": f"Lead Category deleted successfully."}, status=status.HTTP_200_OK)

    except WorkAssign.DoesNotExist:
        return Response({"status": False, "message": "Lead collection entry not found."}, status=status.HTTP_404_NOT_FOUND)
    except json.JSONDecodeError:
        return Response({"status": False, "message": "Invalid JSON in wad_task_category."}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({"status": False, "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def add_lead_category_assign(request, workAsgnId):
    try:
        # Extract request data
        team_lead_id = request.data.get("team_lead")
        client_task_id = request.data.get("client_task")
        category_ids_raw = request.data.get("wad_task_category", "")
        from_date = request.data.get("from_date")
        due_date = request.data.get("due_date")
        target = request.data.get("target", 0)
        description = request.data.get("description", "").strip()
        file = request.FILES.get("file")

        # Validate numeric target
        try:
            target = int(target)
        except ValueError:
            return Response({"status": False, "message": "Invalid target value"}, status=400)

        # Fetch required foreign keys
        try:
            team_lead = EmployeeRegister_Details.objects.get(id=team_lead_id)
            client_task = ClientTask_Register.objects.get(id=client_task_id)
            work_assign = WorkAssign.objects.get(id=workAsgnId)
        except ObjectDoesNotExist:
            return Response({"status": False, "message": "Invalid team lead, task or work assignment ID"}, status=400)

        # Validate client_task is part of the work_assign
        if not work_assign.client_task.filter(id=client_task.id).exists():
            return Response({"status": False, "message": "Client task is not associated with the given work assignment."}, status=400)

        # Parse lead category IDs
        try:
            category_ids = json.loads(category_ids_raw)
            if not isinstance(category_ids, list):
                category_ids = [int(category_ids_raw)]
        except:
            try:
                category_ids = [int(category_ids_raw)]
            except:
                return Response({"status": False, "message": "Invalid category ID format"}, status=400)

        # Save LeadCateogry_TeamAllocate entries
        for cat_id in category_ids:
            if str(cat_id).strip():
                try:
                    lead_category = LeadCategory_Register.objects.get(id=cat_id)
                    LeadCateogry_TeamAllocate.objects.create(
                        work_assign=work_assign,
                        lead_category=lead_category,
                        team_lead=team_lead,
                        from_date=from_date,
                        due_date=due_date,
                        target=target,
                        description=description or "No description provided",
                        file=file,
                    )
                except LeadCategory_Register.DoesNotExist:
                    continue  # skip invalid category ID

        return Response({"status": True, "message": "Lead categories assigned successfully"}, status=200)

    except Exception as e:
        return Response({"status": False, "message": str(e)}, status=500)

@api_view(["GET"])
def detailed_lead_category_assign(request, leadCatAsgnId):
    try:
        leadCatAsgn = LeadCateogry_TeamAllocate.objects.get(id=leadCatAsgnId)
        serializer = LeadCateogryTeamAllocateSerializer(leadCatAsgn)
        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )
    except LeadCateogry_TeamAllocate.DoesNotExist:
        return Response(
            {"status": False, "message": "Lead Collection not found!"},
            status=status.HTTP_404_NOT_FOUND,
        )
    
@api_view(["PUT"])
@parser_classes([MultiPartParser, FormParser])
def edit_lead_category_assign(request):
    try:
        assign_id = request.data.get("wadAllocateId")
        start_date = request.data.get("from_date")
        end_date = request.data.get("due_date")
        total_target = request.data.get("target")
        description = request.data.get("description")
        upload_file = request.FILES.get("file", None)

        # Validate and fetch the existing record
        try:
            assign_instance = LeadCateogry_TeamAllocate.objects.get(id=assign_id)
        except LeadCateogry_TeamAllocate.DoesNotExist:
            return Response(
                {"status": False, "message": "Assignment not found!"},
                status=status.HTTP_404_NOT_FOUND,
            )

        assign_instance.from_date = start_date
        assign_instance.due_date = end_date
        assign_instance.target = total_target
        assign_instance.description = description or "No description provided"
        
        if upload_file:
            assign_instance.file = upload_file

        assign_instance.save()

        return Response({"status": True, "message": "Lead Category assignment updated successfully!"}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({"status": False, "message": f"Error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(["GET"])
def list_work_allocated(request, user_id):
    user = LogRegister_Details.objects.get(id=user_id)
    emp = EmployeeRegister_Details.objects.get(logreg_id=user)
    workAlloccated = WorkAssign.objects.filter(company=emp.emp_comp_id, work_type="Group_work")
    serializer = WorkAssignSerializer(workAlloccated, many=True)
    return Response(
        {"status": True, "data": serializer.data},
        status=status.HTTP_200_OK,
    )  
    
@api_view(["GET"])
def list_executive(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        emp = EmployeeRegister_Details.objects.get(logreg_id=user)
        team_leads = EmployeeRegister_Details.objects.filter(
            emp_comp_id=emp.emp_comp_id,
            emp_verify_status="Approved",
            emp_active_status="Active",
            logreg_id__position="Executive"
        )
        serializer = EmployeeRegister_DetailsSerializer(team_leads, many=True)
        return Response(
            {"status": True, "data": serializer.data},
            status=status.HTTP_200_OK
        )
    except LogRegister_Details.DoesNotExist:
        return Response({"status": False, "error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"status": False, "error": "Employee not found"}, status=status.HTTP_404_NOT_FOUND)
    
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def work_assign_to_executives(request, userId):
    try:
        user = LogRegister_Details.objects.get(id=userId)
        assigner = EmployeeRegister_Details.objects.get(logreg_id=user)

        # Parse request data
        select_employees = json.loads(request.data.get("select_employees", "[]"))
        task_names = request.data.get("tasks", "")
        workAsgnId = request.data.get("workAsgnId")
        clientTaskRegIds = json.loads(request.data.get("clientTaskRegId", "[]"))  # list
        lead_category_id = request.data.get("lead_category")
        start_date = request.data.get("start_date") or None
        end_date = request.data.get("end_date") or None
        target = int(request.data.get("wad_total_target", 0))
        description = request.data.get("description", "")
        file = request.FILES.get("file")

        if not workAsgnId:
            return Response({"status": False, "message": "WorkAssign ID is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            work_assign = WorkAssign.objects.get(id=workAsgnId)
        except WorkAssign.DoesNotExist:
            return Response({"status": False, "message": "Invalid Work Assign ID!"}, status=status.HTTP_400_BAD_REQUEST)

        for emp_id in select_employees:
            try:
                employee = EmployeeRegister_Details.objects.get(id=emp_id)

                # Add employee to co_workers (many-to-many)
                work_assign.co_workers.add(employee)

                for client_task_id in clientTaskRegIds:
                    try:
                        client_task = ClientTask_Register.objects.get(id=client_task_id)

                        # Create TaskAssign
                        task_assign = TaskAssign.objects.create(
                            executive=employee,
                            work_assign=work_assign,
                            client_task=client_task,
                            description=description,
                            file=file if file else None,
                            allocate_date=timezone.now().date(),
                            start_date=start_date,
                            due_date=end_date,
                            target=target,
                            status=1
                        )

                        # Lead Collection logic
                        if client_task.task_name.strip().lower() == "lead collection" and lead_category_id:
                            try:
                                team_allocation = LeadCateogry_TeamAllocate.objects.get(
                                    lc_id_id=lead_category_id,
                                    wa_id=work_assign,
                                    Tl_id=work_assign.team_lead
                                )
                                LeadCategory_Assign.objects.create(
                                    executive=employee,
                                    team_allocation=team_allocation,
                                    task_assign=task_assign,
                                    description=description,
                                    from_date=start_date,
                                    due_date=end_date,
                                    target=target,
                                    file=file if file else None,
                                    status=1
                                )
                            except LeadCateogry_TeamAllocate.DoesNotExist:
                                continue

                    except ClientTask_Register.DoesNotExist:
                        continue

            except EmployeeRegister_Details.DoesNotExist:
                continue

        work_assign.save()

        return Response({
            "status": True,
            "message": "Executives assigned successfully!"
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            "status": False,
            "message": str(e)
        }, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_weekmonth_progress(request):
    try:
        # Extract data from request
        user_id = request.POST.get('employee')
        from_date = request.POST.get('from_date')
        to_date = request.POST.get('to_date')
        description = request.POST.get('description')
        progress_type = request.POST.get('progress_type')
        progress = request.POST.get('progress')

        # Validate employee
        try:
            employee = EmployeeRegister_Details.objects.get(id=user_id)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'Employee not found'}, status=status.HTTP_404_NOT_FOUND)

        # Handle files
        files = request.FILES.getlist('file')
        file_names = []

        for file in files:
            filename = file.name
            file_path = os.path.join(settings.MEDIA_ROOT, 'progress_files', filename)
            os.makedirs(os.path.dirname(file_path), exist_ok=True)

            with open(file_path, 'wb+') as destination:
                for chunk in file.chunks():
                    destination.write(chunk)

            file_names.append(f'progress_files/{filename}')

        WorkProgress.objects.create(
            employee=employee,
            from_date=from_date,
            to_date=to_date,
            description=description,
            progress_type=progress_type,
            progress=int(progress),
            file=file_names
        )

        return Response({'message': 'Progress uploaded successfully'}, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(["GET"])
def get_weekmonthprogress(request, user_id):
    from_date = request.GET.get("from")
    to_date = request.GET.get("to")
    progress_type = request.GET.get("type")

    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=status.HTTP_404_NOT_FOUND)

    try:
        from_date_parsed = datetime.strptime(from_date, "%Y-%m-%d").date() if from_date else None
        to_date_parsed = datetime.strptime(to_date, "%Y-%m-%d").date() if to_date else None
    except ValueError:
        return Response({"error": "Invalid date format"}, status=status.HTTP_400_BAD_REQUEST)

    progress_data = WorkProgress.objects.filter(employee=employee)
    if progress_type in ["weekly", "monthly"]:
        progress_data = progress_data.filter(progress_type=progress_type)
    if from_date_parsed:
        progress_data = progress_data.filter(from_date__gte=from_date_parsed)
    if to_date_parsed:
        progress_data = progress_data.filter(to_date__lte=to_date_parsed)

    progress_data = progress_data.order_by("-from_date")

    serializer = WorkProgressSerializer(progress_data, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["GET"])
def get_employee_list(request, logreg_id):
    try:
        team_lead = EmployeeRegister_Details.objects.get(logreg_id=logreg_id)

        department = team_lead.emp_department_id

        executive_designations = DesignationRegister_Details.objects.filter(desig_name="Executive")
        employees = EmployeeRegister_Details.objects.filter(
            emp_designation_id__in=executive_designations,
            emp_department_id=department
        ).values('id', 'emp_name')

        return JsonResponse(list(employees), safe=False)
    
    except EmployeeRegister_Details.DoesNotExist:
        return JsonResponse({"error": "Team Lead not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@api_view(["GET"])
def get_tl_by_logreg(request, logreg_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=logreg_id)
        data = {
            "id": employee.id,
            "emp_name": employee.emp_name,
            "department": employee.emp_department_id.dept_name if employee.emp_department_id else "",
            "designation": employee.emp_designation_id.desig_name if employee.emp_designation_id else "",
        }
        return JsonResponse(data)
    except EmployeeRegister_Details.DoesNotExist:
        return JsonResponse({"error": "Employee not found"}, status=404)
        
@api_view(["POST"])
def get_executive_progress_reports(request):
    emp_ids = request.data.get('emp_ids', [])
    progress_type = request.data.get('progressType')

    if not emp_ids or progress_type not in ["weekly", "monthly"]:
        return JsonResponse({"error": "Invalid data"}, status=400)

    progress_entries = WorkProgress.objects.filter(
        employee__id__in=emp_ids,
        progress_type=progress_type
    ).values(
        'employee__emp_name',
        'from_date',
        'to_date',
        'description',
        'progress',
        'file',
        'status'
    )

    return JsonResponse(list(progress_entries), safe=False)

@api_view(['PATCH'])
def update_progress(request):
    emp_id = request.data.get("emp_id")
    from_date = request.data.get("from_date")
    to_date = request.data.get("to_date")
    progress = request.data.get("progress")
    status_val = request.data.get("status")

    if not all([emp_id, from_date, to_date, progress, status_val]):
        return Response({"error": "Missing required fields."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        progress = int(progress)
        status_val = int(status_val)
    except ValueError:
        return Response({"error": "Invalid value for 'progress' or 'status'."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        work = WorkProgress.objects.get(
            employee_id=emp_id,
            from_date=from_date,
            to_date=to_date
        )
    except WorkProgress.DoesNotExist:
        return Response({"error": "Matching WorkProgress entry not found."}, status=status.HTTP_404_NOT_FOUND)
    
    work.progress = progress
    work.status = status_val
    work.save()

    serializer = WorkProgressSerializer(work)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_department_staff(request, head_id):
    try:
        # Get the Head (actual user ID)
        head = EmployeeRegister_Details.objects.get(logreg_id=head_id)

        # Get Head's department
        department = head.emp_department_id

        # Filter Team Leads and Executives in the same department
        staff = EmployeeRegister_Details.objects.filter(
            emp_department_id=department,
            emp_designation_id__dashboard_id__in=["Team_Lead", "Executive"],
            emp_active_status="Active",
            emp_verify_status="Approved"
        ).values("id", "emp_name")

        return Response(staff, status=status.HTTP_200_OK)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Head not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response(status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["POST"])
def get_department_employees(request):
    try:
        head_id = request.data.get("head_id")
        progress_type = request.data.get("progressType")

        if not head_id or not progress_type:
            return Response({"error": "Missing head_id or progressType"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            head = EmployeeRegister_Details.objects.get(logreg_id=head_id)
        except EmployeeRegister_Details.DoesNotExist:
            return Response({"error": "Head not found"}, status=status.HTTP_404_NOT_FOUND)

        department = head.emp_department_id

        employees = EmployeeRegister_Details.objects.filter(
            emp_department_id=department,
            emp_designation_id__dashboard_id__in=["Team_Lead", "Executive"]
        )

        reports = WorkProgress.objects.filter(
            employee_id__in=employees,
            progress_type=progress_type
        ).values(
            "id", "employee__emp_name", "description", "from_date", "to_date", "progress", "file", "status"
        )

        return Response(list(reports), status=status.HTTP_200_OK)

    except Exception as e:
        return Response( status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['PATCH'])
def update_only_progress(request):
    emp_id = request.data.get("emp_id")
    from_date = request.data.get("from_date")
    to_date = request.data.get("to_date")
    progress = request.data.get("progress")

    if not all([emp_id, from_date, to_date, progress]):
        return Response({"error": "Missing required fields."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        progress = int(progress)
    except ValueError:
        return Response({"error": "Invalid value for 'progress'."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        work = WorkProgress.objects.get(
            employee_id=emp_id,
            from_date=from_date,
            to_date=to_date
        )
    except WorkProgress.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    work.progress = progress
    work.save()

    serializer = WorkProgressSerializer(work)
    return Response(serializer.data, status=status.HTTP_200_OK)

# individual work 

@api_view(['GET'])
def get_work_assigned(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)

        lead_allocations = LeadCateogry_TeamAllocate.objects.filter(
            team_lead=employee, 
            status=0
        )

        # Track already assigned task IDs (ClientTask_Register IDs)
        allocated_lead_collection_ids = {
            alloc.lead_category.cTaskId.id
            for alloc in lead_allocations
            if alloc.lead_category and alloc.lead_category.cTaskId
        }

        # Fetch all direct tasks (excluding duplicates)
        direct_tasks = WorkAssign.objects.filter(
            team_lead=employee,
            status=0,
            work_type='Single_work'
        ).exclude(work_register__clienttask_register__id__in=allocated_lead_collection_ids)

        work_list = []

        # 1. Add direct WorkAssign tasks
        for work in direct_tasks:
            task_name = work.work_register.tasks if work.work_register else ""
            work_list.append({
                'id': work.id,
                'task_name': task_name,
                'category': None,
                'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                'client_name': str(work.client) if work.client else "",
                'description': work.description,
                'target': work.target,
                'instagram_target': work.instagram_target,
                'facebook_target': work.facebook_target,
                'twitter_target': work.twitter_target,
                'file': work.file.url if work.file else None,
                'status': work.status
            })

        # 2. Add Lead Category tasks using WorkAssign values
        for alloc in lead_allocations:
            lc = alloc.lead_category
            ctask = lc.cTaskId
            work_register = ctask.work_Id if ctask else None

            if not work_register:
                continue

            work = WorkAssign.objects.filter(
                team_lead=employee,
                work_register=work_register,
                status=0,
                work_type='Single_work'
            ).first()

            if work:
                work_list.append({
                    'id': work.id,
                    'task_name': ctask.task_name if ctask else "",
                    'category': lc.lead_collection_for if lc else None,
                    'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                    'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                    'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                    'client_name': str(work.client) if work.client else "",
                    'description': work.description,
                    'target': work.target,
                    'instagram_target': work.instagram_target,
                    'facebook_target': work.facebook_target,
                    'twitter_target': work.twitter_target,
                    'file': work.file.url if work.file else None,
                    'status': work.status
                })

        return Response(work_list)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['PATCH'])
def accept_work(request, id):
    try:
        work = WorkAssign.objects.get(id=id)
        work.status = 1
        work.save()

        LeadCateogry_TeamAllocate.objects.filter(
            work_assign=work,
            team_lead=work.team_lead,
            status=0
        ).update(status=1)

        return Response({"message": "Work accepted successfully"}, status=status.HTTP_200_OK)

    except WorkAssign.DoesNotExist:
        return Response({"error": "Work not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_ongoing_works(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)

        lead_allocations = LeadCateogry_TeamAllocate.objects.filter(
            team_lead=employee, 
            status=1
        )

        allocated_lead_collection_ids = {
            alloc.lead_category.cTaskId.id
            for alloc in lead_allocations
            if alloc.lead_category and alloc.lead_category.cTaskId
        }

        direct_tasks = WorkAssign.objects.filter(
            team_lead=employee,
            status=1,
            work_type='Single_work'
        ).exclude(work_register__clienttask_register__id__in=allocated_lead_collection_ids)

        work_list = []

        for work in direct_tasks:
            task_name = work.work_register.tasks if work.work_register else ""
            work_list.append({
                'id': work.id,
                'task_name': task_name,
                'category': None,
                'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                'accepted_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                'client_name': str(work.client) if work.client else "",
                'description': work.description,
                'target': work.target,
                'target_achieved': work.target_achieved,
                'progress': work.progress,
                'instagram_target': work.instagram_target,
                'facebook_target': work.facebook_target,
                'twitter_target': work.twitter_target,
                'file': work.file.url if work.file else None,
                'status': work.status
            })

        for alloc in lead_allocations:
            lc = alloc.lead_category
            ctask = lc.cTaskId
            work_register = ctask.work_Id if ctask else None

            if not work_register:
                continue

            work = WorkAssign.objects.filter(
                team_lead=employee,
                work_register=work_register,
                status=1,
                work_type='Single_work',
            ).first()

            if work:
                work_list.append({
                    'id': work.id,
                    'task_name': ctask.task_name if ctask else "",
                    'category': lc.lead_collection_for if lc else None,
                    'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                    'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                    'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                    'accepted_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                    'client_name': str(work.client) if work.client else "",
                    'description': work.description,
                    'target': work.target,
                    'target_achieved': work.target_achieved,
                    'progress': work.progress,
                    'instagram_target': work.instagram_target,
                    'facebook_target': work.facebook_target,
                    'twitter_target': work.twitter_target,
                    'file': work.file.url if work.file else None,
                    'status': work.status
                })

        return Response(work_list)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)
    
@api_view(['POST'])
def update_work_status(request, work_id):
    try:
        work = get_object_or_404(WorkAssign, id=work_id)
        work.status = 2
        work.save()
        return Response({"message": "Status updated successfully", "new_status": work.status})
    
    except Exception as e:
        return Response({"error": str(e)}, status=500)
    
@api_view(['GET'])
def get_achieved_target(request, work_id):
    try:
        work = WorkAssign.objects.get(id=work_id)
        return Response({
            "total_achieved": work.target_achieved
        })
    except WorkAssign.DoesNotExist:
        return Response({"error": "Work not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def submit_daily_work(request):
    try:
        is_category = False
        work_assign_id = request.POST.get("work_assign_id")
        work_assign = WorkAssign.objects.get(id=work_assign_id)
        category_assign = None
        category_name = request.POST.get("category")
        if category_name:
            lead_category = LeadCategory_Register.objects.filter(
                lead_collection_for__iexact=category_name
            ).first()

            if lead_category:
                category_assign = LeadCateogry_TeamAllocate.objects.filter(
                    work_assign=work_assign,
                    lead_category=lead_category
                ).first()
                if category_assign:
                    is_category = True

        task = TaskDetails.objects.create(
            work_assign=work_assign,
            category_assign=category_assign,
            title=request.POST.get("title"),
            description=request.POST.get("description"),
            target=request.POST.get("target") or 0,
            achieved_target=request.POST.get("achieved_target") or 0,
            is_category=is_category
        )

        if 'file' in request.FILES:
            task.file = request.FILES['file']
            task.save()

        promotions_raw = request.POST.getlist("promotions")
        for promo_json in promotions_raw:
            promo = json.loads(promo_json)
            platform = promo.get("platform")
            screenshot_key = f"{platform}_screenshot"
            screenshot = request.FILES.get(screenshot_key)

            SocialMediaPromotion.objects.create(
                task_detail=task,
                work_assign=work_assign,
                category_assign=category_assign,
                platform=platform,
                target_achieved=promo.get("target", 0),
                achieved_text=promo.get("achieved_text", ""),
                urls=json.dumps(promo.get("urls", [])),
                screenshots=screenshot if screenshot else None,
                remarks=promo.get("remarks", ""),
            )

        return Response({"message": "Daily work submitted successfully"}, status=status.HTTP_201_CREATED)

    except WorkAssign.DoesNotExist:
        return Response({"error": "Invalid work assignment"}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def get_daily_works(request, id):
    try:
        work = WorkAssign.objects.get(id=id)
        tasks = TaskDetails.objects.filter(work_assign=work).order_by('-id')

        for task in tasks:
            if task.status == 1 and task.verified_target != task.achieved_target:
                task.verified_target = task.achieved_target
                task.save()
            elif task.status == 0 and task.verified_target != 0:
                task.verified_target = 0
                task.save()

        total_verified = tasks.filter(status=1).aggregate(total=Sum('verified_target'))['total'] or 0
        capped_achieved = min(total_verified, work.target)

        if work.target_achieved != capped_achieved:
            work.target_achieved = capped_achieved
            work.progress = int((capped_achieved / work.target) * 100) if work.target else 0
            work.save()

        lead_alloc = LeadCateogry_TeamAllocate.objects.filter(work_assign=work).first()
        if lead_alloc:
            lead_alloc.target_achieved = work.target_achieved
            lead_alloc.progress = int((lead_alloc.target_achieved / lead_alloc.target) * 100) if lead_alloc.target else 0
            lead_alloc.save()

            category = lead_alloc.lead_category
            if category:
                all_allocs = LeadCateogry_TeamAllocate.objects.filter(lead_category=category)
                total_cat_achieved = all_allocs.aggregate(total=Sum('target_achieved'))['total'] or 0

                category.lc_target_achived = total_cat_achieved
                category.lc_progress = int((total_cat_achieved / category.lc_target) * 100) if category.lc_target else 0
                category.save()

        result = []
        for task in tasks:
            status = "Verified" if task.status == 1 else "Pending"
            result.append({
                "id": task.id,
                "collect_date": task.collect_date.strftime("%Y-%m-%d") if task.collect_date else None,
                "title": task.title,
                "description": task.description,
                "category": task.category_assign.lead_category.lead_collection_for
                if task.category_assign and task.category_assign.lead_category else "",
                "file": task.file.url if task.file else None,
                "achieved_target": task.achieved_target,
                "verified_target": task.verified_target,
                "status": status,
            })

        return Response(result)

    except WorkAssign.DoesNotExist:
        return Response({"error": "Work not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['GET'])
def get_field_names_by_workassign(request, workassign_id):
    try:
        team_allocation = LeadCateogry_TeamAllocate.objects.select_related(
            'work_assign', 'lead_category', 'work_assign__client'
        ).get(work_assign__id=workassign_id)

        work_assign = team_allocation.work_assign
        client = work_assign.client
        category = team_allocation.lead_category

        field_names = LeadField_Register.objects.filter(
            field_clientId=client,
            field_lead_category=category
        ).exclude(field_name__isnull=True).exclude(field_name="").values_list('field_name', flat=True)

        response_data = {
            "client_name": client.client_name,
            "from_date": work_assign.from_date,
            "due_date": work_assign.due_date,
            "progress": work_assign.progress,
            "field_names": list(field_names)
        }

        return Response(response_data, status=status.HTTP_200_OK)

    except LeadCateogry_TeamAllocate.DoesNotExist:
        return Response({"error": "No matching lead category allocation found for this workassign ID."}, status=status.HTTP_404_NOT_FOUND)

@api_view(["POST"])
def submit_leaddetails(request):
    data = request.data

    name = data.get("name")
    email = data.get("email")
    contact = data.get("contact")
    lead_source = data.get("lead_source")
    task_name = data.get("task_name")
    client_name = data.get("client_name")
    category = data.get("category")
    collected_by_id = data.get("collected_by")
    date = data.get("date")
    time = data.get("time")
    dynamic_fields = data.get("dynamic_fields", [])

    work = WorkRegister.objects.filter(
        tasks__iexact=task_name,
        clientId__client_name__iexact=client_name
    ).first()
    if not work:
        return Response({"error": "Work task not found for given client."}, status=400)

    employee = EmployeeRegister_Details.objects.filter(
        logreg_id=collected_by_id
    ).first()
    if not employee:
        return Response({"error": "Employee not found."}, status=400)

    lead_category = LeadCategory_Register.objects.filter(
        lead_collection_for__iexact=category
    ).first()
    if not lead_category:
        return Response({"error": "Lead category not found."}, status=400)

    lead = Leads.objects.create(
        name=name,
        email=email,
        contact=contact,
        source=lead_source,
        work=work,
        collected_by=employee,
        lead_category=lead_category,
        added_date=date,
        added_time=time,
    )

    for item in dynamic_fields:
        field_name = item.get("field_name")
        field_value = item.get("field_value")
        if field_name and field_value:
            LeadDetails.objects.create(
                lead=lead,
                field_name=field_name,
                field_data=field_value
            )

    return Response({"message": "Lead submitted successfully."}, status=201)

@api_view(["POST"])
def get_user_leads(request):
    user_id = request.data.get("user_id")
    category = request.data.get("category")

    if not user_id or not category:
        return Response({"error": "Missing user_id or category"}, status=400)

    employee = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
    if not employee:
        return Response({"error": "Employee not found"}, status=404)

    lead_category = LeadCategory_Register.objects.filter(
        lead_collection_for__iexact=category
    ).first()
    if not lead_category:
        return Response({"error": "Lead category not found"}, status=404)

    is_assigned = LeadCateogry_TeamAllocate.objects.filter(
        lead_category=lead_category,
        team_lead=employee
    ).exists()

    if not is_assigned:
        return Response({"error": "This user is not assigned to the selected category"}, status=403)

    leads = Leads.objects.filter(
        collected_by=employee,
        lead_category=lead_category
    ).order_by("-added_date", "-added_time")

    data = []
    for lead in leads:
        dynamic_fields = LeadDetails.objects.filter(
            lead=lead
        ).values("field_name", "field_data")
        
        data.append({
            "id": lead.id,
            "collected_on_date": lead.added_date,
            "collected_on_time": lead.added_time,
            "name": lead.name,
            "email": lead.email,
            "contact": lead.contact,
            "source": lead.source,
            "status": lead.status,
            "repeated": lead.repeated_status,
            "waste": lead.waste_data == 1,
            "incomplete": lead.incomplete_status == 1,
            "verified": lead.status,
            "collected_by": lead.collected_by.id if lead.collected_by else None,
            "lead_category": lead.lead_category.id if lead.lead_category else None,
            "work": lead.work.id if lead.work else None,
            "dynamic_fields": list(dynamic_fields),
        })

    return Response({"leads": data}, status=200)

@api_view(['POST'])
@parser_classes([MultiPartParser])
def upload_leads(request):
    try:
        print('🚀 upload_leads called')

        # 📥 Receive fields
        file = request.FILES.get('file')
        executive_id = request.data.get('executive_id')
        task_id = request.data.get('task_id')
        lead_category_id = request.data.get('lead_category')  # keep same as frontend

        print('✅ Received IDs:', executive_id, task_id, lead_category_id)

        # 📌 Validate
        if not file:
            return Response({'status': 'error', 'message': 'File not provided'}, status=400)
        if not (task_id and executive_id and lead_category_id):
            return Response({'status': 'error', 'message': 'Missing required fields'}, status=400)

        # 🔄 Convert to integers
        try:
            executive_id = int(executive_id)
            task_id = int(task_id)
            lead_category_id = int(lead_category_id)
        except ValueError:
            return Response({'status': 'error', 'message': 'Invalid ID(s) provided'}, status=400)

        print('🔢 Converted IDs:', executive_id, task_id, lead_category_id)

        # 🧾 Read Excel
        df = pd.read_excel(file)
        print(f'📊 File loaded with {len(df)} rows')

        # ✅ Normalize columns: lowercase and strip spaces
        df.columns = [col.lower().strip() for col in df.columns]
        print('✅ Normalized columns:', df.columns.tolist())

        new_count = 0
        skipped = 0

        for _, row in df.iterrows():
            contact = str(row.get('contact')).strip() if pd.notna(row.get('contact')) else ''
            email = str(row.get('email')).strip() if pd.notna(row.get('email')) else ''
            name = str(row.get('name')).strip() if pd.notna(row.get('name')) else ''
            source = str(row.get('source')).strip() if pd.notna(row.get('source')) else ''

            # 🧐 Skip rows without contact or email
            if not (contact or email):
                print('⚠️ Skipping row without contact or email')
                skipped += 1
                continue

            # 🔍 Check duplicate
            exists = Leads.objects.filter(
                task_assign_id=task_id,
                collected_by_id=executive_id
            ).filter(
                Q(contact=contact) | Q(email=email)
            ).exists()

            if exists:
                print(f'⏭️ Duplicate found: {name} ({contact}/{email}) - skipping')
                skipped += 1
                continue

            print(f'➕ Creating lead: {name}, {contact}, {email}, {source}')

            # ✅ Create lead
            lead = Leads.objects.create(
                task_assign_id=task_id,
                collected_by_id=executive_id,
                lead_category_id=lead_category_id,
                name=name,
                contact=contact,
                email=email,
                source=source
            )
            print('✅ Created lead ID:', lead.id)

            # 📌 Save dynamic fields
            # Define columns you always want to skip
            skip_columns = [
                'contact', 'email', 'name', 'source', 
                'task_id', 'executive_id', 'lead_category',
                'no', 'collected by', 'repeated status', 'status'
            ]

            for col in df.columns:
                col_clean = col.lower().strip()
                if col_clean not in skip_columns:
                    val = row.get(col)
                    if pd.notna(val):
                        LeadDetails.objects.create(
                            lead=lead,
                            field_name=str(col),  # keep original case for field name
                            field_data=str(val)
                        )
            new_count += 1

        return Response({
            'status': 'success',
            'message': f'Uploaded: {new_count} new leads, Skipped duplicates: {skipped}'
        })

    except Exception as e:
        print('❌ Error:', str(e))
        return Response({'status': 'error', 'message': str(e)}, status=500)

@api_view(['GET'])
def get_completed_works(request, user_id):
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id=user_id)

        lead_allocations = LeadCateogry_TeamAllocate.objects.filter(
            team_lead=employee,
            status=1
        )

        allocated_lead_collection_ids = {
            alloc.lead_category.cTaskId.id
            for alloc in lead_allocations
            if alloc.lead_category and alloc.lead_category.cTaskId
        }

        direct_tasks = WorkAssign.objects.filter(
            team_lead=employee,
            status=2,
            work_type='Single_work'
        ).exclude(work_register__clienttask_register__id__in=allocated_lead_collection_ids)

        work_list = []

        for work in direct_tasks:
            task_name = work.work_register.tasks if work.work_register else ""
            work_list.append({
                'id': work.id,
                'task_name': task_name,
                'category': None,
                'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                'accepted_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                'client_name': str(work.client) if work.client else "",
                'description': work.description,
                'target': work.target,
                'target_achieved': work.target_achieved,
                'progress': work.progress,
                'instagram_target': work.instagram_target,
                'facebook_target': work.facebook_target,
                'twitter_target': work.twitter_target,
                'file': work.file.url if work.file else None,
                'status': work.status
            })

        for alloc in lead_allocations:
            lc = alloc.lead_category
            ctask = lc.cTaskId
            work_register = ctask.work_Id if ctask else None

            if not work_register:
                continue

            work = WorkAssign.objects.filter(
                team_lead=employee,
                work_register=work_register,
                status=2,
                work_type='Single_work'
            ).first()

            if work:
                work_list.append({
                    'id': work.id,
                    'task_name': ctask.task_name if ctask else "",
                    'category': lc.lead_collection_for if lc else None,
                    'start_date': work.from_date.strftime('%Y-%m-%d') if work.from_date else None,
                    'end_date': work.due_date.strftime('%Y-%m-%d') if work.due_date else None,
                    'allocated_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                    'accepted_date': work.assign_date.strftime('%Y-%m-%d') if work.assign_date else None,
                    'client_name': str(work.client) if work.client else "",
                    'description': work.description,
                    'target': work.target,
                    'target_achieved': work.target_achieved,
                    'progress': work.progress,
                    'instagram_target': work.instagram_target,
                    'facebook_target': work.facebook_target,
                    'twitter_target': work.twitter_target,
                    'file': work.file.url if work.file else None,
                    'status': work.status
                })

        return Response(work_list)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)
    
@api_view(['GET'])
def get_social_media_by_task(request, task_id):
    try:
        task = TaskDetails.objects.get(id=task_id)
        promotions = SocialMediaPromotion.objects.filter(task_detail=task)

        result = []
        for promo in promotions:
            result.append({
                "id": promo.id,
                "platform_name": promo.platform,
                "promotions": promo.achieved_text,
                "target_achieved": promo.target_achieved,
                "urls": json.loads(promo.urls) if promo.urls else [],
                "file": promo.screenshots.url if promo.screenshots else None,
                "remarks": promo.remarks,
                "created_at": promo.created_at.strftime("%Y-%m-%d %H:%M:%S"),
            })

        return Response(result, status=status.HTTP_200_OK)

    except TaskDetails.DoesNotExist:
        return Response({"error": "Task not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
@api_view(['GET'])
def list_TL_work_allocated(request, user_id):
    try:
        user = LogRegister_Details.objects.get(id=user_id)
        team_lead = EmployeeRegister_Details.objects.get(logreg_id=user)

        work_assigns = WorkAssign.objects.filter(team_lead=team_lead)
        serializer = WorkAssignSerializer(work_assigns, many=True)
        return Response({'status': 200, 'data': serializer.data})
    
    except Exception as e:
        print("Error in list_TL_work_allocated:", e)
        return Response({'status': 500, 'error': str(e)}, status=500)

def update_workassign_progress(work_assign):
    task_assigns = TaskAssign.objects.filter(work_assign=work_assign)
    total_progress = 0
    count = 0

    for ta in task_assigns:
        if ta.target:
            p = (ta.target_achieved / ta.target) * 100 if ta.target_achieved else 0
            total_progress += p
            count += 1

    work_progress = round(total_progress / count) if count > 0 else 0
    work_assign.progress = work_progress
    work_assign.save()

    print(f"✅ Updated WorkAssign {work_assign.id} progress to {work_assign.progress}")
    
@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def work_assign_to_executive(request, userId):
    try:
        print("==> Received request to assign work")

        # 🧑‍💼 Get team lead
        user = LogRegister_Details.objects.get(id=userId)
        assigner = EmployeeRegister_Details.objects.get(logreg_id=user)
        print(f"Team lead: {assigner}")

        # 📦 Parse data
        select_employee_ids = list(set(json.loads(request.data.get("select_employees", "[]"))))
        client_task_ids = list(set(json.loads(request.data.get("clientTaskRegId", "[]"))))
        work_assign_id = request.data.get("workAsgnId")
        description = request.data.get("description", "")
        file = request.FILES.get("file")
        start_date = datetime.strptime(request.data.get("start_date", ""), "%Y-%m-%d").date() if request.data.get("start_date") else None
        end_date = datetime.strptime(request.data.get("end_date", ""), "%Y-%m-%d").date() if request.data.get("end_date") else None
        target = int(request.data.get("wad_total_target", 0))
        social_media_targets = json.loads(request.data.get("social_media_targets", "[]")) if request.data.get("social_media_targets") else []

        instagram_target = facebook_target = twitter_target = 0
        for item in social_media_targets:
            name = item.get("platform_name", "").strip().lower()
            value = int(item.get("target", 0))
            if name == "instagram":
                instagram_target = value
            elif name == "facebook":
                facebook_target = value
            elif name == "twitter":
                twitter_target = value

        print(f"Employees: {select_employee_ids}, ClientTasks: {client_task_ids}, WorkAssign ID: {work_assign_id}")

        # ✅ Validate work_assign
        if not work_assign_id:
            return Response({"status": False, "message": "WorkAssign ID is required."}, status=400)
        try:
            work_assign = WorkAssign.objects.get(id=work_assign_id)
        except WorkAssign.DoesNotExist:
            return Response({"status": False, "message": "Invalid WorkAssign ID!"}, status=400)

        # 🔄 Process each employee
        for emp_id in select_employee_ids:
            try:
                employee = EmployeeRegister_Details.objects.get(id=emp_id)
                work_assign.co_workers.add(employee)
                print(f"\n➡️ Assigning to executive: id={employee.id}")

                for client_task_id in client_task_ids:
                    try:
                        client_task = ClientTask_Register.objects.get(id=client_task_id)
                        print(f"📌 Processing client task: id={client_task.id}, name={client_task.task_name}")

                        # 🛡 Use get_or_create to prevent duplicate TaskAssign
                        task_assign, created_ta = TaskAssign.objects.get_or_create(
                            executive=employee,
                            work_assign=work_assign,
                            client_task=client_task,
                            defaults={
                                "description": description,
                                "file": file,
                                "allocate_date": timezone.now().date(),
                                "start_date": start_date,
                                "due_date": end_date,
                                "target": target,
                                "status": 0,
                                "progress": 0,
                                "instagram_target": instagram_target,
                                "facebook_target": facebook_target,
                                "twitter_target": twitter_target,
                            }
                        )
                        print(f"{'✅ Created' if created_ta else 'ℹ️ Reused'} TaskAssign id={task_assign.id}")

                        # ⚙ Handle lead collection case
                        if client_task.task_name.strip().lower() == "lead collection":
                            print(f"\n🟢 Lead Collection task detected, finding lead categories...")

                            # ✅ Get only lead categories for this client task
                            lead_categories = LeadCategory_Register.objects.filter(
                                cTaskId=client_task
                            ).distinct()
                            print(f"Found lead_categories: {[lc.id for lc in lead_categories]}")

                            for lead_category in lead_categories:
                                try:
                                    print(f"\n➡️ Processing lead category: id={lead_category.id}")

                                    # 🚫 Check if already assigned to this executive (skip duplicates)
                                    already_assigned = LeadCategory_Assign.objects.filter(
                                        executive=employee,
                                        team_allocation__lead_category=lead_category
                                    ).exists()

                                    if already_assigned:
                                        print(f"⚠️ Skipping duplicate assignment of lead_category {lead_category.id} for executive {employee.id}")
                                        continue

                                    # ✅ Get/create team allocation
                                    team_allocation, created_ta_alloc = LeadCateogry_TeamAllocate.objects.get_or_create(
                                        lead_category=lead_category,
                                        work_assign=work_assign,
                                        team_lead=work_assign.team_lead,
                                        defaults={
                                            "description": description,
                                            "from_date": start_date,
                                            "due_date": end_date,
                                            "target": target,
                                            "target_achieved": 0,
                                            "file": file,
                                            "progress": 0,
                                            "status": 0
                                        }
                                    )
                                    print(f"{'✅ Created' if created_ta_alloc else 'ℹ️ Reused'} team_allocation id={team_allocation.id}")

                                    # ✅ Assign category to executive
                                    lead_assign = LeadCategory_Assign.objects.create(
                                        executive=employee,
                                        team_allocation=team_allocation,
                                        task_assign=task_assign,
                                        description=description,
                                        from_date=start_date,
                                        due_date=end_date,
                                        target=target,
                                        file=file,
                                        status=0,
                                        progress=0,
                                        social_media_platforms=json.dumps(social_media_targets)
                                    )
                                    print(f"✅ Created LeadCategory_Assign id={lead_assign.id} for lead_category {lead_category.id}")

                                except Exception as e:
                                    print(f"❗ Error in LeadCategory process: {e}")
                                    continue

                    except ClientTask_Register.DoesNotExist:
                        print(f"❗ ClientTask id={client_task_id} not found, skipping.")
                        continue
                    except Exception as e:
                        print(f"❗ Error in TaskAssign creation: {e}")
                        continue

            except EmployeeRegister_Details.DoesNotExist:
                print(f"❗ Employee id={emp_id} not found, skipping.")
                continue
            except Exception as e:
                print(f"❗ Error processing employee {emp_id}: {e}")
                continue

        work_assign.save()
        print("✅ Work assignment complete.")
        return Response({"status": True, "message": "Executives assigned successfully!"}, status=200)

    except Exception as e:
        print(f"❗ Unhandled exception: {e}")
        return Response({"status": False, "message": str(e)}, status=400)
    
@api_view(["DELETE"])
def delete_work_assign(request, id):
    try:
        work = WorkAssign.objects.get(id=id)

        # Delete related child records
        TaskAssign.objects.filter(work_assign=work).delete()
        LeadCategory_Assign.objects.filter(task_assign__work_assign=work).delete()

        # Reset key fields
        work.progress = 0
        work.target_achieved = 0
        work.status = 0
        work.save()

        return Response(
            {'status': True, 'message': 'Related tasks removed and work assignment reset successfully'},
            status=status.HTTP_200_OK
        )
    except WorkAssign.DoesNotExist:
        return Response({'status': False, 'message': 'Work assignment not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'status': False, 'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET']) 
def list_TL_task_assigned(request, user_id):
    print("Received user_id from frontend:", user_id)

    team_lead = EmployeeRegister_Details.objects.filter(logreg_id__id=user_id).first()

    if team_lead:
        print("Found team lead Employee ID:", team_lead.id)
        tasks = TaskAssign.objects.filter(work_assign__team_lead=team_lead)
        print("Number of tasks found:", tasks.count())
        serializer = TaskAssignSerializer(tasks, many=True)
        return Response({'status': 200, 'data': serializer.data})
    else:
        print("No team lead found for this user_id")
        return Response({'status': 404, 'message': 'Team lead not found'})

@api_view(['GET'])
def list_TL_LC_Team_Assign(request):
    objs = LeadCategory_Assign.objects.all()
    serializer = LeadCategoryAssignSerializer(objs, many=True)
    return Response({
        'status': 200,
        'data': serializer.data
    })
    
@api_view(['GET'])
def Admin_viewEmployees(request, userId):
    try:
        login_details = LogRegister_Details.objects.get(id=userId)
        company = BusinessRegister_Details.objects.get(log=login_details)

        # Filter employees by company and active status
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company,
            emp_active_status='Active'
        )

        serializer = EmployeeRegisterSerializer(employees, many=True)

        return Response({
            "company": company.company_name,
            "employees": serializer.data
        })

    except LogRegister_Details.DoesNotExist:
        return Response({"error": "Admin login not found."}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({"error": "Business not found for this admin."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def inactivate_employee(request, emp_id):
    try:
        employee = EmployeeRegister_Details.objects.get(id=emp_id)
        employee.emp_active_status = 'Inactive'
        employee.save()

        return Response({"message": f"{employee.emp_name} set to Inactive."}, status=status.HTTP_200_OK)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def Admin_TL_Employees(request, userId):
    try:
        login_details = LogRegister_Details.objects.get(id=userId)
        company = BusinessRegister_Details.objects.get(log=login_details)

        # Filter active employees with position Team_Lead
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company,
            emp_active_status='Active',
            logreg_id__position='Team_Lead'  # filter by role via FK
        )

        serializer = EmployeeRegisterSerializer(employees, many=True)

        return Response({
            "company": company.company_name,
            "employees": serializer.data
        })

    except LogRegister_Details.DoesNotExist:
        return Response({"error": "Admin login not found."}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({"error": "Business not found for this admin."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_admin_employees_allocatedetails(request, id):
    try:
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)

        teamlead_id = request.data.get('empId')  # selected team lead

        # Return empty if no team lead is selected
        if not teamlead_id:
            return Response({"allocations": []}, status=status.HTTP_200_OK)

        # Filter only employees allocated to the selected team lead
        employee_allocations = AllocationDetails.objects.filter(
            team_lead__id=teamlead_id,
            employee__emp_comp_id=company
        ).order_by('-allocation_date')

        allocation_list = []
        for alloc in employee_allocations:
            allocation_list.append({
                'date': alloc.allocation_date,
                'emp_name': alloc.employee.emp_name if alloc.employee else None,
                'teamlead': alloc.team_lead.emp_name if alloc.team_lead else None,
                'status': alloc.allocate_status,
            })

        return Response({
            "allocations": allocation_list
        }, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def Admin_Employees(request, userId):
    try:
        login_details = LogRegister_Details.objects.get(id=userId)
        company = BusinessRegister_Details.objects.get(log=login_details)

        # Filter employees by company and active status
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company,
        ).filter(
            Q(emp_active_status='Active')
        )

        serializer = EmployeeRegisterSerializer(employees, many=True)

        return Response({
            "company": company.company_name,
            "employees": serializer.data
        })

    except LogRegister_Details.DoesNotExist:
        return Response({"error": "Admin login not found."}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({"error": "Business not found for this admin."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_employee_leaves_under_admin_section(request, id):
    try:
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)

        fdate_str = request.data.get('fdate', '').strip()
        edate_str = request.data.get('edate', '').strip()
        emp_id = request.data.get('empId')

        # Convert string dates to date objects
        fdate = datetime.strptime(fdate_str, '%Y-%m-%d').date() if fdate_str else None
        edate = datetime.strptime(edate_str, '%Y-%m-%d').date() if edate_str else None

        # Filter leaves for employees under the same company
        leaves = EmployeeLeave.objects.filter(employee__emp_comp_id=company)

        if emp_id and not fdate and not edate:
            leaves = leaves.filter(employee__id=emp_id)
        elif fdate and edate:
            if emp_id:
                leaves = leaves.filter(employee__id=emp_id)
            leaves = leaves.filter(start_date__lte=edate, end_date__gte=fdate)
        else:
            today = date.today()
            leaves = leaves.filter(start_date__lte=today, end_date__gte=today)

        # Prepare response data
        data = [
            {
                'id': leave.id,
                'employee_id': leave.employee.id,
                'leave_employee_name': leave.employee.emp_name,
                'applied_date': leave.applied_date,
                'leave_start_date': leave.start_date,
                'leave_end_date': leave.end_date,
                'leave_type': leave.leave_type,
                'leave_reason': leave.reason,
                'leave_status': leave.status,
                'no_of_days': leave.number_of_days,
                'designation': leave.employee.emp_designation_id.desig_name,
                'emp_id': leave.employee.emp_regId
            }
            for leave in leaves
        ]

        return Response(data, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_employee_schedules_under_admin_section(request, id):
    try:
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)
        
        fdate_str = request.data.get('fdate', '').strip()
        edate_str = request.data.get('edate', '').strip()
        emp_id = request.data.get('empId')

        # Convert string dates to date objects
        fdate = datetime.strptime(fdate_str, '%Y-%m-%d').date() if fdate_str else None
        edate = datetime.strptime(edate_str, '%Y-%m-%d').date() if edate_str else None

    
        schedules = EmployeeSchedule.objects.filter(employee__emp_comp_id=company)
        if emp_id and not fdate and not edate:
            schedules = schedules.filter(employee=emp_id)

        elif fdate and edate:
            if emp_id:
                schedules = schedules.filter(employee=emp_id)
            schedules = schedules.filter(schedule_date__range=[fdate, edate])

        else:
            today = str(date.today())
            schedules = schedules.filter(schedule_date = today)
        data = [
            {
                'id': s.id,
                'leave_employee_name': s.employee.emp_name,
                'applied_date': s.schedule_date,
                'start_date': s.start_time,
                'end_date': s.end_time,
                'schedule_head': s.schedule_head,
                'schedule_content': s.todo_content,
                'schedule_status': s.schedule_status,
                'designation':s.employee.emp_designation_id.desig_name,
                'emp_id':s.employee.emp_regId
                
            }
            for s in schedules
        ]
        return Response(data, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_employee_action_under_admin_section(request, id):
    try:
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)

        fdate_str = request.data.get('fdate', '').strip()
        edate_str = request.data.get('edate', '').strip()
        emp_id = request.data.get('empId')

        try:
            fdate = datetime.strptime(fdate_str, '%Y-%m-%d').date() if fdate_str else None
            edate = datetime.strptime(edate_str, '%Y-%m-%d').date() if edate_str else None
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        actions = ActionTaken.objects.filter(employee__emp_comp_id=company)

        employee = None
        if emp_id:
            employee = EmployeeRegister_Details.objects.filter(id=emp_id, emp_comp_id=company).first()

        if employee and not fdate and not edate:
            actions = actions.filter(employee=employee)

        elif fdate and edate:
            if employee:
                actions = actions.filter(employee=employee)
            actions = actions.filter(action_date__range=[fdate, edate])
        else:
            actions = actions.filter(action_date=date.today())

        data = [
            {
                'id': s.id,
                'employee_id': s.employee.id,
                'leave_employee_name': s.employee.emp_name,
                'applied_date': s.action_date.strftime('%Y-%m-%d') if s.action_date else None,
                'reason': s.act_reason,
                'head': s.act_head,
                'content': s.act_content,
                'leave_status': s.status,
                'designation': s.employee.emp_designation_id.desig_name,
                'taken_by': s.from_name,
                'emp_id': s.employee.emp_regId
            }
            for s in actions
        ]
        return Response(data, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def fetch_employee_complaints_under_admin_section(request, id):
    try:
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)

        fdate_str = request.data.get('fdate', '').strip()
        edate_str = request.data.get('edate', '').strip()
        emp_id = request.data.get('empId')

        try:
            fdate = datetime.strptime(fdate_str, '%Y-%m-%d').date() if fdate_str else None
            edate = datetime.strptime(edate_str, '%Y-%m-%d').date() if edate_str else None
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        complaints = Complaint.objects.filter(employee__emp_comp_id=company)

        if emp_id and not fdate and not edate:
            complaints = complaints.filter(employee=emp_id)

        elif fdate and edate:
            if emp_id:
                complaints = complaints.filter(employee=emp_id)
            complaints = complaints.filter(complaint_date__range=[fdate, edate])

        else:
            today = str(date.today())
            complaints = complaints.filter(complaint_date = today)

        data = [
            {
                'id': s.id,
                'employee_id': s.employee.id,
                'leave_employee_name': s.employee.emp_name,
                'date': s.complaint_date,
                'complaint': s.compaint_head,
                'content': s.compaint_content,
                'designation':s.employee.emp_designation_id.desig_name,
                'action':s.action,
                'action_date':s.action_date,
                'status':s.status,
                'emp_id':s.employee.emp_regId
            }
            for s in complaints
        ]
        return Response(data, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def fetch_employee_feedback_under_admin_section(request, id):
    try:
        # Get admin login and company
        login_details = LogRegister_Details.objects.get(id=id)
        company = BusinessRegister_Details.objects.get(log=login_details)

        # Get filter inputs
        fdate_str = request.data.get('fdate', '').strip()
        edate_str = request.data.get('edate', '').strip()
        from_emp_id = request.data.get('empId')  # This is the sender's ID

        # Parse date strings
        try:
            fdate = datetime.strptime(fdate_str, '%Y-%m-%d').date() if fdate_str else None
            edate = datetime.strptime(edate_str, '%Y-%m-%d').date() if edate_str else None
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        # Filter feedbacks by company (receiver must be in this company)
        feedbacks = Feedback.objects.filter(employee__emp_comp_id=company)

        # Filter by sender (from_id)
        if from_emp_id:
            feedbacks = feedbacks.filter(from_id=from_emp_id)

        # Filter by date range
        if fdate and edate:
            feedbacks = feedbacks.filter(feedback_date__range=[fdate, edate])
        elif not from_emp_id and not fdate and not edate:
            today = date.today()
            feedbacks = feedbacks.filter(feedback_date=today)

        # Prepare response
        data = [
            {
                'id': fb.id,
                'feedback_from_id': fb.from_id,
                'feedback_from_name': fb.from_name or 'Unknown',
                'feedback_to': fb.employee.emp_name if fb.employee else 'Unknown',
                'feedback_date': fb.feedback_date,
                'feedback_content': fb.feedback_content,
            }
            for fb in feedbacks
        ]

        return Response(data, status=status.HTTP_200_OK)

    except LogRegister_Details.DoesNotExist:
        return Response({'error': 'Admin login not found.'}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({'error': 'Business not found for this admin.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def Admin_Resigned_Employees(request, userId):
    try:
        login_details = LogRegister_Details.objects.get(id=userId)
        company = BusinessRegister_Details.objects.get(log=login_details)

        # Filter employees by company and active status
        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id=company,
            emp_active_status='Inactive'
        )
        serializer = EmployeeRegisterSerializer(employees, many=True)

        return Response({
            "company": company.company_name,
            "employees": serializer.data
        })

    except LogRegister_Details.DoesNotExist:
        return Response({"error": "Admin login not found."}, status=status.HTTP_404_NOT_FOUND)
    except BusinessRegister_Details.DoesNotExist:
        return Response({"error": "Business not found for this admin."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
def activate_employee(request, emp_id):
    try:
        employee = EmployeeRegister_Details.objects.get(id=emp_id)
        employee.emp_active_status = 'Active'
        employee.save()

        return Response({"message": f"{employee.emp_name} set to Active."}, status=status.HTTP_200_OK)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
@api_view(['GET'])  # Not Needed
def get_executive_id(request,id):
    executive = EmployeeRegister_Details.objects.filter(logreg_id__id = id).first()
    if executive:
        return Response({'executive_id':executive.id},status=status.HTTP_200_OK)
    else: 
        return Response({'message':'Executive not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_new_work(request, id):
    task = TaskAssign.objects.filter(executive_id=id)
    serializers = TaskAssignSerializer(task, many=True)

    # 🔹 remove duplicate lead categories
    seen = set()
    cleaned_data = []
    for item in serializers.data:
        unique_cats = []
        for cat in item.get("lead_categories", []):
            if cat["name"] not in seen:
                seen.add(cat["name"])
                unique_cats.append(cat)
        item["lead_categories"] = unique_cats
        cleaned_data.append(item)

    return Response({'data': cleaned_data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def accept_task(request, task_id):
    try:
        task = TaskAssign.objects.get(id=task_id)
        task.status = 1
        task.accept_status = 1
        if task.accept_date is None:
            from datetime import date
            task.accept_date = date.today()
        task.save()

        # update related lead category assigns
        LeadCategory_Assign.objects.filter(task_assign=task).update(status=1)

        return Response({'message': 'Task accepted successfully'}, status=status.HTTP_200_OK)
    except TaskAssign.DoesNotExist:
        return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        print("accept_task error:", e)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET']) 
def get_ongoing_work(request, executive_id):
    print("Received id from frontend:", executive_id)

    executive = EmployeeRegister_Details.objects.filter(id=executive_id).first()

    if executive:
        print("Found executive Employee ID:", executive.id)
        tasks = TaskAssign.objects.filter(
            executive=executive,
            accept_status=1,
            status=1
        )
        serializer = TaskAssignSerializer(tasks, many=True)

        # 🔹 Remove duplicate lead categories
        seen = set()
        cleaned_data = []
        for item in serializer.data:
            unique_cats = []
            for cat in item.get("lead_categories", []):
                if cat["name"] not in seen:
                    seen.add(cat["name"])
                    unique_cats.append(cat)
            item["lead_categories"] = unique_cats
            cleaned_data.append(item)

        return Response({'status': 200, 'data': cleaned_data})

    else:
        print("No team lead found for this executive_id")
        return Response({'status': 404, 'message': 'Team lead not found'})

@api_view(['GET'])
def get_Lead_fields_by_client(request, client_id):
    fields = LeadField_Register.objects.filter(field_clientId_id=client_id, field_status=1)
    serializer = LeadFieldRegisterSerializer(fields, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def get_clients_lead_collection(request):
    user_id = request.GET.get('user_id')
    client_id = request.GET.get('client_id')

    print(f"Received user_id: {user_id}, client_id: {client_id}")
    
    if not user_id or not client_id:
        return Response({"error": "user_id and client_id are required"}, status=400)

    try:
        executive = EmployeeRegister_Details.objects.get(logreg_id=user_id)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee not found"}, status=404)

    # ✅ Strictly filter for this executive and this client only
    lead_assigns = LeadCategory_Assign.objects.filter(
        executive=executive,
        team_allocation__lead_category__cTaskId__client_Id__id=client_id
    )

    if not lead_assigns.exists():
        return Response({"error": "No lead allocation found"}, status=404)

    response_list = []
    for lead_assign in lead_assigns:
        allocation = lead_assign.team_allocation
        lead = allocation.lead_category
        client = lead.cTaskId.client_Id

        # ✅ Fetch only active lead fields for this client
        fields_qs = LeadField_Register.objects.filter(
            field_clientId=client.id,
            field_status=1
        )
        fields_serializer = LeadFieldRegisterSerializer(fields_qs, many=True)

        response_list.append({
            "work_assign_id": allocation.work_assign_id,
            "client": {
                "id": lead.id,
                "lead_category_id": lead.id,
                "task_name": lead.cTaskId.task_name,
                "client_name": client.client_name,
                "client_id": client.id,
                "lead_collection_for": lead.lead_collection_for,
                "lc_progress": lead.lc_progress,
                "lc_target": lead.lc_target,
                "lc_target_achieved": lead.lc_target_achived,
            },
            "fields": fields_serializer.data
        })

    return Response(response_list, status=200)

@api_view(["GET"])
def get_lead_categories(request,client_Id):
    lead_categories = LeadCategory_Register.objects.filter(
        cTaskId = client_Id
    )

    serializers = LeadCategory_RegisterSerializer(lead_categories, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)


@api_view(['POST'])
def daily_work(request):
    try:
        # 1️⃣ Get data from request
        work_assign_id = request.data.get('work_assign_id')
        task_assign_id = request.data.get('task_assign_id')
        category_assign_id = request.data.get('category_assign_id')
        is_category = request.data.get('is_category', 'false') == 'true'

        title = request.data.get('title')
        description = request.data.get('description')
        date = request.data.get('date')
        promotions_json = request.data.get('promotions')
        achieved_target = int(request.data.get('achieved_target') or 0)

        # 2️⃣ Validate required fields
        if not all([work_assign_id, task_assign_id, title, description, date]):
            return Response({'error': 'Missing required fields'}, status=400)

        # 3️⃣ Fetch related objects
        work_assign = WorkAssign.objects.get(id=work_assign_id)
        task_assign = TaskAssign.objects.get(id=task_assign_id)
        target = int(task_assign.target or 0)

        category_assign = None
        if is_category:
            if category_assign_id:
                try:
                    category_assign = LeadCateogry_TeamAllocate.objects.get(lead_category_id=category_assign_id)
                except LeadCateogry_TeamAllocate.DoesNotExist:
                    return Response({
                        'error': f'CategoryAssign not found for id={category_assign_id}'
                    }, status=400)
            else:
                return Response({'error': 'is_category is true, but no category_assign_id provided'}, status=400)

        # 4️⃣ Total achieved before today (only sum verified)
        total_verified_before = TaskDetails.objects.filter(
            task_assign=task_assign,
            status=1  # only verified
        ).aggregate(total=Sum('verified_target'))['total'] or 0
        total_verified_before = int(total_verified_before)

        # 5️⃣ Prevent over-achieving
        if total_verified_before + achieved_target > target:
            return Response({
                'error': 'Adding this achieved target would exceed the assigned target.',
                'assigned_target': target,
                'current_verified': total_verified_before,
                'today_attempted': achieved_target
            }, status=400)

        # 6️⃣ Create TaskDetails with default status=0 (pending verification)
        task_detail = TaskDetails.objects.create(
            is_category=is_category,
            category_assign=category_assign,
            title=title,
            description=description,
            achieved_target=achieved_target,
            target=target,
            collect_date=date,
            work_assign=work_assign,
            task_assign=task_assign,
            status=0
        )

        # 7️⃣ Handle uploaded files
        files = request.FILES.getlist('files')
        for file in files:
            # Note: overwrites file each time — consider TaskDetailFile model if you want multiple files
            task_detail.file = file
            task_detail.save()

        # 8️⃣ Process social media promotions if present
        if promotions_json:
            try:
                promotions = json.loads(promotions_json)
                for promo in promotions:
                    platform = promo.get('platform')
                    target_achieved = promo.get('achieved')
                    urls = ','.join(promo.get('urls', []))
                    remarks = promo.get('remarks')

                    screenshot_files = request.FILES.getlist(f'screenshots_{platform}', [])
                    if screenshot_files:
                        for screenshot in screenshot_files:
                            SocialMediaPromotion.objects.create(
                                task_detail=task_detail,
                                work_assign=work_assign,
                                category_assign=category_assign,
                                platform=platform,
                                target_achieved=target_achieved,
                                urls=urls,
                                remarks=remarks,
                                screenshots=screenshot
                            )
                    else:
                        SocialMediaPromotion.objects.create(
                            task_detail=task_detail,
                            work_assign=work_assign,
                            category_assign=category_assign,
                            platform=platform,
                            target_achieved=target_achieved,
                            urls=urls,
                            remarks=remarks,
                            screenshots=None
                        )
            except json.JSONDecodeError:
                return Response({'error': 'Invalid JSON in promotions'}, status=400)

        # ✅ Return success
        return Response({
            'message': 'Daily work added successfully (pending verification)',
            'today_achieved': achieved_target,
            'total_verified_so_far': total_verified_before,
            'remaining_target': target - total_verified_before,
            'status': task_detail.status
        }, status=status.HTTP_201_CREATED)

    except WorkAssign.DoesNotExist:
        return Response({'error': 'WorkAssign not found'}, status=400)
    except TaskAssign.DoesNotExist:
        return Response({'error': 'TaskAssign not found'}, status=400)
    except Exception as e:
        print('Error in daily_work:', e)
        return Response({'error': str(e)}, status=400)
    
@api_view(['GET'])        
def get_lead_fields(request,lead_category_id):
    lead_fields = LeadField_Register.objects.filter(field_lead_category = lead_category_id)
    serializers = LeadFieldRegisterSerializer(lead_fields, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['POST'])
def add_leads(request):
    try:
        task_id = request.data.get('task_id')
        executive_id = request.data.get('executive_id')
        lead_category_id = request.data.get('lead_category_id')

        name = request.data.get('name')
        contact = request.data.get('contact')
        email = request.data.get('email')
        source = request.data.get('source')
        work = request.data.get('work')

        # ✅ create Leads object with static fields
        lead = Leads.objects.create(
            task_assign_id=task_id,
            collected_by_id=executive_id,
            lead_category_id=lead_category_id,
            name=name,
            contact=contact,
            email=email,
            source=source,
            work_id=work
        )

        # ✅ Save dynamic fields into LeadDetails
        details = request.data.get('details', [])
        for item in details:
            LeadDetails.objects.create(
                lead=lead,
                field_name=item['field_name'],
                field_data=item['field_data']
            )

        return Response({'status': 'success', 'message': 'Lead created'})
    except Exception as e:
        print('Error adding lead:', str(e))
        return Response({'status': 'error', 'message': str(e)}, status=500)

@api_view(['GET'])
def get_leads(request):
    try:
        user_id = request.GET.get('user_id')
        client_id = request.GET.get('client_id')
        if not client_id:
            return Response({'status': 'error', 'message': 'client_id param missing'}, status=400)

        # Convert client_id to int safely
        try:
            client_id = int(client_id)
            user_id = int(user_id)
        except ValueError:
            return Response({'status': 'error', 'message': 'client_id and user_id must be an integer'}, status=400)

        # Get employee record for this login user
        employee = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not employee:
            return Response({'status':404,'message':'No employee found for this user'},status=status.HTTP_400_BAD_REQUEST)
        
        leads = Leads.objects.filter(
            task_assign_id=client_id,
            collected_by_id=employee
            )
        serializer = LeadSerializer(leads, many=True)
        return Response({'status': 'success', 'data': serializer.data})

    except Exception as e:
        print('Error fetching leads:', str(e))
        return Response({'status': 'error', 'message': str(e)}, status=500)
    
@api_view(['DELETE'])
def delete_duplicate_leads(request):
    try:
        lead_ids = request.data.get('lead_ids',[])
        if not lead_ids:
            return Response({'detail':'No lead IDs provided'},status=status.HTTP_400_BAD_REQUEST)
        
        LeadDetails.objects.filter(lead_id__in=lead_ids).delete()
        Leads.objects.filter(id__in = lead_ids).delete()

        return Response({"details":'Duplicates deleted successfully.'})
    except Exception as e:
        print(e)
        return Response({'details':'Error deleting duplicates'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
def delete_lead(request,lead_id):
    try:
        # Find the lead first
        lead = Leads.objects.get(id=lead_id)

        # Delete related lead details
        LeadDetails.objects.filter(lead=lead).delete()

        # Delete the lead itself
        lead.delete()
        return Response({'message':'Lead deleted successfully'},status=status.HTTP_200_OK)
    except Leads.DoesNotExist:
        return Response({'message':'Leads not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'message':str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_task_details_with_promotions(request,work_assign_id):
    try:
        task = TaskDetails.objects.filter(work_assign__id = work_assign_id)
        serializers = TaskDetailsSerializer(task, many=True)
        return Response(serializers.data,status=200)
    except TaskDetails.DoesNotExist:
        return Response({'error':'Task not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_daily_work(request,task_id):
    task = TaskDetails.objects.filter(task_assign_id=task_id)
    serializers = TaskDetailsSerializer(task, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['POST'])
def verify_works(request, id):
    try:
        # Step 1: Fetch TaskDetails
        task = TaskDetails.objects.get(id=id)

        # Step 2: Extract new values or fallback to existing
        verified_target = int(request.data.get('verified_target') or task.verified_target or 0)
        new_status = int(request.data.get('status', task.status))

        # Step 3: Update TaskDetails
        task.verified_target = verified_target
        task.status = new_status
        task.save()

        # Step 4: Update TaskAssign progress
        task_assign = task.task_assign
        work_assign = task_assign.work_assign

        total_verified = TaskDetails.objects.filter(
            task_assign=task_assign
        ).aggregate(total=Sum('verified_target'))['total'] or 0

        target = int(task_assign.target or 0)
        task_progress = round((total_verified / target) * 100) if target else 0

        task_assign.target_achieved = total_verified
        task_assign.progress = task_progress
        task_assign.save()

        # ✅ Step 5: Make WorkAssign progress = that TaskAssign's progress
        work_assign.progress = task_progress
        work_assign.save()

        return Response({
            'message': 'Task verified and progress updated successfully',
            'verified_target': verified_target,
            'status': new_status,
            'task_progress': task_progress,
            'work_progress': task_progress,  # now same as the corresponding task
        }, status=status.HTTP_200_OK)

    except TaskDetails.DoesNotExist:
        return Response({'error': 'Task not found'}, status=404)

    except Exception as e:
        print('Error in verify_works:', str(e))
        return Response({'error': str(e)}, status=400)
    
@api_view(['POST'])
def completed_task(request, task_id):
    try:
        task = TaskAssign.objects.get(id=task_id)

        verified = not TaskDetails.objects.filter(task_assign=task).exclude(status=1).exists()

        if task.target_achieved != task.target:
            return Response({'error': f'Target not achieved: target_achieved={task.target_achieved}, target={task.target}'}, status=status.HTTP_400_BAD_REQUEST)
        if task.progress != 100:
            return Response({'error': f'Progress is not 100%: progress={task.progress}'}, status=status.HTTP_400_BAD_REQUEST)
        if not verified:
            return Response({'error': 'Some task details are not verified (status != 1)'}, status=status.HTTP_400_BAD_REQUEST)

        # All conditions met
        task.status = 2
        task.save()

        LeadCategory_Assign.objects.filter(task_assign=task).update(status=2)

        return Response({'message': 'Task marked as completed successfully'}, status=status.HTTP_200_OK)

    except TaskAssign.DoesNotExist:
        return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        print("accept_task error:", e)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_completed_work(request,executive_id):
    print("Received id from frontend:", executive_id)

    executive = EmployeeRegister_Details.objects.filter(id=executive_id).first()

    if executive:
        print("Found executive Employee ID:", executive.id)
        tasks = TaskAssign.objects.filter(
            executive=executive,
            status=2
            )
        serializer = TaskAssignSerializer(tasks, many=True)
        return Response({'status': 200, 'data': serializer.data})
    else:
        print("No team lead found for this executive_id")
        return Response({'status': 404, 'message': 'Team lead not found'})

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_lead_file(request):
    file = request.FILES.get('file')
    executive_id = request.POST.get('executive_id')
    task_id = request.POST.get('task_id')
    lead_category_id = request.POST.get('lead_category')

    if not file or not executive_id or not task_id or not lead_category_id:
        return Response({'error': 'Missing required fields.'}, status=status.HTTP_400_BAD_REQUEST)

    if not file.name.endswith(('.xlsx', '.xls')):
        return Response({'error': 'Only Excel files (.xlsx, .xls) are supported.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        executive = EmployeeRegister_Details.objects.get(id=executive_id)
        task = TaskAssign.objects.get(id=task_id)
        lead_category = LeadCategory_Register.objects.get(id=lead_category_id)

        df = pd.read_excel(file)

        inserted = 0
        skipped = 0
        duplicates = 0

        for _, row in df.iterrows():
            name = str(row.get('Name') or row.get('name') or '').strip()
            email = str(row.get('Email') or row.get('email') or '').strip()
            contact = str(row.get('Contact') or row.get('contact') or row.get('Contact Number') or '').strip()
            source = str(row.get('Source') or row.get('source') or '').strip()

            if not any([name, email, contact]):
                skipped += 1
                continue

            exists = Leads.objects.filter(
                name__iexact=name,
                email__iexact=email,
                contact=contact
            ).exists()

            if exists:
                duplicates += 1
                continue

            lead = Leads.objects.create(
                collected_by=executive,
                task_assign=task,
                lead_category=lead_category,
                name=name,
                email=email,
                contact=contact,
                source=source,
            )

            for field_name in row.index:
                if field_name.lower() in ['name', 'email', 'contact', 'contact number', 'source']:
                    continue
                value = row[field_name]
                if pd.notnull(value):
                    LeadDetails.objects.create(
                        lead=lead,
                        field_name=field_name,
                        field_data=str(value)
                    )


            inserted += 1

        return Response({
            'message': f'Successfully uploaded: {inserted} leads added, {duplicates} duplicates skipped, {skipped} empty rows skipped.'
        }, status=status.HTTP_200_OK)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Executive not found.'}, status=status.HTTP_404_NOT_FOUND)
    except TaskAssign.DoesNotExist:
        return Response({'error': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)
    except LeadCategory_Register.DoesNotExist:
        return Response({'error': 'Lead category not found.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def update_work_assign(request, id):
    try:
        # Step 1: Get the WorkAssign object by ID
        work_assign = WorkAssign.objects.get(id=id)
        print("WorkAssign ID:", work_assign.id)

        # Step 2: Get all related TaskAssigns
        all_task_assigns = TaskAssign.objects.filter(work_assign=work_assign)
        print('All TaskAssigns:', all_task_assigns)

        # Step 3: Check if there are any task assignments
        task_count = all_task_assigns.count()
        if task_count == 0:
            return Response({
                'status': 400,
                'message': 'No task assignments found for this WorkAssign'
            })

        # Step 4: Calculate total and average progress
        total_progress = sum(task.progress or 0 for task in all_task_assigns)
        average_progress = total_progress / task_count
        print("Calculated average progress:", average_progress)

        # Step 5: Update the WorkAssign's progress field
        work_assign.progress = int(average_progress)
        work_assign.save()

        return Response({
            'status': 200,
            'message': 'WorkAssign progress updated successfully',
            'progress': work_assign.progress
        })

    except WorkAssign.DoesNotExist:
        return Response({
            'status': 404,
            'message': 'WorkAssign not found'
        })

    except Exception as e:
        return Response({
            'status': 500,
            'message': f'Error: {str(e)}'
        })
        
#DMHEAD 
@api_view(['GET'])
def get_all_lead_category(request):
    lead_category = LeadCategory_Assign.objects.all()
    serializers = LeadCategoryAssignSerializer(lead_category, many=True)
    return Response({'status': 200, 'data':serializers.data})

@api_view(['GET'])
def get_all_leads(request):
    lead_category_id = request.GET.get('leadCategory_id')

    if lead_category_id:
        leads = Leads.objects.filter(lead_category_id=lead_category_id)
    else:
        leads = Leads.objects.all()
    serializers = LeadSerializer(leads,many=True)
    return Response({'status':200,'data':serializers.data})

@api_view(['POST'])
def add_head_leads(request):
    try:
        user_id = request.GET.get('user_id')
        task_id = request.data.get('task_id')
        work_id = request.data.get('work_id')
        lead_category_id = request.data.get('lead_category_id')

        name = request.data.get('name')
        contact = request.data.get('contact')
        email = request.data.get('email')
        source = request.data.get('source')

        # ✅ Get executive ID
        executive_id = EmployeeRegister_Details.objects.filter(
            logreg_id=user_id
        ).values_list('id', flat=True).first()
        if not executive_id:
            return Response({'status': 'error', 'message': 'Invalid user_id'}, status=400)

                # ✅ Check if a duplicate exists by contact OR email within the same category
        existing_lead = Leads.objects.filter(
            Q(contact=contact) | Q(email=email),
            lead_category_id=lead_category_id
        ).exists()

        repeated_status = 1 if existing_lead else 0


        # ✅ Create lead
        lead = Leads.objects.create(
            work_id=work_id,
            task_assign_id=task_id,
            collected_by_id=executive_id,
            lead_category_id=lead_category_id,
            name=name,
            contact=contact,
            email=email,
            source=source,
            repeated_status=repeated_status
        )

        return Response({
            'status': 'success',
            'message': 'Lead created successfully',
            'lead_id': lead.id,
            'repeated_status': repeated_status
        })

    except Exception as e:
        print('Error adding lead:', str(e))
        return Response({'status': 'error', 'message': str(e)}, status=500)

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_head_lead_file(request):
    user_id = request.GET.get('user_id')
    file = request.FILES.get('file')
    executive_id = EmployeeRegister_Details.objects.filter(logreg_id=user_id).values_list('id', flat=True).first()
    task_id = request.POST.get('task_id')
    lead_category_id = request.POST.get('lead_category')

    if not file or not executive_id or not task_id or not lead_category_id:
        return Response({'error': 'Missing required fields.'}, status=status.HTTP_400_BAD_REQUEST)

    if not file.name.endswith(('.xlsx', '.xls')):
        return Response({'error': 'Only Excel files (.xlsx, .xls) are supported.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        executive = EmployeeRegister_Details.objects.get(id=executive_id)
        task = TaskAssign.objects.get(id=task_id)
        lead_category = LeadCategory_Register.objects.get(id=lead_category_id)

        df = pd.read_excel(file)

        inserted = 0
        skipped = 0
        duplicates = 0

        for _, row in df.iterrows():
            name = str(row.get('Name') or row.get('name') or '').strip()
            email = str(row.get('Email') or row.get('email') or '').strip()
            contact = str(row.get('Contact') or row.get('contact') or row.get('Contact Number') or '').strip()
            source = str(row.get('Source') or row.get('source') or '').strip()

            if not any([name, email, contact]):
                skipped += 1
                continue

            exists = Leads.objects.filter(
                name__iexact=name,
                email__iexact=email,
                contact=contact
            ).exists()

            if exists:
                duplicates += 1
                continue

            lead = Leads.objects.create(
                collected_by=executive,
                task_assign=task,
                lead_category=lead_category,
                name=name,
                email=email,
                contact=contact,
                source=source,
            )

            for field_name in row.index:
                if field_name.lower() in ['name', 'email', 'contact', 'contact number', 'source']:
                    continue
                value = row[field_name]
                if pd.notnull(value):
                    LeadDetails.objects.create(
                        lead=lead,
                        field_name=field_name,
                        field_data=str(value)
                    )


            inserted += 1

        return Response({
            'message': f'Successfully uploaded: {inserted} leads added, {duplicates} duplicates skipped, {skipped} empty rows skipped.'
        }, status=status.HTTP_200_OK)

    except EmployeeRegister_Details.DoesNotExist:
        return Response({'error': 'Executive not found.'}, status=status.HTTP_404_NOT_FOUND)
    except TaskAssign.DoesNotExist:
        return Response({'error': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)
    except LeadCategory_Register.DoesNotExist:
        return Response({'error': 'Lead category not found.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def upload_head_leads_status(request):
    try:
        lead_ids = request.data.get('lead_ids',[])
        action = request.data.get('action','').lower()

        if not lead_ids or not isinstance(lead_ids,list):
            return Response({'message':'lead_ids is missing'}, status=status.HTTP_400_BAD_REQUEST)
        if not action:
            return Response({'message':'action is required'},status=status.HTTP_400_BAD_REQUEST)
        
        leads = Leads.objects.filter(id__in=lead_ids)
        if not leads.exists():
            return Response({'message':'No leads found for given ids'})
        
        if action == 'verify':
            leads.update(status=1)
        elif action == 'unverify':
            leads.update(status=0)
        elif action == 'waste' or action == 'mark as waste':
            leads.update(waste_data=1)
        elif action == 'unwaste' or action == 'unmark waste':
            leads.update(waste_data=0)
        elif action == 'incomplete':
            leads.update(incomplete_status=1)
        elif action == 'delete':
            leads.delete()
            return Response({'message':'leads deleted successfully'}, status= status.HTTP_200_OK)
        else:
            return Response({'message':'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response({'message':'Leads updated successfully'},status=status.HTTP_200_OK)
    
    except Exception as e:
        return Response({'error':str(e)},status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def day_report(request):
    today = date.today()

    # Filter only todays leads
    leads_today = Leads.objects.filter(added_date=today)

    # total
    total_leads = leads_today.count()

    # unverified leads
    unverified_leads = leads_today.filter(status=0).count()

    # repeated leads (today)
    repeated_leads = leads_today.filter(repeated_status=1).count()

    # waste_leads (today)
    waste_leads = leads_today.filter(waste_data=1).count()

    # unverified excluding repeated and waste
    unverified_excl_rep_wast = leads_today.filter(status=0, repeated_status=0, waste_data=0).count()

    # verified_leads
    verified_leads = leads_today.filter(status=1).count()

    # transferred_leads
    transferred_leads = leads_today.filter(transfer_status=1).count()
    
    # pending to transfer
    pending_to_transfer = leads_today.filter(status=1, transfer_status=0).count()

    return Response({
        'total_leads':total_leads,
        'unverified_leads':unverified_leads,
        'repeated_leads':repeated_leads,
        'waste_leads':waste_leads,
        'unverified_excl_rep_wast':unverified_excl_rep_wast,
        'verified_leads':verified_leads,
        'transferred_leads':transferred_leads,
        'pending_to_transfer':pending_to_transfer
    })

@api_view(['GET'])
def get_all_employees(request):
    allowed_roles = ['Digital_Marketing_Head', 'Team_Lead', 'Executive']
    user_id = request.GET.get('user_id')
    if not user_id: 
        return Response({'message':'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id = user_id)
        emp_comp_id = employee.emp_comp_id
        emp_department_id = employee.emp_department_id

        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id = emp_comp_id,
            emp_department_id = emp_department_id,
            emp_designation_id__dashboard_id__in = allowed_roles,
            emp_active_status = 'Active',
            emp_verify_status = 'Approved',
            emp_designation_id__desig_active_status = 'Active'
        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'message': 'Emplotee not found'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_verified_leads(request):
    leads = Leads.objects.filter(status=1)
    serializers = LeadSerializer(leads, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_lead_category(request):
    client_id = request.GET.get('client_id')

    if client_id:
        categories = LeadCategory_Register.objects.filter(cTaskId__client_Id=client_id)
    else:
        categories = LeadCategory_Register.objects.all()
    
    serializers=LeadCategory_RegisterSerializer(categories, many=True)
    return Response({'data':serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def transfer_leads(request):
    lead_ids = request.data.get('lead_ids', [])
    if not lead_ids:
        return Response({'message': 'No leads selected'}, status=status.HTTP_400_BAD_REQUEST)
    
    leads = Leads.objects.filter(id__in=lead_ids)

    for lead in leads:
        DataBank.objects.get_or_create(
            lead=lead,
            used_count=0,
            current_status="No Update",
            lead_status='Not Attended'
        )

        platform_name = lead.source if lead.source else 'Lead Transfer'

        if lead.task_assign and lead.task_assign.client_task:
            company = lead.task_assign.client_task.cTcompId
            platform, created = Platforms.objects.get_or_create(
                company=company,
                platform_name=platform_name,
                defaults={"platform_total_count": 0}
            )
            platform.platform_total_count += 1
            platform.save()

            PlatformData.objects.create(
                company=company,
                platform_name=platform_name,
                platform_data_count=1
            )

    # Update transfer status for all selected leads after loop
    leads.update(transfer_status=1, transfer_date=now().date())

    return Response({'message': 'Leads transferred successfully'}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_transferred_leads(request):
    leads = Leads.objects.filter(transfer_status=1)
    serializers = LeadSerializer(leads, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['POST'])
def share_leads_email(request):
    emails = request.POST.getlist("emails")  # list of emails
    description = request.POST.get("description", "")
    file = request.FILES.get("file")

    if not emails:
        return Response({"error": "No emails provided"}, status=status.HTTP_400_BAD_REQUEST)

    email_list = [e.strip() for e in emails if e.strip()]

    email = EmailMessage(
        subject="Leads Report",
        body=description,
        from_email="your_email@gmail.com",
        to=email_list,
    )
    if file:
        email.attach(file.name, file.read(), file.content_type)

    try:
        email.send()
        return Response({"success": "Email sent!"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
#DMHEAD END

@api_view(['GET'])
def get_data_bank(request):
    data_bank = DataBank.objects.all()
    serializers = DataBankSerializer(data_bank,many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_lead_assigned_tolc(request):
    data_bank = LeadAssignedToTC.objects.all()
    serializers = LeadAssignedToTCSerializer(data_bank,many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_all_hr(request):
    allowed_roles = ['Telecaller']
    user_id = request.GET.get('user_id')
    if not user_id: 
        return Response({'message':'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id = user_id)
        emp_comp_id = employee.emp_comp_id
        emp_department_id = employee.emp_department_id

        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id = emp_comp_id,
            emp_department_id = emp_department_id,
            emp_designation_id__dashboard_id__in = allowed_roles,
            emp_active_status = 'Active',
            emp_verify_status = 'Approved',
            emp_designation_id__desig_active_status = 'Active'
        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'message': 'Emplotee not found'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_lead_details(request,id):
    try:
        databank_details = DataBank.objects.get(id=id)
        databack_serializers = DataBankSerializer(databank_details)
        return Response({
            'databank':databack_serializers.data,
        }, status=status.HTTP_200_OK)
    except DataBank.DoesNotExist:
        return Response({'message': 'Data not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_followup_details(request,id):
    try:
        followup_details = FollowupDetails.objects.filter(lead=id)
        serializers = FollowupDetailsSerializer(followup_details)
        return Response({'data':serializers.data}, status=status.HTTP_200_OK)
    except FollowupDetails.DoesNotExist:
        return Response({'message': 'Data not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_history_details(request,id):
    try:
        history_details = FollowupHistory.objects.filter(lead_id=id)
        if not history_details.exists():
            return Response({'message':'Data not found'}, status=status.HTTP_404_NOT_FOUND)
        serializers = FollowupHistorySerializer(history_details, many=True)
        return Response({'data':serializers.data}, status=status.HTTP_200_OK)
    except FollowupHistory.DoesNotExist:
        return Response({'message': 'Data not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
def upload_manager_databank_status(request):
    lead_ids = request.data.get('lead_ids', [])
    hr_id = request.data.get('hr_id')  # emp_id

    if not lead_ids or not hr_id:
        return Response({'message': 'Lead IDs and HR id are required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        hr = EmployeeRegister_Details.objects.filter(id=hr_id).first()
        if not hr:
            return Response({'message': 'HR not found'}, status=status.HTTP_404_NOT_FOUND)

        for lead_id in lead_ids:
            lead_obj = Leads.objects.filter(id=lead_id).first()
            databank_obj = DataBank.objects.filter(lead_id=lead_id).first()

            if not lead_obj or not databank_obj:
                continue

            # Update databank status
            databank_obj.lead_status = 'Allocated'
            # databank_obj.lead_allocate_status = 1
            databank_obj.allocated_date = date.today()
            databank_obj.save()

            # ✅ Proper client fetch
            client_obj = None
            if lead_obj.task_assign and lead_obj.task_assign.client_task:
                client_obj = lead_obj.task_assign.client_task.client_Id

            company_obj = getattr(lead_obj.collected_by, 'emp_comp_id', None)

            # LeadAssignedToTC
            LeadAssignedToTC.objects.create(
                lead=lead_obj,
                databank=databank_obj,
                telecaller=hr,
                assign_date=date.today(),
                allocate_time=datetime.now().time(),
                status=0,
                client=client_obj   # ✅ will now save correctly
            )

            # FollowupHistory (always create new entry instead of updating old one)
            FollowupHistory.objects.create(
                lead=lead_obj,
                telecaller=hr,
                allocated_date=date.today(),
                note='Lead Allocated',
                final_status='Allocate',
                company=company_obj
            )
        return Response({'message': 'Leads allocated successfully'}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_lead_assigned_to_tc(request):
    lead_assigned = LeadAssignedToTC.objects.all()
    serializers = LeadAssignedToTCSerializer(lead_assigned, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_followup_status(request):
    followup_status = FollowupStatus.objects.all()
    serializers = FollowupStatusSerializer(followup_status,many=True)
    return Response({'data':serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def followup_status(request):
    status_name = request.data.get('status')

    # Get employee linked to this user
    try:
        employee = EmployeeRegister_Details.objects.get(emp_email=request.user.email)
        company = employee.emp_comp_id  # get company instance
    except EmployeeRegister_Details.DoesNotExist:
        return Response({"error": "Employee record not found"}, status=400)

    if not company:
        return Response({"error": "Employee has no associated company"}, status=400)

    serializer = FollowupStatusSerializer(data={
        "status_name": status_name,
        "company": company  # pass instance directly
    })

    if serializer.is_valid():
        followup_status = serializer.save()
        return Response(FollowupStatusSerializer(followup_status).data, status=201)
    return Response(serializer.errors, status=400)


    return Response({'error': 'Confirmation value required'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_followup_status(request,id):
    delete_status = FollowupStatus.objects.filter(id=id)
    delete_status.delete()
    return Response({'message':'Followup status deleted successfully'},status=status.HTTP_204_NO_CONTENT)

@api_view(['DELETE'])
def delete_followup(request,id):
    try:
        delete_followup = LeadAssignedToTC.objects.get(id=id)

        if delete_followup.databank:
            databank = delete_followup.databank
            databank.lead_status = 'Not Attended'
            # databank.lead_allocate_status = 0
            databank.save()
        
        FollowupHistory.objects.filter(
            lead = delete_followup.lead,
            telecaller = delete_followup.telecaller
        ).update(
            note='Lead not Allocated',
            final_status = 'Not Attended'
        )

        delete_followup.delete()
        return Response({'message':'Followup status deleted successfully'},status=status.HTTP_200_OK)
    except LeadAssignedToTC.DoesNotExist:
        return Response({'message':'followup not fond'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_all_hr_executives(request):
    allowed_roles = ['Telecaller']
    user_id = request.GET.get('user_id')
    if not user_id: 
        return Response({'message':'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id = user_id)
        emp_comp_id = employee.emp_comp_id
        emp_department_id = employee.emp_department_id

        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id = emp_comp_id,
            emp_department_id = emp_department_id,
            emp_designation_id__dashboard_id__in = allowed_roles,
            emp_active_status = 'Active',
            # emp_verify_status = 'Approved',
            emp_designation_id__desig_active_status = 'Active'
        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'message': 'Emplotee not found'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_all_employee_executives(request):
    allowed_roles = ['Digital_Marketing_Head', 'Team_Lead', 'Executive']
    user_id = request.GET.get('user_id')
    if not user_id: 
        return Response({'message':'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        employee = EmployeeRegister_Details.objects.get(logreg_id = user_id)
        emp_comp_id = employee.emp_comp_id
        emp_department_id = employee.emp_department_id

        employees = EmployeeRegister_Details.objects.filter(
            emp_comp_id = emp_comp_id,
            emp_department_id = emp_department_id,
            emp_designation_id__dashboard_id__in = allowed_roles,
            emp_active_status = 'Active',
            # emp_verify_status = 'Approved',
            emp_designation_id__desig_active_status = 'Active'
        )

        serializer = EmployeeRegister_DetailsSerializer(employees, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)
    except EmployeeRegister_Details.DoesNotExist:
        return Response({'message': 'Emplotee not found'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_leads(request):
    lead_ids = request.data.get('lead_id', [])
    users_id = request.data.get('user_id', [])
    print(f"Received lead_id list: {lead_ids}, and user_id list: {users_id}")

    if not lead_ids:
        return Response({'message': 'Lead Id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        telecaller_obj = EmployeeRegister_Details.objects.filter(logreg_id=users_id).first()
        if not telecaller_obj:
            return Response({'message':'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        for lead_id in lead_ids:
            print(f"\nProcessing lead_id: {lead_id}")

            lead_obj = Leads.objects.filter(id=lead_id).first()
            databank_obj = DataBank.objects.filter(lead_id=lead_id).first()
            followup_history_obj = FollowupHistory.objects.filter(lead_id=lead_id).order_by('-id').first()

            if not lead_obj or not databank_obj:
                print(f"Skipping lead_id {lead_id} because lead_obj or databank_obj is missing")
                continue

            # Update databank
            databank_obj.lead_status = 'Opened'
            databank_obj.followup_date = date.today()
            databank_obj.lead_allocate_status = 1
            databank_obj.save()
            print(f"Databank updated: lead_status={databank_obj.lead_status}, followup_date={databank_obj.followup_date}")

            # Get company and telecaller for new FollowupHistory
            company_obj = getattr(lead_obj.collected_by, 'emp_comp_id', None)

            # Always create a new FollowupHistory (never update existing)
            FollowupHistory.objects.create(
                lead=lead_obj,
                allocated_date=date.today(),
                note='Lead Opened',
                final_status='Opened',
                company=company_obj,
                telecaller=telecaller_obj
            )
            print(f"New FollowupHistory created for lead_id {lead_id}")

            # Create FollowupDetails
            FollowupDetails.objects.create(
                lead=lead_obj,
                company=company_obj,
                telecaller=telecaller_obj,
            )
            print(f"FollowupDetails created for lead_id {lead_id}")

        return Response({'message': 'Lead Accepted Successfully'}, status=status.HTTP_200_OK)

    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_followupDetails(request):
    followup_details = FollowupDetails.objects.all().select_related("lead",'company','telecaller')
    serializers = FollowupDetailsSerializer(followup_details, many = True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_databank(request):
    lead_id = request.GET.get('lead_id')
    if not lead_id:
        return Response({'error':'lead_id is required'},status=status.HTTP_400_BAD_REQUEST)
    databank_rec = DataBank.objects.filter(lead_id=lead_id)
    serializers=DataBankSerializer(databank_rec, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_lead_callrecord(request):
    lead_id = request.GET.get('lead_id')
    if not lead_id:
        return Response({'error':'lead_id is required'},status=status.HTTP_400_BAD_REQUEST)
    lead_callrecord = LeadCallRecord.objects.filter(lead_id=lead_id)
    serializers=LeadCallRecordSerializer(lead_callrecord, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_waste_lead(request):
    lead_id = request.GET.get('lead_id')
    if not lead_id:
        return Response({'error':'lead_id is required'},status=status.HTTP_400_BAD_REQUEST)
    waste_lead = WasteLead.objects.filter(lead_id=lead_id)
    serializers=WasteLeadSerializer(waste_lead, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_followup_detail(request):
    lead_id = request.GET.get('lead_id')
    if not lead_id:
        return Response({'error':'lead_id is required'},status=status.HTTP_400_BAD_REQUEST)
    followup_details = FollowupDetails.objects.filter(lead_id=lead_id)
    serializers=FollowupDetailsSerializer(followup_details, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
def get_followup_history(request):
    lead_id = request.GET.get('lead_id')
    if not lead_id:
        return Response({'error':'lead_id is required'},status=status.HTTP_400_BAD_REQUEST)
    followup_history = FollowupHistory.objects.filter(lead_id=lead_id)
    serializers=FollowupHistorySerializer(followup_history, many=True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def update_followup(request):
    try:
        lead_id = request.data.get('lead_id')
        user_id = request.data.get('user_id')

        if not lead_id or not user_id:
            return Response({'error': 'lead_id and user_id are required'}, status=status.HTTP_400_BAD_REQUEST)

        lead = get_object_or_404(Leads, id=int(lead_id))
        telecaller = EmployeeRegister_Details.objects.filter(logreg_id=int(user_id)).first()
        assignment = LeadAssignedToTC.objects.filter(lead=lead, telecaller=telecaller).first()

        if not telecaller or not assignment:
            return Response({'error': 'Related telecaller or assignment not found'}, status=status.HTTP_400_BAD_REQUEST)

        response = request.data.get('response', '')
        response_status = request.data.get('response_status', '')
        next_followup_date = request.data.get('next_followup_date', None)
        record_file = request.FILES.get('call_recording')

        followup = FollowupDetails.objects.create(
            lead=lead,
            company=getattr(lead.collected_by, 'emp_comp_id', None),
            telecaller=telecaller,
            response=response,
            next_followup_date=next_followup_date,
            response_status=response_status
        )

        if record_file:
            LeadCallRecord.objects.create(
                assignment=assignment,
                lead=lead,
                record_file=record_file
            )

        return Response({'message': 'Followup Updated Successfully', 'followup_id': followup.id})

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_closed_leads(request):
    try:
        # Step 1: Find all leads whose databank status is 'closed'
        closed_lead_ids = DataBank.objects.filter(lead_status='Closed').values_list('lead_id', flat=True)
        
        # Step 2: Get FollowupDetails for those leads
        closed_leads = FollowupDetails.objects.filter(lead_id__in=closed_lead_ids)
        
        serializer = FollowupDetailsSerializer(closed_leads, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)
    except Exception as e:
        print("Error in get_closed_leads:", e)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def joined_databank(request):
    lead_id = request.data.get('lead_id')
    user_id = request.data.get('user_id')

    print(f"Received lead_id: {lead_id}, and user_id: {user_id}")

    if not lead_id:
        return Response({'message': 'Lead Id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        telecallers = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not telecallers:
            return Response({'message':'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        leads = Leads.objects.filter(id=lead_id).first()
        joined_databank = DataBank.objects.filter(lead=lead_id).first()

        if not leads or not joined_databank:
            return Response({'message': 'Lead or Databank not found'}, status=status.HTTP_404_NOT_FOUND)

        # Update databank
        joined_databank.lead_status = 'Joined'
        joined_databank.followup_date = date.today()
        joined_databank.save()

        company = getattr(leads.collected_by, 'emp_comp_id', None)
        FollowupHistory.objects.create(
            lead=leads,
            allocated_date=date.today(),
            note='Lead Joined',
            final_status='Joined',
            company=company,
            telecaller=telecallers
        )

        return Response({'message': 'Lead Accepted Successfully'})
    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def closed_databank(request):
    lead_id = request.data.get('lead_id')
    user_id = request.data.get('user_id')

    print(f"Received lead_id: {lead_id}, and user_id: {user_id}")

    if not lead_id:
        return Response({'message': 'Lead Id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        telecallers = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not telecallers:
            return Response({'message':'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        leads = Leads.objects.filter(id=lead_id).first()
        closed_databank = DataBank.objects.filter(lead=lead_id).order_by('-id').first()

        if not leads or not closed_databank:
            return Response({'message': 'Lead or Databank not found'}, status=status.HTTP_404_NOT_FOUND)

        # Update databank
        closed_databank.lead_status = 'Closed'
        closed_databank.followup_date = date.today()
        closed_databank.save()

        company = getattr(leads.collected_by, 'emp_comp_id', None)
        FollowupHistory.objects.create(
            lead=leads,
            allocated_date=date.today(),
            note='Lead Closed',
            final_status='Closed',
            company=company,
            telecaller=telecallers
        )

        return Response({'message': 'Lead Closed Successfully'})
    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def wasted_databank(request):
    lead_id = request.data.get('lead_id')
    user_id = request.data.get('user_id')
    reason = request.data.get('reason')
    print(f"Received lead_id: {lead_id}, and user_id: {user_id}")

    if not lead_id:
        return Response({'message': 'Lead Id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        telecaller = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not telecaller:
            return Response({'message':'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        lead = Leads.objects.filter(id=lead_id).first()
        if not lead:
            return Response({'message': 'Lead not found'}, status=status.HTTP_404_NOT_FOUND)

        client_id = lead.work.clientId if lead.work and lead.work.clientId else None
        lead.waste_data = '1'
        lead.save()

        databank = DataBank.objects.filter(lead=lead_id).first()
        assignment = LeadAssignedToTC.objects.filter(lead=lead_id).first()

        if not databank or not assignment:
            print(f"Skipping lead_id {lead_id} because databank or assignment is missing")
            return Response({'message': 'Databank or Assignment missing'}, status=status.HTTP_400_BAD_REQUEST)

        WasteLead.objects.create(
            lead=lead,
            telecaller=telecaller,
            assignment=assignment,
            client=client_id,
            databank=databank,
            reason=reason,
            waste_marked_date=date.today()
        )

        return Response({'message': 'Lead marked as Waste successfully'}, status=status.HTTP_200_OK)

    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        return Response({'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_waste_leads(request):
    waste_lead = WasteLead.objects.all()
    serializer = WasteLeadSerializer(waste_lead, many=True)
    return Response({'data':serializer.data},status=status.HTTP_200_OK)

@api_view(['POST'])
def update_waste_leads(request):
    lead_ids = request.data.get('lead_id', [])
    user_id = request.data.get('user_id')
    print(f"Received lead_ids: {lead_ids}, and user_id: {user_id}")

    if not lead_ids:
        return Response({'message': 'Lead Id is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        telecaller = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not telecaller:
            return Response({'message': 'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        leads = Leads.objects.filter(id__in=lead_ids)
        if not leads.exists():
            return Response({'message': 'Leads not found'}, status=status.HTTP_404_NOT_FOUND)

        for lead in leads:
            lead.waste_data = '1'
            lead.save()

            client_id = lead.work.clientId if hasattr(lead, 'work') and lead.work else None

            databank = DataBank.objects.filter(lead=lead).first()
            assignment = LeadAssignedToTC.objects.filter(lead=lead).first()

            if not databank or not assignment:
                print(f"Skipping lead_id {lead.id} because databank or assignment is missing")
                continue

            WasteLead.objects.create(
                lead=lead,
                telecaller=telecaller,
                assignment=assignment,
                client=client_id,
                databank=databank,
                waste_marked_date=date.today()
            )

        return Response({'message': 'Leads updated Successfully'}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_leads_report(request):
    lead_report = FollowupDetails.objects.all()
    serializers = FollowupDetailsSerializer(lead_report, many=True)
    return Response({'data':serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def recall_lead(request):
    lead_id = request.data.get('lead_id')
    user_id = request.data.get('user_id')

    if not lead_id:
        return Response({'error': 'Lead Id is missing'}, status=status.HTTP_400_BAD_REQUEST)
    if not user_id:
        return Response({'error': 'User Id is missing'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        # Get the latest closed DataBank entry
        lead = DataBank.objects.filter(lead_id=lead_id, lead_status='closed').order_by('-id').first()
        if not lead:
            return Response({'error': 'No closed DataBank record found for this lead'}, status=status.HTTP_404_NOT_FOUND)

        # Get telecaller info
        telecaller = EmployeeRegister_Details.objects.filter(logreg_id=user_id).first()
        if not telecaller:
            return Response({'error': 'Telecaller not found'}, status=status.HTTP_404_NOT_FOUND)

        # Correct use of date.today() instead of Today()
        lead.lead_status = 'Recalled'
        lead.followup_date = date.today()
        lead.save()

        # Log recall in FollowupHistory
        FollowupHistory.objects.create(
            lead=lead.lead,
            allocated_date=date.today(),
            note='Lead Recalled',
            final_status='Recalled', 
            company=getattr(lead.collected_by, 'emp_com_id', None),
            telecaller=telecaller,
        )

        return Response({'success': 'Lead recalled successfully'}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_leads_tracker(request):
    leads = FollowupDetails.objects.all()
    serializers = FollowupDetailsSerializer(leads, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['DELETE'])
def delete_leads(request):
    try:
        lead_ids = request.data.get('lead_ids', [])
        if not lead_ids:
            return Response({'message':'No leads provided'}, status=status.HTTP_400_BAD_REQUEST)
        Leads.objects.filter(id__in = lead_ids).delete()

        return Response({'message':'Leads deleted successfully'},status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def social_media_promotion(request):
    social_media = SocialMediaPromotion.objects.all()
    serializers = SocialMediaSerializer(social_media, many=True)
    return Response({'message':'Success', 'data':serializers.data})

@api_view(['POST'])
def waste_lead_update(request, id):
    try:
        waste_lead = WasteLead.objects.get(id=id)
    except WasteLead.DoesNotExist:
        return Response({'error': 'Waste Lead not found'}, status=status.HTTP_404_NOT_FOUND)

    confirmation = request.data.get('confirmation')
    if confirmation is not None:
        waste_lead.confirmation = confirmation
        waste_lead.save()
        return Response({'message': 'Waste lead updated', 'confirmation': waste_lead.confirmation}, status=status.HTTP_200_OK)

    return Response({'error': 'Confirmation value required'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def mark_lead_waste(request):
    lead_id = request.data.get('lead_id')
    reason = request.data.get('reason', '')  # optional reason

    try:
        waste_lead, created = WasteLead.objects.get_or_create(lead_id=lead_id)
        waste_lead.head_reason = reason
        # waste_lead.confirmation = 1
        waste_lead.save()

        serializer = WasteLeadSerializer(waste_lead)
        return Response({'success': True, 'data': serializer.data}, status=status.HTTP_200_OK)

    except Leads.DoesNotExist:
        return Response({'success': False, 'message': 'Lead not found'}, status=status.HTTP_404_NOT_FOUND)
    
@api_view(['GET'])
def get_hr_reports(request):
    hr_id = request.GET.get('hr_id')

    if not hr_id:
        return Response({'error':'hr_id is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        if not EmployeeRegister_Details.objects.filter(id=hr_id).exists():
            return Response({'error':'HR not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Filter DataBank where lead exists
        allocated_leads = LeadAssignedToTC.objects.filter(telecaller=hr_id)
        
        allocated = allocated_leads.filter(databank__lead_allocate_status=1).count()
        accept_pending = allocated_leads.filter(databank__lead_allocate_status=0).count()
        followup = allocated_leads.filter(databank__followup_date__isnull=False).count()
        closed = allocated_leads.filter(databank__lead_status__iexact='Closed').count()
        joined = allocated_leads.filter(databank__lead_status__iexact = 'Joined').count()
        waste = allocated_leads.filter(databank__lead__waste_data=1).count()
        
        followup_date = list(allocated_leads.filter(databank__followup_date__isnull=False).values('databank__followup_date'))


        data = {
            'allocated': allocated,
            'accept_pending': accept_pending,
            'followup':followup,
            'waste':waste,
            'joined':joined,
            'closed':closed,
            'followup_date':followup_date,
        }

        return Response(data, status=status.HTTP_200_OK)
    
    except Exception as e:
        print('Error in get_hr_reports:', e)
        return Response({'error':'Something went wrong'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_all_hr_reports(request):
    user_id = request.GET.get('user_id')
    try:
        if not user_id:
            return Response({'error': 'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = EmployeeRegister_Details.objects.get(logreg_id__id=user_id)            
        except EmployeeRegister_Details.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        company = user.emp_comp_id
        # Only HRs with Telecaller position and existing logreg_id
        hr_list = EmployeeRegister_Details.objects.filter(
            emp_comp_id = company,
            emp_designation_id__desig_name__icontains='Telecaller',
            emp_verify_status='Approved'
        ).exclude(logreg_id__isnull=True)

        hr_data = []

        for hr in hr_list:
            allocated_leads = LeadAssignedToTC.objects.filter(telecaller_id=hr.id)

            allocate = allocated_leads.filter(databank__lead_allocate_status=1).count()
            accept_pending = allocated_leads.filter(databank__lead_allocate_status=0).count()
            followup = allocated_leads.filter(databank__followup_date__isnull=False).count()
            closed = allocated_leads.filter(databank__lead_status__iexact='Closed').count()
            joined = allocated_leads.filter(databank__lead_status__iexact='Joined').count()
            waste = allocated_leads.filter(databank__lead__waste_data=1).count()
            followup_date = list(allocated_leads.filter(databank__followup_date__isnull=False).values('databank__followup_date'))

            hr_data.append({
                'id': hr.id,
                'emp_name': hr.emp_name,
                'allocate': allocate,
                'accept_pending': accept_pending,
                'followup': followup,
                'closed': closed,
                'joined': joined,
                'waste': waste,
                'followup_date':followup_date,
            })

        return Response({'data': hr_data}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'error': 'Something went wrong'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
def delete_lead_assign(request,id):
    try:
        lead = LeadAssignedToTC.objects.get(id=id)
        lead.delete()
        return Response({'message': 'Lead deleted successfully'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def today_transferred_leads(request):
    today = date.today()
    leads = DataBank.objects.filter(lead__transfer_date=today)
    serializers = DataBankSerializer(leads, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def today_followup_leads(request):
    today = date.today()
    leads = FollowupDetails.objects.filter(next_followup_date=today)
    serializers = FollowupDetailsSerializer(leads, many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_lead_assigned_totc(request,id):
    lead_assigned = LeadAssignedToTC.objects.filter(telecaller_id = id)
    serializers = LeadAssignedToTCSerializer(lead_assigned,many=True)
    return Response({'data':serializers.data},status=status.HTTP_200_OK)

@api_view(['GET'])
def get_client_leads(request):
    try:
        leads = FollowupDetails.objects.all()
        print(f'ℹ️ Fetched all followups (no client filter). Total: {leads.count()}')

        serializer = FollowupDetailsSerializer(leads, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)

    except Exception as e:
        print('❌ Error fetching leads:', str(e))
        return Response(
            {'status': 'error', 'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_followup_detailss(request):
    try:
        followup_details = FollowupDetails.objects.all()
        serializers = FollowupDetailsSerializer(followup_details, many=True)
        return Response({'data':serializers.data}, status=status.HTTP_200_OK)
    except FollowupDetails.DoesNotExist:
        return Response({'message': 'Data not found'},status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_all_platforms(request):
    platforms = Platforms.objects.all()
    serializers = PlatformsSerializer(platforms, many = True)
    return Response({'data':serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
def add_platforms (reqest):
    platform_name = reqest.data.get('platform_name')

    if not platform_name:
        return Response({'message':'Platfor name is required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    if Platforms.objects.filter(platform_name__iexact = platform_name).exists():
        return Response({'message':'Platform already exists.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        platform = Platforms.objects.create(
            platform_name = platform_name,
            platform_total_count = 0
        )
        return Response({
                'id': platform.id,
                'platform_name':platform.platform_name,
                'platform_total_count':platform.platform_total_count,
                'created_date':platform.created_date
        }, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def get_platform_lead(request, id):
    try:
        platform = Platforms.objects.get(id=id)
        platform_name = platform.platform_name

        social_media = SocialMediaPromotion.objects.filter(platform__iexact = platform_name)

        serializers = SocialMediaSerializer(social_media, many=True)
        return Response({'data':serializers.data}, status=status.HTTP_200_OK)
    except Platforms.DoesNotExist:
        return Response({'message': 'Platform not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def approve_waste_lead(request):
    waste_id = request.data.get('waste_id')
    try:
        approve_waste = WasteLead.objects.get(id=waste_id)
        if approve_waste.confirmation == 0:
            return Response({'message':'Not Confirm bt header'}, status=status.HTTP_400_BAD_REQUEST)
        
        approve_waste.status = 2
        approve_waste.save()
        return Response({'message':'Lead approved successfully'}, status=status.HTTP_200_OK)
    except WasteLead.DoesNotExist:
        return Response({'message':'Waste lead not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
def reject_waste_lead(request):
    waste_id = request.data.get('waste_id')
    try:
        reject_waste = WasteLead.objects.get(id=waste_id)
        if reject_waste.confirmation == 0:
            return Response({'message':'Not Confirm bt header'}, status=status.HTTP_400_BAD_REQUEST)
        
        reject_waste.status = 1
        reject_waste.save()
        return Response({'message':'Lead rejectd successfully'}, status=status.HTTP_200_OK)
    except WasteLead.DoesNotExist:
        return Response({'message':'Waste lead not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_approved_status(request):
    try:
        approved_waste = WasteLead.objects.filter(status=2)        
        serializers = WasteLeadSerializer(approved_waste, many=True)
        return Response({'data':serializers.data}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message':str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_repeated_data(request):
    try:
        repeated_emails = Leads.objects.values('email').annotate(count=Count('id')).filter(count__gt=1, email__isnull=False)
        repeated_contacts = Leads.objects.values('contact').annotate(count=Count('id')).filter(count__gt=1, contact__isnull=False)

        repeated_data = []

        # Function to process duplicates (DRY principle)
        def process_duplicates(duplicates):
            for lead in duplicates:
                # Fetch only the latest followup for each lead
                latest_followup = FollowupDetails.objects.filter(lead_id=lead.id).order_by('-id').first()
                lead.latest_followup = latest_followup  # Attach dynamically
                repeated_data.append(lead)

        # Handle duplicates by email
        for row in repeated_emails:
            duplicates = Leads.objects.filter(email=row['email']).order_by('id')
            process_duplicates(duplicates)

        # Handle duplicates by contact
        for row in repeated_contacts:
            duplicates = Leads.objects.filter(contact=row['contact']).order_by('id')
            process_duplicates(duplicates)

        # Remove duplicate entries in repeated_data
        repeated_data = list(set(repeated_data))

        final_output = []

        for lead in repeated_data:
            # Serialize lead
            lead_data = LeadSerializer(lead).data

            # Serialize latest followup
            if lead.latest_followup:
                followup_data = FollowupDetailsSerializer(lead.latest_followup).data
            else:
                followup_data = {}  # No followup exists

            lead_data['latest_followup'] = followup_data
            final_output.append(lead_data)

        return Response({'data': final_output}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_all_databank(request):
    try:
        databank = DataBank.objects.all().order_by('id')
        serializers = DataBankSerializer(databank, many=True)
        return Response({'data': serializers.data}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'message': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def update_repeated_status(request):
    id = request.data.get('id')
    if not id:
        return Response({'message': 'ID is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    repeated_data = FollowupDetails.objects.select_related('lead').filter(id=id).first()
    if not repeated_data:
        return Response({'message': 'Data not found'}, status=status.HTTP_404_NOT_FOUND)
    
    lead = repeated_data.lead  # ✅ directly access the lead
    lead.repeated_status = 1
    lead.save()

    return Response({'message': 'Repeated status updated successfully'}, status=status.HTTP_200_OK)

@api_view(['DELETE'])
def delete_repeated_lead(request,id):
    try:
        lead = FollowupDetails.objects.get(id=id)
        lead.delete()
        return Response({'message':'Deleted Successfully'}, status=status.HTTP_200_OK)
    except FollowupDetails.DoesNotExist:
        return Response({'message':'Lead Not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
def add_platforms(request):
    platform_name = request.data.get('platform_name')
    user_id = request.data.get('user_id')  # 👈 Get user_id from frontend
    company_id = BusinessRegister_Details.id

    if not platform_name:
        return Response({'message': 'Platform name is required.'}, status=status.HTTP_400_BAD_REQUEST)

    if not user_id:
        return Response({'message': 'User ID is required.'}, status=status.HTTP_400_BAD_REQUEST)

    # ✅ Check if the platform already exists for this company
    try:
        if Platforms.objects.filter(platform_name__iexact=platform_name).exists():
            return Response({'message': 'Platform already exists for this company.'}, status=status.HTTP_400_BAD_REQUEST)

        # ✅ Create platform linked to the company
        platform = Platforms.objects.create(
            platform_name=platform_name,
            platform_total_count=0
        )

        return Response({
            'id': platform.id,
            'platform_name': platform.platform_name,
            'platform_total_count': platform.platform_total_count,
            'created_date': platform.created_date,
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
