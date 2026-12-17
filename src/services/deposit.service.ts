/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { fetcher } from "@/lib/fetcher";
import { DepositPayload, depositSchema } from "@/zod/deposit.validation";

export const depositAction = async (payload: DepositPayload) => {
  const parsedPayload = depositSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return {
      status: "error",
      message: parsedPayload.error.issues[0]?.message || "Invalid Input",
    };
  }

  try {
    const result = await fetcher<any>("/wallet/deposit", {
      method: "POST",
      body: parsedPayload.data,
    });

    return {
      status: "success",
      message: result.message,
      data: result.data,
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to submit deposit",
    };
  }
};


export const getPaymentAction = async () => {
  return await fetcher<any>("/payment-cards");
};
