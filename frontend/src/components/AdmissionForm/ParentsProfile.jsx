// components/AdmissionForm/ParentsProfile.jsx
import React from 'react';

const ParentsProfile = ({ 
  formData, 
  handleChange,
  handleCustomChange,
  handleKeyDown,
  handlePaste,
  getFieldInputType,
  getFieldPlaceholder,
  errors 
}) => {
  return (
    <div className="form-section">
      <h2>Parents Profile</h2>

      <div className="parent-section">
        <h3>Father's Information</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="father.name">Full Name</label>
            <input
              type={getFieldInputType('father.name')}
              id="father.name"
              name="father.name"
              value={formData.father.name}
              onChange={(e) => handleCustomChange('father.name', e.target.value)}
              onKeyDown={(e) => handleKeyDown('father.name', e)}
              onPaste={(e) => handlePaste('father.name', e)}
              placeholder={getFieldPlaceholder('father.name')}
              className={errors['father.name'] ? 'error' : ''}
              required
            />
            {errors['father.name'] && <span className="error-message">{errors['father.name']}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="father.nationality">Nationality</label>
            <input
              type="text"
              id="father.nationality"
              name="father.nationality"
              value={formData.father.nationality}
              onChange={handleChange}
              placeholder="Enter nationality"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="father.educationStatus">Educational Status</label>
            <select
              id="father.educationStatus"
              name="father.educationStatus"
              value={formData.father.educationStatus}
              onChange={handleChange}
            >
              <option value="">Select Education Status</option>
              <option value="Illiterate">Illiterate</option>
              <option value="Primary">Primary</option>
              <option value="Secondary">Secondary</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="father.employer">Employer (Organization)</label>
            <input
              type="text"
              id="father.employer"
              name="father.employer"
              value={formData.father.employer}
              onChange={handleChange}
              placeholder="Enter employer/organization"
            />
          </div>

          <div className="form-group">
            <label htmlFor="father.occupation">Occupation</label>
            <input
              type="text"
              id="father.occupation"
              name="father.occupation"
              value={formData.father.occupation}
              onChange={handleChange}
              placeholder="Enter occupation"
            />
          </div>

          <div className="form-group">
            <label htmlFor="father.telephone">Telephone</label>
            <input
              type={getFieldInputType('father.telephone')}
              id="father.telephone"
              name="father.telephone"
              value={formData.father.telephone}
              onChange={(e) => handleCustomChange('father.telephone', e.target.value)}
              onKeyDown={(e) => handleKeyDown('father.telephone', e)}
              onPaste={(e) => handlePaste('father.telephone', e)}
              placeholder={getFieldPlaceholder('father.telephone')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="father.cell">Cell Phone</label>
            <input
              type={getFieldInputType('father.cell')}
              id="father.cell"
              name="father.cell"
              value={formData.father.cell}
              onChange={(e) => handleCustomChange('father.cell', e.target.value)}
              onKeyDown={(e) => handleKeyDown('father.cell', e)}
              onPaste={(e) => handlePaste('father.cell', e)}
              placeholder={getFieldPlaceholder('father.cell')}
              maxLength={10}
              className={errors['father.cell'] ? 'error' : ''}
            />
            {errors['father.cell'] && <span className="error-message">{errors['father.cell']}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="father.email">Email</label>
            <input
              type={getFieldInputType('father.email')}
              id="father.email"
              name="father.email"
              value={formData.father.email}
              onChange={(e) => handleCustomChange('father.email', e.target.value)}
              onKeyDown={(e) => handleKeyDown('father.email', e)}
              onPaste={(e) => handlePaste('father.email', e)}
              placeholder={getFieldPlaceholder('father.email')}
              className={errors['father.email'] ? 'error' : ''}
            />
            {errors['father.email'] && <span className="error-message">{errors['father.email']}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="father.businessAddress">Business Address</label>
            <textarea
              id="father.businessAddress"
              name="father.businessAddress"
              value={formData.father.businessAddress}
              onChange={handleChange}
              rows="3"
              placeholder="Enter complete business address"
            />
          </div>
        </div>
      </div>

      <div className="parent-section">
        <h3>Mother's Information</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="mother.name">Full Name</label>
            <input
              type={getFieldInputType('mother.name')}
              id="mother.name"
              name="mother.name"
              value={formData.mother.name}
              onChange={(e) => handleCustomChange('mother.name', e.target.value)}
              onKeyDown={(e) => handleKeyDown('mother.name', e)}
              onPaste={(e) => handlePaste('mother.name', e)}
              placeholder={getFieldPlaceholder('mother.name')}
              className={errors['mother.name'] ? 'error' : ''}
              required
            />
            {errors['mother.name'] && <span className="error-message">{errors['mother.name']}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="mother.nationality">Nationality</label>
            <input
              type="text"
              id="mother.nationality"
              name="mother.nationality"
              value={formData.mother.nationality}
              onChange={handleChange}
              placeholder="Enter nationality"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="mother.educationStatus">Educational Status</label>
            <select
              id="mother.educationStatus"
              name="mother.educationStatus"
              value={formData.mother.educationStatus}
              onChange={handleChange}
            >
              <option value="">Select Education Status</option>
              <option value="Illiterate">Illiterate</option>
              <option value="Primary">Primary</option>
              <option value="Secondary">Secondary</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mother.employer">Employer (Organization)</label>
            <input
              type="text"
              id="mother.employer"
              name="mother.employer"
              value={formData.mother.employer}
              onChange={handleChange}
              placeholder="Enter employer/organization"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mother.occupation">Occupation</label>
            <input
              type="text"
              id="mother.occupation"
              name="mother.occupation"
              value={formData.mother.occupation}
              onChange={handleChange}
              placeholder="Enter occupation"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mother.telephone">Telephone</label>
            <input
              type={getFieldInputType('mother.telephone')}
              id="mother.telephone"
              name="mother.telephone"
              value={formData.mother.telephone}
              onChange={(e) => handleCustomChange('mother.telephone', e.target.value)}
              onKeyDown={(e) => handleKeyDown('mother.telephone', e)}
              onPaste={(e) => handlePaste('mother.telephone', e)}
              placeholder={getFieldPlaceholder('mother.telephone')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="mother.cell">Cell Phone</label>
            <input
              type={getFieldInputType('mother.cell')}
              id="mother.cell"
              name="mother.cell"
              value={formData.mother.cell}
              onChange={(e) => handleCustomChange('mother.cell', e.target.value)}
              onKeyDown={(e) => handleKeyDown('mother.cell', e)}
              onPaste={(e) => handlePaste('mother.cell', e)}
              placeholder={getFieldPlaceholder('mother.cell')}
              maxLength={10}
              className={errors['mother.cell'] ? 'error' : ''}
            />
            {errors['mother.cell'] && <span className="error-message">{errors['mother.cell']}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="mother.email">Email</label>
            <input
              type={getFieldInputType('mother.email')}
              id="mother.email"
              name="mother.email"
              value={formData.mother.email}
              onChange={(e) => handleCustomChange('mother.email', e.target.value)}
              onKeyDown={(e) => handleKeyDown('mother.email', e)}
              onPaste={(e) => handlePaste('mother.email', e)}
              placeholder={getFieldPlaceholder('mother.email')}
              className={errors['mother.email'] ? 'error' : ''}
            />
            {errors['mother.email'] && <span className="error-message">{errors['mother.email']}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="mother.businessAddress">Business Address</label>
            <textarea
              id="mother.businessAddress"
              name="mother.businessAddress"
              value={formData.mother.businessAddress}
              onChange={handleChange}
              rows="3"
              placeholder="Enter complete business address"
            />
          </div>
        </div>
      </div>

      {/* <div className="parent-section">
        <h3>Local Guardian's Information (if applicable)</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="localGuardian.name">Full Name</label>
            <input
              type={getFieldInputType('localGuardian.name')}
              id="localGuardian.name"
              name="localGuardian.name"
              value={formData.localGuardian.name}
              onChange={(e) => handleCustomChange('localGuardian.name', e.target.value)}
              onKeyDown={(e) => handleKeyDown('localGuardian.name', e)}
              onPaste={(e) => handlePaste('localGuardian.name', e)}
              placeholder={getFieldPlaceholder('localGuardian.name')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="localGuardian.relationship">Relationship to Student</label>
            <input
              type="text"
              id="localGuardian.relationship"
              name="localGuardian.relationship"
              value={formData.localGuardian.relationship}
              onChange={handleChange}
              placeholder="Enter relationship"
            />
          </div>

          <div className="form-group">
            <label htmlFor="localGuardian.phone">Phone Number</label>
            <input
              type={getFieldInputType('localGuardian.phone')}
              id="localGuardian.phone"
              name="localGuardian.phone"
              value={formData.localGuardian.phone}
              onChange={(e) => handleCustomChange('localGuardian.phone', e.target.value)}
              onKeyDown={(e) => handleKeyDown('localGuardian.phone', e)}
              onPaste={(e) => handlePaste('localGuardian.phone', e)}
              placeholder={getFieldPlaceholder('localGuardian.phone')}
              maxLength={10}
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="localGuardian.address">Complete Address</label>
            <textarea
              id="localGuardian.address"
              name="localGuardian.address"
              value={formData.localGuardian.address}
              onChange={handleChange}
              rows="3"
              placeholder="Enter complete address"
            />
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default ParentsProfile;