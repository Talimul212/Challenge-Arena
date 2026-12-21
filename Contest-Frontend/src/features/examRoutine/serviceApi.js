import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getExamRouitneFailure,
  getExamRouitneStart,
  getExamRouitneSuccess,
} from "./examRoutineSlice";

export const getExamRoutine = async (dispatch) => {
  dispatch(getExamRouitneStart());
  try {
    const res = await publicRequest.get(`/examSchedules`);
    dispatch(getExamRouitneSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getExamRouitneFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
