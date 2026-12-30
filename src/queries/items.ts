import { commands, ItemFilterDto } from "@/bindings.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePaginatedQuery } from "./pagination.ts";
import { useCallback, useEffect } from "react";

const GET_ITEMS_QUERY_KEY = "items";

export const useGetItemsQueryInfinite = (filter: ItemFilterDto) => {
  const resetPages = useResetItemPages();

  useEffect(() => {
    return resetPages;
  }, []);

  return usePaginatedQuery(
    ({ pageParam }) =>
      commands.getItems({ ...filter, offset: pageParam, limit: 20 }),
    [GET_ITEMS_QUERY_KEY, filter],
  );
};

export const useResetItemPages = () => {
  const queryClient = useQueryClient();

  const resetPages = useCallback(() => {
    queryClient.resetQueries({ queryKey: [GET_ITEMS_QUERY_KEY] });
  }, [queryClient]);

  return resetPages;
};

// TODO: Is there a point in allowing one item in multiple collections? For now, UI only supports one per.
export const useCreateItemMutation = () =>
  useMutation({
    mutationFn: ({
      url,
      tags,
      collection,
    }: {
      url: string;
      tags: string[];
      collection: number;
    }) => commands.addItemManual(url, tags, [collection]),
  });
