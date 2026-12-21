import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  courseslistingFailure,
  courseslistingStart,
  courseslistingSuccess,
  getCourseslistingFailure,
  getCourseslistingSuccess,
  getCourseslistingStart,
} from "./coursesSlice";

// The save functions return true when the data was saved.
export const addCourses = async (dispatch, payload) => {
  dispatch(courseslistingStart());
  try {
    const res = await publicRequest.post("/courses", payload);
    dispatch(courseslistingSuccess(res.data.data));
    toast.success(`${res.data.message}`);
    return true;
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(courseslistingFailure(errorMessage));
    toast.error(errorMessage);
    return false;
  }
};

export const getCourses = async (dispatch) => {
  dispatch(getCourseslistingStart());
  try {
    const res = await publicRequest.get(`/courses`);
    dispatch(getCourseslistingSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getCourseslistingFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
