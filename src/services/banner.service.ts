"use server"
import { fetcher } from "@/lib/fetcher";
import { actionSuccess, toActionFailure } from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";

export type UserBanner = {
  id: number | string;
  image_url?: string;
  image_path?: string;
  alt_text?: string;
};

type UserBannersResponse = {
  status?: string;
  data?: UserBanner[];
};

export const getUserBanners = async (): Promise<
  ActionResult<UserBannersResponse>
> => {
  try {
    return actionSuccess(await fetcher<UserBannersResponse>("/banners"));
  } catch (error) {
    return toActionFailure(error);
  }
};
