"use server";
import { fetcher } from "@/lib/fetcher";
import { actionSuccess, toActionFailure } from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";
import { IGame } from "@/types/game.types";

/** `GET /games/home`: games grouped by section key (GameController::home). */
export type GamesBySection = Record<string, IGame[]>;

/** `POST /games/{game}/launch` success body (GameController::launch). */
export interface GameLaunchResponse {
  launch_url: string;
  session_token: string;
  expires_at: string;
  game: { id: number; name: string };
}

export const getAllGames = async (): Promise<ActionResult<GamesBySection>> => {
  try {
    const res = await fetcher<{ data?: GamesBySection }>("/games/home");
    return actionSuccess(res?.data ?? {});
  } catch (error) {
    return toActionFailure(error);
  }
};

export const getSingleGame = async (
  gameId: number,
): Promise<ActionResult<GameLaunchResponse>> => {
  try {
    const res = await fetcher<GameLaunchResponse>(`/games/${gameId}/launch`, {
      method: "POST",
    });
    return actionSuccess(res);
  } catch (error) {
    return toActionFailure(error);
  }
};

export const getSingleCategoryGame = async (
  categoryName: string,
): Promise<ActionResult<{ data?: IGame[] }>> => {
  try {
    return actionSuccess(
      await fetcher<{ data?: IGame[] }>(
        `/games?category=${encodeURIComponent(categoryName)}`,
      ),
    );
  } catch (error) {
    return toActionFailure(error);
  }
};
