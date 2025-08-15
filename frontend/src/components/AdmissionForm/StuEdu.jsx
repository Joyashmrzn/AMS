// components/AdmissionForm/StuEdu.jsx
import React from 'react';

const EducationalInfo = ({ 
  formData, 
  handleEducationChange,
  handleCustomChange,
  handleKeyDown,
  handlePaste,
  getFieldInputType,
  getFieldPlaceholder,
  errors 
}) => {
  const levels = ['SEE or Equivalent', '+2 Level or Equivalent', 'Bachelor Level'];
  const boards = ['NEB', 'TU', 'KU', 'PU', 'Other'];
  const streams = ['Science', 'Management', 'Humanities', 'Other'];

  return (
    <div className="form-section">
      <h2>Educational Information</h2>
      <p className="form-note">
        List all schools, colleges or universities attended. We require copies of official mark sheets of transcripts & character certificate.
      </p>

      <div className="education-table-container">
        <table className="education-table">
          <thead>
            <tr>
              <th>Level</th>
              <th>Stream</th>
              <th>Board</th>
              <th>School/College</th>
              <th>Grade</th>
              <th>CGPA</th>
              <th>Year</th>
            </tr>
          </thead>
          <tbody>
            {formData.educationHistory.map((edu, index) => (
              <tr key={index}>
                <td className="level-cell">
                  <span className="level-text">{edu.level}</span>
                </td>
                <td className="select-cell">
                  <select
                    value={edu.stream}
                    onChange={(e) => handleEducationChange(index, 'stream', e.target.value)}
                    className="table-select"
                  >
                    <option value="">Select</option>
                    {streams.map((stream) => (
                      <option key={stream} value={stream}>{stream}</option>
                    ))}
                  </select>
                </td>
                <td className="select-cell">
                  <select
                    value={edu.board}
                    onChange={(e) => handleEducationChange(index, 'board', e.target.value)}
                    className="table-select"
                  >
                    <option value="">Select</option>
                    {boards.map((board) => (
                      <option key={board} value={board}>{board}</option>
                    ))}
                  </select>
                </td>
                <td className="input-cell">
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                    required={index < 2}
                    className={`table-input ${errors[`educationHistory[${index}].institution`] ? 'error' : ''}`}
                    placeholder="Enter institution name"
                  />
                  {errors[`educationHistory[${index}].institution`] && (
                    <span className="error-message">{errors[`educationHistory[${index}].institution`]}</span>
                  )}
                </td>
                <td className="input-cell">
                  <input
                    type="text"
                    value={edu.grade}
                    onChange={(e) => handleEducationChange(index, 'grade', e.target.value)}
                    className="table-input"
                    placeholder="Enter grade"
                  />
                </td>
                <td className="input-cell">
                  <input
                    type={getFieldInputType(`educationHistory[${index}].cgpa`)}
                    value={edu.cgpa}
                    onChange={(e) => handleCustomChange(`educationHistory[${index}].cgpa`, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(`educationHistory[${index}].cgpa`, e)}
                    onPaste={(e) => handlePaste(`educationHistory[${index}].cgpa`, e)}
                    placeholder={getFieldPlaceholder(`educationHistory[${index}].cgpa`) || "Enter CGPA"}
                    className="table-input"
                  />
                </td>
                <td className="input-cell">
                  <input
                    type={getFieldInputType(`educationHistory[${index}].year`)}
                    value={edu.year}
                    onChange={(e) => handleCustomChange(`educationHistory[${index}].year`, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(`educationHistory[${index}].year`, e)}
                    onPaste={(e) => handlePaste(`educationHistory[${index}].year`, e)}
                    placeholder={getFieldPlaceholder(`educationHistory[${index}].year`) || "YYYY"}
                    maxLength={4}
                    required={index < 2}
                    className={`table-input ${errors[`educationHistory[${index}].year`] ? 'error' : ''}`}
                  />
                  {errors[`educationHistory[${index}].year`] && (
                    <span className="error-message">{errors[`educationHistory[${index}].year`]}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="form-note">
        <p>
          If the results are not available yet, mark Provisional Admission (P/A) on the top and provide the marks secured in the Sent-Up Test. Students should bring original transcript & certificates at the time of admission.
        </p>
      </div>
    </div>
  );
};

export default EducationalInfo;