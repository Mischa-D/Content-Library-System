// export const NonEmptySelect = (fieldLabel: string) => (v?: string) => {
//   return nonEmptyString(v, `You must select a value for field ${fieldLabel}`);
// };

// const nonEmptyString = (
//   v: string | undefined,
//   errorText: string,
// ): string | undefined => {
//   if (v && v.length) return;
//   return errorText;
// };

export const UrlString = (fieldLabel: string) => (v?: string) => {
  if (!v) return; // existance is not enforced, use nonEmptyValidator.ts

  let url: URL | undefined;
  if (URL.canParse(v)) {
    url = new URL(v);
  }

  if (url && (url.protocol === "http:" || url.protocol === "https:")) return;

  return `Field ${fieldLabel} must contain a valid URL`;
};
