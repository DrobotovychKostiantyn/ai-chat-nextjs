import { useInfiniteQuery } from "@tanstack/react-query";
import type { Chat } from "@/types/chat";

type HistoryPage = {
  chats: Chat[];
  total: number;
  page: number;
  hasMore: boolean;
};

async function fetchHistoryPage({ pageParam }: { pageParam: number }): Promise<HistoryPage> {
  const res = await fetch(`/api/history?page=${pageParam}`);
  if (!res.ok) throw new Error("Failed to fetch history");
  return res.json();
}

export const useHistory = () => {
  const query = useInfiniteQuery({
    queryKey: ["history"],
    queryFn: fetchHistoryPage,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
  });

  const chats = query.data?.pages.flatMap((p) => p.chats) ?? [];
  const hasMore = query.data?.pages.at(-1)?.hasMore ?? false;

  return {
    chats,
    hasMore,
    loading: query.isFetchingNextPage || query.isLoading,
    loadMore: () => query.fetchNextPage(),
    refetch: () => query.refetch(),
  };
};
