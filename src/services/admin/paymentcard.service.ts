"use server";
import { fetcher } from "@/lib/fetcher";
export interface PaymentCardPayload {
  type?: "bkash" | "nagad" | "rocket";
  title: string;
  number: string;
}
export const createPaymentCard = async (payload: PaymentCardPayload) => {
  const res = await fetcher(`/admin/payment-cards`, {
    method: "POST",
    body: payload,
  });
  return res;
};

export const allPaymentCards = async () => {
  const res = await fetcher(`/payment-cards`);
  return res;
};

export const updatePaymentCard = async (
  id: number,
  payload: PaymentCardPayload,
) => {
  const res = await fetcher(`/admin/payment-cards/${id}`, {
    method: "PUT",
    body: payload,
  });
  return res;
};

export const deletePaymentCard = async (id: number) => {
  const res = await fetcher(`/admin/payment-cards/${id}`, {
    method: "DELETE",
  });
  return res;
};
