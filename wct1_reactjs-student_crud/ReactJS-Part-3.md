# Lab Part 3 – Students CRUD Dashboard (Supabase + React)

---

## File Structure

```
src/
├── components/
│   └── DashboardComponents.jsx     (UPDATE - Add TableHeaderRow & TableRow)
│   ├── Footer.jsx        
|   └── Navbar.jsx
├── lib/
|   └── supabaseClient.js
├── pages/
│   ├── HomePage.jsx                (UPDATE - Import & Display StudentsPanel)
│   ├── LoginPage.jsx        
|   └── RegisterPage.jsx
│   └── students/
│       ├── StudentsPanel.jsx        (CREATE - Main CRUD logic & state management)
│       └── components/
│           ├── StudentForm.jsx      (CREATE - Form for adding & editing students)
│           └── StudentsTable.jsx    (CREATE - Display students in table with 
```

---

## Install Dependencies

Before starting, install the Heroicons library for the icons:

```
npm install @heroicons/react
```
Supabase
```
npm install @supabase/supabase-js react-router-dom
```
TailwindCSS
```
npm install tailwindcss @tailwindcss/vite
```

## Step 1: Update DashboardComponents.jsx

Update your `src/components/DashboardComponents.jsx` and add these 2 new components:
- **Add TableHeaderRow** - displays table headers with proper styling
- **Update TableRow** - displays each row of data with borders (except last row)

```jsx
// src/components/DashboardComponents.jsx

export function StatCard({ title, value, color = "text-blue-600" }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}

// Table Header Row
export function TableHeaderRow({ headers }) {
  return (
    <thead className="bg-gray-50 text-gray-600">
      <tr>
        {headers.map((label, index) => (
          <th
            key={index}
            className="px-6 py-3 text-left font-semibold text-gray-700"
          >
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

// Table Row
export function TableRow({ items, isLast }) {
  // items is an array of values : [s.id, s.name_latin, s.gender, ...]
  const cellClass =
    "px-6 py-3" + (isLast ? "" : " border-b border-gray-200");
  return (
    <tr>
      {items.map((value, index) => (
        <td key={index} className={cellClass}>
          {value}
        </td>
      ))}
    </tr>
  );
}
```

---

## Step 2: Create StudentForm.jsx

Create a new file: `src/pages/students/components/StudentForm.jsx`

This component handles:
- **Form state** for name, gender, and year of birth
- **Create mode** - adds a new student to the database
- **Edit mode** - updates an existing student's information
- **Form reset** - clears fields after submit
- **Validation** - ensures all fields are filled before submitting

```jsx
// src/pages/students/components/StudentForm.jsx
import { useMemo, useState } from "react";

export function StudentForm({
  onCreate,
  onUpdate,
  selectedStudent,
  onCancelEdit,
}) {
  const isEditMode = !!selectedStudent;

  // Common Patterns 5: Form Reset (base local state)
  const [formState, setFormState] = useState({
    name_latin: "",
    gender: "Male",
    year_of_birth: "",
  });

  // Data Flow 2: Display (Render)
  // Derive current values from selectedStudent + local edits
  const mergedValues = useMemo(() => {
    if (!isEditMode || !selectedStudent) return formState;

    return {
      name_latin:
        formState.name_latin !== ""
          ? formState.name_latin
          : selectedStudent.name_latin ?? "",
      gender:
        formState.gender !== "Male"
          ? formState.gender
          : selectedStudent.gender ?? "Male",
      year_of_birth:
        formState.year_of_birth !== ""
          ? formState.year_of_birth
          : selectedStudent.year_of_birth?.toString() ?? "",
    };
  }, [isEditMode, formState, selectedStudent]);

  // Data Flow 3: User Action (typing in inputs)
  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Data Flow 3: User Action (submit form)
  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name_latin, gender, year_of_birth } = mergedValues;

    if (isEditMode && selectedStudent) {
      // Data Flow 4: API Call (UPDATE)
      await onUpdate(selectedStudent.id, name_latin, gender, year_of_birth);
      // Common Patterns 5: Form Reset after successful UPDATE
      setFormState({ name_latin: "", gender: "Male", year_of_birth: "" });
      onCancelEdit(); // exit edit mode
    } else {
      // Data Flow 4: API Call (CREATE)
      await onCreate(name_latin, gender, year_of_birth);
      // Common Patterns 5: Form Reset after successful CREATE
      setFormState({ name_latin: "", gender: "Male", year_of_birth: "" });
    }
    // Data Flow 5 & 6: Refresh state + Re-render
    // (handled in parent via setStudents and React re-render)
  };

  const handleCancel = () => {
    // Common Patterns 5: Form Reset when cancelling edit
    setFormState({ name_latin: "", gender: "Male", year_of_birth: "" });
    onCancelEdit();
  };

  const title = isEditMode ? "Edit Student" : "Add New Student";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 p-4 border rounded-lg bg-white shadow"
    >
      <h3 className="text-lg font-semibold">{title}</h3>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Name (Latin)
          </label>
          <input
            className="w-full border rounded px-2 py-1 text-sm"
            value={mergedValues.name_latin}
            onChange={handleChange("name_latin")}
            placeholder="Student name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Gender</label>
          <select
            className="w-full border rounded px-2 py-1 text-sm"
            value={mergedValues.gender}
            onChange={handleChange("gender")}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Year of Birth
          </label>
          <input
            className="w-full border rounded px-2 py-1 text-sm"
            type="number"
            value={mergedValues.year_of_birth}
            onChange={handleChange("year_of_birth")}
            placeholder="1999"
            min="1900"
            max={new Date().getFullYear()}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-1.5 rounded bg-blue-600 text-white text-sm"
        >
          {isEditMode ? "Update Student" : "Add Student"}
        </button>

        {isEditMode && (
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-1.5 rounded border text-sm"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
```

---

## Step 3: Create StudentsTable.jsx

Create a new file: `src/pages/students/components/StudentsTable.jsx`

This component displays:
- **Row number (#)** - displays row index instead of database ID
- **Student rows** - one row per student with their data
- **Edit button** - allows editing a student's information
- **Delete button** - removes a student from the database
- **Empty message** - shows when no students exist yet

```jsx
// src/pages/students/components/StudentsTable.jsx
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
```

---

## Step 4: Create StudentsPanel.jsx

Create a new file: `src/pages/students/StudentsPanel.jsx`

This is the **main CRUD component** that handles:
- **Fetching students** from Supabase database on component mount
- **Creating students** - adds new student with form validation
- **Reading students** - displays list with search/filter functionality
- **Updating students** - modifies existing student information
- **Deleting students** - removes student with confirmation dialog
- **Loading state** - shows skeleton while fetching data
- **Error handling** - displays error messages if something fails
- **Search/filter** - debounced search by student name
- **Statistics** - shows total, male, and female student counts

```jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient.js";
import { StudentForm } from "./components/StudentForm.jsx";
import { StudentsTable } from "./components/StudentsTable.jsx";
import { StatCard } from "../../components/DashboardComponents.jsx";
import { MagnifyingGlassIcon, PlusIcon } from "@heroicons/react/24/outline";


export function StudentsPanel() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Common Patterns 1: Loading State
  const [loading, setLoading] = useState(false);

  // Common Patterns 2: Error Handling
  const [errorMessage, setErrorMessage] = useState("");

  // Common Patterns 8: Debouncing Search/Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // inside StudentsPanel
  const [showForm, setShowForm] = useState(false);

  // ===== Data Flow 1: Component Mounts (useEffect) =====
  // Fetch initial data from Supabase when component is first rendered
  useEffect(() => {
    let isMounted = true;

    const fetchStudents = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("id", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error("Error:", error.message);
        setErrorMessage(error.message); // Common Patterns 2
      } else {
        setStudents(data || []); // Data Flow 5: Refresh State
        setErrorMessage("");
      }
      setLoading(false); // Common Patterns 1
    };

    fetchStudents();

    return () => {
      isMounted = false;
    };
  }, []);

  // ===== Common Patterns 8: Debouncing Search/Filter =====
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim().toLowerCase());
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // ===== Data Flow 2: Display (Render) with filtered list =====
  const filteredStudents = useMemo(() => {
    if (!debouncedSearch) return students;
    return students.filter((s) =>
      s.name_latin?.toLowerCase().includes(debouncedSearch)
    );
  }, [students, debouncedSearch]);

  // ===== Common Patterns 3: Input Validation helper =====
  const validateStudent = (name_latin, gender, year_of_birth) => {
    if (!name_latin || !gender || !year_of_birth) {
      alert("All fields are required!");
      return false;
    }

    const yearNum = parseInt(year_of_birth);
    const currentYear = new Date().getFullYear();
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > currentYear) {
      alert("Please enter a valid year of birth!");
      return false;
    }

    if (!["Male", "Female", "Other"].includes(gender)) {
      alert("Please select a valid gender!");
      return false;
    }

    return true;
  };

  // ===== Data Flow 3–6: CREATE (Alternative Approach: Optimistic Update) =====
  const createStudent = async (name_latin, gender, year_of_birth) => {
    if (!validateStudent(name_latin, gender, year_of_birth)) return;

    const tempId = Date.now();
    const optimisticStudent = {
      id: tempId,
      name_latin,
      gender,
      year_of_birth: parseInt(year_of_birth),
    };

    // Data Flow 5: Refresh State (optimistic)
    setStudents((prev) => [...prev, optimisticStudent]);
    // Data Flow 6: Re-render happens automatically

    // Data Flow 4: API Call to Supabase
    const { data, error } = await supabase
      .from("students")
      .insert([
        { name_latin, gender, year_of_birth: optimisticStudent.year_of_birth },
      ])
      .select();

    if (error) {
      console.error("Error:", error.message);
      alert("Failed to add student");
      // Common Patterns 2 + rollback
      setStudents((prev) => prev.filter((s) => s.id !== tempId));
    } else if (data && data[0]) {
      // Replace temp row with real row (correct id from Supabase)
      setStudents((prev) =>
        prev.map((s) => (s.id === tempId ? data[0] : s))
      );
    }
  };

  // ===== Data Flow 3–6: UPDATE (Optimistic Update) =====
  const updateStudent = async (id, name_latin, gender, year_of_birth) => {
    if (!validateStudent(name_latin, gender, year_of_birth)) return;

    const yearNum = parseInt(year_of_birth);
    const previous = students; // snapshot for rollback

    // Optimistic update in local state
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, name_latin, gender, year_of_birth: yearNum } : s
      )
    );

    // API Call
    const { error } = await supabase
      .from("students")
      .update({ name_latin, gender, year_of_birth: yearNum })
      .eq("id", id);

    if (error) {
      console.error("Error:", error.message);
      alert("Failed to update student");
      setStudents(previous); // rollback on error
    } else {
      setSelectedStudent(null);
    }
  };

  // ===== Data Flow 3–6: DELETE (Optimistic Update) =====
  const deleteStudent = async (id) => {
    // Common Patterns 4: Confirmation Dialogs
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );
    if (!confirmDelete) return;

    const previous = students;

    // Optimistic remove in local state
    setStudents((prev) => prev.filter((s) => s.id !== id));

    // API Call
    const { error } = await supabase.from("students").delete().eq("id", id);

    if (error) {
      console.error("Error:", error.message);
      alert("Failed to delete student");
      setStudents(previous); // rollback
    }
  };

  const handleEditClick = (student) => {
    // Data Flow 3: User Action (click Edit)
    setSelectedStudent(student);
    setShowForm(true); // show form in edit mode
  };

  const handleCancelEdit = () => {
    setSelectedStudent(null);
    setShowForm(false); // hide form
  };

  // ==== Simple statistics for StatCard (Lab Part 3 extra) ====
  const totalStudents = students.length;
  const maleCount = students.filter((s) => s.gender === "Male").length;
  const femaleCount = students.filter((s) => s.gender === "Female").length;

  return (
    <section className="w-full max-w-6xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">Students (CRUD)</h2>

      {/* Common Patterns 2: Show error */}
      {errorMessage && (
        <div className="rounded bg-red-100 text-red-700 px-4 py-2 text-sm">
          {errorMessage}
        </div>
      )}

      {/* Lab Part 3: Stats using StatCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Students" value={totalStudents} />
        <StatCard title="Male" value={maleCount} color="text-blue-600" />
        <StatCard title="Female" value={femaleCount} color="text-pink-600" />
      </div>

      {/* Controls for showing the form */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Students</h3>
        <div className="flex items-center gap-2">
          {/* Search + Debounce (Common Patterns 8) */}
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="border border-gray-200 rounded-full pl-7 pr-2 py-1 text-sm w-full"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedStudent(null);  // create mode
              setShowForm(true);
            }}
            className="px-3 py-1.5 rounded-full bg-blue-600 text-white text-sm flex items-center gap-1"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
        </div>
        
      </div>

      {/* Form handles CREATE & UPDATE (Data Flow 3–5) */}
      {showForm && (
        <StudentForm
          onCreate={createStudent}
          onUpdate={updateStudent}
          selectedStudent={selectedStudent}
          onCancelEdit={handleCancelEdit}
        />
      )}

      {/* Common Patterns 9: Loading Skeleton */}
      {loading ? (
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
        </div>
      ) : (
        <>
          {/* Main CRUD table (edit/delete actions) */}
          <StudentsTable
            students={filteredStudents}
            onEdit={handleEditClick}
            onDelete={deleteStudent}
          />

          
        </>
      )}
    </section>
  );
}

```

---

## Step 5: Update HomePage.jsx

Update your existing `src/pages/HomePage.jsx`:

This component now displays:
- **For authenticated users** - shows the Dashboard with StudentsPanel CRUD interface
- **For non-authenticated users** - shows the public welcome page
- **StudentsPanel integration** - renders the full CRUD dashboard inside a styled container

```jsx
// src/pages/HomePage.jsx
import profilePic from "../assets/profile.jpg";
import StemBuilding from "../assets/stem.jpeg";
import { StudentsPanel } from "./Students/StudentsPanel";

export default function HomePage({ user }) {
  // ================= DASHBOARD =================
  if (user) {
    return (
      <main className="bg-gray-50 flex-1">
        <div className="max-w-6xl mx-auto space-y-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-300">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Welcome back,{" "}
                <span className="font-medium">{user.email}</span>
              </p>
            </div>

            <div className="w-12 h-12 rounded-full bg-gray-600 text-white flex items-center justify-center font-semibold text-lg shadow-sm">
              {user.email.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Students CRUD */}
          <div className="bg-white rounded-2xl border border-gray-300 p-6">
            <StudentsPanel />
          </div>
        </div>
      </main>
    );
  }

  // ================= PUBLIC PAGE =================
  return (
    <main className="flex-1 flex flex-col items-center justify-center space-y-6">
      <section className="flex text-start px-4 space-x-4">
        <img
          src={profilePic}
          alt="Profile"
          className="w-40 h-40 rounded-full shadow-lg border-4 border-white"
        />
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">
            Welcome to My React Site
          </h1>
          <p className="text-lg md:text-xl">
            Hello! I'm learning{" "}
            <span className="font-semibold text-blue-600">React</span>.
          </p>
        </div>
      </section>

      <img src={StemBuilding} alt="StemBuilding" className="max-w-3xl" />
    </main>
  );
}
```


---

## Important: Remove Unique Constraint on name_latin

Before creating students, make sure the `name_latin` column does **NOT** have a unique constraint. This allows you to create multiple students with the same name.

### How to allow same name again

1. **Open Supabase Dashboard** → Navigate to your `students` table
2. **Go to the "Constraints" tab** and find a constraint like `students_name_latin_key` 
3. **Delete that constraint** by clicking the trash icon

**OR** run this SQL in Supabase SQL editor:

```sql
ALTER TABLE students
DROP CONSTRAINT IF EXISTS students_name_latin_key;
```

Replace `students_name_latin_key` with the exact constraint name shown in your constraints list or error message.

After removing the constraint, you can create multiple students with the same name.

---
**Github Repository**
https://github.com/rupp-ite/wct1_reactjs.git  branch: student_crud