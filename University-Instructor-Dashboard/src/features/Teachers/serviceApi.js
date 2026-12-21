import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  teacherslistingStart,
  teacherslistingFailure,
  teacherslistingSuccess,
  getTeacherslistingFailure,
  getTeacherslistingSuccess,
  getTeacherslistingStart,
} from "./teachersSlice";

// The save functions return true when the data was saved.
export const addTeacherslist = async (dispatch, payload) => {
  dispatch(teacherslistingStart());
  try {
    const res = await publicRequest.post("/teachers", payload);
    dispatch(teacherslistingSuccess(res.data.data));
    toast.success(`${res.data.message}`);
    return true;
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(teacherslistingFailure(errorMessage));
    toast.error(errorMessage);
    return false;
  }
};

export const getTeacherslist = async (dispatch) => {
  dispatch(getTeacherslistingStart());
  try {
    const res = await publicRequest.get(`/teachers`);
    dispatch(getTeacherslistingSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getTeacherslistingFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
