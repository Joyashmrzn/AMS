import React, { useEffect, useState } from 'react';
import { Eye, X, FileText, Download, Users, BookOpen, Calendar, LogOut, ChevronLeft, ChevronRight, ZoomIn, CheckCircle, XCircle, MessageSquare, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function StaffDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [staffInfo, setStaffInfo] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [authState, setAuthState] = useState('checking'); // 'checking', 'authenticated', 'unauthenticated'
  const [debugInfo, setDebugInfo] = useState({});
  
  // Review functionality states
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewError, setReviewError] = useState('');
  
  // Document viewer states
  const [documentViewer, setDocumentViewer] = useState({
    isOpen: false,
    documents: [],
    currentIndex: 0
  });
  
  const navigate = useNavigate();

  // Load staff info from localStorage on component mount
  useEffect(() => {
    const staffData = localStorage.getItem('staff_data');
    if (staffData) {
      try {
        const parsedData = JSON.parse(staffData);
        setStaffInfo(parsedData);
        console.log('Staff data loaded from localStorage:', parsedData);
      } catch (e) {
        console.error('Error parsing staff data:', e);
        localStorage.removeItem('staff_data'); // Clear corrupted data
      }
    }
  }, []);

  // Check authentication and fetch dashboard stats
  const checkAuthAndFetchStats = async () => {
    try {
      console.log('=== CHECKING AUTHENTICATION ===');
      console.log('Current localStorage:', localStorage.getItem('staff_data'));
      
      setAuthState('checking'); // Still checking
      
      // FIXED: Use the correct endpoint from your URLs
      const res = await fetch(`/api/staff/dashboard-stats/`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Auth check response status:', res.status);

      setDebugInfo(prev => ({
        ...prev,
        statsApiStatus: res.status,
        statsApiUrl: '/api/staff/dashboard-stats/', // Updated URL
        timestamp: new Date().toISOString()
      }));

      if (res.status === 401 || res.status === 403) {
        console.log('Authentication failed - user not logged in');
        setError('Session expired. Please login again.');
        setAuthState('unauthenticated');
        localStorage.clear();
        
        setTimeout(() => {
          navigate('/login');
        }, 3000);
        return;
      }

      if (!res.ok) {
        const errorText = await res.text();
        console.error('Dashboard stats error response:', errorText);
        setError(`Failed to fetch dashboard stats: ${errorText}`);
        setAuthState('unauthenticated');
        return;
      }

      const data = await res.json();
      console.log('Dashboard stats loaded successfully:', data);
      
      setDashboardStats(data);
      setAuthState('authenticated');

      if (data.staff_info) {
        setStaffInfo(data.staff_info);
        localStorage.setItem('staff_data', JSON.stringify(data.staff_info));
      }

      setError(null);
      
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(`Error connecting to server: ${err.message}`);
      setAuthState('unauthenticated');
    }
  };

  // Check authentication on component mount
  useEffect(() => {
    checkAuthAndFetchStats();
  }, []);

  // Fetch applications when authenticated
  const fetchApplications = async () => {
    if (authState !== 'authenticated') {
      console.log('Not authenticated, skipping fetchApplications');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('=== FETCHING APPLICATIONS ===');
      const res = await fetch(`/api/staff/applications/`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Applications fetch response status:', res.status);

      setDebugInfo(prev => ({
        ...prev,
        applicationsApiStatus: res.status,
        applicationsApiUrl: '/api/staff/applications/'
      }));

      if (res.status === 401 || res.status === 403) {
        console.log('Applications fetch - authentication failed');
        setError('Session expired. Please login again.');
        setAuthState('unauthenticated');
        localStorage.clear();
        setTimeout(() => navigate('/login'), 2000);
        return;
      }

      if (!res.ok) {
        const errorText = await res.text();
        console.error('Applications error response:', errorText);
        throw new Error(`Failed to fetch applications (${res.status}): ${errorText}`);
      }

      const data = await res.json();
      console.log('Applications loaded:', data);
      setApplications(data.results || data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authState === 'authenticated') {
      console.log('User is authenticated, fetching applications...');
      fetchApplications();
    }
  }, [authState]);

  // Fetch individual application details
  const fetchApplicationDetails = async (id) => {
    try {
      console.log('=== FETCHING APPLICATION DETAILS ===');
      console.log('Application ID:', id);
      
      const endpoints = [
        `/api/applications/${id}/`,
        `/api/staff/applications/${id}/`
      ];
      
      let lastError = null;
      
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`);
          
          const res = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          console.log(`Response status for ${endpoint}:`, res.status);

          if (res.status === 401 || res.status === 403) {
            setError('Session expired. Please login again.');
            setAuthState('unauthenticated');
            localStorage.clear();
            setTimeout(() => navigate('/login'), 2000);
            return;
          }

          if (!res.ok) {
            const errorText = await res.text();
            console.error(`Error response from ${endpoint}:`, errorText);
            lastError = new Error(`Failed to fetch from ${endpoint} (${res.status}): ${errorText}`);
            continue;
          }

          const data = await res.json();
          console.log('Application details loaded:', data);
          setSelectedApp(data);
          
          // Clear review states when opening new application
          setReviewComment('');
          setReviewSuccess('');
          setReviewError('');
          
          return;
          
        } catch (err) {
          console.error(`Error with endpoint ${endpoint}:`, err);
          lastError = err;
          continue;
        }
      }
      
      throw lastError || new Error('All endpoints failed');
      
    } catch (err) {
      console.error('Error fetching application details:', err);
      alert(`Error fetching application details: ${err.message}`);
    }
  };

  // ======================== REVIEW FUNCTIONALITY ========================

  const submitReview = async (action) => {
    if (!selectedApp) {
      setReviewError('No application selected');
      return;
    }

    // Validate comment for reject action
    if (action === 'rejected' && !reviewComment.trim()) {
      setReviewError('Comment is required when rejecting an application');
      return;
    }

    setReviewLoading(true);
    setReviewError('');
    setReviewSuccess('');

    try {
      console.log('=== SUBMITTING REVIEW ===');
      console.log('Application ID:', selectedApp.id);
      console.log('Action:', action);
      console.log('Comment:', reviewComment);

      const reviewData = {
        admission: selectedApp.id,
        action: action,
        comments: reviewComment.trim()
      };

      const res = await fetch('/api/staff-reviews/', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData)
      });

      console.log('Review submission response status:', res.status);

      if (res.status === 401 || res.status === 403) {
        setError('Session expired. Please login again.');
        setAuthState('unauthenticated');
        localStorage.clear();
        setTimeout(() => navigate('/login'), 2000);
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        console.error('Review submission error:', errorData);
        throw new Error(errorData.error || `Failed to submit review (${res.status})`);
      }

      const data = await res.json();
      console.log('Review submitted successfully:', data);

      const actionText = action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'commented on';
      setReviewSuccess(`Application ${actionText} successfully!`);
      
      // Clear comment after successful submission
      if (action !== 'commented') {
        setReviewComment('');
      }

      // Refresh applications list to show updated status
      fetchApplications();

      // Auto-close modal after approval/rejection
      if (action === 'approved' || action === 'rejected') {
        setTimeout(() => {
          setSelectedApp(null);
          setReviewComment('');
          setReviewSuccess('');
          setReviewError('');
        }, 2000);
      }

    } catch (err) {
      console.error('Error submitting review:', err);
      setReviewError(err.message || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  // Document viewer functions
  const openDocumentViewer = (documents) => {
    const validDocuments = Object.entries(documents)
      .filter(([key, value]) => key !== 'id' && key !== 'application' && value)
      .map(([key, value]) => ({
        name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        url: `http://localhost:8000${value}`,
        key: key
      }));
    
    setDocumentViewer({
      isOpen: true,
      documents: validDocuments,
      currentIndex: 0
    });
  };

  const closeDocumentViewer = () => {
    setDocumentViewer({
      isOpen: false,
      documents: [],
      currentIndex: 0
    });
  };

  const nextDocument = () => {
    setDocumentViewer(prev => ({
      ...prev,
      currentIndex: (prev.currentIndex + 1) % prev.documents.length
    }));
  };

  const prevDocument = () => {
    setDocumentViewer(prev => ({
      ...prev,
      currentIndex: (prev.currentIndex - 1 + prev.documents.length) % prev.documents.length
    }));
  };

  // Helper functions
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getApplicationStatus = (app) => {
    if (app.handled_by) {
      return {
        text: 'Processed',
        className: 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium'
      };
    }
    return {
      text: 'Pending',
      className: 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium'
    };
  };

  const handleLogout = async () => {
    try {
      await fetch(`/api/staff-logout/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (e) {
      console.warn('Logout API call failed:', e);
    }

    localStorage.clear();
    setAuthState('unauthenticated');
    navigate('/home');
  };

  // Debug render section
  const renderDebugInfo = () => (
    <div className="">
      {/* <h3 className="font-bold text-yellow-800">Debug Information</h3> */}
      {/* <div className="text-sm text-yellow-700 mt-2">
        <p><strong>Auth State:</strong> {authState}</p>
        <p><strong>Has Staff Info:</strong> {!!staffInfo}</p>
        <p><strong>Has Dashboard Stats:</strong> {!!dashboardStats}</p>
        <p><strong>Applications Count:</strong> {applications.length}</p>
        <p><strong>Loading:</strong> {loading.toString()}</p>
        <p><strong>Error:</strong> {error || 'None'}</p>
        <p><strong>Review Loading:</strong> {reviewLoading.toString()}</p>
        <p><strong>Stats API Status:</strong> {debugInfo.statsApiStatus}</p>
        <p><strong>Stats API URL:</strong> {debugInfo.statsApiUrl}</p>
        <p><strong>Applications API Status:</strong> {debugInfo.applicationsApiStatus}</p>
      </div> */}
    </div>
  );

  console.log('=== RENDER STATE ===');
  console.log('authState:', authState);
  console.log('loading:', loading);
  console.log('error:', error);
  console.log('applications:', applications);
  console.log('dashboardStats:', dashboardStats);

  // Show loading only when checking authentication
  if (authState === 'checking') {
    console.log('Rendering loading screen - checking auth');
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <div className="flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
          <p className="text-gray-600 text-center">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Show error/redirect screen only when definitively unauthenticated
  if (authState === 'unauthenticated') {
    console.log('Rendering session expired screen');
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Session Expired</h1>
          <p className="text-gray-600">Your session has expired. Please login again.</p>
          <p className="text-sm text-gray-500 mt-2">Redirecting to login page...</p>
          <button
            onClick={() => navigate('/login')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  console.log('Rendering main dashboard');

  // Main dashboard render
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Staff Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Welcome, {staffInfo?.staff_name || 'Staff Member'} 
                {staffInfo?.staff_category && ` (Category ${staffInfo.staff_category})`}
                {staffInfo?.role && ` - ${staffInfo.role.charAt(0).toUpperCase() + staffInfo.role.slice(1)}`}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center"
            >
              <LogOut className="mr-2" size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Debug Info - Remove in production */}
        {renderDebugInfo()}

        {/* Dashboard Stats */}
        {dashboardStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Users className="text-blue-600 mr-3" size={24} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Total Applications</h3>
                  <p className="text-3xl font-bold text-blue-600">{dashboardStats.total_applications || 0}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <CheckCircle className="text-green-600 mr-3" size={24} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Processed</h3>
                  <p className="text-3xl font-bold text-green-600">
                    {dashboardStats.by_status?.find(s => s.status === 'processed')?.count || 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Calendar className="text-orange-600 mr-3" size={24} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
                  <p className="text-3xl font-bold text-orange-600">
                    {dashboardStats.by_status?.find(s => s.status === 'pending')?.count || 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <BookOpen className="text-purple-600 mr-3" size={24} />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Staff Category</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Category {staffInfo?.staff_category || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Applications Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Applications</h2>
          </div>

          {loading && (
            <div className="p-6 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading applications...</p>
            </div>
          )}

          {error && !error.includes('Session expired') && (
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
                <button
                  onClick={() => {
                    setError(null);
                    fetchApplications();
                  }}
                  className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {applications.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                        No applications found for your allowed programs.
                      </td>
                    </tr>
                  ) : (
                    applications.map((app) => {
                      const status = getApplicationStatus(app);
                      return (
                        <tr key={app.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {app.student_profile?.student_name || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500">{app.student_profile?.email || ''}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{app.program}</div>
                            {app.program_detail && <div className="text-sm text-gray-500">{app.program_detail}</div>}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(app.submitted_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={status.className}>{status.text}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => {
                                console.log('Clicked View Details for application:', app);
                                fetchApplicationDetails(app.id);
                              }}
                              className="flex items-center text-blue-600 hover:text-blue-900 transition-colors"
                            >
                              <Eye className="mr-1" size={16} />
                              View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Application Details Modal with Review Functionality */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Blurred backdrop */}
          <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
            onClick={() => setSelectedApp(null)} 
          />
          
          {/* Modal Content */}
          <div className="relative h-full w-full sm:w-[600px] bg-white shadow-xl overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b bg-white sticky top-0 z-10">
              <h2 className="text-xl font-bold text-gray-900">Application Details</h2>
              <button 
                onClick={() => setSelectedApp(null)} 
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Review Success/Error Messages */}
            {(reviewSuccess || reviewError) && (
              <div className="px-6 py-4 border-b">
                {reviewSuccess && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
                    <CheckCircle className="text-green-500 mr-3" size={20} />
                    <span className="text-green-700">{reviewSuccess}</span>
                  </div>
                )}
                {reviewError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
                    <AlertCircle className="text-red-500 mr-3" size={20} />
                    <span className="text-red-700">{reviewError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Content */}
            <div className="p-6 space-y-6 text-sm">
              {/* PHOTO */}
              <div className="flex justify-center">
                {selectedApp.photo ? (
                  <img
                    src={`http://localhost:8000${selectedApp.photo}`}
                    alt="Student Photo"
                    className="w-32 h-32 rounded-full object-cover border-2 border-gray-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-200 border-2 border-gray-300 flex items-center justify-center text-gray-500">
                    No Photo
                  </div>
                )}
              </div>

              {/* STUDENT PROFILE */}
              <section className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3 text-gray-900">Student Profile</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-gray-600"><strong>Name:</strong></p>
                    <p className="text-gray-900">{selectedApp.student_profile?.student_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600"><strong>Email:</strong></p>
                    <p className="text-gray-900">{selectedApp.student_profile?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600"><strong>Phone:</strong></p>
                    <p className="text-gray-900">{selectedApp.student_profile?.cell || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600"><strong>Gender:</strong></p>
                    <p className="text-gray-900">{selectedApp.student_profile?.gender || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600"><strong>Program:</strong></p>
                    <p className="text-gray-900">{selectedApp.program || 'N/A'} - {selectedApp.program_detail || ''}</p>
                  </div>
                  <div>
                    <p className="text-gray-600"><strong>Submitted:</strong></p>
                    <p className="text-gray-900">{formatDate(selectedApp.submitted_at)}</p>
                  </div>
                </div>
              </section>

              {/* PARENTS */}
              {selectedApp.parents && selectedApp.parents.length > 0 && (
                <section className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900">Parents</h3>
                  {selectedApp.parents.map((parent, idx) => (
                    <div key={idx} className="mb-3 p-3 bg-white rounded border">
                      <p className="font-medium text-gray-900">{parent.role}: {parent.name}</p>
                      <p className="text-gray-600"><strong>Email:</strong> {parent.email || 'N/A'}</p>
                      <p className="text-gray-600"><strong>Phone:</strong> {parent.cell || 'N/A'}</p>
                    </div>
                  ))}
                </section>
              )}

              {/* EDUCATION */}
              {selectedApp.education_history && selectedApp.education_history.length > 0 && (
                <section className="bg-green-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900">Education History</h3>
                  {selectedApp.education_history.map((edu, idx) => (
                    <div key={idx} className="mb-3 p-3 bg-white rounded border">
                      <p className="font-medium text-gray-900">{edu.level}</p>
                      <p className="text-gray-600"><strong>Institution:</strong> {edu.institution}</p>
                      <p className="text-gray-600"><strong>Board:</strong> {edu.board}</p>
                      <p className="text-gray-600"><strong>GPA:</strong> {edu.cgpa}</p>
                      <p className="text-gray-600"><strong>Year:</strong> {edu.year}</p>
                    </div>
                  ))}
                </section>
              )}

              {/* PERSONAL STATEMENT */}
              {selectedApp.personal_statement && (
                <section className="bg-purple-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900">Personal Statement</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium text-gray-700">Why Prime?:</p>
                      <p className="text-gray-900 mt-1">{selectedApp.personal_statement.why_choose_prime || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700">About Yourself:</p>
                      <p className="text-gray-900 mt-1">{selectedApp.personal_statement.about_yourself || 'N/A'}</p>
                    </div>
                  </div>
                </section>
              )}

              {/* PARENT COMMITMENT */}
              {selectedApp.parent_commitment && (
                <section className="bg-yellow-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900">Parent Commitment</h3>
                  <div className="space-y-2">
                    <p><strong>Name:</strong> {selectedApp.parent_commitment.name || 'N/A'}</p>
                    <p><strong>Phone:</strong> {selectedApp.parent_commitment.cell || 'N/A'}</p>
                    <p><strong>Address:</strong> {selectedApp.parent_commitment.address || 'N/A'}</p>
                  </div>
                </section>
              )}

              {/* DOCUMENTS */}
              {selectedApp.documents && (
                <section className="bg-indigo-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">Uploaded Documents</h3>
                    <button
                      onClick={() => openDocumentViewer(selectedApp.documents)}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center text-sm"
                    >
                      <ZoomIn className="mr-2" size={16} />
                      View Documents
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.entries(selectedApp.documents).map(([key, value]) => {
                      if (key === 'id' || key === 'application' || !value) return null;
                      return (
                        <div key={key} className="bg-white rounded border p-3">
                          <p className="capitalize font-medium text-gray-700 mb-2 text-xs">{key.replace(/_/g, ' ')}:</p>
                          <img 
                            src={`http://localhost:8000${value}`} 
                            alt={key} 
                            className="w-full h-20 object-cover border rounded cursor-pointer hover:opacity-75"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'block';
                            }}
                            onClick={() => openDocumentViewer(selectedApp.documents)}
                          />
                          <div className="hidden w-full h-20 bg-gray-200 border rounded flex items-center justify-center text-gray-500 text-xs">
                            Document not available
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* REVIEW SECTION - Updated with working functionality */}
              <div className="mt-6 pt-6 border-t bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Review Application</h3>
                
                {/* Comment Section */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments (required for rejection):
                  </label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Add comments about the application, missing documents, or reasons for rejection..."
                    className="w-full border border-gray-300 rounded-lg p-3 resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="4"
                    disabled={reviewLoading}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Comments are optional for approval and commenting, but required for rejection.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => submitReview('approved')}
                    disabled={reviewLoading}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {reviewLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <CheckCircle className="mr-2" size={16} />
                    )}
                    {reviewLoading ? 'Approving...' : 'Approve Application'}
                  </button>
                  
                  <button
                    onClick={() => submitReview('rejected')}
                    disabled={reviewLoading}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {reviewLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <XCircle className="mr-2" size={16} />
                    )}
                    {reviewLoading ? 'Rejecting...' : 'Reject Application'}
                  </button>
                  
                  <button
                    onClick={() => submitReview('commented')}
                    disabled={reviewLoading || !reviewComment.trim()}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {reviewLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <MessageSquare className="mr-2" size={16} />
                    )}
                    {reviewLoading ? 'Commenting...' : 'Add Comment Only'}
                  </button>
                </div>

                {/* Help Text */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Approving or rejecting will mark the application as processed. 
                    Comments can be added without changing the application status.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {documentViewer.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            onClick={closeDocumentViewer} 
          />
          
          {/* Document Viewer Content */}
          <div className="relative max-w-4xl max-h-[90vh] w-full mx-4 bg-white rounded-lg overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b bg-white">
              <div className="flex items-center space-x-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {documentViewer.documents[documentViewer.currentIndex]?.name || 'Document'}
                </h3>
                <span className="text-sm text-gray-500">
                  {documentViewer.currentIndex + 1} of {documentViewer.documents.length}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevDocument}
                  disabled={documentViewer.documents.length <= 1}
                  className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={nextDocument}
                  disabled={documentViewer.documents.length <= 1}
                  className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={20} />
                </button>
                <button 
                  onClick={closeDocumentViewer} 
                  className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Document Display */}
            <div className="relative bg-gray-100 flex items-center justify-center" style={{ minHeight: '60vh', maxHeight: '70vh' }}>
              {documentViewer.documents.length > 0 && (
                <img
                  src={documentViewer.documents[documentViewer.currentIndex]?.url}
                  alt={documentViewer.documents[documentViewer.currentIndex]?.name}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              )}
              <div className="hidden absolute inset-0 flex items-center justify-center text-gray-500 text-lg">
                <div className="text-center">
                  <FileText size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>Document not available</p>
                </div>
              </div>
            </div>

            {/* Navigation Dots */}
            {documentViewer.documents.length > 1 && (
              <div className="flex justify-center py-4 space-x-2">
                {documentViewer.documents.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setDocumentViewer(prev => ({ ...prev, currentIndex: index }))}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === documentViewer.currentIndex 
                        ? 'bg-blue-600' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Document Info */}
            <div className="px-6 py-4 border-t bg-gray-50">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {documentViewer.documents[documentViewer.currentIndex]?.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Click and drag to pan • Use mouse wheel to zoom
                  </p>
                </div>
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = documentViewer.documents[documentViewer.currentIndex]?.url;
                    link.download = documentViewer.documents[documentViewer.currentIndex]?.name;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center text-sm"
                >
                  <Download className="mr-2" size={16} />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Navigation */}
      {documentViewer.isOpen && (
        <div
          className="fixed inset-0 pointer-events-none z-[70]"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              closeDocumentViewer();
            } else if (e.key === 'ArrowRight') {
              nextDocument();
            } else if (e.key === 'ArrowLeft') {
              prevDocument();
            }
          }}
          tabIndex={-1}
          ref={(el) => el?.focus()}
        />
      )}
    </div>
  );
}

export default StaffDashboard;