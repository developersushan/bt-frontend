import { z } from "zod";

export const depositSchema = z.object({
  amount: z.number().min(100).max(15000),
  payment_method: z.string().min(1, "Payment method is required"),
  payment_channel: z.string().min(1, "Payment channel is required"),
  reference: z.string().trim().min(1, "Transaction ID is required"),
});

export type DepositPayload = z.infer<typeof depositSchema>;