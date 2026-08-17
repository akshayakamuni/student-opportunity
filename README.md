# Student Opportunity Pro 🎓

A full-stack platform for students to discover, apply to, and track career opportunities.

## Project Structure

```
student_opportunity_pro/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx         # Main application component
│   │   ├── App.css         # Application styles
│   │   ├── main.jsx        # React entry point
│   │   └── index.css       # Global styles
│   ├── index.html          # HTML template
│   ├── package.json        # Client dependencies
│   └── vite.config.js      # Vite configuration
│
└── server/                  # Express.js backend
    ├── models/
    │   ├── User.js         # User schema
    │   ├── Opportunity.js  # Opportunity schema
    │   ├── Application.js  # Application schema
    │   ├── Preparation.js  # Preparation schema
    │   └── Resource.js     # Resource schema
    ├── server.js           # Express server setup
    ├── package.json        # Server dependencies
    └── .env                # Environment variables (MongoDB URI)
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB database with connection URI

### Installation

#### 1. Backend Setup
```bash
cd server
npm install
```

Create/update `.env` file with your MongoDB URI:
```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the server:
```bash
npm start
```

Server will run on `http://localhost:5000`

#### 2. Frontend Setup
```bash
cd client
npm install
```

Start the development server:
```bash
npm run dev
```

Client will run on `http://localhost:5173` (default Vite port)

## Features

### Current
- Modern tabbed interface for navigation
- Sections for:
  - **Opportunities**: Browse available opportunities
  - **Applications**: Track submitted applications
  - **Profile**: Manage user profile
  - **Resources**: Access learning resources

### Database Models

**User**
- Personal information (name, email, password, branch, year)
- Skills, interests, preferred roles
- Resume
- Timestamps (createdAt, updatedAt)

**Opportunity**
- Job/internship details (title, organization, type, description)
- Requirements (skills, eligibility)
- Deadline and application link
- Location and resources
- Status tracking
- Timestamps

**Application**
- Links user to opportunity
- Status (Saved, Applied, Rejected, etc.)
- Important dates (applied, OA, interview)
- Timestamps

**Preparation**
- Tracks preparation for opportunities
- Topics and completed topics
- Completion percentage and readiness score
- Timeline (start date, target date)
- Timestamps

**Resource**
- Learning resources (title, topic, type, URL)
- Description
- Timestamps

## API Endpoints (Available)

### Current
- `GET /` - Check if API is running
- `POST /api/test-user` - Test user creation

### To Be Implemented
- User authentication endpoints
- CRUD operations for Opportunities
- CRUD operations for Applications
- CRUD operations for Preparation tracking
- CRUD operations for Resources

## Development Notes

### Technology Stack
- **Frontend**: React 19, Vite, CSS3
- **Backend**: Express.js, Node.js
- **Database**: MongoDB with Mongoose
- **Middleware**: CORS, express.json()

### Recent Updates
- Added CORS support for frontend-backend communication
- Implemented proper error handling middleware
- Added timestamps to all database models
- Created responsive UI with modern design
- Added navigation tabs for main features

## Next Steps

1. Implement authentication (JWT, bcrypt)
2. Create API routes for all models
3. Add form validation middleware
4. Implement frontend components for each feature
5. Add React hooks for API data fetching
6. Deploy to production (Heroku/Vercel/AWS)

## Troubleshooting

### Server won't start
- Check if MongoDB URI is correct in `.env`
- Ensure port 5000 is not in use
- Verify all dependencies are installed (`npm install`)

### CORS errors
- Ensure server has CORS middleware enabled
- Check if frontend URL is properly configured

### Cannot connect to MongoDB
- Verify connection string format
- Check if MongoDB cluster is accessible
- Ensure IP is whitelisted in MongoDB Atlas

## License

ISC
