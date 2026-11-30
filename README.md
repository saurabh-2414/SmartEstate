# SmartEstate – Real Estate Management System

SmartEstate is a full-stack real estate web application developed as an academic major project. It allows users to explore property listings, search for properties, manage listings, contact property owners, and submit booking requests.

## Live Demo

- **Live Website:** https://smartestatee.netlify.app
- **GitHub Repository:** https://github.com/saurabh-2414/SmartEstate

## Screenshots

### Homepage
![SmartEstate Homepage](frontend/public/screenshots/homepage.png)

### Property Listings
![Property Listings](frontend/public/screenshots/properties.png)

### Property Details
![Property Details](frontend/public/screenshots/property-details.png)

### Dashboard
![Dashboard](frontend/public/screenshots/dashboard.png)

## Features

- **User Authentication:** User registration, login, protected routes, and password reset.
- **Property Listings:** Browse, search, view, create, update, and manage properties.
- **Buyer Dashboard:** Explore properties and manage booking activities.
- **Seller Dashboard:** Create and manage property listings.
- **Cloudinary Integration:** Upload and manage property images.
- **Property Details:** View property descriptions, image galleries, and location maps.
- **Interactive Maps:** Display property locations using React Leaflet.
- **Contact Owner:** Submit inquiries to property owners.
- **Property Booking:** Submit booking requests and receive email confirmations.
- **Email Integration:** Send transactional emails using the Resend API.
- **PDF Brochure:** Generate and download property brochures.
- **External Properties:** Explore additional property listings through an external API.
- **Responsive Design:** Access the application across different screen sizes.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- React Leaflet

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Resend API
- PDFKit

### Cloud Services and Deployment
- Cloudinary – Image storage
- MongoDB Atlas – Database
- Render – Backend deployment
- Netlify – Frontend deployment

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
git clone https://github.com/saurabh-2414/SmartEstate.git
cd SmartEstate
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender
FRONTEND_URL=http://localhost:3000

UNTERA_API_KEY=your_untera_api_key
```

Configure the credentials according to the services you use. The external property API key is required only if you use that integration.

Start the backend:

```bash
npm start
```

The backend runs at `http://localhost:5000` when using the local PORT configuration.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run start
```

The frontend runs at `http://localhost:3000`.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects restricted API routes.
- Sensitive credentials are stored in environment variables.
- Helmet provides HTTP security headers.
- CORS is configured for frontend-backend communication.

**Note:** Never commit `.env` files or expose API keys and database credentials in the repository.

## My Contribution

My primary contribution to SmartEstate focused on frontend development and integration.

- Developed responsive user interfaces using React.js.
- Implemented property listing, search, and property details pages.
- Integrated REST APIs using Axios.
- Implemented navigation and protected routes using React Router.
- Integrated property image galleries and interactive maps.
- Worked on booking, Contact Owner, and user authentication flows.
- Improved frontend-backend communication and resolved integration issues.

## Project Purpose

SmartEstate was developed as an academic major project to gain practical experience with React.js, REST APIs, database integration, authentication, cloud services, and full-stack application deployment.