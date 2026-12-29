import { DefinedUseInfiniteQueryResult } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { LoadingIndicator } from "./indicators/LoadingIndicator.tsx";
import { ErrorIndicator } from "./indicators/ErrorIndicator.tsx";
import { queryError, ServiceResponse } from "@/queries/queryGuards.ts";

export const InfiniteQueryLoader = (
  margin: string = "100px",
  {
    fetchNextPage,
    isFetching,
    hasNextPage,
    data,
    status,
    error,
  }: DefinedUseInfiniteQueryResult<ServiceResponse<any>>,
) => {
  const loadTrigger = useRef<HTMLDivElement>(null);
  const loadMore = useCallback(() => {
    if (isFetching || !hasNextPage) return;
    fetchNextPage();
  }, [isFetching, hasNextPage, fetchNextPage]);

  useEffect(() => {
    const element = loadTrigger.current;
    if (!element) return;

    const observer = new IntersectionObserver(onIntersect(loadMore), {
      scrollMargin: margin,
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const combinedError = queryError({ data, status, error });

  return (
    <div ref={loadTrigger}>
      {isFetching && <LoadingIndicator />}
      {combinedError && <ErrorIndicator error={combinedError} />}
    </div>
  );
};

const onIntersect = (callback: () => void): IntersectionObserverCallback => {
  return (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) callback();
    });
};
