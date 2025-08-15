// components/AdmissionForm/index.jsx
import React, { useState } from 'react';
import StudentProfile from './StudentProfile.jsx';
import ParentsProfile from './ParentsProfile.jsx';
import EducationalInfo from './StuEdu.jsx';
import PersonalStatements from './studPer.jsx';
import StudentDeclaration from './studDec.jsx';
import './FS.css';

import {
  handleInputChange as inputChangeHandler,
  handleKeyDown as keyDownHandler,
  handlePaste as pasteHandler,
  getFieldInputType,
  getFieldPlaceholder
} from '../../utils/inputFilters';

import { validateField, validateForm } from '../../utils/validation';

const INITIAL_FORM_STATE = {
  photo: null,
  photoPreview: null,
  program: '',
  programDetail: '',
  studentName: '',
  nationality: '', // Added nationality to initial state
  dateOfBirthAD: { day: '', month: '', year: '' },
  dateOfBirthBS: { day: '', month: '', year: '' },
  placeOfBirth: { province: '', district: '', villageCity: '' },
  gender: '',
  presentAddress: '',
  telephone: '',
  cell: '',
  email: '',
  father: {
    name: '', nationality: '', educationStatus: '', employer: '', occupation: '', businessAddress: '', telephone: '', cell: '', email: ''
  },
  mother: {
    name: '', nationality: '', educationStatus: '', employer: '', occupation: '', businessAddress: '', telephone: '', cell: '', email: ''
  },
  // localGuardian: {
  //   name: '', relationship: '', phone: '', address: ''
  // },
  educationHistory: [
    { level: 'SEE or Equivalent', stream: '', board: '', institution: '', grade: '', cgpa: '', year: '' },
    { level: '+2 Level or Equivalent', stream: '', board: '', institution: '', grade: '', cgpa: '', year: '' },
    { level: 'Bachelor Level', stream: '', board: '', institution: '', grade: '', cgpa: '', year: '' }
  ],
  howFoundOut: '',
  referredBy: '',
  whyChoosePrime: '',
  aboutYourself: '',
  careerObjectives: '',
  learningDifficulties: '',
  declarationDate: '',
  parentCommitment: {
    name: '', relationship: '', address: '', telephone: '', cell: '', email: ''
  },
  documents: {
    migrationCertificate: null,
    characterCertificate: null,
    plus2Marksheet: null,
    seeMarksheet: null,
    bachelorsDegree: null,
    entranceMarksheet: null
  }
};

const AdmissionForm = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const inputValue = type === 'checkbox' ? checked : value;

    if (name.includes('.')) {
      const [parent, ...children] = name.split('.');
      const child = children.join('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: inputValue
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: inputValue
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCustomChange = (fieldName, value) => {
    inputChangeHandler(fieldName, value, setFormData, setErrors, formData);
    const error = validateField(fieldName, value, formData);
    setErrors(prev => ({ ...prev, [fieldName]: error }));
  };

  // Fixed handleDateChange function
  const handleDateChange = (type, field, value) => {
    const dateKey = `dateOfBirth${type}`;
    
    // Update the form data directly
    setFormData(prev => ({
      ...prev,
      [dateKey]: {
        ...prev[dateKey],
        [field]: value
      }
    }));

    // Handle input filtering if needed
    const fieldName = `${dateKey}.${field}`;
    try {
      inputChangeHandler(fieldName, value, setFormData, setErrors, formData);
    } catch (error) {
      // If inputChangeHandler fails, continue with direct update
      console.log('Input handler not available for date field');
    }

    // Validate the field
    try {
      const error = validateField(fieldName, value, formData);
      setErrors(prev => ({ ...prev, [fieldName]: error }));
    } catch (error) {
      // If validation fails, clear any existing errors
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const handleImageUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        photo: file,
        photoPreview: e.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    if (formData.photoPreview && formData.photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(formData.photoPreview);
    }
    setFormData(prev => ({
      ...prev,
      photo: null,
      photoPreview: null
    }));
  };

  const handleEducationChange = (index, field, value) => {
    const newEdu = [...formData.educationHistory];
    newEdu[index][field] = value;
    setFormData(prev => ({
      ...prev,
      educationHistory: newEdu
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Log form data to debug
    console.log('Form data before validation:', formData);
    
    const { isValid, errors: formErrors } = validateForm(formData);
    if (!isValid) {
      setErrors(formErrors);
      console.log('Validation errors:', formErrors);
      return;
    }
    setIsSubmitting(true);

    const formDataToSend = new FormData();

    // Handle form data serialization
    Object.keys(formData).forEach(key => {
      if (key === 'photoPreview') return;
      if (key === 'documents') return;
      
      if (typeof formData[key] === 'object' && formData[key] !== null) {
        if (Array.isArray(formData[key])) {
          formData[key].forEach((item, index) => {
            Object.keys(item).forEach(subKey => {
              formDataToSend.append(`${key}[${index}].${subKey}`, item[subKey] || '');
            });
          });
        } else {
          Object.keys(formData[key]).forEach(subKey => {
            formDataToSend.append(`${key}.${subKey}`, formData[key][subKey] || '');
          });
        }
      } else {
        formDataToSend.append(key, formData[key] || '');
      }
    });

    // Handle photo upload
    if (formData.photo) {
      formDataToSend.append('photo', formData.photo);
    }

    // Handle document uploads
    Object.keys(formData.documents || {}).forEach(doc => {
      if (formData.documents[doc]) {
        formDataToSend.append(`documents.${doc}`, formData.documents[doc]);
      }
    });

    // Debug: Log what's being sent
    console.log('FormData being sent:');
    for (let [key, value] of formDataToSend.entries()) {
      console.log(key, value);
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/student-admission/', {
        method: 'POST',
        body: formDataToSend,
      });

      if (res.ok) {
        alert('Application submitted successfully!');
        setFormData(INITIAL_FORM_STATE);
        setStep(1);
      } else {
        const errorData = await res.text();
        console.error('Submission error:', errorData);
        throw new Error('Submission failed');
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('There was an error submitting the form.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    const commonProps = {
      formData,
      handleChange,
      handleCustomChange,
      handleKeyDown: keyDownHandler,
      handlePaste: pasteHandler,
      getFieldInputType,
      getFieldPlaceholder,
      errors
    };
    
    switch (step) {
      case 1:
        return (
          <StudentProfile 
            {...commonProps} 
            handleDateChange={handleDateChange} 
            handleImageUpload={handleImageUpload} 
            handleImageRemove={handleImageRemove} 
          />
        );
      case 2:
        return <ParentsProfile {...commonProps} />;
      case 3:
        return <EducationalInfo {...commonProps} handleEducationChange={handleEducationChange} />;
      case 4:
        return <PersonalStatements formData={formData} handleChange={handleChange} errors={errors} />;
      case 5:
        return <StudentDeclaration {...commonProps} setFormData={setFormData} setErrors={setErrors} />;
      default:
        return null;
    }
  };

  return (
    <div className="admission-form-container">
      <header className="form-header">
        <h1>PRIME COLLEGE</h1>
        <p>Affiliated to Tribhuvan University</p>
      </header>
      
      <div className="form-progress">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>1. Student Profile</div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>2. Parents Profile</div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>3. Education</div>
        <div className={`step ${step >= 4 ? 'active' : ''}`}>4. Statements</div>
        <div className={`step ${step >= 5 ? 'active' : ''}`}>5. Declaration</div>
      </div>
      
      <form onSubmit={handleSubmit}>
        {renderStep()}
        <div className="form-navigation">
          {step > 1 && (
            <button 
              type="button" 
              className="btn-prev" 
              onClick={() => setStep(step - 1)} 
              disabled={isSubmitting}
            >
              Previous
            </button>
          )}
          {step < 5 ? (
            <button 
              type="button" 
              className="btn-next" 
              onClick={() => setStep(step + 1)} 
              disabled={isSubmitting}
            >
              Next
            </button>
          ) : (
            <button 
              type="submit" 
              className="btn-submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AdmissionForm;