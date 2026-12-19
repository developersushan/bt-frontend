import { useQuery } from "@tanstack/react-query";
import { getAllGames } from "@/services/games.service";
import { unwrapActionResult } from "@/lib/action-result";

export const useGames = () => {
  const { isLoading, data: response } = useQuery({
    queryKey: ["games"],
    queryFn: async () => unwrapActionResult(await getAllGames()),
  });

  const gamesByGroup = response ?? {};

  return {
    isLoading,
    gamesByGroup,
    formatCategoryTitle,
  };
};

export const formatCategoryTitle = (key: string) =>
  key
    .replace(/[_-]/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
