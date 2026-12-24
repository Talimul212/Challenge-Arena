import Swal from "sweetalert2";
// The production build takes the version without styles, so add them here.
import "sweetalert2/dist/sweetalert2.min.css";
import { toast } from "react-toastify";
import { publicRequest } from "../requestMethod";
import { getErrorMessage } from "./errorMessage";

// Sends one change and shows the answer. Returns true when it was saved.
export const send = async (method, path, payload) => {
  try {
    const res = await publicRequest[method](path, payload);
    toast.success(res.data.message);
    return true;
  } catch (err) {
    toast.error(getErrorMessage(err));
    return false;
  }
};

// Asks first, then deletes. Returns true when it was deleted.
export const remove = async (name, path) => {
  const { isConfirmed } = await Swal.fire({
    title: "Are you sure?",
    text: `You want to delete ${name}`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Delete",
  });
  return isConfirmed && send("delete", path);
};
