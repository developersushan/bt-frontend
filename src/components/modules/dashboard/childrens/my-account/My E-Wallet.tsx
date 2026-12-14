/* eslint-disable @typescript-eslint/no-explicit-any */
import { CreditCard } from "lucide-react";
const walletConfig: Record<
  string,
  { label: string; bgClass: string; textClass: string; borderClass: string }
> = {
  bkash: {
    label: "bKash",
    bgClass: "bg-pink-50/60 hover:bg-pink-100/40 border-pink-200",
    textClass: "text-pink-600",
    borderClass: "border-pink-200",
  },
  nagad: {
    label: "Nagad",
    bgClass: "bg-orange-50/60 hover:bg-orange-100/40 border-orange-200",
    textClass: "text-orange-600",
    borderClass: "border-orange-200",
  },
  rocket: {
    label: "Rocket",
    bgClass: "bg-purple-50/60 hover:bg-purple-100/40 border-purple-200",
    textClass: "text-purple-600",
    borderClass: "border-purple-200",
  },
};

const MyEWallet = ({ ewalletData }: any) => {
  const ewallets = ewalletData?.data?.ewallets ?? {};

  const linkedWallets = Object.values(ewallets);

  return (
    <div className="border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-6 px-6 flex flex-col justify-start">
      <div className="flex items-center gap-2 border-l-4 border-red-500 pl-2 mb-8">
        <h2 className="text-base font-semibold text-slate-700">
          Linked E-Wallet{" "}
          <span className="text-slate-500 font-normal text-sm">
            ({linkedWallets.length}/3)
          </span>
        </h2>
      </div>

      {linkedWallets.length > 0 ? (
        <div className="space-y-3">
          {linkedWallets.map((wallet: any) => {
            const config = walletConfig[wallet.ewallet_type.toLowerCase()];

            if (!config) return null;

            return (
              <div
                key={wallet.ewallet_type}
                className={`p-4 rounded-xl border ${config.bgClass} transition-all flex items-center justify-between shadow-2xs`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-lg bg-white shadow-sm border ${config.borderClass} flex items-center justify-center`}
                  >
                    <CreditCard className={`w-6 h-6 ${config.textClass}`} />
                  </div>

                  <div>
                    <h3
                      className={`font-bold text-base uppercase tracking-wide ${config.textClass}`}
                    >
                      {config.label}
                    </h3>

                    <p className="text-xs text-slate-500 font-medium">
                      ****{wallet.account_number.slice(-4)}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 text-xs font-semibold bg-white border ${config.borderClass} text-emerald-600 rounded-full shadow-2xs`}
                >
                  Active
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center my-auto py-12 space-y-3">
          <div className="p-4 bg-slate-50 rounded-full border border-slate-100">
            <CreditCard className="w-16 h-16 text-slate-300 stroke-1" />
          </div>

          <p className="text-xs font-normal text-slate-400">
            No E-Wallet linked yet
          </p>
        </div>
      )}
    </div>
  );
};

export default MyEWallet;
