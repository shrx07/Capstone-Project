export class Validator {

  // Amount: must be numeric, non-empty, greater than zero
  static validateAmount(value) {
    if (value === "" || value === null || value === undefined) {
      return "Amount is required.";
    }
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) {
      return "Amount must be a positive number and cannot be zero.";
    }
    return null; // null means valid
  }

  // Date: required and must not be a future date
  static validateDate(value) {
    if (!value) return "Date is required.";
    const selected = new Date(value);
    const today    = new Date();
    today.setHours(23, 59, 59, 999);
    if (selected > today) return "Date cannot be a future date.";
    return null;
  }

  // Category: radio button must be selected
  static validateCategory(value) {
    if (!value) return "Please select a category (Income or Expense).";
    return null;
  }

  // Sub-Category: dropdown must have a selection
  static validateSubCategory(value) {
    if (!value || value === "") return "Please select a sub-category.";
    return null;
  }

  // Description: optional but max 100 characters
  static validateDescription(value) {
    if (value && value.length > 100) {
      return "Description must not exceed 100 characters.";
    }
    return null;
  }
}