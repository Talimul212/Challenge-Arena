import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  itemAdded,
  itemRemoved,
  itemUpdated,
  itemsAppended,
  listFailure,
  listStart,
  listSuccess,
} from "./campusSlice";

// quiet: a refresh in the background, which shows no error.
export const loadList = async (
  dispatch,
  key,
  path = `/${key}`,
  { quiet = false } = {},
) => {
  dispatch(listStart({ key }));
  try {
    const res = await publicRequest.get(path);
    dispatch(listSuccess({ key, data: res.data.data }));
  } catch (err) {
    const error = getErrorMessage(err);
    dispatch(listFailure({ key, error }));
    if (!quiet) toast.error(error, { toastId: "load-error" });
  }
};

// Adds older items at the end. Returns how many came.
export const loadMore = async (dispatch, key, path) => {
  const data = await send("get", path);
  if (data) dispatch(itemsAppended({ key, data }));
  return data?.length || 0;
};

// Sends one request and shows the answer as a toast.
// Returns the saved data, true when there is none, or null when it failed.
export const send = async (method, path, payload) => {
  try {
    const res = await publicRequest[method](path, payload);
    if (res.data.message) toast.success(res.data.message);
    return res.data.data ?? true;
  } catch (err) {
    toast.error(getErrorMessage(err));
    return null;
  }
};

export const addItem = async (dispatch, key, payload, path = `/${key}`) => {
  const item = await send("post", path, payload);
  if (item) dispatch(itemAdded({ key, item }));
  return item;
};

export const updateItem = async (dispatch, key, method, path, payload) => {
  const item = await send(method, path, payload);
  if (item) dispatch(itemUpdated({ key, item }));
  return item;
};

export const removeItem = async (dispatch, key, id, path = `/${key}`) => {
  if (!window.confirm("Do you want to delete this?")) return null;
  const item = await send("delete", `${path}/${id}`);
  if (item) dispatch(itemRemoved({ key, id }));
  return item;
};
