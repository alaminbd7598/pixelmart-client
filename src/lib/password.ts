/** Shared by the register form and the server, so both enforce the same rules. */
export const passwordRules = [
  { label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
];

export function passwordProblem(value: string) {
  const failed = passwordRules.filter((rule) => !rule.test(value));
  if (!failed.length) return null;
  return `Password needs: ${failed.map((rule) => rule.label.toLowerCase()).join(", ")}`;
}
