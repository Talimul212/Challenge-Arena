import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getFaculty } from "../features/Faculty/serviceApi";
import { getCourses } from "../features/Courses/serviceApi";
import { getTeacherslist } from "../features/Teachers/serviceApi";
import { useMyFaculty } from "./useMyFaculty";
import { useSession } from "./useSession";

const OLD = "Old routines without a department";

// The department that is open on a routine page, with its routines,
// courses and teachers.
export const useDepartment = (routines) => {
  const dispatch = useDispatch();
  const canChange = useSession().role !== "teacher";
  const faculties = useMyFaculty();
  const { data: courses } = useSelector((state) => state?.coursesList);
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getFaculty(dispatch);
    if (!canChange) return;
    getCourses(dispatch);
    getTeacherslist(dispatch);
  }, [dispatch, canChange]);

  const names = faculties?.map((item) => item.facultyName) || [];
  if (routines?.some((item) => !item.department)) names.push(OLD);
  const name = names.includes(selected) ? selected : names[0];
  const isOld = name === OLD;

  return {
    names,
    name,
    isOld,
    select: setSelected,
    canChange,
    faculties,
    batches: faculties?.find((item) => item.facultyName === name)?.batchlist,
    routines: routines?.filter((item) =>
      isOld ? !item.department : item.department === name
    ),
    coursesOf: (department) =>
      courses?.filter((item) => item.department === department) || [],
    teachersOf: (department) =>
      teachers
        ?.filter((item) => item.department === department)
        .map((item) => item.name) || [],
  };
};
