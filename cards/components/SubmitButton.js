"use client";
import { useFormStatus } from "react-dom";

/** A submit button that disables itself while the form is being sent (no double taps). */
export default function SubmitButton({ children, className = "btn", pendingText = "جارٍ التنفيذ…", confirm, formAction, formNoValidate, disabled }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      formAction={formAction}
      formNoValidate={formNoValidate}
      disabled={pending || disabled}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? pendingText : children}
    </button>
  );
}
