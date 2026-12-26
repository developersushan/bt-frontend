"use server";

import { fetcher } from "@/lib/fetcher";
import {
  actionError,
  actionSuccess,
  toActionFailure,
} from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";
import { DepositPayload, depositSchema } from "@/zod/deposit.validation";

/** Deposit receiving number managed by admins (PaymentCardController::index). */
export interface PaymentCard {
  id: number;
  type: "bkash" | "nagad" | "rocket";
  title: string;
  number: string;
}

/** Transaction row created by DepositController::request. */
export interface DepositTransaction {
  id: number;
  amount: string;
  status: string;
  reference: string;
}
export interface Wallet {
  balance: number;
  locked_balance: number;
  total: number;
  currency: string;
}

export const depositAction = async (
  payload: DepositPayload,
): Promise<ActionResult<DepositTransaction>> => {
  const parsedPayload = depositSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return actionError(
      parsedPayload.error.issues[0]?.message || "Invalid Input",
    );
  }

  try {
    const result = await fetcher<{
      message?: string;
      data: DepositTransaction;
    }>("/wallet/deposit", {
      method: "POST",
      body: parsedPayload.data,
    });

    return actionSuccess(result.data, result.message || "");
  } catch (error) {
    return toActionFailure(error, "Failed to submit deposit");
  }
};

export const getPaymentAction = async (): Promise<
  ActionResult<{ status?: string; data: PaymentCard[] }>
> => {
  try {
    return actionSuccess(
      await fetcher<{ status?: string; data: PaymentCard[] }>("/payment-cards"),
    );
  } catch (error) {
    return toActionFailure(error);
  }
};

export const getWalletAction = async (): Promise<ActionResult<Wallet>> => {
  try {
    return actionSuccess(await fetcher<Wallet>("/wallet"));
  } catch (error) {
    return toActionFailure(error);
  }
};
