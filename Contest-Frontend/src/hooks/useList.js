import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadList } from "../features/campus/serviceApi";

// Loads a shared list when the page opens. Old data shows until the new comes.
export const useList = (key, path) => {
  const dispatch = useDispatch();
  const list = useSelector((state) => state?.campus?.lists?.[key]);
  useEffect(() => {
    loadList(dispatch, key, path);
  }, [dispatch, key, path]);
  return { items: list?.data, isLoading: !list?.data && !list?.error };
};
