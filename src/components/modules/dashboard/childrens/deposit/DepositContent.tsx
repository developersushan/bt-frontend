"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  History,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Wallet,
  AlertCircle,
  BanknoteArrowUp,
  CreditCard,
  Copy,
  Check,
} from "lucide-react";
import MobileHeader from "../MobileHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DepositPayload } from "@/zod/deposit.validation";
import { depositAction, getPaymentAction } from "@/services/deposit.service";
import { useMutation, useQuery } from "@tanstack/react-query";
import { unwrapActionResult } from "@/lib/action-result";
import { toast } from "sonner";

const depositMethods = [
  {
    id: "bkash_send_money",
    name: "bKash Send Money",
    type: "bKash",
    badge: "Fastest",
    channels: [
      { id: "vip_channel", name: "VIP Channel (Instant)", fee: "0%" },
      { id: "express_pay", name: "Express Pay Channel", fee: "0%" },
      { id: "standard_pay", name: "Standard Payment Channel", fee: "0%" },
      { id: "merchant_auto", name: "Merchant Auto Pay", fee: "0%" },
    ],
  },
  {
    id: "nagad_send_money",
    name: "Nagad Send Money",
    type: "Nagad",
    badge: "Popular",
    channels: [
      { id: "nagad_vip_express", name: "Nagad VIP Express", fee: "0%" },
      { id: "quick_pay_channel", name: "Quick Pay Channel", fee: "0%" },
    ],
  },
  {
    id: "nagad_vip_cashout",
    name: "Nagad VIP Cashout",
    type: "Nagad",
    badge: "VIP",
    channels: [
      { id: "direct_agent_cashout", name: "Direct Agent Cashout", fee: "0%" },
    ],
  },
  {
    id: "bkash_vip_cashout",
    name: "bKash VIP Cashout",
    type: "bKash",
    badge: "VIP",
    channels: [
      { id: "merchant_cashout_line", name: "Merchant Cashout Line", fee: "0%" },
    ],
  },
];

const presetAmounts = [100, 200, 500, 1000, 3000, 5000, 10000, 15000];

export default function DepositContent() {
  const { mutateAsync } = useMutation({
    mutationFn: (payload: DepositPayload) => depositAction(payload),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["get-payment-cards"],
    queryFn: async () => unwrapActionResult(await getPaymentAction()),
  });

  const [copied, setCopied] = useState(false);

  // States
  const [selectedMethod, setSelectedMethod] = useState(depositMethods[0].id);

  const filterDepositNumber =
    data?.data.filter((item) => item.type === selectedMethod.split("_")[0]) ??
    [];

    console.error(data)

    
    const depositNumber = filterDepositNumber[0]?.number ?? "";
  const [selectedChannel, setSelectedChannel] = useState(
    depositMethods[0].channels[0].id,
  );

  const [amount, setAmount] = useState("500");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trxId, setTrxId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Derived Data
  const activeMethod = depositMethods.find(
    (method) => method.id === selectedMethod,
  );

  const selectedChannelData = activeMethod?.channels.find(
    (channel) => channel.id === selectedChannel,
  );

  // Change Payment Method
  const handleMethodChange = (value: string) => {
    const method = depositMethods.find((item) => item.id === value);

    setSelectedMethod(value);
    setSelectedChannel(method?.channels[0]?.id ?? "");
  };

  // Open Confirmation Modal
  const handleApplyDeposit = () => {
    const depositAmount = Number(amount);

    if (
      !amount ||
      !Number.isFinite(depositAmount) ||
      depositAmount < 100 ||
      depositAmount > 15000
    ) {
      return;
    }

    if (!selectedMethod || !selectedChannel) {
      return;
    }

    setTrxId("");
    setIsModalOpen(true);
  };

  // Final Deposit Submit
  const handleDepositSubmit = async () => {
    if (!trxId.trim() || isSubmitting) return;

    const toastId = toast.loading("Processing your deposit...");

    const payload = {
      amount: Number(amount),
      payment_method: selectedMethod,
      payment_channel: selectedChannel,
      reference: trxId.trim(),
    };

    console.error(payload);
    try {
      setIsSubmitting(true);

      const result = await mutateAsync(payload);
      if (!result.ok || !result.data?.id) {
        toast.error(result?.message || "Deposit failed!", {
          id: toastId,
        });
        return;
      }

      toast.success(
        result.message || "Deposit request submitted successfully!",
        { id: toastId },
      );

      setIsModalOpen(false);
      setTrxId("");
    } catch {
      toast.error("Failed to submit deposit. Please try again.", {
        id: toastId,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!depositNumber) return;

    await navigator.clipboard.writeText(depositNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <MobileHeader
        title="Deposit"
        isContent={true}
        rightContent={<BanknoteArrowUp />}
      />

      <div className="w-full p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
                <Sparkles className="w-4 h-4" />
              </span>

              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Deposit Funds
              </h2>
            </div>

            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Select your preferred payment gateway & channel
            </p>
          </div>

          <button
            type="button"
            className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-rose-500" />
            Deposit History
          </button>
        </div>

        {/* Deposit Tabs */}
        <Tabs
          value={selectedMethod}
          onValueChange={handleMethodChange}
          className="flex-1 min-h-0"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            {/* Payment Methods */}
            <div className="lg:col-span-3 flex flex-col mt-4">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                1. Select Payment Method
              </label>

              <TabsList className="flex flex-col h-55! w-full bg-transparent gap-2 p-0">
                {depositMethods.map((method) => (
                  <TabsTrigger
                    key={method.id}
                    value={method.id}
                    className="group relative w-full justify-between px-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/60 cursor-pointer text-left data-active:border-rose-500"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                          method.type === "bKash"
                            ? "bg-pink-50 text-pink-600 border border-pink-100"
                            : "bg-orange-50 text-orange-600 border border-orange-100"
                        }`}
                      >
                        {method.type === "bKash" ? "bK" : "NG"}
                      </div>

                      <span className="text-xs font-bold text-slate-700">
                        {method.name}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-600 group-data-[state=active]:bg-rose-500 group-data-[state=active]:text-white">
                      {method.badge}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Payment Content */}
            <div className="lg:col-span-9 h-full overflow-y-auto p-4 pb-0 border-l border-slate-100">
              {activeMethod && (
                <TabsContent
                  value={activeMethod.id}
                  className="mt-0 space-y-6 focus-visible:outline-none pb-4"
                >
                  {/* Channel Selection */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                      2. Select Payment Channel
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeMethod.channels.map((channel) => {
                        const isSelected = selectedChannel === channel.id;

                        return (
                          <button
                            type="button"
                            key={channel.id}
                            onClick={() => setSelectedChannel(channel.id)}
                            className={`relative p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-start justify-between ${
                              isSelected
                                ? "bg-rose-50/60 border-rose-500 text-slate-900 shadow-sm"
                                : "bg-white border-slate-200/80 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            <div>
                              <p className="text-xs font-bold">
                                {channel.name}
                              </p>

                              <p className="text-[10px] text-slate-400 mt-1 font-medium">
                                Fee:{" "}
                                <span className="text-emerald-600 font-bold">
                                  {channel.fee}
                                </span>
                              </p>
                            </div>

                            <CheckCircle2
                              className={`w-4 h-4 ${
                                isSelected ? "text-rose-600" : "opacity-0"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Amount Selection */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      3. Select Amount
                    </label>

                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {presetAmounts.map((amt) => {
                        const isSelected = amount === amt.toString();

                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setAmount(amt.toString())}
                            className={`py-2 px-1 text-xs font-bold rounded-xl border cursor-pointer ${
                              isSelected
                                ? "bg-rose-500 text-white border-rose-500 shadow-sm"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            ৳{amt.toLocaleString()}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Amount */}
                    <div className="relative mt-2">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                        ৳
                      </div>

                      <input
                        type="number"
                        min="100"
                        max="15000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Enter Deposit Amount"
                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:outline-none focus:border-rose-500 focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between text-xs font-medium pt-1 px-1 gap-2">
                      <div className="flex items-center gap-1.5 text-rose-600 font-semibold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Deposit Limit: ৳100 - ৳15,000</span>
                      </div>

                      <div className="text-slate-500">
                        Daily Limit Status:{" "}
                        <span className="text-rose-600 font-bold">24/24</span>
                      </div>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/60 space-y-2">
                    <div className="flex items-center gap-2 text-rose-600 text-xs font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Instruction Guide</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      ১. আপনার অ্যাপ থেকে{" "}
                      <strong className="text-slate-900">
                        {activeMethod.name}
                      </strong>{" "}
                      অপশনে যান। <br />
                      ২. প্রদত্ত মার্চেন্ট/ব্যক্তিগত নাম্বারে নির্দিষ্ট পরিমাণ
                      টাকা পাঠান। <br />
                      ৩. ট্রানজেকশন আইডি (TxnID) সংগ্রহ করে আবেদন জমা দিন।
                    </p>
                  </div>

                  {/* Apply Deposit */}
                  <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                    <div className="text-xs text-slate-500 font-medium">
                      Processing:{" "}
                      <span className="text-emerald-600 font-bold">
                        Instant
                      </span>
                    </div>

                    <Button
                      type="button"
                      onClick={handleApplyDeposit}
                      disabled={
                        !amount ||
                        Number(amount) < 100 ||
                        Number(amount) > 15000 ||
                        !selectedChannelData
                      }
                      className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-md cursor-pointer"
                    >
                      <Wallet className="w-4 h-4" />
                      Apply for Deposit
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TabsContent>
              )}
            </div>
          </div>
        </Tabs>
      </div>

      {/* TrxID Confirmation Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md overflow-hidden border border-slate-700 bg-slate-950 p-0 text-white shadow-2xl">
          {/* Header */}
          <div className="border-b border-slate-800 bg-linear-to-r from-blue-950 to-slate-900 px-6 py-5">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
              <CreditCard className="h-6 w-6" />
            </div>

            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-white">
                Confirm Your Deposit
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-slate-400">
                Enter your transaction ID to complete your deposit.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-5 p-4">
            {/* Payment Summary */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Payment Method</span>
                <span className="font-medium text-white">
                  {activeMethod?.name}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Payment Channel</span>
                <span className="font-medium text-white">
                  {selectedChannelData?.name}
                </span>
              </div>

              <div className="border-t border-slate-700 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Deposit Amount</span>
                  <span className="text-xl font-bold text-emerald-400">
                    ৳{Number(amount).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>
            </div>

            {/* Static Number with Side Button */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-200">
                Number
                <span className="ml-1 text-red-400">*</span>
              </label>

              <div className="flex h-12 items-center justify-between rounded-md border border-slate-700 bg-slate-900 pl-3.5 pr-1.5">
                <span className="font-mono text-sm font-semibold tracking-wider text-white">
                  {depositNumber || (isLoading ? "Loading..." : "Unavailable")}
                </span>

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!depositNumber}
                  className="inline-flex h-9 items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 hover:text-white active:scale-95 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-blue-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* TrxID Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-200">
                Transaction ID (TrxID)
                <span className="ml-1 text-red-400">*</span>
              </label>

              <Input
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="Enter your transaction ID"
                className="h-12 border-slate-700 bg-slate-900 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
              />

              <p className="text-xs text-slate-500">
                Make sure your TrxID is correct before submitting.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="h-11 flex-1 border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={!trxId.trim() || isSubmitting}
                onClick={handleDepositSubmit}
                className="h-11 flex-1 bg-blue-600 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Confirm Deposit"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
