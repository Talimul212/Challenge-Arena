import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

import storage from "redux-persist/lib/storage";
import userSlice from "../features/users/userSlice";
import examRoutineSlice from "../features/examRoutine/examRoutineSlice";
import coursesSlice from "../features/course/coursesSlice";
import classRoutineSlice from "../features/classRoutine/classRoutineSlice";
import CompletecourseSlice from "../features/completeCourse/CompletecourseSlice";
import teachersSlice from "../features/teachers/teachersSlice";
import authSlice from "../features/auth/authSlice";
import facultySlice from "../features/faculty/facultySlice";
import campusSlice from "../features/campus/campusSlice";

const persistConfig = {
  key: "auth",
  version: 1,
  storage,
  whitelist: ["currentUser"],
};

// Older versions saved the whole login, including the password, under this key.
localStorage.removeItem("persist:root");

const appReducer = combineReducers({
  auth: persistReducer(persistConfig, authSlice),
  user: userSlice,
  examRoutine: examRoutineSlice,
  courseList: coursesSlice,
  classRoutine: classRoutineSlice,
  completeCourse: CompletecourseSlice,
  teachers: teachersSlice,
  faculty: facultySlice,
  campus: campusSlice,
});

// On logout, forget the data that was loaded for the previous student.
const rootReducer = (state, action) =>
  appReducer(
    action.type === "auth/logout" && state ? { auth: state.auth } : state,
    action
  );

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export let persistor = persistStore(store);
