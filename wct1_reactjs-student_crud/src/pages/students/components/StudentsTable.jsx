// src/pages/Students/components/StudentsTable.jsx
import { 
  TableRow,
  TableHeaderRow,
} from "../../../components/DashboardComponents";
import { 
  PencilSquareIcon, 
  TrashIcon } 
from "@heroicons/react/24/outline";



export function StudentsTable({ students, onEdit, onDelete }) {
  if (!students || students.length === 0) {
    return (
      <p className="text-gray-500">
        No students found. Add one to get started!
      </p>
    );
  }
  const headerLabels = [
    "#",
    "Name (Latin)",
    "Gender",
    "Year of Birth",
    "Actions",
  ];



  return (
    <div className="border border-gray-200 rounded-lg bg-white  overflow-x-auto">
      <table className="min-w-full text-sm">
        {/* Header uses component */}
        <TableHeaderRow headers={headerLabels} />
        <tbody>
          {students.map((s, index) => (
            <TableRow
              key={s.id}
              items={[
                index + 1,   // Display row number instead of student ID
                s.name_latin,
                s.gender,
                s.year_of_birth,
                // last cell: actions as JSX, but still just 1 item in the array
                <div className="space-x-2" key="actions">
                  <button
                    onClick={() => onEdit(s)}
                    className="px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-800 hover:bg-yellow-200 inline-flex items-center gap-1"
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => onDelete(s.id)}
                    className="px-2 py-1 text-xs rounded bg-red-100 text-red-700 hover:bg-red-200 inline-flex items-center gap-1"
                  >
                    <TrashIcon className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>,
              ]}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}