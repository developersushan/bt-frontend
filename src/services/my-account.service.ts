/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { fetcher } from "@/lib/fetcher";
import {
  actionError,
  actionSuccess,
  toActionFailure,
} from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";
import {
  EwalletPayload,
  ewalletSchema,
  transactionPasswordSchema,
  TransactionPayload,
} from "@/zod/my-account.validation";

type BackendMessage = { status?: string; message?: string };

const get = async (endpoint: string): Promise<ActionResult<any>> => {
  try {
    return actionSuccess(await fetcher<any>(endpoint));
  } catch (error) {
    return toActionFailure(error);
  }
};

export const getPersonalCenterDashboardAction = async () =>
  get("/user/personal-center/dashboard");

export const getPersonalCenterEwalletAction = async () =>
  get("/user/personal-center/ewallet");

export const getPersonalCenterProfileAction = async () =>
  get("/user/personal-center/get-profile");

export const eWalletAction = async (
  payload: EwalletPayload,
): Promise<ActionResult<null>> => {
  const parsedPayload = ewalletSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message || "Invalid Input",
    );
  }

  try {
    const res = await fetcher<BackendMessage>(
      "/user/personal-center/link-ewallet",
      {
        method: "POST",
        body: parsedPayload.data,
      },
    );
    return actionSuccess(null, res?.message || "E-wallet linked successfully");
  } catch (error) {
    return toActionFailure(error, "Failed to link eWallet");
  }
};

export const changeTransactionPasswordAction = async (
  payload: TransactionPayload,
): Promise<ActionResult<null>> => {
  const parsedPayload = transactionPasswordSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message || "Invalid Input",
    );
  }

  try {
    const res = await fetcher<BackendMessage>(
      "/user/personal-center/set-transaction-password",
      {
        method: "POST",
        body: parsedPayload.data,
      },
    );
    return actionSuccess(
      null,
      res?.message || "Transaction password set successfully",
    );
  } catch (error) {
    return toActionFailure(error, "Failed to update transaction password");
  }
};
