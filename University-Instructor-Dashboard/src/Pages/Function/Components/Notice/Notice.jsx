import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdLibraryAdd } from "react-icons/md";
import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { dateTime, toInputTime } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";

const Notice = () => {
  const { role, department } = useSession();
  const dispatch = useDispatch();
  const { data, error, load } = useData("/notices");
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const [form, setForm] = useState(null); // the notice in the form
  const isAdmin = role === "admin";
  // Staff change only the notices of their own department.
  const canChange = (item) =>
    isAdmin || (role === "staff" && item.department === department);

  useEffect(() => {
    if (isAdmin) getFaculty(dispatch);
  }, [dispatch, isAdmin]);

  const fields = [
    {
      name: "kind",
      label: "Type",
      type: "select",
      options: [
        { value: "notice", label: "Notice" },
        { value: "event", label: "Event" },
      ],
    },
    { name: "title", label: "Title", maxLength: 150 },
    {
      name: "date",
      label: "Date of the event",
      type: "datetime-local",
      showIf: ({ kind }) => kind === "event",
    },
    {
      name: "department",
      label: "For",
      type: "select",
      required: false,
      placeholder: "All departments",
      options: totalFaculty?.map((item) => item.facultyName),
      showIf: () => isAdmin,
    },
    { name: "description", label: "Text", type: "textarea", maxLength: 3000 },
  ];

  const handleSave = async (values) => {
    const payload = {
      ...values,
      date: values.date ? new Date(values.date).toISOString() : null,
    };
    const isSaved = form._id
      ? await send("put", `/notices/${form._id}`, payload)
      : await send("post", "/notices", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async (item) => {
    if (await remove(`"${item.title}"`, `/notices/${item._id}`)) load();
  };

  return (
    <div className="me-6 mb-16">
      <PageTitle
        title="Notice & Event:"
        icon={<MdLibraryAdd />}
        onAdd={
          role === "teacher" ? undefined : () => setForm({ kind: "notice" })
        }
      />
      {!data?.length && (
        <p className="bg-white rounded shadow p-6 text-center text-gray-400">
          {error || (data ? "No notices yet" : "Loading...")}
        </p>
      )}
      {data?.map((item) => (
        <div
          key={item._id}
          className="bg-white rounded shadow p-4 mb-2 flex justify-between items-start gap-5"
        >
          <div className="min-w-0">
            <p className="font-semibold break-words">
              <span
                className={
                  item.kind === "event" ? "text-[#38b6ff]" : "text-[#00bf63]"
                }
              >
                {item.kind === "event" ? "Event" : "Notice"}:{" "}
              </span>
              {item.title}
            </p>
            {item.date && (
              <p className="text-sm text-[#d33]">{dateTime(item.date)}</p>
            )}
            <p className="mt-1 whitespace-pre-wrap break-words">
              {item.description}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {item.department || "All departments"} - {item.createdByName},{" "}
              {dateTime(item.createdAt)}
            </p>
          </div>
          {canChange(item) && (
            <RowActions
              className=""
              onEdit={() => setForm({ ...item, date: toInputTime(item.date) })}
              onDelete={() => handleDelete(item)}
            />
          )}
        </div>
      ))}
      {form && (
        <EditModal
          title={form._id ? "Edit" : "Add notice or event"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Notice;
