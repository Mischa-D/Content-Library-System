import { QueryFunction, useInfiniteQuery } from "@tanstack/react-query";
import { isOk, ServiceResponse } from "./queryGuards.ts";
import { Page } from "@/bindings.ts";
import { useMemo } from "react";

export type Paginated<T> = T & {
  limit: number | null;
  offset: number | null;
};

export type Searchable<T> = T & {
  search: string | null;
};

export const usePaginatedQuery = <T>(
  queryFn: QueryFunction<ServiceResponse<Page<T>>, string[], number>,
  queryKey: string[],
) => {
  const { data, ...rest } = useInfiniteQuery({
    queryFn,
    queryKey,
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      (isOk(lastPage) &&
        lastPage.data.has_next_page &&
        lastPage.data.offset + 1) ||
      null,
  });

  const allData = useMemo(() => {
    if (!data) return [];

    return data.pages.flatMap((resp) => {
      if (!isOk(resp)) return [];

      return resp.data.data;
    });
  }, [data]);

  return {
    data: allData,
    ...rest,
  };
};
