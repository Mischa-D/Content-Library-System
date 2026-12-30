import { QueryError } from "@/queries/queryGuards.ts";

export const ErrorIndicator = ({ error }: { error: QueryError | null }) => {
  if (!error) return <></>;
  return <div>Error: {JSON.stringify(error)}</div>;
};
