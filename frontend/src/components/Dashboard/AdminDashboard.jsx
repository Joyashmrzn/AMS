import React, { useState, useEffect } from "react";
import { Mail, User, Calendar, FileText, Check, X, Clock, Send, Eye, MessageCircle, ChevronDown, ChevronUp, Key, UserPlus, AlertTriangle, RefreshCw, Settings } from "lucide-react";

const AdminDashboard = () => {
  // State for summary stats
  const [stats, setStats] = useState(null);
  // State for applications list
  const [applications, setApplications] = useState([]);
  // Pagination and filters
  const [page, setPage] = useState(1);
  const [programFilter, setProgramFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateLoginModal, setShowCreateLoginModal] = useState(false);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [staffReviews, setStaffReviews] = useState([]);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [emailData, setEmailData] = useState({
    subject: "",
    message: "",
    applicationId: null,
    studentEmail: ""
  });

  // NEW: State for student login creation
  const [createLoginData, setCreateLoginData] = useState({
    application_id: "",
    student_id: "",
    student_email: "",
    password: "" // Added password field
  });
  const [generatedCredentials, setGeneratedCredentials] = useState(null);

  // DEBUG: State for debugging
  const [debugInfo, setDebugInfo] = useState({
    authStatus: null,
    sessionInfo: null,
    lastError: null,
    apiCalls: []
  });

  // DEBUG: Enhanced API call function with logging
  const apiCall = async (url, options = {}) => {
    const timestamp = new Date().toISOString();
    const callInfo = {
      timestamp,
      url,
      method: options.method || 'GET',
      status: null,
      error: null,
      response: null
    };

    try {
      const response = await fetch(url, {
        credentials: "include",
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      callInfo.status = response.status;
      
      if (!response.ok) {
        const errorText = await response.text();
        callInfo.error = errorText;
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      callInfo.response = data;
      
      setDebugInfo(prev => ({
        ...prev,
        apiCalls: [callInfo, ...prev.apiCalls.slice(0, 9)] // Keep last 10 calls
      }));

      return data;
    } catch (error) {
      callInfo.error = error.message;
      setDebugInfo(prev => ({
        ...prev,
        lastError: error.message,
        apiCalls: [callInfo, ...prev.apiCalls.slice(0, 9)]
      }));
      throw error;
    }
  };

  // DEBUG: Check authentication status
  const checkAuthStatus = async () => {
    try {
      const data = await apiCall("/api/staff-session-check/");
      setDebugInfo(prev => ({
        ...prev,
        authStatus: data.authenticated,
        sessionInfo: data.session_data
      }));
      return data.authenticated;
    } catch (error) {
      setDebugInfo(prev => ({
        ...prev,
        authStatus: false,
        sessionInfo: null
      }));
      return false;
    }
  };

  // DEBUG: Login function for testing
  const debugLogin = async (email, password) => {
    try {
      const data = await apiCall("/api/staff-login/", {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      alert("Login successful! Check debug panel for session info.");
      await checkAuthStatus();
      await fetchStats();
      await fetchApplications();
    } catch (error) {
      alert(`Login failed: ${error.message}`);
    }
  };

  // Fetch dashboard stats
  const fetchStats = async () => {
    try {
      const data = await apiCall("/api/staff/dashboard-stats/");
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Fetch applications list with filters & pagination
  const fetchApplications = async () => {
    setLoading(true);
    try {
      let url = `/api/staff/applications/?page=${page}`;
      if (programFilter) url += `&program=${programFilter}`;
      if (statusFilter) url += `&status=${statusFilter}`;

      const data = await apiCall(url);
      setApplications(data.results || []);
    } catch (error) {
      console.error("Error fetching applications:", error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch application details
  const fetchApplicationDetails = async (applicationId) => {
    try {
      const data = await apiCall(`/api/applications/${applicationId}/`);
      setSelectedApplication(data);
      
      // Fetch staff reviews for this application
      try {
        const reviewsData = await apiCall(`/api/staff/reviews/?admission=${applicationId}`);
        setStaffReviews(reviewsData);
      } catch (reviewError) {
        console.error("Error fetching reviews:", reviewError);
        setStaffReviews([]);
      }
      
      setShowDetailModal(true);
    } catch (error) {
      console.error("Error fetching application details:", error);
      alert("Failed to fetch application details: " + error.message);
    }
  };

  // Update application status
  const updateApplicationStatus = async (applicationId, status) => {
    try {
      await apiCall(`/api/applications/${applicationId}/update-status/`, {
        method: 'POST',
        body: JSON.stringify({ status })
      });
      
      // Refresh applications and stats
      await fetchApplications();
      await fetchStats();
      
      alert(`Application ${status} successfully!`);
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update application status: " + error.message);
    }
  };

  // Send email to student
  const sendEmail = async () => {
    if (!emailData.subject || !emailData.message) {
      alert("Please fill in both subject and message");
      return;
    }

    try {
      await apiCall(`/api/applications/${emailData.applicationId}/send-email/`, {
        method: 'POST',
        body: JSON.stringify({
          subject: emailData.subject,
          message: emailData.message
        })
      });
      
      alert("Email sent successfully!");
      setShowEmailModal(false);
      setEmailData({ subject: "", message: "", applicationId: null, studentEmail: "" });
    } catch (error) {
      console.error("Error sending email:", error);
      alert("Failed to send email: " + error.message);
    }
  };

  // Create student login credentials
  const createStudentLogin = async () => {
    if (!createLoginData.application_id || !createLoginData.student_id || !createLoginData.password) {
      alert("Please fill in Application ID, Student ID, and Password");
      return;
    }

    try {
      const data = await apiCall('/api/student/create-login/', {
        method: 'POST',
        body: JSON.stringify({
          application_id: createLoginData.application_id,
          student_id: createLoginData.student_id,
          password: createLoginData.password
        })
      });

      setGeneratedCredentials({
        username: createLoginData.student_id,
        email: createLoginData.student_email,
        password: createLoginData.password
      });
      
      alert("Student login credentials created successfully!");
      
      // Auto-populate email data with credentials
      if (selectedApplication) {
        const studentName = selectedApplication.student_profile?.student_name || 'Student';
        const studentEmail = selectedApplication.student_profile?.email || createLoginData.student_email;
        
        setEmailData({
          subject: `Your Login Credentials - ${selectedApplication.program_detail}`,
          message: `Dear ${studentName},

Your student login credentials have been created for your application to ${selectedApplication.program_detail}.

Login Details:
Username: ${createLoginData.student_id}
Email: ${createLoginData.student_email}
Password: ${createLoginData.password}

Please keep these credentials safe and do not share them with anyone. You can use these to access your student portal.

If you have any questions, please contact us.

Best regards,
Admissions Team`,
          applicationId: selectedApplication.id,
          studentEmail: studentEmail
        });
        
        // Close create login modal and open email modal
        setShowCreateLoginModal(false);
        setShowEmailModal(true);
      }
      
      // Reset form
      setCreateLoginData({
        application_id: "",
        student_id: "",
        student_email: "",
        password: ""
      });
    } catch (error) {
      console.error("Error creating login:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const openEmailModal = (application) => {
    const studentEmail = application.student_profile?.email;
    if (!studentEmail) {
      alert("Student email not found. Cannot send email.");
      return;
    }
    
    setEmailData({
      subject: `Regarding your application for ${application.program_detail}`,
      message: "",
      applicationId: application.id,
      studentEmail: studentEmail
    });
    setSelectedApplication(application);
    setShowEmailModal(true);
  };

  const openCreateLoginModal = (application) => {
    const studentEmail = application.student_profile?.email || "";
    setCreateLoginData({
      application_id: application.id.toString(),
      student_id: "",
      student_email: studentEmail,
      password: ""
    });
    setSelectedApplication(application);
    setShowCreateLoginModal(true);
    setGeneratedCredentials(null);
  };

  const handleStudentIdChange = (e) => {
    const studentId = e.target.value;
    setCreateLoginData({
      ...createLoginData,
      student_id: studentId,
      student_email: studentId ? `${studentId}@student.college.edu` : (selectedApplication?.student_profile?.email || "")
    });
  };

  const handlePasswordChange = (e) => {
    setCreateLoginData({
      ...createLoginData,
      password: e.target.value
    });
  };

  const toggleRowExpansion = (applicationId) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(applicationId)) {
      newExpandedRows.delete(applicationId);
    } else {
      newExpandedRows.add(applicationId);
    }
    setExpandedRows(newExpandedRows);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <Check className="w-4 h-4 text-green-600" />;
      case 'rejected':
        return <X className="w-4 h-4 text-red-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'approved':
        return 'text-green-600 bg-green-50';
      case 'rejected':
        return 'text-red-600 bg-red-50';
      case 'commented':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  useEffect(() => {
    const initDashboard = async () => {
      await checkAuthStatus();
      await fetchStats();
    };
    initDashboard();
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [page, programFilter, statusFilter]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Debug Button */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="">
 
          </div>
        </div>

        {/* Authentication Status Alert */}
        {debugInfo.authStatus === false && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
              <div>
                <h3 className="text-red-800 font-medium">Authentication Required</h3>
                <p className="text-red-700 text-sm">You are not authenticated. Please log in to access the dashboard.</p>
                <p className="text-red-600 text-xs mt-1">Last error: {debugInfo.lastError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats ? (
            <>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Applications</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_applications}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <Check className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Processed</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.by_status?.find(s => s.status === 'processed')?.count || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.by_status?.find(s => s.status === 'pending')?.count || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <MessageCircle className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">With Comments</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {applications.filter(app => app.staff_reviews?.length > 0).length}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="col-span-4 text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading stats...</p>
            </div>
          )}
        </div>

        {/* Program Statistics */}
        {stats && (
          <div className="bg-white rounded-lg shadow mb-8 p-6">
            <h3 className="text-lg font-semibold mb-4">Applications by Program</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {stats.by_program?.map((prog) => (
                <div key={prog.program_detail} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-900">{prog.program_detail}</p>
                  <p className="text-2xl font-bold text-blue-600">{prog.count}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <h2 className="text-xl font-semibold mb-4">Filter Applications</h2>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">Program</label>
              <input
                type="text"
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
                placeholder='Search by program name'
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="processed">Processed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Applications</h2>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading applications...</p>
            </div>
          ) : applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Info
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Staff Reviews
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {applications.map((app) => (
                    <React.Fragment key={app.id}>
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {app.photo ? (
                              <img 
                                src={app.photo.startsWith('http') ? app.photo : `/media/${app.photo}`}
                                alt="Student"
                                className="h-8 w-8 rounded-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'block';
                                }}
                              />
                            ) : null}
                            <User className={`h-8 w-8 text-gray-400 ${app.photo ? 'hidden' : ''}`} />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {app.student_profile?.student_name || 'N/A'}
                              </div>
                              <div className="text-sm text-gray-500">
                                ID: {app.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{app.program_detail}</div>
                          <div className="text-sm text-gray-500">{app.program}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(app.handled_by ? 'processed' : 'pending')}`}>
                            {getStatusIcon(app.handled_by ? 'processed' : 'pending')}
                            <span className="ml-1">{app.handled_by ? 'Processed' : 'Pending'}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {app.staff_reviews && app.staff_reviews.length > 0 ? (
                              <>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  {app.staff_reviews.length} review(s)
                                </span>
                                <button
                                  onClick={() => toggleRowExpansion(app.id)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  {expandedRows.has(app.id) ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )}
                                </button>
                              </>
                            ) : (
                              <span className="text-sm text-gray-500">No reviews</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(app.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => fetchApplicationDetails(app.id)}
                            className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEmailModal(app)}
                            className="text-purple-600 hover:text-purple-900 px-2 py-1 rounded transition-colors"
                            title="Send Email"
                          >
                            <Mail className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openCreateLoginModal(app)}
                            className="text-orange-600 hover:text-orange-900 px-2 py-1 rounded transition-colors"
                            title="Create Student Login"
                          >
                            <UserPlus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(app.id, 'approved')}
                            className="text-green-600 hover:text-green-900 px-2 py-1 rounded transition-colors"
                            title="Process"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                      {/* Expanded row showing staff reviews */}
                      {expandedRows.has(app.id) && app.staff_reviews && (
                        <tr>
                          <td colSpan="6" className="px-6 py-4 bg-gray-50">
                            <div className="space-y-3">
                              <h4 className="font-medium text-gray-900">Staff Reviews:</h4>
                              {app.staff_reviews.map((review) => (
                                <div key={review.id} className="border border-gray-200 rounded-lg p-3 bg-white">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-medium text-gray-900">
                                        {review.staff?.staff_name || 'Unknown Staff'}
                                      </span>
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(review.action)}`}>
                                        {review.action}
                                      </span>
                                    </div>
                                    <span className="text-sm text-gray-500">
                                      {new Date(review.reviewed_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  {review.comments && (
                                    <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                                      {review.comments}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No applications found</h3>
              <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or check authentication</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-6 space-x-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md">
            Page {page}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Create Login Modal */}
      {showCreateLoginModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Create Student Login</h3>
                <button
                  onClick={() => setShowCreateLoginModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              {selectedApplication && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Student:</strong> {selectedApplication.student_profile?.student_name || 'N/A'}
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>Program:</strong> {selectedApplication.program_detail}
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Application ID
                  </label>
                  <input
                    type="text"
                    value={createLoginData.application_id}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Student ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createLoginData.student_id}
                    onChange={handleStudentIdChange}
                    placeholder="Enter student ID"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createLoginData.password}
                    onChange={handlePasswordChange}
                    placeholder="Enter password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Student Email
                  </label>
                  <input
                    type="email"
                    value={createLoginData.student_email}
                    onChange={(e) => setCreateLoginData({...createLoginData, student_email: e.target.value})}
                    placeholder="Student email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {generatedCredentials && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">Generated Credentials:</h4>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> {generatedCredentials.username}</p>
                      <p><strong>Email:</strong> {generatedCredentials.email}</p>
                      <p><strong>Password:</strong> {generatedCredentials.password}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={createStudentLogin}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Create Login
                </button>
                <button
                  onClick={() => setShowCreateLoginModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-3/4 max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Send Email</h3>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              {selectedApplication && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>To:</strong> {emailData.studentEmail}
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>Student:</strong> {selectedApplication.student_profile?.student_name || 'N/A'}
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={emailData.subject}
                    onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
                    placeholder="Email subject"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={emailData.message}
                    onChange={(e) => setEmailData({...emailData, message: e.target.value})}
                    placeholder="Email message"
                    rows="12"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={sendEmail}
                  className="flex items-center flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
                </button>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Application Detail Modal */}
      {showDetailModal && selectedApplication && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-5/6 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Application Details</h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Student Information */}
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3">Student Information</h4>
                    <div className="space-y-2">
                      <p><span className="font-medium">Name:</span> {selectedApplication.student_profile?.student_name || 'N/A'}</p>
                      <p><span className="font-medium">Email:</span> {selectedApplication.student_profile?.email || 'N/A'}</p>
                      <p><span className="font-medium">Phone:</span> {selectedApplication.student_profile?.phone_number || 'N/A'}</p>
                      <p><span className="font-medium">Address:</span> {selectedApplication.student_profile?.address || 'N/A'}</p>
                      <p><span className="font-medium">Date of Birth:</span> {selectedApplication.student_profile?.date_of_birth || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3">Application Information</h4>
                    <div className="space-y-2">
                      <p><span className="font-medium">Program:</span> {selectedApplication.program_detail}</p>
                      <p><span className="font-medium">Status:</span> 
                        <span className={`ml-2 px-2 py-1 rounded-full text-xs ${getStatusColor(selectedApplication.handled_by ? 'processed' : 'pending')}`}>
                          {selectedApplication.handled_by ? 'Processed' : 'Pending'}
                        </span>
                      </p>
                      <p><span className="font-medium">Submitted:</span> {new Date(selectedApplication.submitted_at).toLocaleString()}</p>
                      <p><span className="font-medium">Handled by:</span> {selectedApplication.handled_by || 'Not yet processed'}</p>
                    </div>
                  </div>
                </div>

                {/* Staff Reviews */}
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3">Staff Reviews ({staffReviews.length})</h4>
                    {staffReviews.length > 0 ? (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {staffReviews.map((review) => (
                          <div key={review.id} className="bg-white p-3 rounded border">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-900">
                                {review.staff?.staff_name || 'Unknown Staff'}
                              </span>
                              <div className="flex items-center space-x-2">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(review.action)}`}>
                                  {review.action}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {new Date(review.reviewed_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            {review.comments && (
                              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                                {review.comments}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No staff reviews yet.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
                <button
                  onClick={() => openEmailModal(selectedApplication)}
                  className="bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <Mail className="h-4 w-4 inline mr-2" />
                  Send Email
                </button>
                <button
                  onClick={() => openCreateLoginModal(selectedApplication)}
                  className="bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <UserPlus className="h-4 w-4 inline mr-2" />
                  Create Login
                </button>
                <button
                  onClick={() => updateApplicationStatus(selectedApplication.id, 'approved')}
                  className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <Check className="h-4 w-4 inline mr-2" />
                  Process Application
                </button>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Debug Modal */}
      {showDebugModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-5/6 max-w-6xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Debug Panel</h3>
                <button
                  onClick={() => setShowDebugModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Authentication Status */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Authentication Status</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Status:</span> 
                      <span className={`ml-2 px-2 py-1 rounded ${debugInfo.authStatus ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {debugInfo.authStatus ? 'Authenticated' : 'Not Authenticated'}
                      </span>
                    </p>
                    <p><span className="font-medium">Last Error:</span> {debugInfo.lastError || 'None'}</p>
                  </div>
                </div>

                {/* Session Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Session Information</h4>
                  <pre className="text-xs bg-white p-2 rounded overflow-x-auto">
                    {JSON.stringify(debugInfo.sessionInfo, null, 2)}
                  </pre>
                </div>

                {/* API Call History */}
                <div className="bg-gray-50 p-4 rounded-lg lg:col-span-2">
                  <h4 className="font-semibold text-gray-900 mb-3">Recent API Calls</h4>
                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {debugInfo.apiCalls.map((call, index) => (
                      <div key={index} className="bg-white p-3 rounded border text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{call.method} {call.url}</span>
                          <span className={`px-2 py-1 rounded ${call.status >= 200 && call.status < 300 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {call.status || 'Failed'}
                          </span>
                        </div>
                        <p className="text-gray-500">{call.timestamp}</p>
                        {call.error && (
                          <p className="text-red-600 mt-1">Error: {call.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Login Test */}
                <div className="bg-gray-50 p-4 rounded-lg lg:col-span-2">
                  <h4 className="font-semibold text-gray-900 mb-3">Quick Login Test</h4>
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      placeholder="Email"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      id="debug-email"
                    />
                    <input
                      type="password"
                      placeholder="Password"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      id="debug-password"
                    />
                    <button
                      onClick={() => {
                        const email = document.getElementById('debug-email').value;
                        const password = document.getElementById('debug-password').value;
                        debugLogin(email, password);
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                    >
                      Test Login
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;