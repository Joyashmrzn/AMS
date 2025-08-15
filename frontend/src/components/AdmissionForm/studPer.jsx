// components/AdmissionForm/studPer.jsx
import React from 'react';
import './FS.css'; 

const PersonalStatements = ({ formData, handleChange, errors }) => {
  return (
    <div className="form-section">
      <h2>Personal Statements</h2>

      <div className="statements-grid">
        {/* Row 1 */}
        <div className="statement-group">
          <label htmlFor="howFoundOut" className="required">
            How did you find out about Prime College and its Educational Programs?
          </label>
          <textarea
            id="howFoundOut"
            name="howFoundOut"
            value={formData.howFoundOut}
            onChange={handleChange}
            className={errors.howFoundOut ? 'error' : ''}
          />
          {errors.howFoundOut && <span className="error-message">{errors.howFoundOut}</span>}
        </div>

        <div className="statement-group">
          <label htmlFor="referredBy">
            Referred By:
          </label>
          <input
            type="text"
            id="referredBy"
            name="referredBy"
            value={formData.referredBy}
            onChange={handleChange}
          />
          <div className="optional-note">(Optional)</div>
        </div>

        <div className="statement-group">
          <label htmlFor="whyChoosePrime" className="required">
            Why did you choose Prime and this course?
          </label>
          <textarea
            id="whyChoosePrime"
            name="whyChoosePrime"
            value={formData.whyChoosePrime}
            onChange={handleChange}
            required
            className={errors.whyChoosePrime ? 'error' : ''}
          />
          {errors.whyChoosePrime && <span className="error-message">{errors.whyChoosePrime}</span>}
        </div>

        {/* Row 2 */}
        <div className="statement-group">
          <label htmlFor="aboutYourself" className="required">
            About yourself, achievements and interests:
          </label>
          <textarea
            id="aboutYourself"
            name="aboutYourself"
            value={formData.aboutYourself}
            onChange={handleChange}
            required
            className={errors.aboutYourself ? 'error' : ''}
          />
          {errors.aboutYourself && <span className="error-message">{errors.aboutYourself}</span>}
        </div>

        <div className="statement-group">
          <label htmlFor="careerObjectives">
            Your career objectives:
          </label>
          <textarea
            id="careerObjectives"
            name="careerObjectives"
            value={formData.careerObjectives}
            onChange={handleChange}
          />
          <div className="optional-note">(Optional)</div>
        </div>

        <div className="statement-group">
          <label htmlFor="learningDifficulties">
            Learning difficulties requiring support:
          </label>
          <textarea
            id="learningDifficulties"
            name="learningDifficulties"
            value={formData.learningDifficulties}
            onChange={handleChange}
          />
          <div className="optional-note">(Optional)</div>
        </div>
      </div>
    </div>
  );
};

export default PersonalStatements;