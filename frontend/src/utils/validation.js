// utils/validation.js - Enhanced Validation Functions

export const validateField = (name, value, formData = {}) => {
  // Helper functions for validation
  const isAlphabeticOnly = (str) => /^[a-zA-Z\s]+$/.test(str.trim());
  const isNumericOnly = (str) => /^\d+$/.test(str);
  const isAlphanumericWithSpecial = (str) => /^[a-zA-Z0-9\s\.,\-'":;!@#$%^&*()_+=[\]{}|\\`~<>?/]+$/.test(str.trim());
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  // Enhanced Nepali phone number validation
  const isValidNepaliPhone = (phone) => {
    // Remove any spaces or dashes
    const cleanPhone = phone.replace(/[\s-]/g, '');
    
    // Check if it's exactly 10 digits
    if (!/^\d{10}$/.test(cleanPhone)) return false;
    
    // Nepali mobile numbers start with 98 or 97
    // Landline numbers can start with 01 (Kathmandu), 061 (Pokhara), etc.
    const mobilePattern = /^(98[0-9]{8}|97[0-9]{8})$/;
    const landlinePattern = /^(01[0-9]{7}|02[0-9]{7}|04[0-9]{7}|05[0-9]{7}|06[0-9]{7}|07[0-9]{7}|08[0-9]{7}|09[0-9]{7})$/;
    
    return mobilePattern.test(cleanPhone) || landlinePattern.test(cleanPhone);
  };

  // Function to check for duplicate phone numbers across the form
  const checkDuplicatePhone = (currentPhone, currentFieldName, formData) => {
    if (!currentPhone || currentPhone.length !== 10) return null;
    
    const phoneFields = [
      { path: 'cell', label: 'Student Phone' },
      { path: 'telephone', label: 'Student Telephone' },
      { path: 'father.cell', label: "Father's Cell" },
      { path: 'father.telephone', label: "Father's Telephone" },
      { path: 'mother.cell', label: "Mother's Cell" },
      { path: 'mother.telephone', label: "Mother's Telephone" },
      { path: 'localGuardian.phone', label: "Local Guardian's Phone" },
      { path: 'parentCommitment.cell', label: "Parent Commitment Cell" },
      { path: 'parentCommitment.telephone', label: "Parent Commitment Telephone" }
    ];

    const duplicates = [];
    
    phoneFields.forEach(field => {
      if (field.path === currentFieldName) return; // Skip current field
      
      const fieldValue = getNestedValue(formData, field.path);
      if (fieldValue === currentPhone) {
        duplicates.push(field.label);
      }
    });

    return duplicates.length > 0 ? duplicates : null;
  };

  // Helper function to get nested object values
  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  };

  switch (name) {
    case 'studentName':
      if (!value.trim()) return 'Student name is required';
      if (!isAlphabeticOnly(value)) return 'Student name should only contain letters and spaces';
      if (value.trim().length < 2) return 'Student name should be at least 2 characters long';
      if (value.trim().length > 50) return 'Student name should not exceed 50 characters';
      break;

    case 'nationality':
      if (!value.trim()) return 'Nationality is required';
      if (!isAlphabeticOnly(value)) return 'Nationality should only contain letters and spaces';
      if (value.trim().length < 2) return 'Nationality should be at least 2 characters long';
      break;

    case 'dateOfBirthAD.day':
      if (!value) return 'Day is required';
      if (!isNumericOnly(value)) return 'Day should only contain numbers';
      const day = parseInt(value);
      if (day < 1 || day > 31) return 'Day should be between 1 and 31';
      break;

    case 'dateOfBirthAD.month':
      if (!value) return 'Month is required';
      if (!isNumericOnly(value)) return 'Month should only contain numbers';
      const month = parseInt(value);
      if (month < 1 || month > 12) return 'Month should be between 1 and 12';
      break;

    case 'dateOfBirthAD.year':
      if (!value) return 'Year is required';
      if (!isNumericOnly(value)) return 'Year should only contain numbers';
      const year = parseInt(value);
      const currentYear = new Date().getFullYear();
      if (year < 1900 || year > currentYear) return `Year should be between 1900 and ${currentYear}`;
      break;

    case 'gender':
      if (!value) return 'Gender is required';
      break;

    case 'presentAddress':
      if (!value.trim()) return 'Present address is required';
      if (!isAlphanumericWithSpecial(value)) return 'Present address contains invalid characters';
      if (value.trim().length < 10) return 'Present address should be at least 10 characters long';
      if (value.trim().length > 200) return 'Present address should not exceed 200 characters';
      break;

    // Enhanced phone number validation with Nepali format and duplicate checking
    case 'cell':
    case 'telephone':
      if (!value) {
        if (name === 'cell') return 'Cell number is required';
        // Telephone is optional, so no error if empty
        break;
      }
      if (!isValidNepaliPhone(value)) {
        return 'Please enter a valid Nepali phone number (10 digits, mobile: 98XXXXXXXX or 97XXXXXXXX, landline: 0XXXXXXXXX)';
      }
      // Check for duplicates
      const duplicates = checkDuplicatePhone(value, name, formData);
      if (duplicates) {
        return `This phone number is already used in: ${duplicates.join(', ')}`;
      }
      break;

    case 'email':
      if (!value) return 'Email is required';
      if (!isValidEmail(value)) return 'Please enter a valid email address';
      if (value.length > 100) return 'Email should not exceed 100 characters';
      break;

    // Parent validation with phone duplicate checking
    case 'father.name':
    case 'mother.name':
      const parentType = name.split('.')[0];
      if (!value.trim()) return `${parentType === 'father' ? 'Father' : 'Mother'}'s name is required`;
      if (!isAlphabeticOnly(value)) return `${parentType === 'father' ? 'Father' : 'Mother'}'s name should only contain letters and spaces`;
      if (value.trim().length < 2) return `${parentType === 'father' ? 'Father' : 'Mother'}'s name should be at least 2 characters long`;
      if (value.trim().length > 50) return `${parentType === 'father' ? 'Father' : 'Mother'}'s name should not exceed 50 characters`;
      break;

    case 'father.nationality':
    case 'mother.nationality':
      const parentNatType = name.split('.')[0];
      if (!value.trim()) return `${parentNatType === 'father' ? 'Father' : 'Mother'}'s nationality is required`;
      if (!isAlphabeticOnly(value)) return 'Nationality should only contain letters and spaces';
      break;

    case 'father.cell':
    case 'father.telephone':
    case 'mother.cell':
    case 'mother.telephone':
      const [parent, phoneType] = name.split('.');
      if (!value) {
        // Cell is required, telephone is optional
        if (phoneType === 'cell') {
          return `${parent === 'father' ? 'Father' : 'Mother'}'s cell number is required`;
        }
        break;
      }
      if (!isValidNepaliPhone(value)) {
        return `Please enter a valid Nepali phone number for ${parent === 'father' ? 'Father' : 'Mother'} (10 digits, mobile: 98XXXXXXXX or 97XXXXXXXX, landline: 0XXXXXXXXX)`;
      }
      // Check for duplicates
      const parentDuplicates = checkDuplicatePhone(value, name, formData);
      if (parentDuplicates) {
        return `This phone number is already used in: ${parentDuplicates.join(', ')}`;
      }
      break;

    case 'father.email':
    case 'mother.email':
      if (value && !isValidEmail(value)) {
        const emailParent = name.split('.')[0];
        return `Please enter a valid email address for ${emailParent === 'father' ? 'Father' : 'Mother'}`;
      }
      break;

    // Local Guardian validation
    case 'localGuardian.name':
      if (value && value.trim()) {
        if (!isAlphabeticOnly(value)) return 'Local Guardian name should only contain letters and spaces';
        if (value.trim().length < 2) return 'Local Guardian name should be at least 2 characters long';
      }
      break;

    case 'localGuardian.phone':
      if (value) {
        if (!isValidNepaliPhone(value)) {
          return 'Please enter a valid Nepali phone number for Local Guardian (10 digits, mobile: 98XXXXXXXX or 97XXXXXXXX, landline: 0XXXXXXXXX)';
        }
        // Check for duplicates
        const guardianDuplicates = checkDuplicatePhone(value, name, formData);
        if (guardianDuplicates) {
          return `This phone number is already used in: ${guardianDuplicates.join(', ')}`;
        }
      }
      break;

    // Education History validation
    case 'educationHistory[0].institution':
      if (!value.trim()) return 'SEE institution is required';
      if (!isAlphanumericWithSpecial(value)) return 'SEE institution contains invalid characters';
      if (value.trim().length < 3) return 'SEE institution name should be at least 3 characters long';
      if (value.trim().length > 100) return 'SEE institution name should not exceed 100 characters';
      break;

    case 'educationHistory[0].year':
      if (!value) return 'SEE year is required';
      if (!isNumericOnly(value)) return 'SEE year should only contain numbers';
      const seeYear = parseInt(value);
      const currentYearSEE = new Date().getFullYear();
      if (seeYear < 1980 || seeYear > currentYearSEE) return `SEE year should be between 1980 and ${currentYearSEE}`;
      break;

    case 'educationHistory[0].gpa':
      if (!value) return 'SEE GPA is required';
      if (!/^\d+(\.\d{1,2})?$/.test(value)) return 'SEE GPA should be a valid number (e.g., 3.5)';
      const seeGpa = parseFloat(value);
      if (seeGpa < 0 || seeGpa > 4.0) return 'SEE GPA should be between 0 and 4.0';
      break;

    case 'educationHistory[1].institution':
      if (!value.trim()) return '+2 institution is required';
      if (!isAlphanumericWithSpecial(value)) return '+2 institution contains invalid characters';
      if (value.trim().length < 3) return '+2 institution name should be at least 3 characters long';
      if (value.trim().length > 100) return '+2 institution name should not exceed 100 characters';
      break;

    case 'educationHistory[1].year':
      if (!value) return '+2 year is required';
      if (!isNumericOnly(value)) return '+2 year should only contain numbers';
      const plusTwoYear = parseInt(value);
      const currentYearPlusTwo = new Date().getFullYear();
      if (plusTwoYear < 1980 || plusTwoYear > currentYearPlusTwo) return `+2 year should be between 1980 and ${currentYearPlusTwo}`;
      break;

    case 'educationHistory[1].gpa':
      if (!value) return '+2 GPA is required';
      if (!/^\d+(\.\d{1,2})?$/.test(value)) return '+2 GPA should be a valid number (e.g., 3.5)';
      const plusTwoGpa = parseFloat(value);
      if (plusTwoGpa < 0 || plusTwoGpa > 4.0) return '+2 GPA should be between 0 and 4.0';
      break;

    // Essay questions
    case 'whyChoosePrime':
      if (!value.trim()) return 'This field is required';
      if (!isAlphanumericWithSpecial(value)) return 'This field contains invalid characters';
      if (value.trim().length < 20) return 'Please provide at least 20 characters';
      if (value.trim().length > 500) return 'Response should not exceed 500 characters';
      break;

    case 'aboutYourself':
      if (!value.trim()) return 'This field is required';
      if (!isAlphanumericWithSpecial(value)) return 'This field contains invalid characters';
      if (value.trim().length < 20) return 'Please provide at least 20 characters';
      if (value.trim().length > 500) return 'Response should not exceed 500 characters';
      break;

    // Declaration validation
    case 'declarationSigned':
      if (!value) return 'You must agree to the declaration';
      break;

    // Parent Commitment validation with phone duplicate checking
    case 'parentCommitment.name':
      if (!value.trim()) return "Parent/Guardian's name is required";
      if (!isAlphabeticOnly(value)) return "Parent/Guardian's name should only contain letters and spaces";
      if (value.trim().length < 2) return "Parent/Guardian's name should be at least 2 characters long";
      if (value.trim().length > 50) return "Parent/Guardian's name should not exceed 50 characters";
      break;

    case 'parentCommitment.relationship':
      if (!value.trim()) return 'Relationship is required';
      if (!isAlphabeticOnly(value)) return 'Relationship should only contain letters and spaces';
      break;

    case 'parentCommitment.cell':
    case 'parentCommitment.telephone':
      const [, commitmentPhoneType] = name.split('.');
      if (!value) {
        if (commitmentPhoneType === 'cell') {
          return "Parent/Guardian's cell number is required";
        }
        break;
      }
      if (!isValidNepaliPhone(value)) {
        return `Please enter a valid Nepali phone number for Parent/Guardian (10 digits, mobile: 98XXXXXXXX or 97XXXXXXXX, landline: 0XXXXXXXXX)`;
      }
      // Check for duplicates
      const commitmentDuplicates = checkDuplicatePhone(value, name, formData);
      if (commitmentDuplicates) {
        return `This phone number is already used in: ${commitmentDuplicates.join(', ')}`;
      }
      break;

    case 'parentCommitment.email':
      if (value && !isValidEmail(value)) {
        return 'Please enter a valid email address for Parent/Guardian';
      }
      break;

    // Emergency contact validation
    case 'emergencyContact.name':
      if (!value.trim()) return 'Emergency contact name is required';
      if (!isAlphabeticOnly(value)) return 'Emergency contact name should only contain letters and spaces';
      if (value.trim().length < 2) return 'Emergency contact name should be at least 2 characters long';
      break;

    case 'emergencyContact.phone':
      if (!value) return 'Emergency contact phone is required';
      if (!isValidNepaliPhone(value)) {
        return 'Please enter a valid Nepali phone number for Emergency Contact (10 digits, mobile: 98XXXXXXXX or 97XXXXXXXX, landline: 0XXXXXXXXX)';
      }
      // Check for duplicates
      const emergencyDuplicates = checkDuplicatePhone(value, name, formData);
      if (emergencyDuplicates) {
        return `This phone number is already used in: ${emergencyDuplicates.join(', ')}`;
      }
      break;

    case 'emergencyContact.relation':
      if (!value.trim()) return 'Emergency contact relation is required';
      if (!isAlphabeticOnly(value)) return 'Emergency contact relation should only contain letters and spaces';
      break;

    // Photo validation
    case 'photo':
      if (!value) return 'Photo is required';
      if (value && !['image/jpeg', 'image/jpg', 'image/png'].includes(value.type)) {
        return 'Only JPG, JPEG, and PNG files are allowed';
      }
      if (value && value.size > 5 * 1024 * 1024) {
        return 'File size must be less than 5MB';
      }
      return '';

    default:
      return '';
  }
  return '';
};

// Full form validation function
export const validateForm = (formData) => {
  const errors = {};
  
  // Validate all fields
  Object.keys(formData).forEach(key => {
    if (typeof formData[key] === 'object' && formData[key] !== null && !Array.isArray(formData[key])) {
      // Handle nested objects
      Object.keys(formData[key]).forEach(nestedKey => {
        const fieldName = `${key}.${nestedKey}`;
        const error = validateField(fieldName, formData[key][nestedKey], formData);
        if (error) {
          errors[fieldName] = error;
        }
      });
    } else if (Array.isArray(formData[key])) {
      // Handle arrays (like educationHistory)
      formData[key].forEach((item, index) => {
        Object.keys(item).forEach(itemKey => {
          const fieldName = `${key}[${index}].${itemKey}`;
          const error = validateField(fieldName, item[itemKey], formData);
          if (error) {
            errors[fieldName] = error;
          }
        });
      });
    } else {
      // Handle simple fields
      const error = validateField(key, formData[key], formData);
      if (error) {
        errors[key] = error;
      }
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Real-time validation with cross-field checks
export const validateFieldRealTime = (name, value, formData = {}) => {
  const error = validateField(name, value, formData);
  
  // Additional cross-field validation
  if (!error) {
    switch (name) {
      case 'dateOfBirthAD.year':
      case 'educationHistory[0].year':
        // Check if education year is after birth year
        if (formData.dateOfBirthAD?.year && formData.educationHistory?.[0]?.year) {
          const birthYear = parseInt(formData.dateOfBirthAD.year);
          const seeYear = parseInt(formData.educationHistory[0].year);
          if (seeYear <= birthYear + 10) {
            return 'SEE completion year should be at least 10 years after birth year';
          }
        }
        break;
      
      case 'educationHistory[1].year':
        // Check if +2 year is after SEE year
        if (formData.educationHistory?.[0]?.year && formData.educationHistory?.[1]?.year) {
          const seeYear = parseInt(formData.educationHistory[0].year);
          const plusTwoYear = parseInt(formData.educationHistory[1].year);
          if (plusTwoYear <= seeYear) {
            return '+2 completion year should be after SEE completion year';
          }
        }
        break;
    }
  }
  
  return error;
};

// Utility function to get all phone numbers from the form for duplicate checking
export const getAllPhoneNumbers = (formData) => {
  const phoneNumbers = [];
  
  const phoneFields = [
    { path: 'cell', label: 'Student Cell' },
    { path: 'telephone', label: 'Student Telephone' },
    { path: 'father.cell', label: "Father's Cell" },
    { path: 'father.telephone', label: "Father's Telephone" },
    { path: 'mother.cell', label: "Mother's Cell" },
    { path: 'mother.telephone', label: "Mother's Telephone" },
    { path: 'localGuardian.phone', label: "Local Guardian's Phone" },
    { path: 'parentCommitment.cell', label: "Parent Commitment Cell" },
    { path: 'parentCommitment.telephone', label: "Parent Commitment Telephone" }
  ];

  phoneFields.forEach(field => {
    const value = getNestedValue(formData, field.path);
    if (value) {
      phoneNumbers.push({ path: field.path, label: field.label, value });
    }
  });

  return phoneNumbers;
};

// Helper function to get nested object values
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
};