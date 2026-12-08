"use client";

import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export interface TabConfig {
  id: string;
  label: string;
}

const REBATE_FIELDS = [
  { label: "Settlement Date", value: "2026-12-08" },
  { label: "Slot", value: "0.00" },
  { label: "Live", value: "0.00" },
  { label: "Poker", value: "0.00" },
  { label: "Fishing", value: "0.00" },
  { label: "Sport", value: "0.00" },
  { label: "Total", value: "0.00" },
];

const AFFILIATE_TABS: TabConfig[] = [
  { id: "1", label: "My-Rebates" },
  { id: "2", label: "Rebate-History" },
];

function ManualRebate() {
  const [activeTab, setActiveTab] = useState("1");

  return (
  <div className="w-full min-h-135 bg-white shadow-sm flex flex-col justify-between font-sans text-xs text-slate-700 select-none">
  <Tabs
    value={activeTab}
    onValueChange={setActiveTab}
    className="w-full flex-1 flex flex-col justify-between gap-0"
  >
    <div>
      {/* Top Tab Bar Header */}
      <div className="pt-2 border-b border-slate-200/80 px-6 bg-slate-50/50">
        <TabsList className="bg-transparent h-auto p-0 gap-8 justify-start rounded-none overflow-x-auto no-scrollbar">
          {AFFILIATE_TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={String(tab.id)}
              className={`rounded-none border-b-2 transition-all text-xs font-semibold px-1 pb-2.5 whitespace-nowrap ${
                AFFILIATE_TABS.length <= 1
                  ? "cursor-default pointer-events-none border-b-transparent text-slate-800 font-bold"
                  : "cursor-pointer border-b-transparent text-slate-500 hover:text-slate-700 data-active:border-b-red-500 data-active:text-red-500 data-active:font-bold data-active:shadow-none! data-active:bg-transparent"
              }`}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* Tab 1: My Rebates */}
      <TabsContent value="1" className="mt-0 p-6 sm:p-8 bg-slate-50/50">
        <div className="max-w-md space-y-3">
          {REBATE_FIELDS.map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-[125px_1fr] items-center gap-3"
            >
              <label className="text-[13.5px] text-gray-600 font-normal flex items-center justify-between pr-1">
                <span>{item.label}</span>
                <span>:</span>
              </label>

              <input
                type="text"
                readOnly
                value={item.value}
                className="w-full max-w-52.5 h-9 px-3 rounded-md border border-gray-200/90 bg-[#f6f6f6] text-[13px] text-gray-400 outline-none select-none"
              />
            </div>
          ))}
        </div>
      </TabsContent>

      {/* Tab 2: Rebate History */}
      <TabsContent value="2" className="mt-0 p-6 sm:p-8 bg-slate-50/50">
        <div className="py-12 text-center text-sm text-gray-400">
          No rebate history records found.
        </div>
      </TabsContent>
    </div>

    {/* Bottom Action Bar (Anchored to bottom when on Tab 1) */}
    {String(activeTab) === "1" && (
      <div className="px-6 sm:px-8 py-4 border-t border-gray-200/80 bg-[#fafafa] flex items-center gap-3">
        <button
          type="button"
          className="min-w-26.25 h-9 px-6 rounded-full bg-white border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 shadow-[0_1px_2px_rgba(0,0,0,0.04)] cursor-pointer"
        >
          Refresh
        </button>

        <button
          type="button"
          disabled
          className="min-w-26.25 h-9 px-6 rounded-full bg-[#d4d4d4] text-sm font-medium text-white cursor-not-allowed"
        >
          Receive
        </button>
      </div>
    )}
  </Tabs>
</div>
  );
}

export default ManualRebate;
