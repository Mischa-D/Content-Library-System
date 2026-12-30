import { ServiceError } from "@/bindings.ts";
import { UseQueryResult } from "@tanstack/react-query";

export type ServiceResponse<T> = OkResponse<T> | ErrorResponse;

export type QueryError = ServiceError | Error;

interface OkResponse<T> {
  status: "ok";
  data: T;
}

interface ErrorResponse {
  status: "error";
  error: ServiceError;
}

export const isOk = <Data>(
  data: OkResponse<Data> | ErrorResponse | undefined,
): data is OkResponse<Data> => {
  return data?.status === "ok";
};

export const queryError = <Data>({
  status,
  data,
  error,
}: Pick<
  UseQueryResult<OkResponse<Data> | ErrorResponse>,
  "data" | "error" | "status"
>): QueryError | null => {
  if (status === "error") return error;

  if (status === "success" && data && !isOk(data)) return data.error;

  return null;
};
