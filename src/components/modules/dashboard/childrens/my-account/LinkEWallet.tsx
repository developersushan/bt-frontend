/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AppField from "@/components/shared/form/AppField";
import { useForm } from "@tanstack/react-form";
import AppSubmitButton from "@/components/shared/form/AppSubmitButton";
import { EwalletPayload, ewalletSchema } from "@/zod/my-account.validation";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  eWalletAction,
  getPersonalCenterEwalletAction,
} from "@/services/my-account.service";
import { AppSelect } from "@/components/shared/form/AppSelect.tsx";
import MyEWallet from "./My E-Wallet";
import LoadingState from "@/components/shared/Loading";

const initialize: EwalletPayload = {
  name_on_card: "",
  ewallet_type: "bkash",
  ewallet_account_number: "",
  transaction_password: "",
  transaction_password_confirmation: "",
};

export default function LinkEWallet() {
  const queryClient = useQueryClient();

  const { data: ewalletData, isLoading: ewalletLoading } = useQuery({
    queryKey: ["get-personal-center-ewallet"],
    queryFn: getPersonalCenterEwalletAction,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState(initialize.ewallet_type);

  const { isPending, mutateAsync } = useMutation({
    mutationKey: ["ewallet"],
    mutationFn: (payload: EwalletPayload) => eWalletAction(payload),
  });

  const existingData = ewalletData?.data;

  const matchedWallet = Array.isArray(existingData)
    ? existingData.find(
        (item: any) =>
          item?.ewallet_type?.toLowerCase() === selectedWallet?.toLowerCase(),
      )
    : existingData?.ewallet_type?.toLowerCase() ===
        selectedWallet?.toLowerCase()
      ? existingData
      : null;

  const isWalletAlreadyLinked = Boolean(matchedWallet);

  const form = useForm({
    defaultValues: initialize,
    validators: {
      onChange: ewalletSchema,
    },
    onSubmit: async ({ value }) => {
      if (isWalletAlreadyLinked) {
        toast.error(`${selectedWallet.toUpperCase()} is already linked!`);
        return;
      }

      const toastId = toast.loading("Updating e-wallet details...");

      try {
        const result = await mutateAsync(value);
        if (result.status !== "success") {
          toast.error(result.message || "Failed to update ewallet", {
            id: toastId,
          });
          return;
        }

        toast.success("E-wallet updated successfully!", { id: toastId });

        await queryClient.invalidateQueries({
          queryKey: ["get-personal-center-ewallet"],
        });

        form.reset();
        setSelectedWallet(initialize.ewallet_type);
      } catch (err: any) {
        console.error(err);
        const errorMessage =
          err?.response?.data?.body?.message ||
          err?.message ||
          "Something went wrong. Please try again.";

        toast.error(errorMessage, { id: toastId });
      }
    },
  });

  if (ewalletLoading) {
    return <LoadingState />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full bg-white text-slate-800">
      {/* 🔹 Left Column: Form */}
      <div className="space-y-4 pl-6 md:pr-0 pr-6 py-6">
        {/* Header Title */}
        <div className="flex items-center gap-2 border-l-4 border-emerald-500 pl-2">
          <h2 className="text-base font-semibold text-slate-700">
            Link E-wallet
          </h2>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          {/* E-wallet Dropdown */}
          <div className="grid grid-cols-3 items-center gap-2">
            <label className="text-sm text-slate-600 font-normal">
              E-wallet :
            </label>
            <div className="col-span-2">
              <form.Field name="ewallet_type">
                {(field) => (
                  <AppSelect
                    field={field}
                    options={[
                      { label: "bKash", value: "bkash" },
                      { label: "Nagad", value: "nagad" },
                      { label: "Rocket", value: "rocket" },
                    ]}
                    onValueChange={(val: any) => {
                      setSelectedWallet(val);
                      field.handleChange(val);
                    }}
                  />
                )}
              </form.Field>
            </div>
          </div>

          {/* Name on Card */}
          <div className="space-y-1">
            <div className="grid grid-cols-3 items-center gap-2">
              <label className="text-sm text-slate-600 font-normal">
                Name on Card :
              </label>
              <div className="col-span-2">
                <form.Field name="name_on_card">
                  {(field) => (
                    <AppField
                      field={field}
                      type="text"
                      disabled={isWalletAlreadyLinked}
                      placeholder={
                        matchedWallet?.name_on_card ||
                        "Please enter the full name of the payee"
                      }
                      className="space-y-0!"
                    />
                  )}
                </form.Field>
              </div>
            </div>
          </div>

          {/* E-wallet Type Card Box */}
          <div className="p-3 border border-slate-300 rounded-lg space-y-3 bg-white">
            <div className="grid grid-cols-3 items-center gap-2">
              <label className="text-xs text-slate-600 font-normal">
                E-wallet type :
              </label>
              <div className="col-span-2">
                <span className="inline-block px-8 py-1 border border-red-400 text-red-500 text-xs font-medium rounded bg-white uppercase">
                  {selectedWallet}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <label className="text-xs text-slate-600 font-normal">
                Account Number :
              </label>
              <div className="col-span-2">
                <form.Field name="ewallet_account_number">
                  {(field) => (
                    <AppField
                      field={field}
                      type="text"
                      disabled={isWalletAlreadyLinked}
                      placeholder={
                        matchedWallet?.ewallet_account_number ||
                        `Please enter ${selectedWallet} account number`
                      }
                      className="space-y-0!"
                    />
                  )}
                </form.Field>
              </div>
            </div>
          </div>

          {/* Transaction Password Section */}
          <div className="grid grid-cols-3 items-center gap-2">
            <label className="text-xs text-slate-600 font-normal leading-tight">
              Transaction Password :
            </label>
            <div className="col-span-2">
              <form.Field name="transaction_password">
                {(field) => (
                  <AppField
                    field={field}
                    type={showPassword ? "text" : "password"}
                    placeholder="Please enter transaction password"
                    className="space-y-0!"
                    disabled={isWalletAlreadyLinked}
                    appendClassName="inset-y-2"
                    append={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-500 hover:text-slate-700 focus:outline-none"
                      >
                        {showPassword ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>
                    }
                  />
                )}
              </form.Field>
            </div>
          </div>

          <div className="grid grid-cols-3 items-center gap-2">
            <label className="text-xs text-slate-600 font-normal">
              Confirm password :
            </label>
            <div className="col-span-2">
              <form.Field name="transaction_password_confirmation">
                {(field) => (
                  <AppField
                    field={field}
                    type={showConfirmPassword ? "text" : "password"}
                    disabled={isWalletAlreadyLinked}
                    placeholder="Please enter confirm password"
                    className="space-y-0!"
                    appendClassName="inset-y-2"
                    append={
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="text-slate-500 hover:text-slate-700 focus:outline-none"
                      >
                        {showConfirmPassword ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>
                    }
                  />
                )}
              </form.Field>
            </div>
          </div>

          {/* Submit Button & Warning */}
          <div className="pt-2 space-y-2">
            {isWalletAlreadyLinked && (
              <p className="text-xs text-amber-600 font-medium">
                * This {selectedWallet.toUpperCase()} wallet is already linked.
                Select another wallet type to add.
              </p>
            )}

            <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
              {([isSubmitting]) => (
                <AppSubmitButton
                  isPending={isSubmitting || isPending}
                  pendingLabel="Updating..."
                  // এখানে শুধু isWalletAlreadyLinked চেক করবে, canSubmit দিয়ে আটকে রাখবে না
                  disabled={isWalletAlreadyLinked}
                  className="px-6 py-2.5 w-26 h-9 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-full shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  Submit
                </AppSubmitButton>
              )}
            </form.Subscribe>
          </div>
        </form>
      </div>

      {/* 🔹 Right Column: Registered List / Empty State */}
      <MyEWallet ewalletData={ewalletData} />
    </div>
  );
}
