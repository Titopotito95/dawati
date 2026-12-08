"use client";

/** A <select> that sends its form as soon as a choice is made (no «عرض» button needed). */
export default function AutoSelect({ children, ...props }) {
  return (
    <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {children}
    </select>
  );
}
