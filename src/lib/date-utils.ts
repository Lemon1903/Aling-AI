// Helper function to check if a value is a valid date
export function isValidDate(date: unknown): boolean {
  return date instanceof Date && !isNaN(date.getTime());
}

// Helper function to ensure dates are valid
export function ensureValidDate(date: Date | null | undefined): Date {
  if (date instanceof Date && !isNaN(date.getTime())) {
    return date;
  }
  return new Date(); // Return current date as fallback
}
