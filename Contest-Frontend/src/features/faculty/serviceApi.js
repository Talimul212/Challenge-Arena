import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getFacultyStart,
  getFacultySuccess,
  getFacultyFailure,
} from "./facultySlice";

// export const updateFaculty = async (dispatch, id, formDataJson) => {
//   console.log(formDataJson);
//   dispatch(updataFacultyStart());
//   try {
//     const res = await publicRequest.put(`/faculty/${id}`, {
//       formDataJson,
//     });
//     dispatch(updataFacultySuccess(res.data.data));
//   } catch (err) {
//     const errorMessage = getErrorMessage(err);
//     dispatch(updataFacultyFailure(errorMessage));
//   }
// };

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
