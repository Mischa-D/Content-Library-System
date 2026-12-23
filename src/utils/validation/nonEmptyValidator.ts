export const NonEmptyInput = (fieldLabel: string) => (v?: string) => {
  return nonEmptyString(v, `Field ${fieldLabel} must not be empty`);
};

export const NonEmptySelect = (fieldLabel: string) => (v?: string) => {
  return nonEmptyString(v, `You must select a value for field ${fieldLabel}`);
};

const nonEmptyString = (
  v: string | undefined,
  errorText: string,
): string | undefined => {
  if (v && v.length) return;
  return errorText;
};
