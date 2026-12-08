import { commands, ItemFilterDto } from "@/bindings.ts";
import { useQuery } from "@tanstack/react-query";

export const useGetItemsQuery = (filter: ItemFilterDto) =>
  useQuery({
    queryKey: ["items", filter],
    queryFn: () => commands.getItems(filter),
  });
