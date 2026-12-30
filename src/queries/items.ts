import { commands, ItemFilterDto } from "@/bindings.ts";
import { useMutation } from "@tanstack/react-query";
import { usePaginatedQuery } from "./pagination.ts";

export const useGetItemsQueryInfinite = (filter: ItemFilterDto) =>
  usePaginatedQuery(
    ({ pageParam }) => commands.getItems({ ...filter, offset: pageParam, limit: 20 }),
    ["items", filter],
  );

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
