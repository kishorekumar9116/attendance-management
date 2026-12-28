import { useEffect, useState } from "react";

import {
    getStudents,
    addStudent,
    updateStudent,
    updateAttendance,
    deleteStudent
} from "./api";

import "./App.css";


function App() {

    // Store student information
    const [students, setStudents] = useState([]);

    // Loading state
    const [loading, setLoading] = useState(true);

    // Error message
    const [error, setError] = useState("");

    // Form visibility
    const [showForm, setShowForm] = useState(false);

    // Edit student ID
    const [editId, setEditId] = useState(null);

    // Form values
    const [form, setForm] = useState({
        name: "",
        rollNo: "",
        attendanceDate: new Date().toLocaleDateString("en-CA"),
        status: "Present"
    });


    // GET - Fetch students from backend

    async function loadStudents() {

        try {

            setLoading(true);

            const result = await getStudents();

            setStudents(result.data);

            setError("");

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }

    }


    // Load data when page opens

    useEffect(() => {

        loadStudents();

    }, []);


    // Handle input changes

    function handleChange(e) {

        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });

    }


    // POST / PUT - Save student

    async function handleSubmit(e) {

        e.preventDefault();

        try {

            if (editId !== null) {

                await updateStudent(editId, form);

                alert("Student updated successfully");

            } else {

                await addStudent(form);

                alert("Student added successfully");

            }

            setShowForm(false);

            setEditId(null);

            setForm({
                name: "",
                rollNo: "",
                attendanceDate: new Date().toLocaleDateString("en-CA"),
                status: "Present"
            });

            loadStudents();

        } catch (err) {

            alert(err.message);

        }

    }


    // Edit student

    function handleEdit(student) {

        setEditId(student.id);

        setForm({
            name: student.name,
            rollNo: student.rollNo,
            attendanceDate: student.attendanceDate,
            status: student.status
        });

        setShowForm(true);

    }


    // PATCH - Change attendance

    async function handleAttendance(id, status) {

        try {

            await updateAttendance(id, status);

            loadStudents();

        } catch (err) {

            alert(err.message);

        }

    }


    // DELETE - Remove student

    async function handleDelete(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) return;

        try {

            await deleteStudent(id);

            loadStudents();

        } catch (err) {

            alert(err.message);

        }

    }


    return (

        <div className="app">

            <header className="header">

                <h1>Attendance Management</h1>

                <button
                    onClick={() => {
                        setEditId(null);

                        setForm({
                            name: "",
                            rollNo: "",
                            attendanceDate: new Date().toLocaleDateString("en-CA"),
                            status: "Present"
                        });

                        setShowForm(true);
                    }}
                >
                    + Add Student
                </button>

            </header>


            <section className="stats">

                <div className="stat-card">

                    <h3>Total Students</h3>

                    <h2>{students.length}</h2>

                </div>


                <div className="stat-card">

                    <h3>Present</h3>

                    <h2>
                        {students.filter(s => s.status === "Present").length}
                    </h2>

                </div>


                <div className="stat-card">

                    <h3>Absent</h3>

                    <h2>
                        {students.filter(s => s.status === "Absent").length}
                    </h2>

                </div>

            </section>


            {showForm && (

                <form className="form" onSubmit={handleSubmit}>

                    <h2>
                        {editId !== null ? "Edit Student" : "Add Student"}
                    </h2>


                    <input
                        name="name"
                        placeholder="Student Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />


                    <input
                        name="rollNo"
                        placeholder="Roll Number"
                        value={form.rollNo}
                        onChange={handleChange}
                        required
                    />


                    <input
                        type="date"
                        name="attendanceDate"
                        value={form.attendanceDate}
                        onChange={handleChange}
                        required
                    />


                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >

                        <option value="Present">Present</option>

                        <option value="Absent">Absent</option>

                    </select>


                    <button type="submit">

                        {editId !== null ? "Update Student" : "Save Student"}

                    </button>


                    <button
                        type="button"
                        className="cancel"
                        onClick={() => setShowForm(false)}
                    >
                        Cancel
                    </button>

                </form>

            )}


            <section className="table-section">

                <h2>Student Attendance Records</h2>


                {loading && <p>Loading students...</p>}


                {error && <p className="error">{error}</p>}


                {!loading && !error && (

                    <div className="table-wrapper">

                        <table>

                            <thead>

                                <tr>

                                    <th>ID</th>

                                    <th>Name</th>

                                    <th>Roll No</th>

                                    <th>Date</th>

                                    <th>Attendance</th>

                                    <th>Actions</th>

                                </tr>

                            </thead>


                            <tbody>

                                {students.map(student => (

                                    <tr key={student.id}>

                                        <td>{student.id}</td>

                                        <td>{student.name}</td>

                                        <td>{student.rollNo}</td>

                                        <td>{student.attendanceDate}</td>


                                        <td>

                                            <select
                                                value={student.status}
                                                onChange={(e) =>
                                                    handleAttendance(
                                                        student.id,
                                                        e.target.value
                                                    )
                                                }
                                            >

                                                <option value="Present">
                                                    Present
                                                </option>

                                                <option value="Absent">
                                                    Absent
                                                </option>

                                            </select>

                                        </td>


                                        <td>

                                            <button
                                                className="edit"
                                                onClick={() => handleEdit(student)}
                                            >
                                                Edit
                                            </button>


                                            <button
                                                className="delete"
                                                onClick={() =>
                                                    handleDelete(student.id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>


                        {students.length === 0 && (
                            <p>No attendance records found.</p>
                        )}

                    </div>

                )}

            </section>

        </div>

    );

}

export default App;