from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction
from django.db import models
import secrets
import string
import json
from django.utils.dateparse import parse_date
from django.contrib.auth import login, logout
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.pagination import PageNumberPagination
import logging

from .models import (
    AdmissionApplication, StudentProfile, Parent,
    EducationHistory, PersonalStatement, ParentCommitment, Document,
    Staff, StaffReview
)
from .serializers import AdmissionApplicationSerializer, StaffSerializer, StaffReviewSerializer

logger = logging.getLogger(__name__)

CATEGORY_PROGRAMS = {
    1: ['BIM', 'BBA'],
    2: ['BCA', 'BSc.CSIT'],
    3: ['BBM'],
    4: ['BBS', 'MBS'],
}

def get_programs_for_staff(staff):
    return CATEGORY_PROGRAMS.get(staff.staff_category, [])

def get_applications_for_staff(staff):
    allowed_programs = get_programs_for_staff(staff)
    return AdmissionApplication.objects.filter(program_detail__in=allowed_programs)

def check_staff_authentication(request):
    """Check if staff is authenticated via session"""
    if not request.session.get('staff_authenticated', False):
        return False, Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        staff_id = request.session.get('staff_id')
        if not staff_id:
            return False, Response({'error': 'Invalid session'}, status=status.HTTP_401_UNAUTHORIZED)

        staff = Staff.objects.get(id=staff_id, is_active=True)
        return True, staff
    except Staff.DoesNotExist:
        request.session.flush()
        return False, Response({'error': 'Invalid staff session'}, status=status.HTTP_403_FORBIDDEN)

# ==================== STAFF VIEWS ====================

@method_decorator(csrf_exempt, name='dispatch')
class StaffLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response({'error': 'Email and password required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            staff = Staff.objects.get(email=email)
        except Staff.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        if not staff.check_password(password):
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        if not staff.is_active:
            return Response({'error': 'Account is inactive'}, status=status.HTTP_403_FORBIDDEN)

        # Clear any existing session data first
        request.session.flush()
        request.session.create()

        # Store consistent role information
        request.session['staff_id'] = staff.id
        request.session['staff_authenticated'] = True
        request.session['staff_category'] = staff.staff_category
        request.session['staff_role'] = staff.role
        request.session['login_timestamp'] = str(timezone.now())
        request.session.modified = True
        request.session.save()

        # Return consistent data structure
        serializer = StaffSerializer(staff)
        return Response({
            'message': 'Login successful',
            'staff': {
                **serializer.data,
                'role': staff.role,
                'staff_category': staff.staff_category
            },
            'session_id': request.session.session_key,
            'debug_info': {
                'staff_role_in_session': request.session.get('staff_role'),
                'staff_role_from_db': staff.role,
                'staff_category': staff.staff_category
            }
        })

class StaffLogoutView(APIView):
    def post(self, request):
        # Properly clear session and cookies
        session_key = request.session.session_key
        request.session.flush()

        response = Response({
            'message': 'Logout successful',
            'cleared_session': session_key
        }, status=status.HTTP_200_OK)

        # Explicitly delete session cookies
        response.delete_cookie('sessionid')
        response.delete_cookie('csrftoken')

        return response

class StaffApplicationsView(APIView):
    def get(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        staff = response_or_staff
        staff_role = staff.role

        # Use role from database, not session
        if staff_role == 'admin':
            applications = AdmissionApplication.objects.all()
        else:
            applications = get_applications_for_staff(staff)

        program = request.query_params.get('program')
        status_filter = request.query_params.get('status')

        if program:
            applications = applications.filter(program_detail__iexact=program)

        if status_filter:
            if status_filter.lower() == 'processed':
                applications = applications.filter(handled_by__isnull=False)
            elif status_filter.lower() == 'pending':
                applications = applications.filter(handled_by__isnull=True)

        paginator = PageNumberPagination()
        paginator.page_size = 10
        paginated_apps = paginator.paginate_queryset(applications, request)

        serializer = AdmissionApplicationSerializer(paginated_apps, many=True)
        return paginator.get_paginated_response(serializer.data)

class StaffDashboardStatsView(APIView):
    def get(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        staff = response_or_staff
        staff_role = staff.role

        # Use role from database consistently
        if staff_role == 'admin':
            applications = AdmissionApplication.objects.all()
            allowed_programs = list(applications.values_list('program_detail', flat=True).distinct())
        else:
            allowed_programs = get_programs_for_staff(staff)
            applications = AdmissionApplication.objects.filter(program_detail__in=allowed_programs)

        total_apps = applications.count()
        program_counts = applications.values('program_detail').annotate(count=models.Count('id'))

        processed_count = applications.filter(handled_by__isnull=False).count()
        unprocessed_count = applications.filter(handled_by__isnull=True).count()

        status_counts = [
            {'status': 'processed', 'count': processed_count},
            {'status': 'pending', 'count': unprocessed_count}
        ]

        return Response({
            'total_applications': total_apps,
            'by_program': list(program_counts),
            'by_status': status_counts,
            'staff_info': {
                **StaffSerializer(staff).data,
                'role': staff.role,
            },
            'allowed_programs': allowed_programs,
            'debug_info': {
                'staff_role': staff_role,
                'staff_category': staff.staff_category,
                'session_role': request.session.get('staff_role'),
            }
        })

class StaffSessionCheckView(APIView):
    def get(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)

        session_data = {
            'session_key': request.session.session_key,
            'staff_id': request.session.get('staff_id'),
            'staff_authenticated': request.session.get('staff_authenticated'),
            'staff_category': request.session.get('staff_category'),
            'staff_role_session': request.session.get('staff_role'),
            'session_exists': bool(request.session.session_key),
            'session_age': request.session.get_expiry_age() if request.session.session_key else None,
        }

        return Response({
            'authenticated': is_authenticated,
            'session_data': session_data,
            'staff_info': {
                **StaffSerializer(response_or_staff).data,
                'role': response_or_staff.role if is_authenticated else None,
            } if is_authenticated else None
        })

# ==================== STAFF REVIEW VIEWS ====================

class StaffReviewListCreateView(APIView):
    def get(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        reviews = StaffReview.objects.select_related('staff', 'admission').all()
        serializer = StaffReviewSerializer(reviews, many=True)
        return Response(serializer.data)

    def post(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        staff = response_or_staff

        try:
            admission_id = request.data.get('admission')
            action = request.data.get('action')
            comments = request.data.get('comments', '')

            # Validate required fields
            if not admission_id:
                return Response({'error': 'Admission ID is required'}, status=status.HTTP_400_BAD_REQUEST)

            if not action:
                return Response({'error': 'Action is required'}, status=status.HTTP_400_BAD_REQUEST)

            if action not in ['approved', 'rejected', 'commented']:
                return Response({'error': 'Invalid action. Must be approved, rejected, or commented'}, status=status.HTTP_400_BAD_REQUEST)

            # Check if application exists
            try:
                application = AdmissionApplication.objects.get(id=admission_id)
            except AdmissionApplication.DoesNotExist:
                return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

            # Check if staff has permission to review this application
            staff_role = staff.role
            if staff_role != 'admin':
                allowed_programs = get_programs_for_staff(staff)
                if application.program_detail not in allowed_programs:
                    return Response({'error': 'You do not have permission to review this application'}, status=status.HTTP_403_FORBIDDEN)

            # Check if this staff member has already reviewed this application
            existing_review = StaffReview.objects.filter(
                staff=staff,
                admission_id=admission_id
            ).first()

            if existing_review:
                # Update existing review
                existing_review.action = action
                existing_review.comments = comments
                existing_review.reviewed_at = timezone.now()
                existing_review.save()

                # Update application status if approved/rejected
                if action in ['approved', 'rejected']:
                    application.handled_by = staff
                    application.save()

                response_serializer = StaffReviewSerializer(existing_review)
                return Response({
                    'message': f'Review updated successfully - Application {action}',
                    'review': response_serializer.data
                }, status=status.HTTP_200_OK)
            else:
                # Create new review
                review = StaffReview.objects.create(
                    staff=staff,
                    admission=application,
                    action=action,
                    comments=comments,
                    reviewed_at=timezone.now()
                )

                # Update application status if approved/rejected
                if action in ['approved', 'rejected']:
                    application.handled_by = staff
                    application.save()

                serializer = StaffReviewSerializer(review)
                return Response({
                    'message': f'Review submitted successfully - Application {action}',
                    'review': serializer.data
                }, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error in StaffReviewListCreateView: {str(e)}", exc_info=True)
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class StaffReviewDetailView(APIView):
    def get(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            review = StaffReview.objects.select_related('staff', 'admission').get(pk=pk)
            serializer = StaffReviewSerializer(review)
            return Response(serializer.data)
        except StaffReview.DoesNotExist:
            return Response({'error': 'Review not found'}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            review = StaffReview.objects.get(pk=pk)
            staff = response_or_staff

            # Check if this staff member owns this review or is admin
            if review.staff != staff and staff.role != 'admin':
                return Response({'error': 'You can only update your own reviews'}, status=status.HTTP_403_FORBIDDEN)

            serializer = StaffReviewSerializer(review, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except StaffReview.DoesNotExist:
            return Response({'error': 'Review not found'}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            review = StaffReview.objects.get(pk=pk)
            staff = response_or_staff

            # Check if this staff member owns this review or is admin
            if review.staff != staff and staff.role != 'admin':
                return Response({'error': 'You can only delete your own reviews'}, status=status.HTTP_403_FORBIDDEN)

            review.delete()
            return Response({'message': 'Review deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
        except StaffReview.DoesNotExist:
            return Response({'error': 'Review not found'}, status=status.HTTP_404_NOT_FOUND)

# ==================== STUDENT VIEWS (UNCHANGED) ====================
class StudentAdmissionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            logger.info(f"Received form data keys: {list(request.data.keys())}")
            logger.info(f"Received files: {list(request.FILES.keys())}")

            with transaction.atomic():
                parsed_data = self.parse_form_data(request.data, request.FILES)

                application = AdmissionApplication.objects.create(
                    program=parsed_data.get('program', ''),
                    program_detail=parsed_data.get('program_detail', ''),
                    photo=parsed_data.get('photo'),
                    declaration_signed=parsed_data.get('declaration_signed', False),
                    declaration_date=parsed_data.get('declaration_date')
                )

                # Create student profile using safe field mapping
                student_data = parsed_data.get('student_profile', {})
                if student_data:
                    profile_data = self.get_safe_model_fields(StudentProfile, student_data)
                    StudentProfile.objects.create(application=application, **profile_data)

                # Create parents using safe field mapping
                parents_data = parsed_data.get('parents', {})
                if parents_data.get('father') and parents_data['father'].get('name'):
                    father_data = self.get_safe_model_fields(Parent, parents_data['father'])
                    father_data['role'] = 'father'
                    Parent.objects.create(application=application, **father_data)

                if parents_data.get('mother') and parents_data['mother'].get('name'):
                    mother_data = self.get_safe_model_fields(Parent, parents_data['mother'])
                    mother_data['role'] = 'mother'
                    Parent.objects.create(application=application, **mother_data)

                # Create education history using safe field mapping
                education_history = parsed_data.get('education_history', [])
                for edu_data in education_history:
                    if edu_data.get('level'):
                        edu_obj_data = self.get_safe_model_fields(EducationHistory, edu_data)
                        EducationHistory.objects.create(application=application, **edu_obj_data)

                # Create personal statement using safe field mapping
                statement_data = parsed_data.get('personal_statement', {})
                if statement_data:
                    statement_obj_data = self.get_safe_model_fields(PersonalStatement, statement_data)
                    PersonalStatement.objects.create(application=application, **statement_obj_data)

                # Create parent commitment using safe field mapping
                commitment_data = parsed_data.get('parent_commitment', {})
                if commitment_data.get('name'):
                    commitment_obj_data = self.get_safe_model_fields(ParentCommitment, commitment_data)
                    ParentCommitment.objects.create(application=application, **commitment_obj_data)

                # Handle documents using safe field mapping
                documents_data = parsed_data.get('documents', {})
                if documents_data and any(documents_data.values()):
                    doc_obj_data = self.get_safe_model_fields(Document, documents_data)
                    Document.objects.create(application=application, **doc_obj_data)

                serializer = AdmissionApplicationSerializer(application)
                return Response({
                    'message': 'Application submitted successfully!', 
                    'application_id': application.id, 
                    'data': serializer.data
                }, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error in StudentAdmissionView: {str(e)}", exc_info=True)
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def get_safe_model_fields(self, model_class, data):
        """
        Filter data to only include fields that exist in the model.
        This prevents 'unexpected keyword arguments' errors.
        """
        model_fields = [field.name for field in model_class._meta.get_fields()]
        safe_data = {}
        
        for key, value in data.items():
            if key in model_fields:
                safe_data[key] = value
            else:
                logger.warning(f"Field '{key}' not found in {model_class.__name__} model")
        
        return safe_data

    def parse_form_data(self, form_data, files):
        """Parse form data to match frontend structure"""
        parsed_data = {
            'program': form_data.get('program', ''),
            'program_detail': form_data.get('programDetail', ''),
            'declaration_signed': self.to_bool(form_data.get('declarationSigned', False)),
            'declaration_date': self.parse_date_string(form_data.get('declarationDate')),
            'photo': files.get('photo'),
            'student_profile': self.parse_student_profile(form_data),
            'parents': self.parse_parents(form_data),
            'education_history': self.parse_education_history(form_data),
            'personal_statement': self.parse_personal_statement(form_data),
            'parent_commitment': self.parse_parent_commitment(form_data),
            'documents': self.parse_documents(files),
        }
        return parsed_data

    def to_bool(self, value):
        if isinstance(value, str):
            return value.lower() in ['true', '1', 'yes', 'on']
        return bool(value)

    def parse_date_string(self, date_str):
        """Parse date string to Django date object"""
        if not date_str:
            return None
        try:
            from datetime import datetime
            return datetime.strptime(date_str, '%Y-%m-%d').date()
        except (ValueError, TypeError):
            return None

    def parse_student_profile(self, data):
        """Parse student profile data from frontend format"""
        return {
            'student_name': data.get('studentName', ''),
            'nationality': data.get('nationality', ''),
            'email': data.get('email', ''),
            'cell': data.get('cell', ''),
            'telephone': data.get('telephone', ''),
            'present_address': data.get('presentAddress', ''),
            'gender': data.get('gender', ''),
            'dob_ad_day': data.get('dateOfBirthAD.day', ''),
            'dob_ad_month': data.get('dateOfBirthAD.month', ''),
            'dob_ad_year': data.get('dateOfBirthAD.year', ''),
            'dob_bs_day': data.get('dateOfBirthBS.day', ''),
            'dob_bs_month': data.get('dateOfBirthBS.month', ''),
            'dob_bs_year': data.get('dateOfBirthBS.year', ''),
            # Correct field names based on your actual model
            'province': data.get('placeOfBirth.province', ''),
            'district': data.get('placeOfBirth.district', ''),
            'village_city': data.get('placeOfBirth.villageCity', ''),
        }

    def parse_parents(self, data):
        """Parse parents data from frontend format"""
        return {
            'father': {
                'name': data.get('father.name', ''),
                'nationality': data.get('father.nationality', ''),
                'education_status': data.get('father.educationStatus', ''),
                'employer': data.get('father.employer', ''),
                'occupation': data.get('father.occupation', ''),
                'business_address': data.get('father.businessAddress', ''),
                'telephone': data.get('father.telephone', ''),
                'cell': data.get('father.cell', ''),
                'email': data.get('father.email', ''),
            },
            'mother': {
                'name': data.get('mother.name', ''),
                'nationality': data.get('mother.nationality', ''),
                'education_status': data.get('mother.educationStatus', ''),
                'employer': data.get('mother.employer', ''),
                'occupation': data.get('mother.occupation', ''),
                'business_address': data.get('mother.businessAddress', ''),
                'telephone': data.get('mother.telephone', ''),
                'cell': data.get('mother.cell', ''),
                'email': data.get('mother.email', ''),
            }
        }

    def parse_education_history(self, data):
        """Parse education history from frontend format"""
        history = []
        # Frontend sends educationHistory as an array
        for i in range(3):  # SEE, +2, Bachelor
            edu_data = {
                'level': data.get(f'educationHistory[{i}].level', ''),
                'stream': data.get(f'educationHistory[{i}].stream', ''),
                'board': data.get(f'educationHistory[{i}].board', ''),
                'institution': data.get(f'educationHistory[{i}].institution', ''),
                'grade': data.get(f'educationHistory[{i}].grade', ''),
                'cgpa': data.get(f'educationHistory[{i}].cgpa', ''),
                'year': data.get(f'educationHistory[{i}].year', ''),
            }
            # Only add if level exists
            if edu_data['level']:
                history.append(edu_data)
        return history

    def parse_personal_statement(self, data):
        """Parse personal statements from frontend format"""
        return {
            'how_found_out': data.get('howFoundOut', ''),
            'referred_by': data.get('referredBy', ''),
            'why_choose_prime': data.get('whyChoosePrime', ''),
            'about_yourself': data.get('aboutYourself', ''),
            'career_objectives': data.get('careerObjectives', ''),
            'learning_difficulties': data.get('learningDifficulties', ''),
        }

    def parse_parent_commitment(self, data):
        """Parse parent commitment from frontend format"""
        return {
            'name': data.get('parentCommitment.name', ''),
            'relationship': data.get('parentCommitment.relationship', ''),
            'address': data.get('parentCommitment.address', ''),
            'telephone': data.get('parentCommitment.telephone', ''),
            'cell': data.get('parentCommitment.cell', ''),
            'email': data.get('parentCommitment.email', ''),
        }

    def parse_documents(self, files):
        """Parse document files"""
        allowed_types = ['image/jpeg', 'image/png', 'application/pdf']
        documents = {}
        
        # Map frontend document keys to backend keys (matching your Document model)
        document_mapping = {
            'documents.migrationCertificate': 'migration_certificate',
            'documents.characterCertificate': 'character_certificate', 
            'documents.plus2Marksheet': 'plus2_marksheet',
            'documents.seeMarksheet': 'see_marksheet',
            'documents.bachelorsDegree': 'bachelors_degree',
            'documents.entranceMarksheet': 'entrance_marksheet',
        }
        
        for frontend_key, backend_key in document_mapping.items():
            uploaded_file = files.get(frontend_key)
            if uploaded_file:
                if uploaded_file.content_type not in allowed_types:
                    raise ValueError(f"Invalid file type for {backend_key}. Allowed: JPG, PNG, PDF")
                documents[backend_key] = uploaded_file
        
        return documents

# ==================== GENERAL APPLICATION VIEWS ====================

class AdmissionApplicationListView(APIView):
    def get(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        program = request.query_params.get('program')
        status_filter = request.query_params.get('status')

        applications = AdmissionApplication.objects.all()
        if program:
            applications = applications.filter(program_detail__iexact=program)

        if status_filter:
            if status_filter.lower() == 'processed':
                applications = applications.filter(handled_by__isnull=False)
            elif status_filter.lower() == 'pending':
                applications = applications.filter(handled_by__isnull=True)

        paginator = PageNumberPagination()
        paginated_apps = paginator.paginate_queryset(applications, request)
        serializer = AdmissionApplicationSerializer(paginated_apps, many=True)
        return paginator.get_paginated_response(serializer.data)

class AdmissionApplicationDetailView(APIView):
    def get(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            application = AdmissionApplication.objects.get(pk=pk)
            serializer = AdmissionApplicationSerializer(application)
            return Response(serializer.data)
        except AdmissionApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

class ApplicationUpdateStatusView(APIView):
    def post(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            application = AdmissionApplication.objects.get(pk=pk)
            status = request.data.get('status')

            if status == 'approved':
                application.handled_by = response_or_staff
                application.save()
                return Response({'message': 'Application approved successfully'})

        except AdmissionApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=404)

# Add this view for sending emails
class ApplicationSendEmailView(APIView):
    def post(self, request, pk):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            application = AdmissionApplication.objects.select_related('student_profile').get(pk=pk)
            subject = request.data.get('subject')
            message = request.data.get('message')

            # Validate input
            if not subject or not message:
                return Response({'error': 'Subject and message are required'}, status=status.HTTP_400_BAD_REQUEST)

            # Get student email
            if not application.student_profile or not application.student_profile.email:
                return Response({'error': 'Student email not found'}, status=status.HTTP_400_BAD_REQUEST)

            student_email = application.student_profile.email

            # Send actual email
            try:
                from django.core.mail import send_mail
                from django.conf import settings

                send_mail(
                    subject=subject,
                    message=message,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[student_email],
                    fail_silently=False,
                )

                logger.info(f"Email sent successfully to: {student_email}")

                return Response({
                    'message': 'Email sent successfully',
                    'details': {
                        'to': student_email,
                        'subject': subject,
                        'sent_by': response_or_staff.email if hasattr(response_or_staff, 'email') else 'Staff'
                    }
                })

            except Exception as email_error:
                logger.error(f"Failed to send email: {str(email_error)}")
                return Response({
                    'error': 'Failed to send email',
                    'details': str(email_error)
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        except AdmissionApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error in ApplicationSendEmailView: {str(e)}", exc_info=True)
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        



# Add this new view for creating student login credentials
class CreateStudentLoginView(APIView):
    def post(self, request):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        staff = response_or_staff
        
        # Only admin can create student login credentials
        if staff.role != 'admin':
            return Response({'error': 'Only admin can create student login credentials'}, status=status.HTTP_403_FORBIDDEN)

        try:
            application_id = request.data.get('application_id')
            student_id = request.data.get('student_id')  # This will be used as username
            
            if not application_id or not student_id:
                return Response({'error': 'Application ID and Student ID are required'}, status=status.HTTP_400_BAD_REQUEST)

            # Check if application exists
            try:
                application = AdmissionApplication.objects.select_related('student_profile').get(id=application_id)
            except AdmissionApplication.DoesNotExist:
                return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

            # Check if student login already exists
            if hasattr(application, 'student_login'):
                return Response({'error': 'Login credentials already exist for this student'}, status=status.HTTP_400_BAD_REQUEST)

            # Get student email from profile
            if not application.student_profile or not application.student_profile.email:
                return Response({'error': 'Student email not found in profile'}, status=status.HTTP_400_BAD_REQUEST)

            student_email = application.student_profile.email

            # Generate random password (8 characters with letters and numbers)
            password = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(8))

            # Create student login record
            from .models import StudentLogin
            student_login = StudentLogin.objects.create(
                application=application,
                username=student_id,
                email=student_email,
                created_by=staff
            )
            student_login.set_password(password)
            student_login.save()

            return Response({
                'message': 'Student login credentials created successfully',
                'student_login': {
                    'username': student_login.username,
                    'email': student_login.email,
                    'password': password,  # Return plain password only once
                    'created_at': student_login.created_at,
                    'student_name': application.student_profile.student_name
                }
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error in CreateStudentLoginView: {str(e)}", exc_info=True)
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Add this view to get student login details
class StudentLoginDetailsView(APIView):
    def get(self, request, application_id):
        is_authenticated, response_or_staff = check_staff_authentication(request)
        if not is_authenticated:
            return response_or_staff

        try:
            application = AdmissionApplication.objects.select_related('student_profile', 'student_login').get(id=application_id)
            
            if not hasattr(application, 'student_login'):
                return Response({'error': 'No login credentials found for this student'}, status=status.HTTP_404_NOT_FOUND)

            student_login = application.student_login
            
            return Response({
                'student_login': {
                    'username': student_login.username,
                    'email': student_login.email,
                    'is_active': student_login.is_active,
                    'created_at': student_login.created_at,
                    'created_by': student_login.created_by.staff_name if student_login.created_by else None,
                    'student_name': application.student_profile.student_name if application.student_profile else None
                }
            })

        except AdmissionApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

# Add this view for student login authentication
class StudentAuthLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            from .models import StudentLogin
            student_login = StudentLogin.objects.select_related('application', 'application__student_profile').get(username=username)
        except StudentLogin.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        if not student_login.check_password(password):
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        if not student_login.is_active:
            return Response({'error': 'Account is inactive'}, status=status.HTTP_403_FORBIDDEN)

        # Create session for student
        request.session.flush()
        request.session.create()
        request.session['student_id'] = student_login.id
        request.session['student_authenticated'] = True
        request.session['student_username'] = student_login.username
        request.session['application_id'] = student_login.application.id
        request.session.modified = True
        request.session.save()

        return Response({
            'message': 'Login successful',
            'student': {
                'username': student_login.username,
                'email': student_login.email,
                'student_name': student_login.application.student_profile.student_name if student_login.application.student_profile else None,
                'application_id': student_login.application.id
            },
            'session_id': request.session.session_key
        })
    
class StudentLogoutView(APIView):
    def post(self, request):
        # Properly clear session and cookies
        session_key = request.session.session_key
        request.session.flush()

        response = Response({
            'message': 'Student logout successful',
            'cleared_session': session_key
        }, status=status.HTTP_200_OK)

        # Explicitly delete session cookies
        response.delete_cookie('sessionid')
        response.delete_cookie('csrftoken')

        return response
    
# Add these views to your views.py file

def check_student_authentication(request):
    """Check if student is authenticated via session"""
    if not request.session.get('student_authenticated', False):
        return False, Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        student_id = request.session.get('student_id')
        application_id = request.session.get('application_id')
        if not student_id or not application_id:
            return False, Response({'error': 'Invalid session'}, status=status.HTTP_401_UNAUTHORIZED)

        from .models import StudentLogin
        student_login = StudentLogin.objects.select_related('application').get(id=student_id, is_active=True)
        return True, student_login
    except StudentLogin.DoesNotExist:
        request.session.flush()
        return False, Response({'error': 'Invalid student session'}, status=status.HTTP_403_FORBIDDEN)


class StudentDashboardView(APIView):
    """Main dashboard view showing application status and reviews"""
    
    def get(self, request):
        is_authenticated, response_or_student = check_student_authentication(request)
        if not is_authenticated:
            return response_or_student

        student_login = response_or_student
        application = student_login.application

        # Get all reviews for this application
        reviews = StaffReview.objects.filter(admission=application).select_related('staff')
        
        # Determine overall application status
        has_approved_review = reviews.filter(action='approved').exists()
        has_rejected_review = reviews.filter(action='rejected').exists()
        has_comments = reviews.filter(action='commented').exists()
        
        if has_approved_review:
            overall_status = 'approved'
            status_message = 'Congratulations! Your application has been approved.'
        elif has_rejected_review:
            overall_status = 'rejected'
            status_message = 'Sorry, your application has been rejected.'
        elif has_comments:
            overall_status = 'needs_attention'
            status_message = 'Your application requires attention. Please review the comments and update your application.'
        else:
            overall_status = 'pending'
            status_message = 'Your application is under review.'

        # Serialize application and reviews
        application_serializer = AdmissionApplicationSerializer(application)
        reviews_serializer = StaffReviewSerializer(reviews, many=True)

        return Response({
            'student_info': {
                'username': student_login.username,
                'email': student_login.email,
                'student_name': application.student_profile.student_name if application.student_profile else None,
                'program': application.program_detail,
                'application_id': application.id,
                'submitted_at': application.submitted_at
            },
            'application_status': {
                'overall_status': overall_status,
                'status_message': status_message,
                'can_edit': has_comments and not (has_approved_review or has_rejected_review),
                'is_processed': application.handled_by is not None
            },
            'application_data': application_serializer.data,
            'reviews': reviews_serializer.data,
            'review_summary': {
                'total_reviews': reviews.count(),
                'approved_count': reviews.filter(action='approved').count(),
                'rejected_count': reviews.filter(action='rejected').count(),
                'comments_count': reviews.filter(action='commented').count()
            }
        })


class StudentApplicationUpdateView(APIView):
    """Allow students to update their application based on staff comments"""
    
    def get(self, request):
        """Get current application data for editing"""
        is_authenticated, response_or_student = check_student_authentication(request)
        if not is_authenticated:
            return response_or_student

        student_login = response_or_student
        application = student_login.application

        # Check if student can edit (only if there are comments and no final decision)
        reviews = StaffReview.objects.filter(admission=application)
        has_approved_review = reviews.filter(action='approved').exists()
        has_rejected_review = reviews.filter(action='rejected').exists()
        has_comments = reviews.filter(action='commented').exists()

        if not has_comments or has_approved_review or has_rejected_review:
            return Response({
                'error': 'Application cannot be edited at this time',
                'reason': 'No comments requiring updates or application already finalized'
            }, status=status.HTTP_403_FORBIDDEN)

        # Return full application data for editing
        serializer = AdmissionApplicationSerializer(application)
        return Response({
            'application': serializer.data,
            'editable': True,
            'comments': StaffReviewSerializer(reviews.filter(action='commented'), many=True).data
        })

    def put(self, request):
        """Update application based on staff feedback"""
        is_authenticated, response_or_student = check_student_authentication(request)
        if not is_authenticated:
            return response_or_student

        student_login = response_or_student
        application = student_login.application

        # Verify update permissions
        reviews = StaffReview.objects.filter(admission=application)
        has_approved_review = reviews.filter(action='approved').exists()
        has_rejected_review = reviews.filter(action='rejected').exists()
        has_comments = reviews.filter(action='commented').exists()

        if not has_comments or has_approved_review or has_rejected_review:
            return Response({
                'error': 'Application cannot be updated at this time'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                # Handle both JSON data and form data with files
                if request.content_type and 'multipart/form-data' in request.content_type:
                    # Handle form data with files (multipart/form-data)
                    form_data = request.data
                    files_data = request.FILES
                    
                    # Parse JSON strings from FormData
                    parsed_form_data = {}
                    for key, value in form_data.items():
                        if key in ['personalStatement', 'parents', 'educationHistory', 'parentCommitment']:
                            try:
                                parsed_form_data[key] = json.loads(value) if isinstance(value, str) else value
                            except (json.JSONDecodeError, TypeError):
                                parsed_form_data[key] = value
                        else:
                            parsed_form_data[key] = value
                    form_data = parsed_form_data
                else:
                    # Handle pure JSON data
                    form_data = request.data
                    files_data = {}
                
                # Update student profile
                if application.student_profile:
                    profile = application.student_profile
                    
                    # Handle name fields
                    first_name = form_data.get('firstName', '').strip()
                    last_name = form_data.get('lastName', '').strip()
                    if first_name or last_name:
                        profile.student_name = f"{first_name} {last_name}".strip()
                    
                    # Update other fields
                    if 'email' in form_data:
                        profile.email = form_data['email']
                    if 'contactNumber' in form_data:
                        profile.cell = form_data['contactNumber']
                    if 'address' in form_data:
                        profile.present_address = form_data['address']
                    if 'gender' in form_data:
                        profile.gender = form_data['gender']
                    
                    profile.save()

                # Update personal statement
                personal_statement_data = form_data.get('personalStatement', {})
                if personal_statement_data:
                    statement, created = PersonalStatement.objects.get_or_create(
                        application=application,
                        defaults={}
                    )
                    
                    if 'whyThisProgram' in personal_statement_data:
                        statement.why_choose_prime = personal_statement_data['whyThisProgram']
                    if 'careerPlan' in personal_statement_data:
                        statement.career_objectives = personal_statement_data['careerPlan']
                    
                    statement.save()

                # Handle parents data
                parents_data = form_data.get('parents', [])
                if parents_data:
                    # Clear existing parents
                    application.parents.all().delete()
                    
                    for i, parent_data in enumerate(parents_data):
                        if parent_data.get('name', '').strip():
                            Parent.objects.create(
                                application=application,
                                role='father' if i == 0 else 'mother',
                                name=parent_data.get('name', ''),
                                occupation=parent_data.get('occupation', ''),
                                email=parent_data.get('email', ''),
                                cell=parent_data.get('contactNumber', ''),
                                nationality=parent_data.get('nationality', ''),
                                education_status=parent_data.get('educationStatus', ''),
                                employer=parent_data.get('employer', ''),
                                business_address=parent_data.get('businessAddress', ''),
                                telephone=parent_data.get('telephone', '')
                            )

                # Handle education history
                education_data = form_data.get('educationHistory', [])
                if education_data:
                    # Clear existing education history
                    application.education_history.all().delete()
                    
                    for edu_data in education_data:
                        if edu_data.get('level', '').strip():
                            EducationHistory.objects.create(
                                application=application,
                                level=edu_data.get('level', ''),
                                institution=edu_data.get('institution', ''),
                                board=edu_data.get('board', ''),
                                year=edu_data.get('year', ''),
                                cgpa=edu_data.get('cgpa', ''),
                                stream=edu_data.get('stream', ''),
                                grade=edu_data.get('grade', '')
                            )

                # Handle parent commitment
                commitment_data = form_data.get('parentCommitment', {})
                if commitment_data and commitment_data.get('name', '').strip():
                    commitment, created = ParentCommitment.objects.get_or_create(
                        application=application,
                        defaults={}
                    )
                    commitment.name = commitment_data.get('name', '')
                    commitment.relationship = commitment_data.get('relationship', '')
                    commitment.address = commitment_data.get('address', '')
                    commitment.telephone = commitment_data.get('telephone', '')
                    commitment.cell = commitment_data.get('cell', '')
                    commitment.email = commitment_data.get('email', '')
                    commitment.save()

                # Handle document uploads
                if files_data:
                    # Validate file types
                    allowed_types = ['image/jpeg', 'image/png', 'application/pdf']
                    document_mapping = {
                        'migrationCertificate': 'migration_certificate',
                        'characterCertificate': 'character_certificate', 
                        'plus2Marksheet': 'plus2_marksheet',
                        'seeMarksheet': 'see_marksheet',
                        'bachelorsDegree': 'bachelors_degree',
                        'entranceMarksheet': 'entrance_marksheet',
                    }
                    
                    # Get or create document record
                    document, created = Document.objects.get_or_create(application=application)
                    
                    for frontend_key, backend_field in document_mapping.items():
                        uploaded_file = files_data.get(frontend_key)
                        if uploaded_file:
                            if uploaded_file.content_type not in allowed_types:
                                raise ValueError(f"Invalid file type for {frontend_key}. Allowed: JPG, PNG, PDF")
                            setattr(document, backend_field, uploaded_file)
                    
                    document.save()

                # Update photo if provided
                if 'photo' in files_data:
                    photo_file = files_data['photo']
                    if photo_file.content_type not in ['image/jpeg', 'image/png']:
                        raise ValueError("Invalid photo format. Only JPG and PNG allowed.")
                    application.photo = photo_file
                
                # Clear handled_by since application has been updated
                application.handled_by = None
                application.save()

                return Response({
                    'message': 'Application updated successfully',
                    'application_id': application.id,
                    'updated_at': timezone.now(),
                    'documents_updated': bool(files_data)
                }, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error updating student application: {str(e)}", exc_info=True)
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class StudentSessionCheckView(APIView):
    """Check student session status"""
    
    def get(self, request):
        is_authenticated, response_or_student = check_student_authentication(request)
        
        session_data = {
            'session_key': request.session.session_key,
            'student_id': request.session.get('student_id'),
            'student_authenticated': request.session.get('student_authenticated'),
            'student_username': request.session.get('student_username'),
            'application_id': request.session.get('application_id'),
            'session_exists': bool(request.session.session_key)
        }

        return Response({
            'authenticated': is_authenticated,
            'session_data': session_data,
            'student_info': {
                'username': response_or_student.username,
                'email': response_or_student.email,
                'application_id': response_or_student.application.id
            } if is_authenticated else None
        })


class StudentApplicationHistoryView(APIView):
    """View application update history and timeline"""
    
    def get(self, request):
        is_authenticated, response_or_student = check_student_authentication(request)
        if not is_authenticated:
            return response_or_student

        student_login = response_or_student
        application = student_login.application

        # Get all reviews with timeline
        reviews = StaffReview.objects.filter(admission=application).select_related('staff').order_by('reviewed_at')
        
        # Create timeline events
        timeline = []
        
        # Application submission
        timeline.append({
            'event_type': 'submitted',
            'title': 'Application Submitted',
            'description': f'Application for {application.program_detail} submitted',
            'timestamp': application.submitted_at,
            'actor': 'Student'
        })

        # Add review events
        for review in reviews:
            timeline.append({
                'event_type': review.action,
                'title': f'Application {review.action.title()}',
                'description': review.comments or f'Application was {review.action} by staff',
                'timestamp': review.reviewed_at,
                'actor': review.staff.staff_name,
                'staff_role': review.staff.role
            })

        return Response({
            'application_id': application.id,
            'program': application.program_detail,
            'timeline': timeline,
            'total_events': len(timeline)
        })