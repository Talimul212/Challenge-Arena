import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import PageHero from "../../Components/Common/PageHero";
import { send } from "../../features/campus/serviceApi";

const TOPICS = [
  ["🔑", "I can't log in"],
  ["📝", "My marks look wrong"],
  ["🐞", "I found a problem in the app"],
  ["💡", "I have an idea"],
];

const ContactUs = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    message: "",
  });
  const isSending = useRef(false);
  const handleChange = ({ target: { name, value } }) =>
    setFormData((old) => ({ ...old, [name]: value }));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const sent = await send("post", "/contact", formData);
    isSending.current = false;
    if (sent) setFormData((old) => ({ ...old, message: "" }));
  };

  const addTopic = (line) =>
    setFormData((old) => ({
      ...old,
      message: old.message ? `${old.message}\n${line}` : line,
    }));

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="Contact us"
        emoji="👋"
        title="We are here to help"
        text="Write to the admin team. They answer by email, mostly within a day."
      />
      <form onSubmit={handleSubmit} className="ui-card flex flex-col gap-3">
        <div>
          <label className="ui-label" htmlFor="name">
            Name
          </label>
          <input
            className="ui-input"
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="ui-label" htmlFor="email">
            Email
          </label>
          <input
            className="ui-input"
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="ui-label" htmlFor="message">
            Message
          </label>
          <div
            className="flex flex-wrap gap-1.5 mb-2"
            role="group"
            aria-label="Quick topics"
          >
            {TOPICS.map(([emoji, line]) => (
              <button
                key={line}
                type="button"
                onClick={() => addTopic(line)}
                className="min-h-[34px] px-3 rounded-full bg-[#F0F2F1] text-[13px] font-medium text-[#2B3A33] active:scale-[0.97] duration-150"
              >
                {emoji} {line}
              </button>
            ))}
          </div>
          <textarea
            className="ui-input !h-auto min-h-[130px] py-3"
            id="message"
            name="message"
            rows="5"
            maxLength={2000}
            required
            value={formData.message}
            onChange={handleChange}
          />
        </div>
        <button type="submit" className="ui-btn w-full mt-1">
          Send message
        </button>
      </form>
    </div>
  );
};

export default ContactUs;
