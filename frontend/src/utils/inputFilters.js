// utils/inputFilters.js
export const inputFilters = {
  // Only allow alphabets and spaces
  alphabetsOnly: (value) => {
    return value.replace(/[^a-zA-Z\s]/g, '');
  },

  // Only allow numbers
  numbersOnly: (value) => {
    return value.replace(/[^0-9]/g, '');
  },

  // Allow alphanumeric with common special characters
  alphanumericWithSpecial: (value) => {
    return value.replace(/[^\w\s\.,\-'":;!@#$%^&*()_+=[\]{}|\\`~<>?/]/g, '');
  },

  // Email format (basic filtering)
  email: (value) => {
    return value.replace(/[^a-zA-Z0-9@._-]/g, '');
  },

  // Phone number (only digits, max 10)
  phone: (value) => {
    const digitsOnly = value.replace(/[^0-9]/g, '');
    return digitsOnly.slice(0, 10);
  },

  // GPA (numbers with decimal, max one decimal point)
  gpa: (value) => {
    // Allow only numbers and one decimal point
    let filtered = value.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = filtered.split('.');
    if (parts.length > 2) {
      filtered = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit to 4.0 format (one digit before decimal, two after)
    if (filtered.includes('.')) {
      const [whole, decimal] = filtered.split('.');
      filtered = whole.slice(0, 1) + '.' + decimal.slice(0, 2);
    } else {
      filtered = filtered.slice(0, 1);
    }
    
    return filtered;
  },

  // Year (4 digits max)
  year: (value) => {
    const digitsOnly = value.replace(/[^0-9]/g, '');
    return digitsOnly.slice(0, 4);
  },

  // Day/Month (2 digits max)
  dayMonth: (value) => {
    const digitsOnly = value.replace(/[^0-9]/g, '');
    return digitsOnly.slice(0, 2);
  }
};

// Helper function to update nested fields in state
const updateNestedField = (setter, fieldPath, value) => {
  setter(prev => {
    const newState = { ...prev };
    const keys = fieldPath.split(/[\.\[\]]+/).filter(key => key !== '');
    
    let current = newState;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!current[key]) {
        // Determine if next key is an array index
        const nextKey = keys[i + 1];
        current[key] = /^\d+$/.test(nextKey) ? [] : {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
    return newState;
  });
};

// Main input change handler with filtering
export const handleInputChange = (fieldName, value, setFormData, setErrors, formData = {}) => {
  let filteredValue = value;

  // Apply appropriate filter based on field type
  if (fieldName.includes('dateOfBirth') || fieldName.includes('year')) {
    if (fieldName.includes('year')) {
      filteredValue = inputFilters.year(value);
    } else if (fieldName.includes('day') || fieldName.includes('month')) {
      filteredValue = inputFilters.dayMonth(value);
    }
  } else {
    switch (fieldName) {
      case 'studentName':
      case 'father.name':
      case 'mother.name':
      case 'parentCommitment.name':
      case 'parentCommitment.relation':
      case 'emergencyContact.name':
      case 'emergencyContact.relation':
        filteredValue = inputFilters.alphabetsOnly(value);
        break;

      case 'cell':
      case 'telephone':
      case 'parentCommitment.contact':
      case 'emergencyContact.phone':
      case 'father.cell':
      case 'father.telephone':
      case 'mother.cell':
      case 'mother.telephone':
      case 'localGuardian.phone':
        filteredValue = inputFilters.phone(value);
        break;

      case 'email':
      case 'father.email':
      case 'mother.email':
      case 'parentCommitment.email':
        filteredValue = inputFilters.email(value);
        break;

      case 'educationHistory[0].gpa':
      case 'educationHistory[1].gpa':
      case 'educationHistory[2].gpa':
        filteredValue = inputFilters.gpa(value);
        break;

      case 'presentAddress':
      case 'whyChoosePrime':
      case 'aboutYourself':
      case 'educationHistory[0].institution':
      case 'educationHistory[1].institution':
        filteredValue = inputFilters.alphanumericWithSpecial(value);
        break;

      default:
        // For other fields, allow all characters
        break;
    }
  }

  // Update form data with filtered value
  updateNestedField(setFormData, fieldName, filteredValue);

  return filteredValue;
};

// Key down handler to block invalid characters
export const handleKeyDown = (fieldName, e) => {
  // Always allow navigation, control and function keys
  const allowedKeys = [
    'Backspace', 'Delete', 'Tab', 
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'Home', 'End', 'Enter', 'Escape',
    'Shift', 'Control', 'Alt', 'Meta'
  ];
  
  if (allowedKeys.includes(e.key)) return;

  // Block invalid characters based on field type
  if (fieldName.includes('dateOfBirth') || fieldName.includes('year') || 
      fieldName.includes('cell') || fieldName.includes('phone') || fieldName.includes('telephone')) {
    // Allow only numbers for date and phone fields
    if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  }
  else if (fieldName.includes('educationHistory') && fieldName.includes('gpa')) {
    // Allow numbers and decimal point for GPA
    if (!/[0-9.]/.test(e.key)) {
      e.preventDefault();
    }
    // Prevent multiple decimal points
    if (e.key === '.' && e.target.value.includes('.')) {
      e.preventDefault();
    }
  }
  else if (fieldName.includes('studentName') || 
           fieldName.includes('father.name') || 
           fieldName.includes('mother.name') || 
           fieldName.includes('parentCommitment.name')) {
    // Allow only letters and spaces for name fields
    if (!/[a-zA-Z\s]/.test(e.key)) {
      e.preventDefault();
    }
  }
};

// Paste handler to filter pasted content
export const handlePaste = (fieldName, e, setFormData, setErrors, formData = {}) => {
  e.preventDefault();
  const pastedText = e.clipboardData.getData('text/plain');
  
  // Handle the pasted text as a normal input change
  handleInputChange(fieldName, pastedText, setFormData, setErrors, formData);
};

// Auto-formatting functions
export const formatters = {
  // Format phone number as user types
  phone: (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length >= 6) {
      return `${digits.slice(0,3)}-${digits.slice(3,6)}-${digits.slice(6,10)}`;
    } else if (digits.length >= 3) {
      return `${digits.slice(0,3)}-${digits.slice(3)}`;
    }
    return digits;
  },

  // Format GPA with proper decimal places
  gpa: (value) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      return Math.min(num, 4.0).toFixed(2);
    }
    return value;
  }
};

// Get field type for input attributes
export const getFieldInputType = (fieldName) => {
  if (fieldName.includes('dateOfBirth') || fieldName.includes('year')) {
    return 'tel';  // Shows numeric keyboard on mobile
  }
  
  switch (fieldName) {
    case 'email':
    case 'father.email':
    case 'mother.email':
    case 'parentCommitment.email':
      return 'email';
      
    case 'cell':
    case 'telephone':
    case 'parentCommitment.contact':
    case 'parentCommitment.cell':
    case 'emergencyContact.phone':
    case 'father.cell':
    case 'father.telephone':
    case 'mother.cell':
    case 'mother.telephone':
    case 'localGuardian.phone':
      return 'tel';
      
    case 'educationHistory[0].gpa':
    case 'educationHistory[1].gpa':
    case 'educationHistory[2].gpa':
      return 'number';
      
    default:
      return 'text';
  }
};

// Get placeholder text for fields
export const getFieldPlaceholder = (fieldName) => {
  const placeholders = {
    'studentName': 'Enter full name (letters only)',
    'father.name': "Father's full name",
    'mother.name': "Mother's full name",
    'cell': '98xxxxxxxx',
    'telephone': '01xxxxxxx',
    'email': 'example@domain.com',
    'dateOfBirthAD.day': 'DD',
    'dateOfBirthAD.month': 'MM',
    'dateOfBirthAD.year': 'YYYY',
    'dateOfBirthBS.day': 'DD',
    'dateOfBirthBS.month': 'MM',
    'dateOfBirthBS.year': 'YYYY',
    'presentAddress': 'Street, City, Country',
    'educationHistory[0].institution': 'School name',
    'educationHistory[0].year': 'YYYY',
    'educationHistory[0].gpa': '0.00',
    'educationHistory[1].institution': 'College name',
    'educationHistory[1].year': 'YYYY',
    'educationHistory[1].gpa': '0.00',
    'parentCommitment.name': "Parent/Guardian's name",
    'parentCommitment.contact': '98xxxxxxxx',
    'localGuardian.name': "Guardian's name",
    'localGuardian.phone': '98xxxxxxxx'
  };
  
  // Find matching pattern
  for (const pattern in placeholders) {
    if (fieldName.includes(pattern)) {
      return placeholders[pattern];
    }
  }
  
  return 'Enter value';
};