require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const inquiryRoutes = require('./routes/inquiryRoutes');

const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/property');
const userRoutes = require('./routes/userRoutes');
const resetPasswordRoutes = require('./routes/resetPasswordRoutes');
const contactRoutes = require('./routes/contact');
const pdfRoutes = require('./routes/pdfRoutes');
const contactOwnerRoutes = require('./routes/contactOwnerRoutes');
const bookingRoutes = require('./routes/booking');
const externalPropertiesRouter = require("./routes/externalProperties");

const app = express();
const helmet = require('helmet');

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/external-properties", externalPropertiesRouter);

// Routes
app.get('/', (req, res) => {
  res.send('Welcome to the homepage!');
});

app.get('/admin', (req, res) => {
  res.send('Welcome to the admin page!');
});

app.use('/api', authRoutes);
app.use('/api', propertyRoutes);
app.use('/api', userRoutes);
app.use('/api', resetPasswordRoutes);
app.use('/api', contactRoutes);
app.use('/api', pdfRoutes);
app.use('/api', contactOwnerRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api', inquiryRoutes);


const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
    });

    console.log("MongoDB Connected Successfully");

    mongoose.connection.on("error", (err) => {
      console.error("Mongoose runtime error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("Mongoose disconnected!");
    });

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
