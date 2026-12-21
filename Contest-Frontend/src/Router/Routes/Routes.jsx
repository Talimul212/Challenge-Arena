/* eslint-disable no-unused-vars */
import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import Main from "../../Draft/Main/Main";
import Home from "../../Pages/Home/Home/Home";
import Login from "../../Pages/Auth/Login/Login";
import ErrorPage from "../../Pages/Error/ErrorPage";
import PrivateRoute from "../Private/PrivateRoute";

// These pages are downloaded only when they are opened, so the app starts faster.
const Register = lazy(() =>
  import("../../Pages/Auth/Register/Register")
);
const CartHome = lazy(() =>
  import("../../Pages/Cart/CartHome")
);
const AdsForm = lazy(() =>
  import("../../Components/Form/AdsForm")
);
const CartDetails = lazy(() =>
  import("../../Pages/Cart/CartDetails")
);
const SixCardDetails = lazy(() =>
  import("../../Pages/SixCard/SixCardDetails")
);
const UserProfile = lazy(() =>
  import("../../Pages/UserProfile/UserProfile")
);
const Tuitionchat = lazy(() =>
  import("../../Components/Chats/Tuitionchat")
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: (
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        ),
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/profile",
        element: <UserProfile />,
      },
      {
        path: "/buySell",
        element: (
          <PrivateRoute>
            <CartHome />
          </PrivateRoute>
        ),
      },

      {
        path: "/booksDetalis/:id",
        element: (
          <PrivateRoute>
            <CartDetails />
          </PrivateRoute>
        ),
      },
      {
        path: "/adsForm",
        element: (
          <PrivateRoute>
            <AdsForm />
          </PrivateRoute>
        ),
      },
      {
        path: "/buI/:item",
        element: (
          <PrivateRoute>
            <SixCardDetails />
          </PrivateRoute>
        ),
      },
      {
        path: "/chatBox/:id",
        element: (
          <PrivateRoute>
            <Tuitionchat />
          </PrivateRoute>
        ),
      },
    ],
  },
]);
