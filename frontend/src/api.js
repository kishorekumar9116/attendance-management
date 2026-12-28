const API_URL = import.meta.env.VITE_API_URL;

const API_KEY = import.meta.env.VITE_API_KEY;


// Common function to communicate with backend

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_URL}${endpoint}`, {

        ...options,

        headers: {
            "Content-Type": "application/json",
            "x-api-key": API_KEY,
            ...options.headers
        }

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(data.message || "API request failed");

    }

    return data;

}


// GET - Fetch all students

export function getStudents() {

    return apiRequest("/students");

}


// POST - Add student

export function addStudent(student) {

    return apiRequest("/students", {

        method: "POST",

        body: JSON.stringify(student)

    });

}


// PUT - Update complete student

export function updateStudent(id, student) {

    return apiRequest(`/students/${id}`, {

        method: "PUT",

        body: JSON.stringify(student)

    });

}


// PATCH - Update selected fields

export function updateAttendance(id, status) {

    return apiRequest(`/students/${id}`, {

        method: "PATCH",

        body: JSON.stringify({ status })

    });

}


// DELETE - Delete student

export function deleteStudent(id) {

    return apiRequest(`/students/${id}`, {

        method: "DELETE"

    });

}