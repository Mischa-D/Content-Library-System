import { commands, ItemFilterDto } from "@/bindings.ts";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useGetItemsQuery = (filter: ItemFilterDto) =>
  useQuery({
    queryKey: ["items", filter],
    queryFn: () => commands.getItems(filter),
  });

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
