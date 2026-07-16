import { useMemo, useState } from "react";
export function StudentForm({
  onCreate,
  onUpdate,
  selectedStudent,
  onCancelEdit,
}){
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
        } 
        else {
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