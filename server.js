const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5050;

const publicDir = path.join(__dirname, "public");

// Serve everything in /public
app.use(express.static(publicDir));

// Home -> landing page
app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Landing page server running: http://localhost:${PORT}`);
});
