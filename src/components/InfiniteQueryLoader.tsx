import { UseInfiniteQueryResult } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { LoadingIndicator } from "./indicators/LoadingIndicator.tsx";
import { ErrorIndicator } from "./indicators/ErrorIndicator.tsx";
import { QueryError } from "@/queries/queryGuards.ts";

interface InfiniteQueryLoaderProps {
  margin?: string;
  query: UseInfiniteQueryResult<any, QueryError>;
}

export const InfiniteQueryLoader = ({
  margin = "100px",
  query: { fetchNextPage, isFetching, hasNextPage, error },
}: InfiniteQueryLoaderProps) => {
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

  return (
    <div ref={loadTrigger}>
      {isFetching && <LoadingIndicator />}
      {error && <ErrorIndicator error={error} />}
    </div>
  );
};

const onIntersect = (callback: () => void): IntersectionObserverCallback => {
  return (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) callback();
    });
};
