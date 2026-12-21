import { useSelector } from "react-redux";
import { useSession } from "./useSession";

// The admin works with every faculty, others only with their own.
export const useMyFaculty = () => {
  const { role, department } = useSession();
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  return role === "admin"
    ? totalFaculty
    : totalFaculty?.filter((item) => item.facultyName === department);
};
