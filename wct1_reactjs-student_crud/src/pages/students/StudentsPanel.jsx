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