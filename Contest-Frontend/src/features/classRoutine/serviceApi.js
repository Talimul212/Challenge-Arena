import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getClassRoutineFailure,
  getClassRoutineStart,
  getClassRoutineSuccess,
} from "./classRoutineSlice";

export const getClasses = async (dispatch) => {
  dispatch(getClassRoutineStart());
  try {
    const res = await publicRequest.get(`/classes`);
    dispatch(getClassRoutineSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getClassRoutineFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
