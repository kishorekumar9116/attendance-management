const express = require("express");

const router = express.Router();

const db = require("../database/db");

const verifyApiKey = require("../middleware/auth");

// Protect all student endpoints
router.use(verifyApiKey);


// 1. GET - Fetch all students

router.get("/", (req, res) => {

    try {

        const students = db.prepare(
            "SELECT * FROM students ORDER BY id DESC"
        ).all();

        res.status(200).json({
            success: true,
            data: students
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});


// 2. GET - Fetch one student

router.get("/:id", (req, res) => {

    try {

        const student = db.prepare(
            "SELECT * FROM students WHERE id = ?"
        ).get(req.params.id);

        if (!student) {

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});


// 3. POST - Add new student

router.post("/", (req, res) => {

    try {

        const isBatch = Array.isArray(req.body);
        const records = isBatch ? req.body : [req.body];

        if (records.length === 0) {

            return res.status(400).json({
                success: false,
                message: "At least one student record is required"
            });

        }

        for (let i = 0; i < records.length; i++) {

            const r = records[i] || {};
            const label = isBatch ? ` (record ${i + 1})` : "";

            if (!r.name || !r.rollNo || !r.attendanceDate || !r.status) {

                return res.status(400).json({
                    success: false,
                    message: `All fields are required${label}`
                });

            }

            if (!["Present", "Absent"].includes(r.status)) {

                return res.status(400).json({
                    success: false,
                    message: `Status must be Present or Absent${label}`
                });

            }

        }

        const insert = db.prepare(`
            INSERT INTO students
            (name, rollNo, attendanceDate, status)
            VALUES (?, ?, ?, ?)
        `);

        const insertAll = db.transaction((items) => {
            return items.map((r) =>
                insert.run(
                    String(r.name).trim(),
                    String(r.rollNo).trim(),
                    r.attendanceDate,
                    r.status
                ).lastInsertRowid
            );
        });

        const ids = insertAll(records);

        if (!isBatch) {

            return res.status(201).json({
                success: true,
                message: "Student added successfully",
                id: ids[0]
            });

        }

        res.status(201).json({
            success: true,
            message: `${ids.length} students added successfully`,
            ids
        });

    } catch (error) {

        const statusCode = error.code?.includes("CONSTRAINT") ? 409 : 500;

        res.status(statusCode).json({
            success: false,
            message: statusCode === 409
                ? "Roll number already exists"
                : error.message
        });

    }

});


// 4. PUT - Update complete student details

router.put("/:id", (req, res) => {

    try {

        const {
            name,
            rollNo,
            attendanceDate,
            status
        } = req.body;

        if (!name || !rollNo || !attendanceDate || !status) {

            return res.status(400).json({
                success: false,
                message: "All fields are required for PUT"
            });

        }

        if (!["Present", "Absent"].includes(status)) {

            return res.status(400).json({
                success: false,
                message: "Invalid attendance status"
            });

        }

        const result = db.prepare(`
            UPDATE students
            SET name = ?,
                rollNo = ?,
                attendanceDate = ?,
                status = ?
            WHERE id = ?
        `).run(
            name.trim(),
            rollNo.trim(),
            attendanceDate,
            status,
            req.params.id
        );

        if (result.changes === 0) {

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }

        res.status(200).json({
            success: true,
            message: "Student updated successfully"
        });

    } catch (error) {

        const statusCode = error.code?.includes("CONSTRAINT") ? 409 : 500;

        res.status(statusCode).json({
            success: false,
            message: statusCode === 409
                ? "Roll number already exists"
                : error.message
        });

    }

});


// 5. PATCH - Update selected student details

router.patch("/:id", (req, res) => {

    try {

        const allowedFields = [
            "name",
            "rollNo",
            "attendanceDate",
            "status"
        ];

        const updates = Object.entries(req.body)
            .filter(([key]) => allowedFields.includes(key));

        if (updates.length === 0) {

            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });

        }

        if (
            req.body.status &&
            !["Present", "Absent"].includes(req.body.status)
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid attendance status"
            });

        }

        const setClause = updates
            .map(([key]) => `${key} = ?`)
            .join(", ");

        const values = updates.map(([, value]) => value);

        const result = db.prepare(`
            UPDATE students
            SET ${setClause}
            WHERE id = ?
        `).run(...values, req.params.id);

        if (result.changes === 0) {

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }

        res.status(200).json({
            success: true,
            message: "Selected fields updated successfully"
        });

    } catch (error) {

        const statusCode = error.code?.includes("CONSTRAINT") ? 409 : 500;

        res.status(statusCode).json({
            success: false,
            message: statusCode === 409
                ? "Roll number already exists"
                : error.message
        });

    }

});


// 6. DELETE - Delete student

router.delete("/:id", (req, res) => {

    try {

        const result = db.prepare(
            "DELETE FROM students WHERE id = ?"
        ).run(req.params.id);

        if (result.changes === 0) {

            return res.status(404).json({
                success: false,
                message: "Student not found"
            });

        }

        res.status(200).json({
            success: true,
            message: "Student deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});

module.exports = router;