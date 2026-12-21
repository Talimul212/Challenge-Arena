import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  getUserFailure,
  getUserStart,
  getUserSuccess,
  registrationFailure,
  registrationStart,
  registrationSuccess,
} from "./userSlice";

export const userRegistration = async (dispatch, payload) => {
  dispatch(registrationStart());
  try {
    const res = await publicRequest.post("/users/register", payload);
    dispatch(registrationSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(registrationFailure(errorMessage));
  }
};
export const getUser = async (dispatch, department, batch, semseter, id) => {
  dispatch(getUserStart());
  try {
    const res = await publicRequest.get(
      `/users/${encodeURIComponent(department)}/${encodeURIComponent(
        batch
      )}/${semseter}/${id}`
    );
    dispatch(getUserSuccess(res.data.data));
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(getUserFailure(errorMessage));
    toast.error(errorMessage, { toastId: "load-error" });
  }
};
