import React, { useRef, useEffect, useState } from 'react';
import NepaliDate from 'nepali-date-converter';
import './FS.css'; // Import the CSS file

const StudentProfile = ({
  formData,
  handleChange,
  handleCustomChange,
  handleDateChange,
  handleKeyDown,
  handlePaste,
  getFieldInputType,
  getFieldPlaceholder,
  errors,
  handleImageUpload,
  handleImageRemove
}) => {
  const fileInputRef = useRef(null);
  const conversionTimeoutRef = useRef(null);
  
  // Nepal Provinces and Districts Data
  const nepalData = {
    'Koshi': ['Bhojpur', 'Dhankuta', 'Ilam', 'Jhapa', 'Khotang', 'Morang', 'Okhaldhunga', 'Panchthar', 'Sankhuwasabha', 'Solukhumbu', 'Sunsari', 'Taplejung', 'Terhathum', 'Udayapur'],
    'Madhesh': ['Bara', 'Dhanusha', 'Mahottari', 'Parsa', 'Rautahat', 'Saptari', 'Sarlahi', 'Siraha'],
    'Bagmati': ['Bhaktapur', 'Chitwan', 'Dhading', 'Dolakha', 'Kathmandu', 'Kavrepalanchok', 'Lalitpur', 'Makwanpur', 'Nuwakot', 'Ramechhap', 'Rasuwa', 'Sindhuli', 'Sindhupalchok'],
    'Gandaki': ['Baglung', 'Gorkha', 'Kaski', 'Lamjung', 'Manang', 'Mustang', 'Myagdi', 'Nawalpur', 'Parbat', 'Syangja', 'Tanahun'],
    'Lumbini': ['Arghakhanchi', 'Banke', 'Bardiya', 'Dang', 'Gulmi', 'Kapilvastu', 'Palpa', 'Parasi', 'Pyuthan', 'Rolpa', 'Rukum East', 'Rupandehi'],
    'Karnali': ['Dailekh', 'Dolpa', 'Humla', 'Jajarkot', 'Jumla', 'Kalikot', 'Mugu', 'Rukum West', 'Salyan', 'Surkhet'],
    'Sudurpashchim': ['Achham', 'Baitadi', 'Bajhang', 'Bajura', 'Dadeldhura', 'Darchula', 'Doti', 'Kailali', 'Kanchanpur']
  };

  const provinces = Object.keys(nepalData);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [isConverting, setIsConverting] = useState(false);
  const [lastConvertedFrom, setLastConvertedFrom] = useState(null); // Track which calendar was last converted from

  // Function to convert BS to AD using nepali-date-converter
  const convertBSToAD = (bsYear, bsMonth, bsDay) => {
    try {
      const year = parseInt(bsYear);
      const month = parseInt(bsMonth);
      const day = parseInt(bsDay);

      if (!year || !month || !day || year < 1970 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 32) {
        return null;
      }

      // Use nepali-date-converter library
      const nepaliDate = new NepaliDate(year, month - 1, day); // month is 0-indexed in the library
      const adDate = nepaliDate.toJsDate();

      return {
        year: adDate.getFullYear().toString(),
        month: (adDate.getMonth() + 1).toString().padStart(2, '0'),
        day: adDate.getDate().toString().padStart(2, '0')
      };

    } catch (error) {
      console.error('BS to AD conversion error:', error);
      return null;
    }
  };

  // Function to convert AD to BS using nepali-date-converter
  const convertADToBS = (adYear, adMonth, adDay) => {
    try {
      const year = parseInt(adYear);
      const month = parseInt(adMonth);
      const day = parseInt(adDay);

      if (!year || !month || !day || year < 1943 || year > 2033 || month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
      }

      // Use nepali-date-converter library - correct method
      const adDate = new Date(year, month - 1, day); // month is 0-indexed in Date
      const nepaliDate = new NepaliDate(adDate); // Pass Date object directly to constructor

      return {
        year: nepaliDate.getYear().toString(),
        month: (nepaliDate.getMonth() + 1).toString().padStart(2, '0'), // Convert back from 0-indexed
        day: nepaliDate.getDate().toString().padStart(2, '0')
      };

    } catch (error) {
      console.error('AD to BS conversion error:', error);
      return null;
    }
  };

  // Check if date is complete
  const isDateComplete = (dateObj) => {
    return dateObj && dateObj.year && dateObj.month && dateObj.day && 
           dateObj.year.length === 4 && dateObj.month.length >= 1 && dateObj.day.length >= 1;
  };

  // Handle mouse out for BS date conversion
  const handleBSMouseOut = () => {
    // Prevent infinite conversion loop
    if (lastConvertedFrom === 'BS' || isConverting) return;
    
    const bsDate = formData.dateOfBirthBS;
    if (isDateComplete(bsDate)) {
      const convertedAD = convertBSToAD(bsDate.year, bsDate.month, bsDate.day);
      if (convertedAD) {
        setLastConvertedFrom('BS');
        // Update AD date
        handleDateChange('AD', 'year', convertedAD.year);
        handleDateChange('AD', 'month', convertedAD.month);
        handleDateChange('AD', 'day', convertedAD.day);
        
        // Reset the conversion tracker after a short delay
        setTimeout(() => setLastConvertedFrom(null), 1000);
      }
    }
  };

  // Handle mouse out for AD date conversion
  const handleADMouseOut = () => {
    // Prevent infinite conversion loop
    if (lastConvertedFrom === 'AD' || isConverting) return;
    
    const adDate = formData.dateOfBirthAD;
    if (isDateComplete(adDate)) {
      const convertedBS = convertADToBS(adDate.year, adDate.month, adDate.day);
      if (convertedBS) {
        setLastConvertedFrom('AD');
        // Update BS date
        handleDateChange('BS', 'year', convertedBS.year);
        handleDateChange('BS', 'month', convertedBS.month);
        handleDateChange('BS', 'day', convertedBS.day);
        
        // Reset the conversion tracker after a short delay
        setTimeout(() => setLastConvertedFrom(null), 1000);
      }
    }
  };

  // Mouse enter handlers to reset conversion tracker
  const handleBSMouseEnter = () => {
    if (lastConvertedFrom === 'AD') {
      setLastConvertedFrom(null);
    }
  };

  const handleADMouseEnter = () => {
    if (lastConvertedFrom === 'BS') {
      setLastConvertedFrom(null);
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const onImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        e.target.value = '';
        return;
      }
      handleImageUpload(file);
    }
  };

  const handleProvinceChange = (e) => {
    const province = e.target.value;
    setSelectedProvince(province);
    setAvailableDistricts(province ? nepalData[province] : []);
    
    // Update form data
    handleChange({
      target: {
        name: 'placeOfBirth.province',
        value: province
      }
    });
    
    // Reset district when province changes
    handleChange({
      target: {
        name: 'placeOfBirth.district',
        value: ''
      }
    });
  };

  useEffect(() => {
    // Initialize districts based on current province
    if (formData.placeOfBirth?.province) {
      setSelectedProvince(formData.placeOfBirth.province);
      setAvailableDistricts(nepalData[formData.placeOfBirth.province] || []);
    }
  }, [formData.placeOfBirth?.province]);

  useEffect(() => {
    return () => {
      if (conversionTimeoutRef.current) clearTimeout(conversionTimeoutRef.current);
    };
  }, []);

  const handleDateChangeWithConversion = (calendar, field, value) => {
    handleDateChange(calendar, field, value);
    
    // Reset conversion tracker when user manually changes date
    if (lastConvertedFrom) {
      setLastConvertedFrom(null);
    }
  };

  const handleDateKeyDown = (calendar, field, e) => {
    handleKeyDown(`dateOfBirth${calendar}.${field}`, e);
  };

  return (
    <div className="form-section">
      {/* Photo Upload Section - Moved to Top */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '30px'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '15px'
        }}>
          <div 
            style={{
              width: '150px',
              height: '180px',
              border: '2px dashed #ccc',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              backgroundColor: '#fff'
            }}
            onClick={triggerFileInput}
            role="button"
            tabIndex={0}
          >
            {formData.photoPreview || formData.photo ? (
              <img
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                src={
                  formData.photoPreview ||
                  (typeof formData.photo === 'string' ? formData.photo : URL.createObjectURL(formData.photo))
                }
                alt="Student"
              />
            ) : (
              <div style={{
                textAlign: 'center',
                color: '#666'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '10px' }}>📷</div>
                <div style={{ fontSize: '14px' }}>Upload Photo</div>
                <small style={{ fontSize: '12px', color: '#999' }}>Max size: 5MB</small>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onImageChange}
            style={{ display: 'none' }}
          />
          
          {(formData.photo || formData.photoPreview) && (
            <button
              type="button"
              onClick={handleImageRemove}
              style={{
                padding: '8px 16px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Remove Photo
            </button>
          )}
          {errors.photo && (
            <div style={{ color: '#dc3545', fontSize: '12px', textAlign: 'center' }}>
              {errors.photo}
            </div>
          )}
        </div>
      </div>

      {/* Program Applying For Section - Moved to this position */}
      <div className="section-title">Program Applying For<span style={{ color: 'red' }}>*</span></div>
      <div className="address-inputs">
        {/* Program */}
        <div className="form-group">
          <label className="form-group label">
            Program <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            name="program"
            className="form-group select"
            value={formData.program}
            onChange={handleChange}
            required
          >
            <option value="">Select Program</option>
            <option value="Bachelor">Bachelor's Program</option>
            <option value="Master">Master's Program</option>
          </select>
        </div>

        {/* Program Detail */}
        <div className="form-group">
          <label className="form-group label">
            Program Detail <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            name="programDetail"
            className="form-group select"
            value={formData.programDetail}
            onChange={handleChange}
            required
          >
            <option value="">-- Select Program --</option>
            {formData.program === 'Bachelor' && (
              <>
                <option value="BIM">BIM</option>
                <option value="BBA">BBA</option>
                <option value="BBS">BBS</option>
                <option value="BBM">BBM</option>
                <option value="BCA">BCA</option>
                <option value="BSc CSIT">BSc CSIT</option>
              </>
            )}
            {formData.program === 'Master' && (
              <option value="MBS">MBS</option>
            )}
          </select>
        </div>

        {/* Telephone (hidden field) */}
        <input
          type="text"
          name="telephone"
          value={formData.telephone}
          onChange={(e) => handleCustomChange('telephone', e.target.value)}
          style={{ display: 'none' }}
        />

        {/* Village/City (hidden field) */}
        <input
          type="text"
          name="placeOfBirth.villageCity"
          value={formData.placeOfBirth?.villageCity || ''}
          onChange={handleChange}
          style={{ display: 'none' }}
        />
      </div>

      {/* Personal Details Section */}
      <div className="section-title">
        Personal Details<span style={{ color: 'red' }}>*</span>
      </div>

      {/* Personal Details Grid - First Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px',
        marginBottom: '25px'
      }}>
        {/* Full Name */}
        <div className="form-group">
          <label className="form-group label">
            Full Name <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type={getFieldInputType('studentName')}
            name="studentName"
            className={`form-group input ${errors.studentName ? 'error' : ''}`}
            value={formData.studentName}
            onChange={(e) => handleCustomChange('studentName', e.target.value)}
            onKeyDown={(e) => handleKeyDown('studentName', e)}
            onPaste={(e) => handlePaste('studentName', e)}
            placeholder={getFieldPlaceholder('studentName') || 'Enter your full name'}
            required
            autoComplete="off"
          />
          {errors.studentName && (
            <div className="error">
              {errors.studentName}
            </div>
          )}
        </div>

        {/* Phone Number */}
        <div className="form-group">
          <label className="form-group label">
            Phone Number <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type={getFieldInputType('cell')}
            name="cell"
            className={`form-group input ${errors.cell ? 'error' : ''}`}
            value={formData.cell}
            onChange={(e) => handleCustomChange('cell', e.target.value)}
            onKeyDown={(e) => handleKeyDown('cell', e)}
            onPaste={(e) => handlePaste('cell', e)}
            placeholder={getFieldPlaceholder('cell') || 'Enter phone number'}
            maxLength={10}
            required
          />
          {errors.cell && (
            <div className="error">
              {errors.cell}
            </div>
          )}
        </div>

        {/* Email */}
        <div className="form-group">
          <label className="form-group label">
            Email <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type={getFieldInputType('email')}
            name="email"
            className={`form-group input ${errors.email ? 'error' : ''}`}
            value={formData.email}
            onChange={(e) => handleCustomChange('email', e.target.value)}
            placeholder={getFieldPlaceholder('email') || 'Enter email address'}
            required
            autoComplete="off"
          />
          {errors.email && (
            <div className="error">
              {errors.email}
            </div>
          )}
        </div>
      </div>

      {/* Personal Details Grid - Second Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px',
        marginBottom: '25px'
      }}>
        {/* Nationality */}
        <div className="form-group">
          <label className="form-group label ">
            Nationality <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type="text"
            name="nationality"
            className={`form-group input ${errors.nationality ? 'error' : ''}`}
            value={formData.nationality || ''}
            onChange={handleChange}
            placeholder="Enter nationality"
            required
          />
          {errors.nationality && (
            <div className="error">
              {errors.nationality}
            </div>
          )}
        </div>

        {/* Gender */}
        <div className="form-group">
          <label className="form-group label">
            Gender <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            name="gender"
            className={`form-group select ${errors.gender ? 'error' : ''}`}
            value={formData.gender}
            onChange={handleChange}
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Others">Others</option>
          </select>
          {errors.gender && (
            <div className="error">
              {errors.gender}
            </div>
          )}
        </div>
      </div>

      {/* Date of Birth Section - Enhanced with Mouse Events */}
      <div className="date-section">
        <h4>Date of Birth</h4>
        
        <div className="dates-container">
          {/* Date of Birth (BS) */}
          <div 
            className="date-box" 
            onMouseEnter={handleBSMouseEnter}
            onMouseLeave={handleBSMouseOut}
          >
            <div className="date-label">
              BS (Bikram Sambat)
            </div>
            <div className="date-fields">
              <div className="date-field">
                <label>Year</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="YYYY"
                  value={formData.dateOfBirthBS?.year || ''}
                  onChange={(e) => handleDateChangeWithConversion('BS', 'year', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('BS', 'year', e)}
                  maxLength={4}
                  disabled={false}
                />
              </div>
              <div className="date-field">
                <label>Month</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="MM"
                  value={formData.dateOfBirthBS?.month || ''}
                  onChange={(e) => handleDateChangeWithConversion('BS', 'month', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('BS', 'month', e)}
                  maxLength={2}
                  disabled={false}
                />
              </div>
              <div className="date-field">
                <label>Day</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD"
                  value={formData.dateOfBirthBS?.day || ''}
                  onChange={(e) => handleDateChangeWithConversion('BS', 'day', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('BS', 'day', e)}
                  maxLength={2}
                  disabled={false}
                />
              </div>
            </div>
          </div>

          {/* Date of Birth (AD) */}
          <div 
            className="date-box" 
            onMouseEnter={handleADMouseEnter}
            onMouseLeave={handleADMouseOut}
          >
            <div className="date-label">
              AD (Anno Domini)
            </div>
            <div className="date-fields">
              <div className="date-field">
                <label>Year</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="YYYY"
                  value={formData.dateOfBirthAD?.year || ''}
                  onChange={(e) => handleDateChangeWithConversion('AD', 'year', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('AD', 'year', e)}
                  maxLength={4}
                  disabled={false}
                />
              </div>
              <div className="date-field">
                <label>Month</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="MM"
                  value={formData.dateOfBirthAD?.month || ''}
                  onChange={(e) => handleDateChangeWithConversion('AD', 'month', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('AD', 'month', e)}
                  maxLength={2}
                  disabled={isConverting}
                />
              </div>
              <div className="date-field">
                <label>Day</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD"
                  value={formData.dateOfBirthAD?.day || ''}
                  onChange={(e) => handleDateChangeWithConversion('AD', 'day', e.target.value)}
                  onKeyDown={(e) => handleDateKeyDown('AD', 'day', e)}
                  maxLength={2}
                  disabled={isConverting}
                />
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '4px',
          fontSize: '14px',
          color: '#6c757d'
        }}>
          <strong>Note:</strong> Enter a complete date in either BS or AD format and move your mouse away from that section to automatically convert to the other calendar system.
        </div>
      </div>

      {/* Permanent Address Section */}
      <div className="section-title" style={{ marginTop: '30px' }}>
        Permanent Address <span style={{ color: 'red' }}>*</span>
      </div>

      {/* Address Fields Grid */}
      <div className="address-inputs">
        {/* Province */}
        <div className="form-group">
          <label className="form-group label">
            Province <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            name="placeOfBirth.province"
            className="form-group select"
            value={formData.placeOfBirth?.province || ''}
            onChange={handleProvinceChange}
            required
          >
            <option value="">Select Province</option>
            {provinces.map(province => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </div>

        {/* District */}
        <div className="form-group">
          <label className="form-group label">
            District <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            name="placeOfBirth.district"
            className="form-group select"
            value={formData.placeOfBirth?.district || ''}
            onChange={handleChange}
            required
            disabled={!selectedProvince}
          >
            <option value="">Select District</option>
            {availableDistricts.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>

        {/* Address */}
        <div className="form-group">
          <label className="form-group label">
            Address <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type="text"
            name="presentAddress"
            className={`form-group input ${errors.presentAddress ? 'error' : ''}`}
            value={formData.presentAddress}
            onChange={handleChange}
            placeholder="Enter detailed address"
            required
          />
          {errors.presentAddress && (
            <div className="error">
              {errors.presentAddress}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;