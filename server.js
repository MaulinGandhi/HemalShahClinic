require("dotenv").config();

const express = require("express");
const https = require("https");
const fs = require("fs");
const session = require("express-session");
const path = require("path");
const mysql = require("mysql2/promise");
const cors = require("cors");
const helmet = require("helmet");

const app = express();



// ================= SECURITY =================

app.use(
    helmet({
        contentSecurityPolicy: false
    })
);

// ================= DATABASE =================

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "clinic",
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ================= CREATE TABLE =================

async function initializeDatabase() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                appointment_id VARCHAR(20) UNIQUE,
                name VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(100),
                date DATE,
                time TIME,
                message TEXT,
                status VARCHAR(20) DEFAULT 'Pending'
            )
        `);
        console.log("✅ Database connected");
        console.log("✅ Appointments table ready");
    } catch (err) {
        console.error("❌ Database Error:", err);
    }
}

initializeDatabase();

// ================= MIDDLEWARE =================

app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || "clinic-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: true, // Changed to true since you are using HTTPS with mkcert
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// ================= STATIC FILES =================

const publicPath = path.join(__dirname, "Public");
console.log("Public folder:", publicPath);
app.use(express.static(publicPath));

// ================= AUTH MIDDLEWARE =================

function checkAuth(req, res, next) {
    console.log("SESSION CHECK:", req.session);
    if (req.session && req.session.loggedIn) {
        return next();
    }
    return res.redirect("/login.html");
}

// ================= LOGIN =================

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const users = [
        {
            username: process.env.ADMIN_USER_1,
            password: process.env.ADMIN_PASS_1,
            role: "admin"
        },
        {
            username: process.env.ADMIN_USER_2,
            password: process.env.ADMIN_PASS_2,
            role: "doctor"
        }
    ];

    const validUser = users.find(user =>
        user.username === username &&
        user.password === password
    );

    if (!validUser) {
        return res.json({ success: false });
    }

    req.session.loggedIn = true;
    req.session.role = validUser.role;

    console.log("SESSION CREATED:", req.session);

    req.session.save(err => {
        if (err) {
            console.error("Session Save Error:", err);
            return res.status(500).json({
                success: false,
                message: "Session Error"
            });
        }
        return res.json({
            success: true,
            role: validUser.role
        });
    });
});

// ================= LOGOUT =================

app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login.html");
    });
});

// ================= HOME =================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "index.html")
    );
});

// ================= WEBSITE PAGES =================

app.get("/Doctor.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "Doctor.html")
    );
});

app.get("/services.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "services.html")
    );
});

app.get("/faq.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "faq.html")
    );
});

app.get("/contact.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "contact.html")
    );
});

app.get("/Appointment.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "Appointment.html")
    );
});

app.get("/login.html", (req, res) => {
    res.sendFile(
        path.join(publicPath, "HTML", "login.html")
    );
});

// ================= ADMIN =================

app.get("/admin.html", checkAuth, (req, res) => {
    res.sendFile(
        path.join(publicPath, "admin", "admin.html")
    );
});

// ================= CREATE APPOINTMENT =================

app.post("/appointment", async (req, res) => {
    const { name, phone, email, date, time, message } = req.body;

    try {
        const [countResult] = await db.query("SELECT COUNT(*) AS count FROM appointments");
        const appointmentId = `APT-${String(countResult[0].count + 1).padStart(3, "0")}`;

        await db.query(
            `INSERT INTO appointments 
            (appointment_id, name, phone, email, date, time, message, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [appointmentId, name, phone, email, date, time, message, "Pending"]
        );

        res.json({
            success: true,
            message: "Appointment booked successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= GET APPOINTMENTS =================

app.get("/appointments", checkAuth, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT appointment_id, name, phone, email, date, time, message, status 
            FROM appointments 
            ORDER BY id DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= DELETE APPOINTMENT =================

app.delete("/appointments/:id", checkAuth, async (req, res) => {
    const id = req.params.id;

    try {
        const [result] = await db.query(
            "DELETE FROM appointments WHERE appointment_id=?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.json({
            success: true,
            message: "Appointment deleted successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= UPDATE APPOINTMENT =================

app.put("/appointments/:id", checkAuth, async (req, res) => {
    const id = req.params.id;
    const { name, phone, email, date, time, message, status } = req.body;

    try {
        const [result] = await db.query(
            `UPDATE appointments 
            SET name=?, phone=?, email=?, date=?, time=?, message=?, status=? 
            WHERE appointment_id=?`,
            [name, phone, email, date, time, message, status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.json({
            success: true,
            message: "Appointment updated successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ================= SERVER =================

const PORT = process.env.PORT || 10000;

const sslOptions = {
    key: fs.readFileSync("localhost-key.pem"),
    cert: fs.readFileSync("localhost.pem")
};

https.createServer(sslOptions, app).listen(PORT, () => {
    console.log("=================================");
    console.log("✅ Hemal Shah Clinic Server Started");
    console.log(`🌐 https://localhost:${PORT}`);
    console.log("=================================");
});