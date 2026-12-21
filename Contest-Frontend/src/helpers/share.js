import { toast } from "react-toastify";

// Opens the share menu of the phone. Copies the text when there is no menu.
export const share = async (text) => {
  try {
    if (navigator.share) return await navigator.share({ text });
    await navigator.clipboard.writeText(text);
    toast.success("Copied. You can paste it anywhere.");
  } catch (err) {
    if (err.name !== "AbortError") toast.error("Could not share this");
  }
};
