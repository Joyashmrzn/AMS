import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Clock, AlertTriangle, 
  FileText, Edit3, Eye, Calendar, User, 
  Mail, Phone, MapPin, GraduationCap,
  MessageSquare, RefreshCw
} from 'lucide-react';

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  const [updateData, setUpdateData] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/student/dashboard/', {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      } else {
        throw new Error('Failed to fetch dashboard data');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/student/auth/logout/', {
        method: 'POST',
        credentials: 'include',
      });
      window.location.href = '/login'; // Redirect to login page
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'needs_attention':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      default:
        return <Clock className="w-6 h-6 text-blue-500" />;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'needs_attention':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const StatusCard = ({ data }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          {getStatusIcon(data.application_status.overall_status)}
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Application Status</h2>
            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadgeClass(data.application_status.overall_status)}`}>
              {data.application_status.overall_status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>
      </div>
      <p className="text-gray-600 mb-4">{data.application_status.status_message}</p>
      
      {data.application_status.can_edit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Edit3 className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800 font-medium">Action Required</span>
          </div>
          <p className="text-yellow-700 text-sm mt-1">
            Please review the staff comments and update your application accordingly.
          </p>
          <button
            onClick={() => setActiveTab('edit')}
            className="mt-3 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Update Application
          </button>
        </div>
      )}
    </div>
  );

  const StudentInfoCard = ({ student }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Student Information</h3>
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <User className="w-5 h-5 text-gray-400" />
          <span className="text-gray-800">{student.student_name}</span>
        </div>
        <div className="flex items-center space-x-3">
          <Mail className="w-5 h-5 text-gray-400" />
          <span className="text-gray-800">{student.email}</span>
        </div>
        <div className="flex items-center space-x-3">
          <GraduationCap className="w-5 h-5 text-gray-400" />
          <span className="text-gray-800">{student.program}</span>
        </div>
        <div className="flex items-center space-x-3">
          <Calendar className="w-5 h-5 text-gray-400" />
          <span className="text-gray-800">
            Applied: {new Date(student.submitted_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );

  const ReviewsSection = ({ reviews, reviewSummary }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Staff Reviews</h3>
      
      {reviewSummary.total_reviews === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No reviews yet. Your application is being processed.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                <div className="text-lg font-semibold text-green-800">{reviewSummary.approved_count}</div>
                <div className="text-sm text-green-600">Approved</div>
              </div>
            </div>
            <div className="text-center">
              <div className="bg-red-100 rounded-lg p-3">
                <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
                <div className="text-lg font-semibold text-red-800">{reviewSummary.rejected_count}</div>
                <div className="text-sm text-red-600">Rejected</div>
              </div>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 rounded-lg p-3">
                <MessageSquare className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
                <div className="text-lg font-semibold text-yellow-800">{reviewSummary.comments_count}</div>
                <div className="text-sm text-yellow-600">Comments</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            {reviews.map((review, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(review.action)}
                    <span className="font-medium text-gray-800">
                      {review.staff_name} - {review.action.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(review.reviewed_at).toLocaleDateString()}
                  </span>
                </div>
                {review.comments && (
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-gray-700">{review.comments}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const ApplicationEditForm = ({ applicationData, canEdit }) => {
    const [formData, setFormData] = useState({
      firstName: '',
      lastName: '',
      email: '',
      contactNumber: '',
      address: '',
      gender: '',
      personalStatement: {
        whyThisProgram: '',
        careerPlan: ''
      },
      parents: [
        { name: '', occupation: '', email: '', contactNumber: '', nationality: '', educationStatus: '', employer: '', businessAddress: '', telephone: '' },
        { name: '', occupation: '', email: '', contactNumber: '', nationality: '', educationStatus: '', employer: '', businessAddress: '', telephone: '' }
      ],
      educationHistory: [
        { level: 'SEE', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' },
        { level: '+2', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' },
        { level: 'Bachelor', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' }
      ],
      parentCommitment: {
        name: '',
        relationship: '',
        address: '',
        telephone: '',
        cell: '',
        email: ''
      }
    });
    const [fileData, setFileData] = useState({
      photo: null,
      migrationCertificate: null,
      characterCertificate: null,
      plus2Marksheet: null,
      seeMarksheet: null,
      bachelorsDegree: null,
      entranceMarksheet: null
    });
    const [updating, setUpdating] = useState(false);

    // Initialize form data when component mounts or applicationData changes
    useEffect(() => {
      if (applicationData) {
        const nameParts = applicationData.student_profile?.student_name?.split(' ') || ['', ''];
        
        setFormData({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: applicationData.student_profile?.email || '',
          contactNumber: applicationData.student_profile?.cell || '',
          address: applicationData.student_profile?.present_address || '',
          gender: applicationData.student_profile?.gender || '',
          personalStatement: {
            whyThisProgram: applicationData.personal_statement?.why_choose_prime || '',
            careerPlan: applicationData.personal_statement?.career_objectives || ''
          },
          parents: [
            applicationData.parents?.find(p => p.role === 'father') || { name: '', occupation: '', email: '', contactNumber: '', nationality: '', educationStatus: '', employer: '', businessAddress: '', telephone: '' },
            applicationData.parents?.find(p => p.role === 'mother') || { name: '', occupation: '', email: '', contactNumber: '', nationality: '', educationStatus: '', employer: '', businessAddress: '', telephone: '' }
          ],
          educationHistory: [
            applicationData.education_history?.find(e => e.level === 'SEE') || { level: 'SEE', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' },
            applicationData.education_history?.find(e => e.level === '+2') || { level: '+2', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' },
            applicationData.education_history?.find(e => e.level === 'Bachelor') || { level: 'Bachelor', institution: '', board: '', year: '', cgpa: '', stream: '', grade: '' }
          ],
          parentCommitment: applicationData.parent_commitment || {
            name: '',
            relationship: '',
            address: '',
            telephone: '',
            cell: '',
            email: ''
          }
        });
      }
    }, [applicationData]);

    if (!canEdit) {
      return (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center py-8">
            <Edit3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Application editing is not available at this time.</p>
          </div>
        </div>
      );
    }

    const handleInputChange = (field, value) => {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const handleNestedInputChange = (section, field, value) => {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    };

    const handleArrayInputChange = (section, index, field, value) => {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].map((item, i) => 
          i === index ? { ...item, [field]: value } : item
        )
      }));
    };

    const handleFileChange = (field, file) => {
      setFileData(prev => ({
        ...prev,
        [field]: file
      }));
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      setUpdating(true);
      
      try {
        // Create FormData to handle both form data and files
        const submitData = new FormData();
        
        // Add form data as JSON string or individual fields
        Object.keys(formData).forEach(key => {
          if (typeof formData[key] === 'object') {
            submitData.append(key, JSON.stringify(formData[key]));
          } else {
            submitData.append(key, formData[key]);
          }
        });
        
        // Add files
        Object.keys(fileData).forEach(key => {
          if (fileData[key]) {
            submitData.append(key, fileData[key]);
          }
        });

        const response = await fetch('/api/student/application/edit/', {
          method: 'PUT',
          credentials: 'include',
          body: submitData, // Send FormData instead of JSON
        });
        
        if (response.ok) {
          const result = await response.json();
          alert(result.message || 'Application updated successfully!');
          fetchDashboardData(); // Refresh dashboard
          setActiveTab('overview'); // Switch back to overview
        } else {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update application');
        }
      } catch (err) {
        alert('Error updating application: ' + err.message);
      } finally {
        setUpdating(false);
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">Update Application</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Personal Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="tel"
                  value={formData.contactNumber}
                  onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="3"
                />
              </div>
            </div>
          </div>

          {/* Personal Statement Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Personal Statement</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Why did you choose this program?
                </label>
                <textarea
                  value={formData.personalStatement.whyThisProgram}
                  onChange={(e) => handleNestedInputChange('personalStatement', 'whyThisProgram', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="4"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Career objectives and plans
                </label>
                <textarea
                  value={formData.personalStatement.careerPlan}
                  onChange={(e) => handleNestedInputChange('personalStatement', 'careerPlan', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="4"
                />
              </div>
            </div>
          </div>

          {/* Parents Information Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Parents Information</h4>
            {['Father', 'Mother'].map((parentType, index) => (
              <div key={parentType} className="mb-6">
                <h5 className="text-sm font-medium text-gray-600 mb-3">{parentType} Information</h5>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
                    <input
                      type="text"
                      value={formData.parents[index]?.name || ''}
                      onChange={(e) => handleArrayInputChange('parents', index, 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Occupation</label>
                    <input
                      type="text"
                      value={formData.parents[index]?.occupation || ''}
                      onChange={(e) => handleArrayInputChange('parents', index, 'occupation', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.parents[index]?.email || ''}
                      onChange={(e) => handleArrayInputChange('parents', index, 'email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Contact Number</label>
                    <input
                      type="tel"
                      value={formData.parents[index]?.contactNumber || ''}
                      onChange={(e) => handleArrayInputChange('parents', index, 'contactNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Education History Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Education History</h4>
            {formData.educationHistory.map((edu, index) => (
              <div key={index} className="mb-4 p-4 border rounded-lg">
                <h5 className="text-sm font-medium text-gray-600 mb-3">{edu.level} Level</h5>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Institution</label>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => handleArrayInputChange('educationHistory', index, 'institution', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Board/University</label>
                    <input
                      type="text"
                      value={edu.board}
                      onChange={(e) => handleArrayInputChange('educationHistory', index, 'board', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Passed Year</label>
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) => handleArrayInputChange('educationHistory', index, 'year', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">GPA/CGPA</label>
                    <input
                      type="text"
                      value={edu.cgpa}
                      onChange={(e) => handleArrayInputChange('educationHistory', index, 'cgpa', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Parent Commitment Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Parent/Guardian Commitment</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.parentCommitment.name}
                  onChange={(e) => handleNestedInputChange('parentCommitment', 'name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
                <input
                  type="text"
                  value={formData.parentCommitment.relationship}
                  onChange={(e) => handleNestedInputChange('parentCommitment', 'relationship', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.parentCommitment.email}
                  onChange={(e) => handleNestedInputChange('parentCommitment', 'email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="tel"
                  value={formData.parentCommitment.cell}
                  onChange={(e) => handleNestedInputChange('parentCommitment', 'cell', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-4">Documents</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student Photo</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={(e) => handleFileChange('photo', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">JPG, PNG only</p>
                {applicationData?.photo && (
                  <p className="text-xs text-green-600 mt-1">Current photo: Uploaded</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SEE Marksheet</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('seeMarksheet', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.see_marksheet && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">+2 Marksheet</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('plus2Marksheet', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.plus2_marksheet && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Character Certificate</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('characterCertificate', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.character_certificate && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Migration Certificate</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('migrationCertificate', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.migration_certificate && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bachelor's Degree (if applicable)</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('bachelorsDegree', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.bachelors_degree && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Entrance Marksheet</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange('entranceMarksheet', e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG</p>
                {applicationData?.documents?.entrance_marksheet && (
                  <p className="text-xs text-green-600 mt-1">Current file: Uploaded</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {updating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update Application</span>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  };

  const ApplicationView = ({ applicationData }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Application Details</h3>
        <span className="text-sm text-gray-500">
          ID: {applicationData?.id}
        </span>
      </div>

      <div className="space-y-6">
        {/* Program Information */}
        <div>
          <h4 className="text-md font-medium text-gray-700 mb-3">Program Information</h4>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-5 h-5 text-blue-500" />
              <span className="font-medium">{applicationData?.program_detail}</span>
            </div>
          </div>
        </div>

        {/* Student Profile */}
        {applicationData?.student_profile && (
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">Student Profile</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-500">Name:</span>
                <p className="font-medium">{applicationData.student_profile.student_name}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Email:</span>
                <p className="font-medium">{applicationData.student_profile.email}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Contact:</span>
                <p className="font-medium">{applicationData.student_profile.cell}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Gender:</span>
                <p className="font-medium">{applicationData.student_profile.gender}</p>
              </div>
              <div className="col-span-2">
                <span className="text-sm text-gray-500">Address:</span>
                <p className="font-medium">{applicationData.student_profile.present_address}</p>
              </div>
            </div>
          </div>
        )}

        {/* Education History */}
        {applicationData?.education_history && applicationData.education_history.length > 0 && (
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">Education History</h4>
            <div className="space-y-3">
              {applicationData.education_history.map((edu, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <span className="text-sm text-gray-500">Level:</span>
                      <p className="font-medium">{edu.level}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Institution:</span>
                      <p className="font-medium">{edu.institution}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">GPA:</span>
                      <p className="font-medium">{edu.cgpa}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Personal Statement */}
        {applicationData?.personal_statement && (
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">Personal Statement</h4>
            <div className="space-y-4">
              {applicationData.personal_statement.why_choose_prime && (
                <div>
                  <span className="text-sm text-gray-500">Why this program:</span>
                  <p className="mt-1 text-gray-700">{applicationData.personal_statement.why_choose_prime}</p>
                </div>
              )}
              {applicationData.personal_statement.career_objectives && (
                <div>
                  <span className="text-sm text-gray-500">Career objectives:</span>
                  <p className="mt-1 text-gray-700">{applicationData.personal_statement.career_objectives}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Documents */}
        {applicationData?.documents && (
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">Uploaded Documents</h4>
            <div className="grid grid-cols-2 gap-4">
              {applicationData.photo && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">Student Photo</span>
                </div>
              )}
              {applicationData.documents.see_marksheet && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">SEE Marksheet</span>
                </div>
              )}
              {applicationData.documents.plus2_marksheet && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">+2 Marksheet</span>
                </div>
              )}
              {applicationData.documents.character_certificate && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">Character Certificate</span>
                </div>
              )}
              {applicationData.documents.migration_certificate && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">Migration Certificate</span>
                </div>
              )}
              {applicationData.documents.bachelors_degree && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">Bachelor's Degree</span>
                </div>
              )}
              {applicationData.documents.entrance_marksheet && (
                <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-700 text-sm">Entrance Marksheet</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
              <p className="text-sm text-gray-600">
                Welcome back, {dashboardData?.student_info?.student_name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={fetchDashboardData}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <StatusCard data={dashboardData} />
            
            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex">
                  {[
                    { id: 'overview', label: 'Overview', icon: Eye },
                    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
                    { id: 'application', label: 'Application', icon: FileText },
                    ...(dashboardData?.application_status?.can_edit ? [{ id: 'edit', label: 'Edit', icon: Edit3 }] : [])
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                          activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-800">Application Overview</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-sm text-gray-500">Application ID</div>
                        <div className="text-lg font-medium">{dashboardData?.student_info?.application_id}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-sm text-gray-500">Program</div>
                        <div className="text-lg font-medium">{dashboardData?.student_info?.program}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-sm text-gray-500">Submitted</div>
                        <div className="text-lg font-medium">
                          {new Date(dashboardData?.student_info?.submitted_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-sm text-gray-500">Status</div>
                        <div className="text-lg font-medium capitalize">
                          {dashboardData?.application_status?.overall_status?.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <ReviewsSection 
                    reviews={dashboardData?.reviews || []} 
                    reviewSummary={dashboardData?.review_summary || {}} 
                  />
                )}

                {activeTab === 'application' && (
                  <ApplicationView applicationData={dashboardData?.application_data} />
                )}

                {activeTab === 'edit' && (
                  <ApplicationEditForm 
                    applicationData={dashboardData?.application_data}
                    canEdit={dashboardData?.application_status?.can_edit}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <StudentInfoCard student={dashboardData?.student_info} />
            
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setActiveTab('application')}
                  className="w-full flex items-center justify-between p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <span>View Full Application</span>
                  </div>
                </button>
                
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="w-full flex items-center justify-between p-3 text-left border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="w-5 h-5 text-green-500" />
                    <span>View Reviews</span>
                  </div>
                  {dashboardData?.review_summary?.total_reviews > 0 && (
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      {dashboardData.review_summary.total_reviews}
                    </span>
                  )}
                </button>

                {dashboardData?.application_status?.can_edit && (
                  <button
                    onClick={() => setActiveTab('edit')}
                    className="w-full flex items-center justify-between p-3 text-left border border-yellow-300 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Edit3 className="w-5 h-5 text-yellow-600" />
                      <span className="text-yellow-800">Update Application</span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            {/* Help Section */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-800 mb-2">Need Help?</h3>
              <p className="text-blue-700 text-sm mb-4">
                If you have questions about your application status or need assistance, 
                please contact our admissions office.
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span className="text-blue-800">admissions@primecollege.edu.np</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <span className="text-blue-800">+977-1-XXXXXXX</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;