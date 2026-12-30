import {
  QueryFunction,
  QueryKey,
  useInfiniteQuery,
  UseInfiniteQueryResult,
} from "@tanstack/react-query";
import { isOk, QueryError, ServiceResponse } from "./queryGuards.ts";
import { Page } from "@/bindings.ts";

export type Paginated<T> = T & {
  limit: number | null;
  offset: number | null;
};

export type Searchable<T> = T & {
  search: string | null;
};

export const usePaginatedQuery = <T, Q extends QueryKey>(
  queryFn: QueryFunction<ServiceResponse<Page<T>>, Q, number>,
  queryKey: Q,
): UseInfiniteQueryResult<T[], QueryError> => {
  const wrappedQueryFn: QueryFunction<Page<T>, Q, number> = async (context) => {
    const response = await queryFn(context);

    console.log("executed once")

    if (!isOk(response)) {
      throw response.error;
    }

    return response.data;
  };

  return useInfiniteQuery<Page<T>, QueryError, T[], Q, number>({
    queryFn: wrappedQueryFn,
    queryKey,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      (lastPage.has_next_page && lastPage.offset + 1) || null,
    select: (result) => result.pages.flatMap((page) => page.data),
  });
};
