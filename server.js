const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");
const multer = require("multer");

const app = express();
const PORT = 3000;

// --- Multer setup for photo uploads ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync("data")) fs.mkdirSync("data");
    cb(null, "data/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// --- Middleware ---
app.use(bodyParser.json({ limit: "10mb" }));
app.use(express.static("public")); // serve CSS/JS/images

// --- Serve index.html on root ---
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

// --- Save a note ---
app.post("/saveNote", (req, res) => {
  const { email, note } = req.body;
  if (!email || !note) return res.status(400).send("Missing email or note");

  const filePath = `data/${email}.json`;
  let userData = { notes: [], photos: [] };
  if (fs.existsSync(filePath)) {
    userData = JSON.parse(fs.readFileSync(filePath));
  }

  userData.notes.push(note);
  fs.writeFileSync(filePath, JSON.stringify(userData, null, 2));
  res.send({ status: "ok" });
});

// --- Save a photo ---
app.post("/savePhoto", upload.single("photo"), (req, res) => {
  const email = req.body.email;
  if (!email || !req.file) return res.status(400).send("Missing email or photo");

  const filePath = `data/${email}.json`;
  let userData = { notes: [], photos: [] };
  if (fs.existsSync(filePath)) {
    userData = JSON.parse(fs.readFileSync(filePath));
  }

  userData.photos.push(req.file.filename);
  fs.writeFileSync(filePath, JSON.stringify(userData, null, 2));
  res.send({ status: "ok" });
});

// --- Load user data ---
app.get("/loadData/:email", (req, res) => {
  const email = req.params.email;
  const filePath = `data/${email}.json`;
  if (!fs.existsSync(filePath)) return res.send({ notes: [], photos: [] });

  const userData = JSON.parse(fs.readFileSync(filePath));
  res.send(userData);
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
