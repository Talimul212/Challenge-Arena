import { useRef } from "react";
import { toast } from "react-toastify";
import PageTitle from "../../../../Components/Common/PageTitle";
import { send } from "../../../../helpers/send";
import { useSession } from "../../../../hooks/useSession";

const Profile = () => {
  const { name, email, role, department } = useSession();
  const isSending = useRef(false); // blocks a second tap while saving

  const handlePassword = async (e) => {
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

  const info = { Name: name, Email: email, Role: role, Department: department };
  const inputs = {
    current: ["Current password", "current-password"],
    next: ["New password (6 or more letters)", "new-password"],
    again: ["New password again", "new-password"],
  };
  return (
    <div className="me-6 mb-16">
      <PageTitle title="My Profile:" />
      <div className="bg-white rounded shadow p-4 mb-2">
        {Object.entries(info)
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <p key={label} className="text-lg">
              <span className="text-[#00bf63]">{label}: </span>
              {value}
            </p>
          ))}
      </div>
      <PageTitle title="Change Password:" />
      <form
        onSubmit={handlePassword}
        className="bg-white rounded shadow p-4 max-w-md"
      >
        {Object.entries(inputs).map(([field, [label, autoComplete]]) => (
          <input
            key={field}
            className="focus:outline-none border-b-[1px] mb-4 w-full border-gray-400 focus-visible:no-underline"
            type="password"
            name={field}
            placeholder={label}
            autoComplete={autoComplete}
            minLength={field === "current" ? undefined : 6}
            maxLength={72}
            required
          />
        ))}
        <button
          type="submit"
          className="bg-[#00bf63] mt-2 text-white font-semibold px-5 py-1 rounded shadow-lg"
        >
          SAVE
        </button>
      </form>
    </div>
  );
};

export default Profile;
