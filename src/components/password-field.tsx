// EN: Password box with a button to show what was typed.
// VI: Ô mật khẩu có nút hiện nội dung đã gõ.
"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function PasswordField({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & React.ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label className="block" htmlFor={input.name}>
        {label}
      </label>
      <div className="relative">
        <input
          className="field pr-12"
          id={input.name}
          type={shown ? "text" : "password"}
          aria-describedby={hint && input.name + "-hint"}
          required
          {...input}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-muted hover:text-ink"
          aria-label={`Hiện ${label.toLowerCase()}`}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {hint && (
        <p id={input.name + "-hint"} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
