# api/urls.py
from django.urls import path
from .views import (
    # Student views
    StudentAdmissionView,
    # Staff authentication views
    StaffLoginView,
    StaffLogoutView,
    StaffSessionCheckView,
    # Staff dashboard views
    StaffApplicationsView,
    StaffDashboardStatsView,
    # Staff review views
    StaffReviewListCreateView,
    StaffReviewDetailView,
    # General application views
    AdmissionApplicationListView,
    AdmissionApplicationDetailView,
    ApplicationUpdateStatusView,
    ApplicationSendEmailView,
    CreateStudentLoginView,
    StudentLoginDetailsView,
    StudentAuthLoginView,
    StudentLogoutView,
    StudentDashboardView,
    StudentApplicationUpdateView, 
    StudentSessionCheckView,
    StudentApplicationHistoryView,
)

urlpatterns = [
    # ==================== STUDENT FORM ROUTES ====================
    path('student-admission/', StudentAdmissionView.as_view(), name='student-admission'),
    
    # ==================== STAFF AUTHENTICATION ROUTES ====================
    path('staff-login/', StaffLoginView.as_view(), name='staff-login'),
    path('staff-logout/', StaffLogoutView.as_view(), name='staff-logout'),
    path('staff-session-check/', StaffSessionCheckView.as_view(), name='staff-session-check'),
    
    # ==================== STAFF DASHBOARD ROUTES ====================
    path('staff/applications/', StaffApplicationsView.as_view(), name='staff-applications'),
    path('staff/dashboard-stats/', StaffDashboardStatsView.as_view(), name='staff-dashboard-stats'),
    path('staff/dashboard/', StaffDashboardStatsView.as_view(), name='staff-dashboard'),
    
    # ==================== STAFF REVIEW ROUTES ====================
    path('staff-reviews/', StaffReviewListCreateView.as_view(), name='staff-reviews-list-create'),
    path('staff-reviews/<int:pk>/', StaffReviewDetailView.as_view(), name='staff-review-detail'),
    
    # ==================== GENERAL APPLICATION ROUTES ====================
    path('applications/', AdmissionApplicationListView.as_view(), name='application-list'),
    path('applications/<int:pk>/', AdmissionApplicationDetailView.as_view(), name='application-detail'),
    path('staff/applications/<int:pk>/', AdmissionApplicationDetailView.as_view(), name='staff-application-detail'),
    path('applications/<int:pk>/update-status/', ApplicationUpdateStatusView.as_view()),
    path('applications/<int:pk>/send-email/', ApplicationSendEmailView.as_view()),

    # ==================== STUDENT AUTH & DASHBOARD ROUTES ====================
    path('student/create-login/', CreateStudentLoginView.as_view(), name='create_student_login'),
    path('student/login-details/<int:application_id>/', StudentLoginDetailsView.as_view(), name='student_login_details'),
    path('student/auth/login/', StudentAuthLoginView.as_view(), name='student_auth_login'),
    path('student/auth/logout/', StudentLogoutView.as_view(), name='student_auth_logout'),
    path('student/dashboard/', StudentDashboardView.as_view(), name='student-dashboard'),
    path('student/session-check/', StudentSessionCheckView.as_view(), name='student-session-check'),
    path('student/application/edit/', StudentApplicationUpdateView.as_view(), name='student-application-update'),
    path('student/application/history/', StudentApplicationHistoryView.as_view(), name='student-application-history'),
]