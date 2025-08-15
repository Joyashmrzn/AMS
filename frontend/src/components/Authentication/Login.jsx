import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/staff-login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();
      console.log('Login response data:', data);

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Login failed');
      }

      // Handle the response based on your backend format
      let staffData = null;
      let staffRole = null;

      // Check if response has staff data
      if (data.staff) {
        staffData = data.staff;
        staffRole = data.staff.role;
      } else if (data.staff_info) {
        staffData = data.staff_info;
        staffRole = data.staff_info.role;
      } else {
        // If no staff data in response, validate session to get it
        const sessionResponse = await fetch('/api/staff-session-check/', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        
        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json();
          if (sessionData.authenticated && sessionData.staff_info) {
            staffData = sessionData.staff_info;
            staffRole = sessionData.staff_info.role || sessionData.session_data?.staff_role_session;
          }
        }
      }

      if (staffData && staffRole) {
        // Create user data object
        const userData = {
          ...staffData,
          role: staffRole,
          user_type: 'staff',
          email: formData.email
        };
        
        console.log('Staff login data:', userData);
        
        // Call the onLogin callback to update App state
        if (onLogin) {
          onLogin(userData);
        }
        
        setSuccess(`Login successful! Welcome ${staffData.staff_name || staffData.name || 'Staff'}`);

        // Navigate based on role
        setTimeout(() => {
          if (staffRole.toLowerCase() === 'admin') {
            navigate('/admin-dashboard');
          } else {
            navigate('/staff-dashboard');
          }
        }, 1000);
      } else {
        throw new Error('Unable to retrieve staff information');
      }

    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentLogin = () => {
    navigate('/student-login');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-purple-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Login</h2>
            <p className="text-gray-600">Sign in to access the admission system</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center">
              <AlertCircle className="text-red-500 mr-3" size={20} />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center">
              <CheckCircle className="text-green-500 mr-3" size={20} />
              <span className="text-green-700">{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Navigation Links */}
          <div className="mt-8 space-y-2">
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Are you a student? 
                <button 
                  onClick={handleStudentLogin} 
                  className="text-blue-600 hover:text-blue-700 font-medium ml-1"
                  disabled={loading}
                >
                  Student Login
                </button>
              </p>
            </div>
            
            <div className="text-center">
              <button
                onClick={handleBackToHome}
                className="text-blue-600 hover:text-blue-800 font-medium"
                disabled={loading}
              >
                ← Back to Home
              </button>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">Need help? Contact IT Support</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;