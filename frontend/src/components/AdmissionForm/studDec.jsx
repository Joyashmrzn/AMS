// components/AdmissionForm/studDec.jsx
import React from 'react';
import './FS.css'; // Make sure to import the CSS

const StudentDeclaration = ({ 
  formData, 
  handleChange,
  setFormData,
  handleCustomChange,
  handleKeyDown,
  handlePaste,
  getFieldInputType,
  getFieldPlaceholder,
  errors 
}) => {
  const handleSignatureChange = (e) => {
    setFormData(prev => ({
      ...prev,
      declarationSigned: e.target.checked
    }));
  };

  const handleDocumentUpload = (documentType, e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please upload only JPG, PNG, or PDF files');
        e.target.value = '';
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        e.target.value = '';
        return;
      }

      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [documentType]: file
        }
      }));
    }
  };

  const removeDocument = (documentType) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [documentType]: null
      }
    }));
  };

  // Check if student is applying for Masters to show Bachelor's degree requirement
  const isMasters = formData.academicInfo?.level === 'masters' || 
                   formData.academicInfo?.program?.toLowerCase().includes('master');

  return (
    <div className="form-section">
      <h2>Student Declaration</h2>

      <div className="declaration-box">
        <p>
          I hereby declare that I have read all the instructions provided by the College and that the information provided by me is true and complete in every aspect. I understand that it is my responsibility to provide all necessary documents to supplement my application.
        </p>
        <p>
          I also acknowledge that the College Management reserves all the right regarding my admission. I have read and understood the College Rules and Regulations as stated in the prospectus/students handbook and the conditions thereof. I promise to abide by the said rules and regulations of the institution.
        </p>
      </div>

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            name="declarationSigned"
            checked={formData.declarationSigned}
            onChange={handleSignatureChange}
            required
          />
          I agree to the above declaration
        </label>
        {errors.declarationSigned && <span className="error-message">{errors.declarationSigned}</span>}
      </div>



      {/* Document Upload Section */}
      <div className="documents-section">
        <h3>Required Documents Upload</h3>
        <p className="upload-instructions">
          Please upload clear images or PDF files of the following documents (Max size: 5MB each):
        </p>

        <div className="document-grid">
          {/* Migration Certificate */}
          <div className="document-upload-item">
            <label className="document-label">
              <span className="required">* Migration Certificate</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                onChange={(e) => handleDocumentUpload('migrationCertificate', e)}
                className="file-input"
              />
            </label>
            {formData.documents?.migrationCertificate && (
              <div className="uploaded-file">
                <span className="file-name">{formData.documents.migrationCertificate.name}</span>
                <button 
                  type="button" 
                  className="remove-file"
                  onClick={() => removeDocument('migrationCertificate')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Character Certificate */}
          <div className="document-upload-item">
            <label className="document-label">
              <span className="required">* Character Certificate</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                onChange={(e) => handleDocumentUpload('characterCertificate', e)}
                className="file-input"
              />
            </label>
            {formData.documents?.characterCertificate && (
              <div className="uploaded-file">
                <span className="file-name">{formData.documents.characterCertificate.name}</span>
                <button 
                  type="button" 
                  className="remove-file"
                  onClick={() => removeDocument('characterCertificate')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* +2 Marksheet */}
          <div className="document-upload-item">
            <label className="document-label">
              <span className="required">* +2 Marksheet</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                onChange={(e) => handleDocumentUpload('plus2Marksheet', e)}
                className="file-input"
              />
            </label>
            {formData.documents?.plus2Marksheet && (
              <div className="uploaded-file">
                <span className="file-name">{formData.documents.plus2Marksheet.name}</span>
                <button 
                  type="button" 
                  className="remove-file"
                  onClick={() => removeDocument('plus2Marksheet')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* SEE Marksheet */}
          <div className="document-upload-item">
            <label className="document-label">
              <span className="required">* SEE Marksheet</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                onChange={(e) => handleDocumentUpload('seeMarksheet', e)}
                className="file-input"
              />
            </label>
            {formData.documents?.seeMarksheet && (
              <div className="uploaded-file">
                <span className="file-name">{formData.documents.seeMarksheet.name}</span>
                <button 
                  type="button" 
                  className="remove-file"
                  onClick={() => removeDocument('seeMarksheet')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Bachelor's Degree Certificate (only for Masters students) */}
          {isMasters && (
            <div className="document-upload-item">
              <label className="document-label">
                <span className="required">* Bachelor's Degree Certificate</span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,application/pdf"
                  onChange={(e) => handleDocumentUpload('bachelorsDegree', e)}
                  className="file-input"
                />
              </label>
              {formData.documents?.bachelorsDegree && (
                <div className="uploaded-file">
                  <span className="file-name">{formData.documents.bachelorsDegree.name}</span>
                  <button 
                    type="button" 
                    className="remove-file"
                    onClick={() => removeDocument('bachelorsDegree')}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Entrance Marksheet */}
          <div className="document-upload-item">
            <label className="document-label">
              <span className="required">* Entrance Examination Marksheet</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                onChange={(e) => handleDocumentUpload('entranceMarksheet', e)}
                className="file-input"
              />
            </label>
            {formData.documents?.entranceMarksheet && (
              <div className="uploaded-file">
                <span className="file-name">{formData.documents.entranceMarksheet.name}</span>
                <button 
                  type="button" 
                  className="remove-file"
                  onClick={() => removeDocument('entranceMarksheet')}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <h3>Parent / Guardian's Commitment</h3>
      <div className="declaration-box">
        <p>
          I assume full responsibility for the above mentioned student and make him/her abide by all the rules and regulations of the College during his/her stay at the Prime. I have gone through the prospectus/student handbook in detail and have no objection to the rules and regulations of the College. I also agree to abide by the payment schedules.
        </p>
      </div>

      <div className="parent-grid">
        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.name">Full Name (IN BLOCK LETTERS):</label>
          <input
            type={getFieldInputType('parentCommitment.name')}
            id="parentCommitment.name"
            name="parentCommitment.name"
            value={formData.parentCommitment.name}
            onChange={(e) => handleCustomChange('parentCommitment.name', e.target.value)}
            onKeyDown={(e) => handleKeyDown('parentCommitment.name', e)}
            onPaste={(e) => handlePaste('parentCommitment.name', e)}
            placeholder={getFieldPlaceholder('parentCommitment.name')}
            className={errors['parentCommitment.name'] ? 'error' : ''}
            required
          />
          {errors['parentCommitment.name'] && <span className="error-message">{errors['parentCommitment.name']}</span>}
        </div>


        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.relationship">Relationship to student:</label>
          <input
            type="text"
            id="parentCommitment.relationship"
            name="parentCommitment.relationship"
            value={formData.parentCommitment.relationship}
            onChange={handleChange}
            required
          />
        </div>

        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.address">Parent's Address:</label>
          <textarea
            id="parentCommitment.address"
            name="parentCommitment.address"
            value={formData.parentCommitment.address}
            onChange={handleChange}
            rows="3"
            required
          />
        </div>

        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.telephone">Telephone No.:</label>
          <input
            type={getFieldInputType('parentCommitment.telephone')}
            id="parentCommitment.telephone"
            name="parentCommitment.telephone"
            value={formData.parentCommitment.telephone}
            onChange={(e) => handleCustomChange('parentCommitment.telephone', e.target.value)}
            onKeyDown={(e) => handleKeyDown('parentCommitment.telephone', e)}
            onPaste={(e) => handlePaste('parentCommitment.telephone', e)}
            placeholder={getFieldPlaceholder('parentCommitment.telephone')}
          />
        </div>

        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.cell">Cell No.:</label>
          <input
            type={getFieldInputType('parentCommitment.cell')}
            id="parentCommitment.cell"
            name="parentCommitment.cell"
            value={formData.parentCommitment.cell}
            onChange={(e) => handleCustomChange('parentCommitment.cell', e.target.value)}
            onKeyDown={(e) => handleKeyDown('parentCommitment.cell', e)}
            onPaste={(e) => handlePaste('parentCommitment.cell', e)}
            placeholder={getFieldPlaceholder('parentCommitment.cell')}
            maxLength={10}
            className={errors['parentCommitment.cell'] ? 'error' : ''}
            required
          />
          {errors['parentCommitment.cell'] && <span className="error-message">{errors['parentCommitment.cell']}</span>}
        </div>

        <div className="parent-grid-item">
          <label htmlFor="parentCommitment.email">E-mail:</label>
          <input
            type={getFieldInputType('parentCommitment.email')}
            id="parentCommitment.email"
            name="parentCommitment.email"
            value={formData.parentCommitment.email}
            onChange={(e) => handleCustomChange('parentCommitment.email', e.target.value)}
            onKeyDown={(e) => handleKeyDown('parentCommitment.email', e)}
            onPaste={(e) => handlePaste('parentCommitment.email', e)}
            placeholder={getFieldPlaceholder('parentCommitment.email')}
          />
        </div>
      </div>
    </div>
  );
};

export default StudentDeclaration;