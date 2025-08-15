from django.db import models
from django.contrib.auth.models import AbstractBaseUser
from django.contrib.auth.hashers import make_password, check_password


class Staff(AbstractBaseUser):
    CATEGORY_CHOICES = [
        (1, 'BIM, BBA'),
        (2, 'BCA, BSc.CSIT'),
        (3, 'BBM'),
        (4, 'BBS, MBS'),
    ]

    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('staff', 'Staff'),
    ]

    staff_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)  # Keep your existing field name
    staff_category = models.IntegerField(choices=CATEGORY_CHOICES)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='staff')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Required for Django authentication but not used for staff creation
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    # Tell Django which field to use as username
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['staff_name']

    class Meta:
        db_table = 'staff'

    # Required methods for Django's authentication system
    def has_perm(self, perm, obj=None):
        return self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_superuser

    # Override Django's default password methods to use your existing password_hash field
    def set_password(self, raw_password):
        self.password_hash = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password_hash)

    # Make Django use your password_hash field instead of the default 'password' field
    @property
    def password(self):
        return self.password_hash

    @password.setter
    def password(self, value):
        self.password_hash = value

    # Add properties for compatibility with your views
    @property
    def first_name(self):
        name_parts = self.staff_name.split(' ', 1)
        return name_parts[0] if name_parts else self.staff_name

    @property
    def last_name(self):
        name_parts = self.staff_name.split(' ', 1)
        return name_parts[1] if len(name_parts) > 1 else ''

    def get_allowed_programs(self):
        category_programs = {
            1: ['BIM', 'BBA'],
            2: ['BCA', 'BSc.CSIT'],
            3: ['BBM'],
            4: ['BBS', 'MBS'],
        }
        return category_programs.get(self.staff_category, [])

    def __str__(self):
        return f"{self.staff_name} ({self.get_role_display()})"


# Keep all your other models exactly as they are
class AdmissionApplication(models.Model):
    program = models.CharField(max_length=100)
    program_detail = models.CharField(max_length=200, blank=True)
    photo = models.ImageField(upload_to='student_photos/', null=True, blank=True)
    declaration_signed = models.BooleanField(default=False)
    declaration_date = models.DateField(null=True, blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    handled_by = models.ForeignKey(Staff, on_delete=models.SET_NULL, null=True, blank=True, related_name='applications')

    class Meta:
        ordering = ['-submitted_at']

    def __str__(self):
        return f"Application for {self.program} - {self.submitted_at.date()}"


class StudentProfile(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    application = models.OneToOneField(AdmissionApplication, on_delete=models.CASCADE, related_name='student_profile')
    student_name = models.CharField(max_length=100)
    nationality = models.CharField(max_length=50, blank=True)
    dob_ad_day = models.CharField(max_length=2, blank=True)
    dob_ad_month = models.CharField(max_length=2, blank=True)
    dob_ad_year = models.CharField(max_length=4, blank=True)
    dob_bs_day = models.CharField(max_length=2, blank=True)
    dob_bs_month = models.CharField(max_length=2, blank=True)
    dob_bs_year = models.CharField(max_length=4, blank=True)
    province = models.CharField(max_length=100, blank=True)
    district = models.CharField(max_length=100, blank=True)
    village_city = models.CharField(max_length=100, blank=True)
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, blank=True)
    present_address = models.CharField(max_length=200, blank=True)
    telephone = models.CharField(max_length=20, blank=True)
    cell = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    def __str__(self):
        return self.student_name


class Parent(models.Model):
    ROLE_CHOICES = [
        ('father', 'Father'),
        ('mother', 'Mother'),
    ]

    application = models.ForeignKey(AdmissionApplication, on_delete=models.CASCADE, related_name='parents')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    name = models.CharField(max_length=100, blank=True)
    nationality = models.CharField(max_length=50, blank=True)
    education_status = models.CharField(max_length=100, blank=True)
    employer = models.CharField(max_length=100, blank=True)
    occupation = models.CharField(max_length=100, blank=True)
    business_address = models.TextField(blank=True)
    telephone = models.CharField(max_length=20, blank=True)
    cell = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    def __str__(self):
        return f"{self.role.title()}: {self.name}"


class EducationHistory(models.Model):
    application = models.ForeignKey(AdmissionApplication, on_delete=models.CASCADE, related_name='education_history')
    level = models.CharField(max_length=100, blank=True)
    stream = models.CharField(max_length=100, blank=True)
    board = models.CharField(max_length=100, blank=True)
    institution = models.CharField(max_length=200, blank=True)
    grade = models.CharField(max_length=20, blank=True)
    cgpa = models.CharField(max_length=10, blank=True)
    year = models.CharField(max_length=4, blank=True)

    class Meta:
        ordering = ['level']

    def __str__(self):
        return f"{self.level} - {self.institution}"


class PersonalStatement(models.Model):
    application = models.OneToOneField(AdmissionApplication, on_delete=models.CASCADE, related_name='personal_statement')
    how_found_out = models.TextField(blank=True)
    referred_by = models.CharField(max_length=100, blank=True)
    why_choose_prime = models.TextField(blank=True)
    about_yourself = models.TextField(blank=True)
    career_objectives = models.TextField(blank=True)
    learning_difficulties = models.TextField(blank=True)

    def __str__(self):
        return f"Personal Statement for {self.application}"


class ParentCommitment(models.Model):
    application = models.OneToOneField(AdmissionApplication, on_delete=models.CASCADE, related_name='parent_commitment')
    name = models.CharField(max_length=100, blank=True)
    relationship = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    telephone = models.CharField(max_length=20, blank=True)
    cell = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)

    def __str__(self):
        return f"Commitment by {self.name} ({self.relationship})"


class Document(models.Model):
    application = models.OneToOneField(AdmissionApplication, on_delete=models.CASCADE, related_name='documents')
    migration_certificate = models.FileField(upload_to='documents/migration/', null=True, blank=True)
    character_certificate = models.FileField(upload_to='documents/character/', null=True, blank=True)
    plus2_marksheet = models.FileField(upload_to='documents/plus2/', null=True, blank=True)
    see_marksheet = models.FileField(upload_to='documents/see/', null=True, blank=True)
    bachelors_degree = models.FileField(upload_to='documents/bachelors/', null=True, blank=True)
    entrance_marksheet = models.FileField(upload_to='documents/entrance/', null=True, blank=True)

    def __str__(self):
        return f"Documents for {self.application}"

# Add this at the VERY END of models.py


# In your models.py file, REPLACE the StaffReview class (at the very end) with this:

class StaffReview(models.Model):
    ACTION_CHOICES = [
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('commented', 'Commented'),
    ]

    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, related_name='reviews')
    admission = models.ForeignKey(AdmissionApplication, on_delete=models.CASCADE, related_name='staff_reviews')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)  # Changed from 'status' to 'action'
    comments = models.TextField(blank=True, null=True)  # Changed from 'comment' to 'comments' (plural)
    reviewed_at = models.DateTimeField(auto_now_add=True)  # Changed from auto_now to auto_now_add

    class Meta:
        # Ensure one staff can only have one review per application
        unique_together = ['staff', 'admission']

    def __str__(self):
        return f"{self.staff.staff_name} - {self.admission.id} - {self.action}"

# Add this new model to your existing models.py file

class StudentLogin(models.Model):
    """Separate table for storing student login credentials"""
    application = models.OneToOneField(AdmissionApplication, on_delete=models.CASCADE, related_name='student_login')
    username = models.CharField(max_length=50, unique=True)  # This will be the student ID
    email = models.EmailField()  # Will be auto-filled from student profile
    password_hash = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(Staff, on_delete=models.SET_NULL, null=True, related_name='created_student_logins')
    
    class Meta:
        db_table = 'student_login'
    
    def set_password(self, raw_password):
        """Hash and store password"""
        from django.contrib.auth.hashers import make_password
        self.password_hash = make_password(raw_password)
    
    def check_password(self, raw_password):
        """Check if provided password matches"""
        from django.contrib.auth.hashers import check_password
        return check_password(raw_password, self.password_hash)
    
    def __str__(self):
        return f"Login for {self.username} - {self.email}"