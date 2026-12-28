const Database = require("better-sqlite3");
const path = require("path");

// Create or connect to database
const dbPath = path.join(__dirname, "../../attendance.db");

const db = new Database(dbPath);

// Create students table
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        rollNo TEXT NOT NULL UNIQUE,
        attendanceDate TEXT NOT NULL,
        status TEXT NOT NULL
            CHECK(status IN ('Present', 'Absent'))
    )
`);

module.exports = db;