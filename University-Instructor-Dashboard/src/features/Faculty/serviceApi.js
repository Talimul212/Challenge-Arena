import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  facultyFailure,
  facultyStart,
  facultySuccess,
  getFacultyFailure,
  getFacultyStart,
  getFacultySuccess,
} from "./FacultySlice";

// The save functions return true when the data was saved.
export const addFaculty = async (dispatch, payload) => {
  dispatch(facultyStart());
  try {
    const res = await publicRequest.post("/faculty", payload);
    dispatch(facultySuccess(res.data.data));
    toast.success(`${res.data.message}`);
    return true;
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(facultyFailure(errorMessage));
    toast.error(errorMessage);
    return false;
  }
};

export const getFaculty = async (dispatch) => {
  dispatch(getFacultyStart());
  try {
    const res = await publicRequest.get(`/faculty`);
    dispatch(getFacultySuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getFacultyFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
