"use client";
import {
  User,
  Mail,
  Phone,
  MessageSquare,
  Globe,
  Save,
  ShieldCheck,
} from "lucide-react";
import AppField from "@/components/shared/form/AppField";
import { useForm } from "@tanstack/react-form";
import { FacebookIcon } from "@/icons/svg";
import AppSubmitButton from "@/components/shared/form/AppSubmitButton";
import { toast } from "sonner";
import { unwrapActionResult } from "@/lib/action-result";
import { applyServerFieldErrors } from "@/lib/form-errors";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileUpdateAction } from "@/services/auth.service";
import { updateProfile, UpdateProfilePayload } from "@/zod/auth.validation";
import { getPersonalCenterProfileAction } from "@/services/my-account.service";
import LoadingState from "@/components/shared/Loading";

export function PersonalInfoForm() {
  const queryClient = useQueryClient();
  const { data: profileData, isLoading } = useQuery({
    queryKey: ["get-personal-profile"],
    queryFn: async () =>
      unwrapActionResult(await getPersonalCenterProfileAction()),
    staleTime: 0,
  });

  const { isPending, mutateAsync } = useMutation({
    mutationKey: ["personal-info"],
    mutationFn: (payload: UpdateProfilePayload) => profileUpdateAction(payload),
  });

  const initialValues: UpdateProfilePayload = {
    withdrawer_name: profileData?.data?.withdrawer_name ?? "",
    nickname: profileData?.data?.nickname ?? "",
    facebook_id: profileData?.data?.facebook_id ?? "",
    google_id: profileData?.data?.google_id ?? "",
    whatsapp: profileData?.data?.whatsapp ?? "",
    email: profileData?.data?.email ?? "",
    phone: profileData?.data?.phone ?? "",
  };

  const form = useForm({
    defaultValues: initialValues,

    validators: {
      onChange: updateProfile,
    },

    onSubmit: async ({ value }) => {
      const payload = Object.fromEntries(
        Object.entries(value).filter(([key, val]) => {
          const existingVal =
            profileData?.data?.[key as keyof UpdateProfilePayload];

          return (
            val !== "" &&
            val !== undefined &&
            val !== null &&
            val !== existingVal
          );
        }),
      ) as UpdateProfilePayload;

      const toastId = toast.loading("Updating profile...");

      try {
        const result = await mutateAsync(payload);
        if (!result.ok) {
          applyServerFieldErrors(form, result.errors);
          toast.error(result.message || "Update failed", {
            id: toastId,
          });
          return;
        }

        toast.success(result.message || "Profile updated successfully!", {
          id: toastId,
        });
        await queryClient.invalidateQueries({
          queryKey: ["get-personal-profile"],
        });
      } catch {
        toast.error("An error occurred while updating profile", {
          id: toastId,
        });
      }
    },
  });

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="md:p-5">
      <div className="w-full max-w-xl mx-auto p-5 sm:p-7 md:h-auto h-screen bg-white md:rounded-2xl shadow-xl font-sans select-none text-slate-800 border border-slate-100">
        {/* 🔹 Header Section */}
        <div className="flex sm:flex-row flex-col items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 bg-teal-600 rounded-full" />
            <h2 className="md:text-lg text-base font-bold text-slate-800 tracking-wide">
              Personal Information
            </h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-teal-700 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100">
            <ShieldCheck size={14} className="text-teal-600" />
            <span className="font-medium">Account Protected</span>
          </div>
        </div>

        {/* 🔹 Form Section */}
        <form
          method="POST"
          action="#"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          className="space-y-4"
        >
          {/* Withdrawer Name Field */}
          <form.Field name="withdrawer_name">
            {(field) => (
              <AppField
                label="Withdrawer Name"
                field={field}
                type="text"
                placeholder="Please enter 1 - 255 characters"
                prepend={
                  <button type="button">
                    <User size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* nickname Field */}
          <form.Field name="nickname">
            {(field) => (
              <AppField
                label="Nickname"
                field={field}
                type="text"
                placeholder="Please enter 1 - 255 characters"
                prepend={
                  <button type="button">
                    <User size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* Facebook ID Field */}
          <form.Field name="facebook_id">
            {(field) => (
              <AppField
                label="Facebook ID"
                field={field}
                type="text"
                placeholder="Please enter 1 - 20 characters"
                prepend={
                  <button type="button">
                    <FacebookIcon size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* google_id Field */}
          <form.Field name="google_id">
            {(field) => (
              <AppField
                label="Google"
                field={field}
                type="text"
                placeholder="Please select Google"
                prepend={
                  <button type="button">
                    <Globe size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* whatsapp Field */}
          <form.Field name="whatsapp">
            {(field) => (
              <AppField
                label="WhatsApp"
                field={field}
                type="text"
                placeholder="Please enter 1 - 20 characters"
                prepend={
                  <button type="button">
                    <MessageSquare size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* Email Field */}
          <form.Field name="email">
            {(field) => (
              <AppField
                label="Email"
                field={field}
                type="email"
                placeholder="Please enter 1 - 255 characters"
                prepend={
                  <button type="button">
                    <Mail size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* Phone Number Field */}
          <form.Field name="phone">
            {(field) => (
              <AppField
                label="Phone Number"
                field={field}
                type="number"
                placeholder="Phone number"
                prepend={
                  <button type="button">
                    <Phone size={16} className="text-teal-600" />
                  </button>
                }
              />
            )}
          </form.Field>

          {/* Submit Button */}
          <form.Subscribe
            selector={(s) => [s.canSubmit, s.isSubmitting] as const}
          >
            {([canSubmit, isSubmitting]) => (
              <AppSubmitButton
                isPending={isSubmitting || isPending}
                pendingLabel="Updating..."
                disabled={!canSubmit}
                className="px-6 py-2.5 w-35 h-9 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Save size={15} />
                Save Changes
              </AppSubmitButton>
            )}
          </form.Subscribe>
        </form>
      </div>
    </div>
  );
}
