import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PrimeCollegeHome from './components/home.jsx';
import Admission from './components/AdmissionForm/index.jsx';
import Login from './components/Authentication/Login.jsx';
import StudentLogin from './components/Authentication/StudentLogin.jsx';
import StaffDashboard from './components/Dashboard/StaffDashboard.jsx';
import AdminDashboard from './components/Dashboard/AdminDashboard.jsx';
import StudentDashboard from './components/Dashboard/UserDashboard.jsx';
import { useState, useEffect } from 'react';

function ProtectedRoute({ children, staffData }) {
  if (!staffData) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function StudentProtectedRoute({ children, studentData }) {
  if (!studentData) {
    return <Navigate to="/student-login" replace />;
  }
  return children;
}

function App() {
  const [staffData, setStaffData] = useState(null);
  const [studentData, setStudentData] = useState(null);

  // Restore staff data from localStorage on mount
  useEffect(() => {
    const savedStaff = localStorage.getItem('staff_data');
    if (savedStaff) {
      setStaffData(JSON.parse(savedStaff));
    }
  }, []);

  // Restore student data from localStorage on mount
  useEffect(() => {
    const savedStudent = localStorage.getItem('student_data');
    if (savedStudent) {
      setStudentData(JSON.parse(savedStudent));
    }
  }, []);

  const handleLogin = (userData) => {
    console.log('Login successful:', userData);
    setStaffData(userData);
    localStorage.setItem('staff_data', JSON.stringify(userData));
  };

  const handleStudentLogin = (userData) => {
    console.log('Student login successful:', userData);
    setStudentData(userData);
    localStorage.setItem('student_data', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setStaffData(null);
    setStudentData(null);
    localStorage.removeItem('staff_data');
    localStorage.removeItem('student_data');
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<PrimeCollegeHome />} />
        <Route path="/home" element={<PrimeCollegeHome />} />
        <Route path="/admission" element={<Admission />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route 
          path="/student-login" 
          element={<StudentLogin onLogin={handleStudentLogin} />} 
        />
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute staffData={staffData}>
              <StaffDashboard staffData={staffData} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute staffData={staffData}>
              <AdminDashboard staffData={staffData} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student-dashboard"
          element={
            <StudentProtectedRoute studentData={studentData}>
              <StudentDashboard studentData={studentData} onLogout={handleLogout} />
            </StudentProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;