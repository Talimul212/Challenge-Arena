/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LuArrowLeft,
  LuBookMarked,
  LuPlus,
  LuSparkles,
  LuX,
} from "react-icons/lu";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import LoaderHub from "../../Loader/LoaderHub";
import PageHead from "../../Common/PageHead";
import { getTeacherslist } from "../../../features/Teachers/serviceApi";
import { addCourses } from "../../../features/Courses/serviceApi";
import { facultyShort } from "../../../helpers/students";
import {
  BTN_DARK,
  BTN_GHOST,
  BTN_LIGHT,
  INPUT,
  LABEL,
  PANEL,
} from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";
import { useMyFaculty } from "../../../hooks/useMyFaculty";

const Section = ({ title, note, children }) => (
  <fieldset className="border-t border-slate-100 pt-5 first:border-0 first:pt-0">
    <legend className="sr-only">{title}</legend>
    <h3 className="text-[15px] font-bold text-[#0B1F14]" aria-hidden="true">
      {title}
    </h3>
    {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
    <div className="mt-4">{children}</div>
  </fieldset>
);

// The page that adds a course to a faculty, with a live preview.
const CoursesForm = () => {
  const { type } = useParams(); // the faculty name
  const [formData, setFormData] = useState({ department: type });
  const [selectedValues, setSelectedValues] = useState([]);
  const [books, setBooks] = useState([{ title: "", author: "" }]);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();
  const isSending = useRef(false); // blocks a second tap while saving
  const myFaculties = useMyFaculty(); // not admins: their own department
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const { data } = useSelector((state) => state?.teachersList);
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
    getTeacherslist(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"facultyform"} />;
  }
  const facultyData = myFaculties;
  const department = formData.department || type;
  const batches =
    facultyData?.find((item) => item.facultyName === department)?.batchlist ||
    [];
  const teachers = data?.filter((item) => item.department === department) || [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Batches and teachers belong to a department, so a new one starts empty.
    if (name === "department") {
      setSelectedValues([]);
      setFormData((old) => ({ ...old, department: value, courseTeacher: "" }));
      return;
    }
    setFormData((old) => ({ ...old, [name]: value }));
  };
  const toggleBatch = (name) =>
    setSelectedValues((old) =>
      old.includes(name) ? old.filter((item) => item !== name) : [...old, name]
    );
  const setBook = (index, name, value) =>
    setBooks((old) =>
      old.map((book, i) => (i === index ? { ...book, [name]: value } : book))
    );

  const coursesHandler = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    if (
      !selectedValues.length ||
      !formData.courseName?.trim() ||
      !formData.courseTeacher ||
      !formData.credits ||
      !formData.hours ||
      !department ||
      !formData.courseCode?.trim() ||
      !formData.type
    ) {
      toast.error("Please fill in every field and select a batch");
      return;
    }
    isSending.current = true;
    setIsSaving(true);
    const isSaved = await addCourses(dispatch, {
      batch: selectedValues,
      courseName: formData.courseName,
      teacherName: formData.courseTeacher,
      credits: formData.credits,
      hours: formData.hours,
      department,
      courseCode: formData.courseCode,
      type: formData.type,
      relatedBooks: books
        .filter((book) => book.title.trim())
        .map((book) => ({
          title: book.title.trim(),
          author: book.author.trim(),
        })),
    });
    isSending.current = false;
    setIsSaving(false);
    if (isSaved) navigate("/UI/courses");
  };

  const filledBooks = books.filter((book) => book.title.trim());

  return (
    <div className="space-y-5">
      <PageHead
        title="Add a course"
        note={`For ${facultyShort(department)}. Students of the batches you pick see it in their app.`}
      >
        <Link to="/UI/courses" className={BTN_LIGHT}>
          <LuArrowLeft size={16} aria-hidden="true" />
          Back to courses
        </Link>
      </PageHead>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form
          onSubmit={coursesHandler}
          noValidate
          className={`${PANEL} space-y-5 p-6`}
        >
          <Section title="About the course">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={LABEL}>Course name</span>
                <input
                  className={INPUT}
                  type="text"
                  name="courseName"
                  placeholder="Database Systems"
                  autoComplete="off"
                  onChange={handleInputChange}
                />
              </label>
              <label className="block">
                <span className={LABEL}>Course code</span>
                <input
                  className={INPUT}
                  type="text"
                  name="courseCode"
                  placeholder="CSE303"
                  autoComplete="off"
                  onChange={handleInputChange}
                />
              </label>
              <label className="block">
                <span className={LABEL}>Type</span>
                <Dropdown
                  name="type"
                  defaultValue=""
                  onChange={handleInputChange}
                  className={INPUT}
                >
                  <option value="" disabled>
                    Theory or lab
                  </option>
                  <option>Theory</option>
                  <option>Lab</option>
                </Dropdown>
              </label>
              <label className="block">
                <span className={LABEL}>Credits</span>
                <input
                  className={INPUT}
                  type="number"
                  min="0.5"
                  step="0.5"
                  name="credits"
                  placeholder="3"
                  onChange={handleInputChange}
                />
              </label>
              <label className="block">
                <span className={LABEL}>Hours</span>
                <input
                  className={INPUT}
                  type="number"
                  min="1"
                  name="hours"
                  placeholder="36"
                  onChange={handleInputChange}
                />
              </label>
            </div>
          </Section>

          <Section
            title="Who takes it"
            note="Pick the faculty, the teacher and one or more batches."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={LABEL}>Faculty</span>
                <Dropdown
                  name="department"
                  value={department}
                  onChange={handleInputChange}
                  className={INPUT}
                >
                  {facultyData?.map((item) => (
                    <option key={item?._id}>{item?.facultyName}</option>
                  ))}
                </Dropdown>
              </label>
              <label className="block">
                <span className={LABEL}>Teacher</span>
                <Dropdown
                  name="courseTeacher"
                  value={formData.courseTeacher || ""}
                  onChange={handleInputChange}
                  className={INPUT}
                >
                  <option value="" disabled>
                    {teachers.length
                      ? "Choose a teacher"
                      : "No teacher in this faculty yet"}
                  </option>
                  {teachers.map((item) => (
                    <option key={item?._id}>{item?.name}</option>
                  ))}
                </Dropdown>
                {!teachers.length && (
                  <Link
                    to="/UI/teacherForm"
                    className="mt-1.5 inline-block text-xs font-semibold text-[#0F7A47] hover:underline"
                  >
                    Add a teacher first
                  </Link>
                )}
              </label>
            </div>
            <p className={`${LABEL} mt-4`}>Batches</p>
            {batches.length ? (
              <div className="flex flex-wrap gap-2">
                {batches.map((name) => (
                  <label
                    key={name}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200 transition hover:ring-[#00bf63] has-[:checked]:bg-[#17603D] has-[:checked]:text-white has-[:checked]:ring-[#17603D] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/30"
                  >
                    <input
                      type="checkbox"
                      name="batch"
                      value={name}
                      className="h-3.5 w-3.5 accent-[#7EE2A8]"
                      checked={selectedValues.includes(name)}
                      onChange={() => toggleBatch(name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
                This faculty has no batches yet.{" "}
                <Link
                  to="/UI/batch"
                  className="font-semibold text-[#0F7A47] hover:underline"
                >
                  Add a batch
                </Link>
              </p>
            )}
          </Section>

          <Section
            title="Books"
            note="Optional. Students see them with the course."
          >
            <div className="space-y-2">
              {books.map((book, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    className={INPUT}
                    type="text"
                    name="bookName"
                    aria-label={`Book ${index + 1} name`}
                    placeholder="Book name"
                    value={book.title}
                    onChange={(e) => setBook(index, "title", e.target.value)}
                  />
                  <input
                    className={INPUT}
                    type="text"
                    name="bookAuthor"
                    aria-label={`Book ${index + 1} author`}
                    placeholder="Author"
                    value={book.author}
                    onChange={(e) => setBook(index, "author", e.target.value)}
                  />
                  {books.length > 1 && (
                    <button
                      type="button"
                      title="Remove book"
                      aria-label={`Remove book ${index + 1}`}
                      onClick={() =>
                        setBooks((old) => old.filter((_, i) => i !== index))
                      }
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 ring-1 ring-slate-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <LuX size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setBooks((old) => [...old, { title: "", author: "" }])
                }
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F7A47] hover:underline"
              >
                <LuPlus size={15} aria-hidden="true" />
                Add another book
              </button>
            </div>
          </Section>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-5">
            <Link to="/UI/courses" className={BTN_GHOST}>
              Cancel
            </Link>
            <button type="submit" disabled={isSaving} className={BTN_DARK}>
              {isSaving ? "Adding..." : "Add course"}
            </button>
          </div>
        </form>

        <aside aria-label="Preview" className="space-y-3 lg:sticky lg:top-28">
          <p className="flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-600">
            <LuSparkles
              size={14}
              aria-hidden="true"
              className="text-[#0F7A47]"
            />
            Preview, as you type
          </p>
          <div className="overflow-hidden rounded-[26px] bg-white ring-1 ring-slate-100 shadow-[0_18px_40px_-22px_rgba(16,40,28,0.5)]">
            <div className="bg-gradient-to-br from-[#0C8253] via-[#0A6E46] to-[#07532F] px-5 pb-5 pt-5 text-white">
              <span className="rounded-full bg-[#9BE15D] px-2.5 py-0.5 text-xs font-bold text-[#0B1F14]">
                {formData.courseCode?.trim() || "CODE"}
              </span>
              <p className="mt-2 break-words text-lg font-bold leading-snug">
                {formData.courseName?.trim() || "Course name"}
              </p>
              <p className="mt-1 text-sm text-white/75">
                {formData.credits || "–"} credits · {formData.hours || "–"}{" "}
                hours · {formData.type || "type"}
              </p>
            </div>
            <dl className="space-y-3 px-5 py-4 text-sm">
              <div>
                <dt className="text-[11px] font-semibold text-slate-500">
                  Teacher
                </dt>
                <dd className="font-semibold text-[#0B1F14]">
                  {formData.courseTeacher || "Not chosen"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-slate-500">
                  Batches
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {selectedValues.length ? (
                    selectedValues.map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-[#E3F6EB] px-2.5 py-0.5 text-xs font-semibold text-[#0F6B40]"
                      >
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">None picked</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-slate-500">
                  Books
                </dt>
                <dd className="flex items-center gap-1.5 font-semibold text-[#0B1F14]">
                  <LuBookMarked
                    size={14}
                    aria-hidden="true"
                    className="text-[#0F7A47]"
                  />
                  {filledBooks.length
                    ? filledBooks.map((book) => book.title.trim()).join(", ")
                    : "None"}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CoursesForm;
