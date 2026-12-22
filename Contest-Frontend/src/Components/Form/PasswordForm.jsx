import { useRef } from "react";
import { toast } from "react-toastify";
import { send } from "../../features/campus/serviceApi";
import PasswordField from "./PasswordField";

const fields = [
  ["current", "Current password", "current-password"],
  ["next", "New password", "new-password"],
  ["again", "New password again", "new-password"],
];

const PasswordForm = () => {
  const isSending = useRef(false); // blocks a second tap while saving

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const form = e.currentTarget;
    const { current, next, again } = Object.fromEntries(new FormData(form));
    if (next !== again) {
      toast.error("The two new passwords are not the same");
      return;
    }
    isSending.current = true;
    if (await send("put", "/auth/password", { current, next })) form.reset();
    isSending.current = false;
  };

  return (
    <form onSubmit={handleSubmit} className="ui-card flex flex-col gap-3.5">
      <h2 className="text-base font-bold">Change password</h2>
      {fields.map(([name, label, autoComplete]) => (
        <PasswordField
          key={name}
          id={`password-${name}`}
          label={label}
          name={name}
          autoComplete={autoComplete}
          placeholder={name === "next" ? "6 or more characters" : undefined}
          minLength={name === "current" ? undefined : 6}
          maxLength={72}
          required
        />
      ))}
      <button
        type="submit"
        className="h-12 rounded-[14px] border border-[#0F7A47] bg-white text-[#00703B] text-[15px] font-semibold"
      >
        Change password
      </button>
    </form>
  );
};

export default PasswordForm;
