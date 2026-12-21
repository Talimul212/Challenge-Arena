/* eslint-disable no-unused-vars */
import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import Root from "../../LayOuts/Root/Root";
import ErrorPage from "../../Pages/Error/ErrorPage";
import Login from "../../Pages/Login/Login";

// Downloaded only when opened, so the dashboard starts faster.
const ScreenHome = lazy(() =>
  import("../../Pages/Home/ScreenHome")
);
const ShortHome = lazy(() =>
  import("../../Pages/Function/ShortHome")
);
const AddForm = lazy(() =>
  import("../../Components/Form/TeacherForm/AddForm")
);
const CoursesForm = lazy(() =>
  import("../../Components/Form/CoursesForm/CoursesForm")
);

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: <Root />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: <ScreenHome />,
      },
      {
        path: "/UI/:id",
        element: <ShortHome />,
      },
      {
        path: "/UI/teacherForm",
        element: <AddForm />,
      },
      {
        path: "/UI/:id/coursesForm/:type",
        element: <CoursesForm />,
      },
    ],
  },
]);
