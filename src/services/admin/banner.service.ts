"use server";
import { fetcher } from "@/lib/fetcher";
import { actionSuccess, toActionFailure } from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";

const run = async (
  endpoint: string,
  init?: Parameters<typeof fetcher>[1],
): Promise<ActionResult<unknown>> => {
  try {
    return actionSuccess(await fetcher<unknown>(endpoint, init));
  } catch (error) {
    return toActionFailure(error);
  }
};

export const bannerCreate = async (payload: FormData) =>
  run(`/admin/banners/save`, { method: "POST", body: payload });

export const bannerDelete = async (id: string) =>
  run(`/admin/banners/${encodeURIComponent(id)}`, { method: "DELETE" });

export const bannerUploadOne = async (payload: FormData) =>
  run(`/admin/banners/upload`, { method: "POST", body: payload });

export const getBanners = async () => run(`/admin/banners`);
