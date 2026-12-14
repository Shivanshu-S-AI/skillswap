export interface RollNumberConfig {
  value: string | null;
  isConfigured: boolean;
  displayLabel: string;
}

export function getStudentRollNumber(): RollNumberConfig {
  const raw = import.meta.env.VITE_STUDENT_ROLL_NUMBER;
  const trimmed = typeof raw === "string" ? raw.trim() : "";

  if (trimmed.length > 0) {
    return {
      value: trimmed,
      isConfigured: true,
      displayLabel: trimmed,
    };
  }

  return {
    value: null,
    isConfigured: false,
    displayLabel: "VITE_STUDENT_ROLL_NUMBER",
  };
}
