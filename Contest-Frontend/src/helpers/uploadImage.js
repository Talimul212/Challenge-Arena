import { toast } from "react-toastify";
import { publicRequest } from "../requestMethod";
import { getErrorMessage } from "./errorMessage";
import { prepareImage } from "./prepareImage";

// Uploads one photo. Returns the saved photo, or null when it failed.
export const uploadImage = async (file) => {
  if (!file) return null;
  try {
    const formData = new FormData();
    formData.append("image", await prepareImage(file));
    const res = await publicRequest.post("/file-upload", formData, {
      timeout: 60000,
    });
    return res.data;
  } catch (err) {
    toast.error(err.isAxiosError ? getErrorMessage(err) : err.message);
    return null;
  }
};
