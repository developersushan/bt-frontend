"use server";
import { fetcher } from "@/lib/fetcher";
import { actionSuccess, toActionFailure } from "@/lib/action-result";
import type { ActionResult } from "@/types/api.types";

export interface PaymentCardPayload {
  type?: "bkash" | "nagad" | "rocket";
  title: string;
  number: string;
}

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

export const createPaymentCard = async (payload: PaymentCardPayload) =>
  run(`/admin/payment-cards`, { method: "POST", body: payload });

export const allPaymentCards = async () => run(`/payment-cards`);

export const updatePaymentCard = async (
  id: number,
  payload: PaymentCardPayload,
) => run(`/admin/payment-cards/${id}`, { method: "PUT", body: payload });

export const deletePaymentCard = async (id: number) =>
  run(`/admin/payment-cards/${id}`, { method: "DELETE" });
