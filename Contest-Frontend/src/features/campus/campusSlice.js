import { createSlice } from "@reduxjs/toolkit";

// Lists that students share: tuitions, ads, posts, notices, chats and so on.
// Each list has a key: state.lists.ads = { data, isLoading, error }
const campusSlice = createSlice({
  name: "campus",
  initialState: { lists: {} },
  reducers: {
    listStart: (state, { payload: { key } }) => {
      state.lists[key] = { ...state.lists[key], isLoading: true, error: null };
    },
    listSuccess: (state, { payload: { key, data } }) => {
      state.lists[key] = { data, isLoading: false, error: null };
    },
    listFailure: (state, { payload: { key, error } }) => {
      state.lists[key] = { ...state.lists[key], isLoading: false, error };
    },
    itemsAppended: (state, { payload: { key, data } }) => {
      const list = state.lists[key]?.data;
      if (!list) return;
      const known = new Set(list.map((item) => item._id));
      list.push(...data.filter((item) => !known.has(item._id)));
    },
    itemAdded: (state, { payload: { key, item } }) => {
      const list = state.lists[key]?.data;
      if (list && !list.some((other) => other._id === item._id)) {
        list.unshift(item);
      }
    },
    itemUpdated: (state, { payload: { key, item } }) => {
      const list = state.lists[key];
      if (!list?.data) return;
      list.data = list.data.map((other) =>
        other._id === item._id ? item : other
      );
    },
    itemRemoved: (state, { payload: { key, id } }) => {
      const list = state.lists[key];
      if (!list?.data) return;
      list.data = list.data.filter((item) => item._id !== id);
    },
  },
});

export const {
  listStart,
  listSuccess,
  listFailure,
  itemsAppended,
  itemAdded,
  itemUpdated,
  itemRemoved,
} = campusSlice.actions;
export default campusSlice.reducer;
