import { DataGrid } from "@mui/x-data-grid";
import { useState } from "react";
import { FaAngleDown } from "react-icons/fa";
import { FaChevronUp } from "react-icons/fa6";
import { useSelector } from "react-redux";
const columns = [
  {
    field: "id",
    type: "number",
    headerName: "S.No",
    renderCell: (params) => {
      return <div className="text-center font-semibold ">{params.row.id}</div>;
    },
    width: 70,
  },
  { field: "studentId", headerName: "S.ID", width: 90 },
  { field: "name", headerName: "Name", width: 150 },
  { field: "department", headerName: "Department", width: 180 },
  { field: "batch", headerName: "Batch", width: 130 },
  { field: "cgpa", headerName: "CGPA", type: "number", width: 80 },
];

const ExamTopper = () => {
  const [open, setOpen] = useState("open");
  const { totalUser } = useSelector((state) => state?.user);
  // The ten students with the best CGPA.
  const rows = [...(totalUser || [])]
    .sort((a, b) => b.cgpa - a.cgpa)
    .slice(0, 10)
    .map((student, index) => ({ ...student, id: index + 1 }));
  const hanlderOpen = () => {
    setOpen(!open);
  };
  return (
    <div className=" mt-5 me-6  mb-16 ">
      <div style={{ height: open ? 400 : 100, width: "54vw" }}>
        <p className=" flex items-center justify-between  mt-2 text-lg font-semibold shadow-lg mb-1  bg-white rounded p-2 ">
          Exam Toppers :
          {open ? (
            <span onClick={hanlderOpen}>
              <FaAngleDown />
            </span>
          ) : (
            <span className=" duration-300" onClick={hanlderOpen}>
              <FaChevronUp />
            </span>
          )}
        </p>
        {!open ? (
          ""
        ) : (
          <div className=" duration-300">
            <DataGrid
              rows={rows}
              columns={columns}
              className="shadow-lg bg-white duration-300"
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 5 },
                },
              }}
              rowSelection={false}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamTopper;
