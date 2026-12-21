import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getCoursesFailure,
  getCoursesStart,
  getCoursesSuccess,
} from "./coursesSlice";

export const getCourses = async (dispatch, department, batch) => {
  dispatch(getCoursesStart());
  try {
    const res = await publicRequest.get(
      `/courses/${encodeURIComponent(department)}/${encodeURIComponent(batch)}`
    );
    dispatch(getCoursesSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getCoursesFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
