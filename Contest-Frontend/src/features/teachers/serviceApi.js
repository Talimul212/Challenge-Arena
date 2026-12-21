import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getTeachersFailure,
  getTeachersStart,
  getTeachersSuccess,
} from "./teachersSlice";

export const getTeachers = async (dispatch) => {
  dispatch(getTeachersStart());
  try {
    const res = await publicRequest.get(`/teachers`);
    dispatch(getTeachersSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getTeachersFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
