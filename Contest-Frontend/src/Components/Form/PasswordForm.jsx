import { useRef } from "react";
import { toast } from "react-toastify";
import { FieldName, FormField, Input, Title } from "../GobalStyle/AdsFormStyle";
import { send } from "../../features/campus/serviceApi";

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
    <form onSubmit={handleSubmit} className="pb-24">
      <Title>Change password</Title>
      {fields.map(([name, label, autoComplete]) => (
        <FormField key={name}>
          <FieldName>{label}</FieldName>
          <Input
            type="password"
            name={name}
            autoComplete={autoComplete}
            minLength={name === "current" ? undefined : 6}
            maxLength={72}
            required
          />
        </FormField>
      ))}
      <button
        type="submit"
        className="font-semibold text-white px-5 rounded mt-5 bg-[#00bf63]"
      >
        Change
      </button>
    </form>
  );
};

export default PasswordForm;
