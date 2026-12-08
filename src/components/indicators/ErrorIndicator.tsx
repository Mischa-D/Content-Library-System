import { ServiceError } from "@/bindings.ts";

export const ErrorIndicator = ({
  error,
}: {
  error: Error | ServiceError | null;
}) => {
  if (!error) return <></>;
  return <div>Error: {error.toString()}</div>;
};
