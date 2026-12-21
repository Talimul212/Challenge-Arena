/* eslint-disable react-hooks/rules-of-hooks */
import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  loginFailure,
  loginStart,
  loginSuccess,
  logout,
  registrationFailure,
  registrationStart,
  registrationSuccess,
} from "./authSlice";

export const login = async (dispatch, formData, navigateCallback) => {
  const data = {
    studentId: parseInt(formData.studentId),
    password: formData.password,
  };
  dispatch(loginStart());
  try {
    const res = await publicRequest.post("/auth/login", { data });
    localStorage.setItem("token", res.data.data?.accessToken);
    dispatch(loginSuccess(res.data.data));
    toast.success(` you successfully login `);
    navigateCallback();
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(loginFailure(errorMessage));
    toast.error(errorMessage);
  }
};

// Returns the new user, or null when registration failed.
export const register = async (dispatch, data) => {
  const userData = data;
  dispatch(registrationStart());
  try {
    const res = await publicRequest.post("/users/register", { userData });
    localStorage.setItem("token", res.data.data?.accessToken);
    dispatch(registrationSuccess(res.data.data));
    toast.success(` ${res.data.data.name}, you successfully join `);
    return res.data.data;
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(registrationFailure(errorMessage));
    toast.error(errorMessage);
    return null;
  }
};

export const updateUser = async (dispatch, id, data, navigateCallback) => {
  const userData = data;
  dispatch(loginStart());
  try {
    const res = await publicRequest.put(`/users/register/${id}`, {
      userData,
    });
    dispatch(loginSuccess(res.data.data));
    toast.success(` successfully Update `);
    navigateCallback();
  } catch (err) {
    const errorMessage = getErrorMessage(err);
    dispatch(loginFailure(errorMessage));
    toast.error(errorMessage);
  }
};

export const logOut = async (dispatch, navigateCallback) => {
  localStorage.removeItem("token");
  dispatch(logout());
  navigateCallback();
};
