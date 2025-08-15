import { useState } from 'react';
import { validateField as validate } from '../utils/validation';

const useForm = () => {
  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {
    const error = validate(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  };

  const validateStep = (step, formData) => {
    let isValid = true;
    const newErrors = {};

    switch (step) {
      case 1: // Student Profile
        if (!formData.studentName.trim()) {
          newErrors.studentName = 'Student name is required';
          isValid = false;
        }
        if (!formData.dateOfBirthAD.day || !formData.dateOfBirthAD.month || !formData.dateOfBirthAD.year) {
          newErrors.dateOfBirthAD = 'Valid date of birth is required';
          isValid = false;
        }
        if (!formData.gender) {
          newErrors.gender = 'Gender is required';
          isValid = false;
        }
        if (!formData.presentAddress.trim()) {
          newErrors.presentAddress = 'Present address is required';
          isValid = false;
        }
        if (!formData.cell) {
          newErrors.cell = 'Cell number is required';
          isValid = false;
        }
        if (!formData.email) {
          newErrors.email = 'Email is required';
          isValid = false;
        } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
          newErrors.email = 'Email is invalid';
          isValid = false;
        }
        break;
      
      case 2: // Parents Profile
        if (!formData.father.name.trim()) {
          newErrors.fatherName = "Father's name is required";
          isValid = false;
        }
        break;
      
      case 3: // Educational Info
        if (!formData.educationHistory[0].institution.trim()) {
          newErrors.education0Institution = 'SEE institution is required';
          isValid = false;
        }
        if (!formData.educationHistory[0].year) {
          newErrors.education0Year = 'SEE year is required';
          isValid = false;
        }
        if (!formData.educationHistory[1].institution.trim()) {
          newErrors.education1Institution = '+2 institution is required';
          isValid = false;
        }
        if (!formData.educationHistory[1].year) {
          newErrors.education1Year = '+2 year is required';
          isValid = false;
        }
        break;
      
      case 4: // Personal Statements
        if (!formData.whyChoosePrime.trim()) {
          newErrors.whyChoosePrime = 'This field is required';
          isValid = false;
        }
        if (!formData.aboutYourself.trim()) {
          newErrors.aboutYourself = 'This field is required';
          isValid = false;
        }
        break;
      
      case 5: // Declaration
        if (!formData.declarationSigned) {
          newErrors.declarationSigned = 'You must agree to the declaration';
          isValid = false;
        }
        if (!formData.parentCommitment.name.trim()) {
          newErrors.parentName = "Parent/Guardian's name is required";
          isValid = false;
        }
        break;
      
      default:
        break;
    }

    setErrors(newErrors);
    return isValid;
  };

  return { errors, validateField, validateStep };
};

export default useForm;