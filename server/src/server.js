require('dotenv').config();

const express = require("express");
const cors = require("cors");

const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const borrowRoutes = require('./routes/borrow');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/admin', adminRoutes);

app.get("/", (req, res) => {
   res.send("Library Management System API Running");
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
   console.log(`Server running on port ${PORT}`);
});