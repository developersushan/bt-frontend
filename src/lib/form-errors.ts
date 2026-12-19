import type { AnyFieldApi, AnyFormApi } from "@tanstack/react-form";
import type { FieldErrors } from "@/types/api.types";

/**
 * Shows backend validation errors (Laravel `errors`) under the matching form
 * fields. Errors are stored in the `onServer` slot, which TanStack Form does
 * not clear by itself: `clearServerFieldError` removes it when the user edits
 * the field. Returns true when at least one field error was shown.
 */
export const applyServerFieldErrors = (
  form: AnyFormApi,
  errors: FieldErrors,
): boolean => {
  const fieldNames = new Set(Object.keys(form.state.values ?? {}));
  let applied = false;

  for (const [fieldName, messages] of Object.entries(errors)) {
    const message = messages[0];
    if (!fieldNames.has(fieldName) || !message) continue;

    form.setFieldMeta(fieldName, (prev) => ({
      ...prev,
      isTouched: true,
      errorMap: { ...prev.errorMap, onServer: message },
    }));
    applied = true;
  }

  return applied;
};

/**
 * Removes all backend errors from the form once the user edits any field.
 * They describe the previous submission (e.g. a wrong password is reported
 * on `phone`), and while they are set the form cannot be submitted again.
 */
export const clearServerFieldError = (field: AnyFieldApi) => {
  const form: AnyFormApi = field.form;
  const fieldMeta = form.state.fieldMeta ?? {};

  for (const [name, meta] of Object.entries(fieldMeta)) {
    if (meta?.errorMap?.onServer === undefined) continue;

    form.setFieldMeta(name, (prev) => ({
      ...prev,
      errorMap: { ...prev.errorMap, onServer: undefined },
    }));
  }
};
