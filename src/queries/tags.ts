import { commands } from "@/bindings.ts";
import { useQuery } from "@tanstack/react-query";
import { Paginated, Searchable } from "./pagination.ts";

// TODO: paginated -> infinite query
export const useGetTagsQuery = (params: Searchable<Paginated<{}>>) =>
  useQuery({
    queryFn: () =>
      commands.searchTags(params.search, params.limit, params.offset),
    queryKey: ["tags"],
  });
