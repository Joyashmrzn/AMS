from rest_framework import serializers
from .models import (
    Staff, AdmissionApplication, StudentProfile, Parent,
    EducationHistory, PersonalStatement, ParentCommitment, Document, StaffReview,
    StudentLogin  # Add this import
)

class StaffSerializer(serializers.ModelSerializer):
    staff_category_display = serializers.CharField(source='get_staff_category_display', read_only=True)
    allowed_programs = serializers.SerializerMethodField()
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = Staff
        fields = [
            'id', 'staff_name', 'email', 'staff_category', 
            'staff_category_display', 'allowed_programs', 'role', 'role_display', 'is_active',
            'created_at', 'updated_at'
        ]
        extra_kwargs = {
            'password_hash': {'write_only': True}
        }

    def get_allowed_programs(self, obj):
        return obj.get_allowed_programs()

class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = '__all__'

class ParentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parent
        fields = '__all__'

class EducationHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EducationHistory
        fields = '__all__'

class PersonalStatementSerializer(serializers.ModelSerializer):
    class Meta:
        model = PersonalStatement
        fields = '__all__'

class ParentCommitmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParentCommitment
        fields = '__all__'

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = '__all__'

# NEW: StudentLogin serializer
class StudentLoginSerializer(serializers.ModelSerializer):
    created_by = StaffSerializer(read_only=True)
    created_by_name = serializers.CharField(source='created_by.staff_name', read_only=True)
    student_name = serializers.CharField(source='application.student_profile.student_name', read_only=True)
    application_id = serializers.IntegerField(source='application.id', read_only=True)
    
    class Meta:
        model = StudentLogin
        fields = [
            'id', 'application_id', 'username', 'email', 'is_active',
            'created_at', 'created_by', 'created_by_name', 'student_name'
        ]
        extra_kwargs = {
            'password_hash': {'write_only': True}  # Never expose the password hash
        }

# FIXED: StaffReviewSerializer with proper nested data
class StaffReviewSerializer(serializers.ModelSerializer):
    staff = StaffSerializer(read_only=True)
    staff_name = serializers.CharField(source='staff.staff_name', read_only=True)
    
    class Meta:
        model = StaffReview
        fields = [
            'id', 'staff', 'action', 'comments', 'reviewed_at',
            'staff_name'
        ]
    
    def create(self, validated_data):
        return StaffReview.objects.create(**validated_data)

# UPDATED: AdmissionApplicationSerializer with student_login included
class AdmissionApplicationSerializer(serializers.ModelSerializer):
    student_profile = StudentProfileSerializer(read_only=True)
    parents = ParentSerializer(many=True, read_only=True)
    education_history = EducationHistorySerializer(many=True, read_only=True)
    personal_statement = PersonalStatementSerializer(read_only=True)
    parent_commitment = ParentCommitmentSerializer(read_only=True)
    documents = DocumentSerializer(read_only=True)
    handled_by = StaffSerializer(read_only=True)
    
    # FIXED: Add staff_reviews field
    staff_reviews = StaffReviewSerializer(many=True, read_only=True)
    
    # NEW: Add student_login field
    student_login = StudentLoginSerializer(read_only=True)
    has_login = serializers.SerializerMethodField()

    class Meta:
        model = AdmissionApplication
        fields = [
            'id', 'program', 'program_detail', 'photo', 
            'declaration_signed', 'declaration_date', 'submitted_at',
            'handled_by', 'student_profile', 'parents', 
            'education_history', 'personal_statement',
            'parent_commitment', 'documents', 'staff_reviews',
            'student_login', 'has_login'  # Added these
        ]
    
    def get_has_login(self, obj):
        """Check if student has login credentials created"""
        return hasattr(obj, 'student_login') and obj.student_login is not None