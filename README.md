# SmartEstate – Real Estate Management System

SmartEstate is a full-stack real estate web application that helps users explore property listings, manage properties, and connect with property owners. It provides separate experiences for buyers and sellers, with features such as property search, booking, image uploads, and email communication.

## Features

- **User Authentication:** User registration, login, protected routes, and password reset.
- **Property Listings:** Browse, search, view, create, update, and manage property listings.
- **Buyer Dashboard:** Explore properties and manage booking-related activities.
- **Seller Dashboard:** Manage property listings and respond to potential buyers.
- **Property Images:** Upload and manage property images using Cloudinary.
- **Property Details:** View property information, image galleries, and location maps.
- **Contact Owner:** Send inquiries to property owners through email.
- **Property Booking:** Submit booking requests and receive confirmation emails.
- **Property Brochure:** Generate and download property brochures in PDF format.
- **External Properties:** Explore additional property listings.
- **Responsive Interface:** Access the application across different screen sizes.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- React Leaflet
- Cloudinary image URLs

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Nodemailer
- Cloudinary
- PDFKit

## Project Structure

```text
SmartEstate/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SmartEstate
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory and configure the required environment variables for MongoDB, JWT authentication, Cloudinary, and email services.

Use the exact variable names expected by the backend source code. Never commit your actual `.env` file.

Start the backend:

```bash
npm start
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run start
```

The React application runs at:

`http://localhost:3000`

The backend runs at:

`http://localhost:5000`

## Environment Variables

The application requires environment variables for:

- MongoDB connection
- JWT secret
- Cloudinary API credentials
- Email service credentials

Keep all credentials private and configure them in your local environment.

## Security

- Passwords are hashed before being stored.
- Protected API routes use JWT authentication.
- Environment variables are used for sensitive configuration.
- Helmet is used for HTTP security headers.
- CORS is configured to control frontend access.

## Project Purpose

SmartEstate was developed as an academic major project to apply full-stack web development concepts, including React-based user interfaces, REST APIs, database operations, authentication, file/image management, and email integration.
