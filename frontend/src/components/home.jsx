import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  X, 
  ChevronRight, 
  Users, 
  Award, 
  BookOpen, 
  MapPin,
  Phone,
  Mail,
  Calendar,
  Star,
  CheckCircle,
  ArrowRight,
  GraduationCap,
  Building2,
  Globe,
  ChevronLeft,
  Shield,
  UserCheck
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

import prime_logo from '../assets/images/images.jpeg';
import backgroundImage from '../assets/images/PC_building.jpeg';

const PrimeCollegeHome = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(1);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userData, setUserData] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false); // Add session check state

  const navigate = useNavigate();
  const location = useLocation();

  // FIXED: Validate session with backend (updated for your API format)
  const validateSession = async () => {
    try {
      const response = await fetch('/api/staff-session-check/', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Session validation response:', data);
        
        // Updated to match your backend response format
        if (data.authenticated && data.staff_info) {
          // Update localStorage with fresh data
          localStorage.setItem('staff_data', JSON.stringify(data.staff_info));
          
          // Get role from staff_info
          const role = data.staff_info.role || data.session_data?.staff_role_session || 'staff';
          localStorage.setItem('staff_role', role);
          
          setIsLoggedIn(true);
          setUserData(data.staff_info);
          setUserRole(role);
          
          console.log('Session validated successfully:', { role, staff_info: data.staff_info });
          return true;
        }
      }
      
      // Session invalid, clear everything
      clearAuthData();
      return false;
    } catch (error) {
      console.error('Session validation error:', error);
      clearAuthData();
      return false;
    }
  };

  // FIXED: Clear auth data helper
  const clearAuthData = () => {
    localStorage.removeItem('staff_data');
    localStorage.removeItem('staff_role');
    setIsLoggedIn(false);
    setUserRole(null);
    setUserData(null);
  };

  // FIXED: Enhanced role-based navigation protection
  const handleProtectedNavigation = async (path, requiredRole = null) => {
    console.log('Navigation attempt:', { path, requiredRole, userRole, isLoggedIn });

    // For non-protected routes, allow immediate navigation
    if (!requiredRole) {
      navigate(path);
      setIsMenuOpen(false);
      return;
    }

    // Check if user is logged in
    if (!isLoggedIn || !userRole) {
      console.log('User not logged in, validating session...');
      const sessionValid = await validateSession();
      
      if (!sessionValid) {
        alert('Please log in to access this page.');
        navigate('/login');
        setIsMenuOpen(false);
        return;
      }
    }

    // Check role access
    if (!checkRoleAccess(requiredRole, userRole)) {
      alert(`Access denied. This page is only accessible to ${requiredRole} users. Your role: ${userRole}`);
      setIsMenuOpen(false);
      return;
    }

    // Navigation allowed
    console.log('Navigation allowed to:', path);
    navigate(path);
    setIsMenuOpen(false);
  };

  // FIXED: Role-based navigation protection
  const checkRoleAccess = (requiredRole, currentRole) => {
    console.log('Checking role access:', { requiredRole, currentRole });
    
    if (!currentRole) return false;
    
    // Admin can access admin routes
    if (requiredRole === 'admin' && currentRole === 'admin') {
      return true;
    }
    
    // Staff can access staff routes
    if (requiredRole === 'staff' && currentRole === 'staff') {
      return true;
    }
    
    // Admin can also access staff routes (if you want this behavior)
    if (requiredRole === 'staff' && currentRole === 'admin') {
      return true;
    }
    
    return false;
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // FIXED: Improved authentication check on component mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        // First, check localStorage
        const staffData = localStorage.getItem('staff_data');
        const staffRole = localStorage.getItem('staff_role');
        
        console.log('Initial localStorage check:', { 
          hasStaffData: !!staffData, 
          staffRole 
        });
        
        if (staffData && staffRole) {
          // Validate with backend
          const sessionValid = await validateSession();
          if (!sessionValid) {
            console.log('Session validation failed, user needs to re-login');
          }
        } else {
          console.log('No localStorage data found');
          clearAuthData();
        }
      } catch (error) {
        console.error('Error checking login status:', error);
        clearAuthData();
      } finally {
        setSessionChecked(true);
      }
    };

    checkLoginStatus();

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (
        e.key === 'staff_data' || 
        e.key === 'staff_role' ||
        e.key === null
      ) {
        checkLoginStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', checkLoginStatus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', checkLoginStatus);
    };
  }, [location]);

  // FIXED: Improved logout function
  const handleLogout = async () => {
    try {
      await fetch('/api/staff-logout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      clearAuthData();
      navigate('/home');
    }
  };

  // FIXED: Role-based navigation with protection
  const getRoleBasedNavItems = () => {
    const baseItems = [
      { label: 'Home', path: '/', requiredRole: null },
      { label: 'Admission', path: '/admission', requiredRole: null },
      { label: 'About Us', path: '/about', requiredRole: null },
      { label: 'FAQ', path: '/faq', requiredRole: null }
    ];

    if (!isLoggedIn || !sessionChecked) {
      return baseItems;
    }

    // Add role-specific navigation
    if (userRole === 'admin') {
      return [
        ...baseItems,
        { label: 'Admin Dashboard', path: '/admin-dashboard', icon: Shield, requiredRole: 'admin' },
        { label: 'Staff Management', path: '/staff-management', icon: UserCheck, requiredRole: 'admin' }
      ];
    } else if (userRole === 'staff') {
      return [
        ...baseItems,
        { label: 'Staff Dashboard', path: '/staff-dashboard', icon: Users, requiredRole: 'staff' }
      ];
    }

    return baseItems;
  };

  const stats = [
    { icon: Users, number: '5000+', label: 'Students Enrolled' },
    { icon: GraduationCap, number: '50+', label: 'Expert Faculty' },
    { icon: Award, number: '7+', label: 'Programs Offered' },
    { icon: Building2, number: '15+', label: 'Years of Excellence' }
  ];

  const programs = [
    {
      title: 'Bachelor of Science in Computer Science and Information Technology (BSc.CSIT)',
      description: 'Master computer science fundamentals, programming, and cutting-edge IT technologies.',
      duration: '4 Years',
      semester: '8 Semesters',
      creditHours: '126 Hrs',
      timing: 'Morning',
      entrance: 'IOST',
      image: '💻'
    },
    {
      title: 'Bachelor of Information Management (BIM)',
      description: 'Blend business knowledge with information technology for modern management.',
      duration: '4 Years',
      semester: '8 Semesters',
      creditHours: '126 Hrs',
      timing: 'Day',
      entrance: 'CMAT',
      image: '📊'
    },
    {
      title: 'Bachelor of Business Administration (BBA)',
      description: 'Develop comprehensive business skills and leadership capabilities.',
      duration: '4 Years',
      semester: '8 Semesters',
      creditHours: '120 Hrs',
      timing: 'Morning / Day',
      entrance: 'CMAT',
      image: '🏢'
    },
    {
      title: 'Bachelor of Computer Applications (BCA)',
      description: 'Focus on practical computer applications and software development.',
      duration: '4 Years',
      semester: '8 Semesters',
      creditHours: '126 Hrs',
      timing: 'Morning',
      entrance: 'BCA Entrance',
      image: '💾'
    },
    {
      title: 'Bachelor of Business Management (BBM)',
      description: 'Master business management principles and strategic thinking.',
      duration: '4 Years',
      semester: '8 Semesters',
      creditHours: '120 Hrs',
      timing: 'Morning',
      entrance: 'CMAT',
      image: '📈'
    },
    {
      title: 'Bachelor of Business Studies (BBS)',
      description: 'Build strong foundation in business studies and commercial practices.',
      duration: '4 Years',
      semester: '4 Years',
      creditHours: 'N/A',
      timing: 'Morning',
      entrance: 'No Entrance',
      image: '📚'
    },
    {
      title: 'Master of Business Studies (MBS)',
      description: 'Advanced business education for leadership and strategic management.',
      duration: '2 Years',
      semester: '4 Semesters',
      creditHours: '60 Hrs',
      timing: 'Morning',
      entrance: 'CMAT (MBS)',
      image: '🎓'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      program: 'Computer Science',
      year: '2023 Graduate',
      text: 'Prime College provided me with exceptional education and opportunities. The faculty is supportive and the infrastructure is world-class.',
      rating: 5
    },
    {
      name: 'Michael Chen',
      program: 'Business Administration',
      year: '2022 Graduate',
      text: 'The practical approach to learning and industry connections helped me secure my dream job right after graduation.',
      rating: 5
    },
    {
      name: 'Emma Wilson',
      program: 'Civil Engineering',
      year: '2024 Graduate',
      text: "Amazing campus, great professors, and excellent career support. I couldn't have asked for a better college experience.",
      rating: 5
    }
  ];

  const getItemsPerSlide = () => {
    if (window.innerWidth >= 768) return 2;
    return 1;
  };

  useEffect(() => {
    const handleResize = () => {
      setItemsPerSlide(getItemsPerSlide());
      setCurrentSlide(0);
    };

    setItemsPerSlide(getItemsPerSlide());

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalSlides = Math.ceil(programs.length / itemsPerSlide);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const navItems = getRoleBasedNavItems();

  const Navbar = () => (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <div className="flex items-center">
            <img
              src={prime_logo}
              alt="Prime College Logo"
              className="h-10 w-auto object-contain"
            />
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-900">Prime College</h1>
              <p className="text-xs text-gray-500">Excellence in Education</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navItems.map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleProtectedNavigation(item.path, item.requiredRole)}
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center"
                  >
                    {IconComponent && <IconComponent size={16} className="mr-1" />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* User Section */}
          <div className="hidden md:block">
            {isLoggedIn && sessionChecked ? (
              <div className="flex items-center space-x-4">
                {/* User Info */}
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {userData?.staff_name || userData?.name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {userRole}
                  </p>
                </div>

                {/* Role Badge */}
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    userRole === 'admin'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {userRole === 'admin' ? (
                    <Shield size={12} className="inline mr-1" />
                  ) : (
                    <Users size={12} className="inline mr-1" />
                  )}
                  {userRole?.toUpperCase()}
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-all font-semibold flex items-center"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavigation('/login')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 font-semibold flex items-center"
              >
                Login
                <ArrowRight className="ml-2" size={16} />
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-blue-600 p-2"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              {/* User Info for Mobile */}
              {isLoggedIn && sessionChecked && (
                <div className="bg-gray-50 p-3 rounded-lg mb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {userData?.staff_name || userData?.name || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        userRole === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {userRole === 'admin' ? (
                        <Shield size={10} className="inline mr-1" />
                      ) : (
                        <Users size={10} className="inline mr-1" />
                      )}
                      {userRole?.toUpperCase()}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Items */}
              {navItems.map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleProtectedNavigation(item.path, item.requiredRole)}
                    className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center"
                  >
                    {IconComponent && <IconComponent size={16} className="mr-2" />}
                    {item.label}
                  </button>
                );
              })}

              {/* Action Button */}
              {isLoggedIn && sessionChecked ? (
                <button
                  onClick={handleLogout}
                  className="w-full bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-all mt-4 font-semibold flex items-center justify-center"
                >
                  Log Out
                </button>
              ) : (
                <button
                  onClick={() => handleNavigation('/login')}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all mt-4 font-semibold flex items-center justify-center"
                >
                  Staff Login
                  <ArrowRight className="ml-2" size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
  
  const Hero = () => (
    <div className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-purple-800 text-white">
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center">
          <h1 className="text-3xl md:text-6xl font-bold mb-6">
            Welcome to Prime College
            <span className="block">
              Initiate, Explore, Innovate
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
            Shaping Tomorrow's Leaders Through Excellence in Education, Innovation, and Character Development
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => handleNavigation('/admission')}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-4 rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 font-semibold text-lg flex items-center justify-center"
            >
              Apply Now
              <ChevronRight className="ml-2" size={20} />
            </button>
            <button className="border-2 border-white text-white px-8 py-4 rounded-lg hover:bg-white hover:text-blue-900 transition-all font-semibold text-lg">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const StatsSection = () => (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="text-blue-600" size={32} />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const ProgramsSection = () => (
    <div 
      className="relative py-16 bg-cover bg-center bg-fixed"
      style={{
           backgroundImage: `url(${backgroundImage})`,
           backgroundSize: 'cover',
           backgroundRepeat: 'no-repeat',
           backgroundPosition: 'center',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Our Academic Programs
          </h2>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto">
            Choose from our diverse range of undergraduate and graduate programs designed to prepare you for success in your chosen career.
          </p>
        </div>
        
        <div className="relative overflow-hidden">
          <button 
            onClick={prevSlide}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300"
            style={{ marginLeft: '-20px' }}
          >
            <ChevronLeft size={24} />
          </button>
          
          <button 
            onClick={nextSlide}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300"
            style={{ marginRight: '-20px' }}
          >
            <ChevronRight size={24} />
          </button>

          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ 
                transform: `translateX(-${currentSlide * (100 / totalSlides)}%)`,
                width: `${totalSlides * 100}%`
              }}
            >
              {Array.from({ length: totalSlides }).map((_, slideIndex) => (
                <div 
                  key={slideIndex} 
                  className="flex"
                  style={{ width: `${100 / totalSlides}%` }}
                >
                  {programs.slice(slideIndex * itemsPerSlide, (slideIndex + 1) * itemsPerSlide).map((program, index) => (
                    <div 
                      key={index} 
                      className="px-2"
                      style={{ width: `${100 / itemsPerSlide}%` }}
                    >
                      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 transform hover:scale-105 h-full">
                        <div className="text-4xl mb-4">{program.image}</div>
                        <h3 className="text-lg font-bold text-gray-900 mb-3 leading-tight">{program.title}</h3>
                        <p className="text-gray-600 mb-4 text-sm">{program.description}</p>
                        <div className="space-y-2 text-sm text-gray-500 mb-4">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center">
                              <Calendar size={14} className="mr-1" />
                              Duration:
                            </span>
                            <span className="font-medium">{program.duration}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Semester:</span>
                            <span className="font-medium">{program.semester}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Credit Hours:</span>
                            <span className="font-medium">{program.creditHours}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Timing:</span>
                            <span className="font-medium">{program.timing}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Entrance Exam:</span>
                            <span className="font-medium text-blue-600">{program.entrance}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleNavigation('/admission')}
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          Apply Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-8 space-x-2">
            {Array.from({ length: totalSlides }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentSlide === index ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const TestimonialsSection = () => (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            What Our Students Say
          </h2>
          <p className="text-xl text-gray-600">
            Hear from our graduates about their transformative experience at Prime College.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-yellow-400 fill-current" size={20} />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">"{testimonial.text}"</p>
              <div className="border-t pt-4">
                <div className="font-semibold text-gray-900">{testimonial.name}</div>
                <div className="text-sm text-gray-600">{testimonial.program}</div>
                <div className="text-sm text-blue-600">{testimonial.year}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ContactSection = () => (
    <div className="bg-blue-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
            <p className="text-blue-100 mb-8">
              Have questions about admissions, programs, or campus life? We're here to help you on your journey to Prime College.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <MapPin className="text-blue-300 mr-3" size={20} />
                <span>123 Education Street, Knowledge City, KC 12345</span>
              </div>
              <div className="flex items-center">
                <Phone className="text-blue-300 mr-3" size={20} />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center">
                <Mail className="text-blue-300 mr-3" size={20} />
                <span>admissions@primecollege.edu</span>
              </div>
              <div className="flex items-center">
                <Globe className="text-blue-300 mr-3" size={20} />
                <span>www.primecollege.edu</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-6">Quick Links</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <button 
                  onClick={() => handleNavigation('/admission')}
                  className="block text-blue-100 hover:text-white transition-colors"
                >
                  Admission Process
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Scholarships
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Campus Tour
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Student Life
                </button>
              </div>
              <div className="space-y-3">
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Academic Calendar
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Faculty Directory
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Library
                </button>
                <button className="block text-blue-100 hover:text-white transition-colors">
                  Career Services
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <StatsSection />
      <ProgramsSection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  );
};

export default PrimeCollegeHome;