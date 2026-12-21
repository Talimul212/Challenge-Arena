import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getCompleteCourseFailure,
  getCompleteCourseStart,
  getCompleteCourseSuccess,
} from "./CompletecourseSlice";

export const getCompleteCourse = async (dispatch) => {
  dispatch(getCompleteCourseStart());
  try {
    const res = await publicRequest.get(`/completeCourse`);
    dispatch(getCompleteCourseSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getCompleteCourseFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
