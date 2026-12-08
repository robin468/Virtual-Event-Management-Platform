# Virtual Event Management System

A comprehensive backend system for managing virtual events with user authentication, event scheduling, and participant management. Built with Node.js, Express.js, and in-memory data storage.

## 🚀 Features

### User Authentication
- **Secure Registration & Login**: bcrypt password hashing with JWT token-based authentication
- **Role-Based Access Control**: Distinct roles for event organizers and attendees
- **Protected Routes**: Middleware-based authorization for secure endpoints

### Event Management
- **CRUD Operations**: Create, Read, Update, and Delete events
- **Event Details**: Store title, description, date, time, duration, and participant limits
- **Organizer Controls**: Only event creators can modify or delete their events
- **Event Discovery**: Browse all events, upcoming events, or events by organizer

### Participant Management
- **Event Registration**: Users can register for events with capacity checking
- **Email Notifications**: Automatic confirmation emails upon successful registration
- **Registration Management**: View registered events and unregister when needed
- **Participant Lists**: View all participants for any event

### Technical Features
- **In-Memory Storage**: Fast data access using arrays and objects (easily replaceable with database)
- **Input Validation**: Comprehensive request validation using express-validator
- **Async Operations**: Promises and async/await for email notifications
- **RESTful API**: Well-structured endpoints following REST conventions
- **Comprehensive Testing**: 43 test cases with 77%+ code coverage

## 📋 Requirements

- Node.js (v14 or higher)
- npm (v6 or higher)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd virtual_event_management_system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=3000
   NODE_ENV=development
   
   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRES_IN=24h
   
   # Email Configuration (Optional - will simulate if not configured)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-specific-password
   EMAIL_FROM=noreply@virtualevent.com
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
The server will start on `http://localhost:3000` with auto-reload enabled.

### Production Mode
```bash
npm start
```

### Running Tests
```bash
npm test
```
This runs the full test suite with coverage report.

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register a New User
```http
POST /api/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "attendee"  // or "organizer"
}
```

**Response (201)**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "role": "attendee",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "registeredEvents": []
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get User Profile
```http
GET /api/profile
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "role": "attendee",
      "registeredEvents": [1, 2, 3]
    }
  }
}
```

### Event Endpoints

#### Create an Event (Organizers Only)
```http
POST /api/events
Authorization: Bearer <organizer-token>
Content-Type: application/json

{
  "title": "Web Development Workshop",
  "description": "Learn modern web development with React and Node.js",
  "date": "2024-12-25",
  "time": "14:00",
  "duration": 120,
  "maxParticipants": 50
}
```

**Response (201)**:
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "event": {
      "id": 1,
      "title": "Web Development Workshop",
      "description": "Learn modern web development...",
      "date": "2024-12-25",
      "time": "14:00",
      "duration": 120,
      "maxParticipants": 50,
      "organizerId": 1,
      "participants": [],
      "status": "upcoming",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### Get All Events
```http
GET /api/events
```

**Response (200)**:
```json
{
  "success": true,
  "count": 2,
  "data": {
    "events": [
      {
        "id": 1,
        "title": "Web Development Workshop",
        "organizer": {
          "id": 1,
          "name": "John Organizer",
          "email": "organizer@example.com"
        },
        ...
      }
    ]
  }
}
```

#### Get Upcoming Events
```http
GET /api/events/upcoming
```

#### Get Single Event
```http
GET /api/events/:id
```

**Response (200)**:
```json
{
  "success": true,
  "data": {
    "event": {
      "id": 1,
      "title": "Web Development Workshop",
      "organizer": {
        "id": 1,
        "name": "John Organizer",
        "email": "organizer@example.com"
      },
      "participantDetails": [
        {
          "id": 2,
          "name": "Jane Attendee",
          "email": "jane@example.com"
        }
      ],
      ...
    }
  }
}
```

#### Get My Events (Organizers Only)
```http
GET /api/events/my-events
Authorization: Bearer <organizer-token>
```

#### Update an Event (Event Owner Only)
```http
PUT /api/events/:id
Authorization: Bearer <organizer-token>
Content-Type: application/json

{
  "title": "Updated Event Title",
  "description": "Updated description",
  "status": "completed"
}
```

#### Delete an Event (Event Owner Only)
```http
DELETE /api/events/:id
Authorization: Bearer <organizer-token>
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

### Participant Management Endpoints

#### Register for an Event
```http
POST /api/events/:id/register
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Successfully registered for event. Confirmation email sent.",
  "data": {
    "event": { ... },
    "registrationConfirmed": true
  }
}
```

**Note**: A confirmation email will be sent automatically upon successful registration.

#### Unregister from an Event
```http
DELETE /api/events/:id/register
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "message": "Successfully unregistered from event"
}
```

#### Get My Registrations
```http
GET /api/events/my-registrations
Authorization: Bearer <token>
```

**Response (200)**:
```json
{
  "success": true,
  "count": 2,
  "data": {
    "events": [
      {
        "id": 1,
        "title": "Web Development Workshop",
        "organizer": { ... },
        ...
      }
    ]
  }
}
```

#### Get Event Participants
```http
GET /api/events/:id/participants
```

**Response (200)**:
```json
{
  "success": true,
  "count": 3,
  "maxParticipants": 50,
  "data": {
    "participants": [
      {
        "id": 2,
        "name": "Jane Attendee",
        "email": "jane@example.com"
      }
    ],
    "spotsAvailable": 47
  }
}
```

## 🏗️ Project Structure

```
virtual_event_management_system/
├── src/
│   ├── config/
│   │   └── env.js                 # Environment configuration
│   ├── controllers/
│   │   ├── authController.js      # Authentication logic
│   │   ├── eventController.js     # Event management logic
│   │   └── participantController.js # Participant management logic
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT verification & authorization
│   ├── models/
│   │   ├── userModel.js           # User data model (in-memory)
│   │   └── eventModel.js          # Event data model (in-memory)
│   ├── routes/
│   │   ├── authRoutes.js          # Authentication routes
│   │   └── eventRoutes.js         # Event & participant routes
│   ├── utils/
│   │   ├── authUtils.js           # Password hashing & JWT utilities
│   │   ├── emailService.js        # Email notification service
│   │   └── validators.js          # Input validation rules
│   ├── app.js                     # Express app configuration
│   └── server.js                  # Server entry point
├── tests/
│   ├── auth.test.js               # Authentication tests
│   ├── events.test.js             # Event management tests
│   └── participants.test.js       # Participant management tests
├── .env.example                   # Environment variables template
├── .gitignore
├── jest.config.js                 # Jest configuration
├── package.json
└── README.md
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **JWT Authentication**: Stateless authentication with configurable expiration
- **Input Validation**: Server-side validation for all user inputs
- **Role-Based Authorization**: Middleware checks for organizer-only actions
- **Ownership Verification**: Users can only modify their own events
- **SQL Injection Prevention**: N/A (in-memory storage, but patterns support safe DB migration)

## 🧪 Testing

The project includes comprehensive test coverage:

- **43 Test Cases** covering:
  - User registration and login flows
  - Token-based authentication
  - Event CRUD operations
  - Participant management
  - Authorization checks
  - Input validation
  - Edge cases and error handling

**Run tests with coverage:**
```bash
npm test
```

**Test Coverage Summary:**
- Overall: 77.67%
- Controllers: 75.4%
- Models: 89.41%
- Middleware: 75.6%
- Routes: 100%

## 📧 Email Notifications

The system sends HTML-formatted email notifications for:
- Event registration confirmations (with event details)
- Welcome emails for new users (optional)

**Email Configuration:**
- If email credentials are not configured, emails are simulated in the console
- Supports any SMTP server (Gmail example provided)
- For Gmail, use App-Specific Passwords (not your regular password)

**To enable real emails:**
1. Configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD` in `.env`
2. For Gmail: Enable 2FA and generate an App Password
3. Restart the server

## 🔄 Data Persistence

Currently uses **in-memory storage** for rapid prototyping. Data is lost on server restart.

**To add database persistence:**
1. Choose your database (MongoDB, PostgreSQL, MySQL, etc.)
2. Replace model implementations in `src/models/`
3. Keep the same interface/methods for minimal controller changes
4. Install database driver: `npm install mongoose` or `npm install pg`

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (e.g., duplicate email)
- `500` - Internal Server Error

## 🎯 Usage Examples

### Complete User Flow Example

```bash
# 1. Register as an organizer
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "organizer@example.com",
    "password": "password123",
    "name": "Event Organizer",
    "role": "organizer"
  }'

# Save the token from response
export ORGANIZER_TOKEN="<token-from-response>"

# 2. Create an event
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Workshop",
    "description": "Learn React from scratch",
    "date": "2024-12-20",
    "time": "14:00",
    "duration": 120,
    "maxParticipants": 30
  }'

# 3. Register as an attendee
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "attendee@example.com",
    "password": "password123",
    "name": "John Attendee",
    "role": "attendee"
  }'

export ATTENDEE_TOKEN="<token-from-response>"

# 4. Browse events
curl http://localhost:3000/api/events

# 5. Register for the event
curl -X POST http://localhost:3000/api/events/1/register \
  -H "Authorization: Bearer $ATTENDEE_TOKEN"

# 6. View my registrations
curl http://localhost:3000/api/events/my-registrations \
  -H "Authorization: Bearer $ATTENDEE_TOKEN"
```

## 🛣️ Roadmap / Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Event categories and tags
- [ ] Search and filter functionality
- [ ] Event reminders via email
- [ ] File uploads for event images
- [ ] Real-time updates with WebSockets
- [ ] Event analytics dashboard
- [ ] Calendar integration (iCal/Google Calendar)
- [ ] Rate limiting and API throttling
- [ ] Pagination for large datasets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Submit a Pull Request

## 📝 License

ISC

## 👥 Author

Developed as part of the Airtribe Backend Development course.

## 🐛 Known Issues

- Data is not persisted (in-memory storage)
- Email simulation in console when SMTP not configured
- No pagination on event lists (suitable for small datasets)

## 📞 Support

For issues and questions:
1. Check existing documentation
2. Review test cases for usage examples
3. Create an issue on GitHub

---

**Happy Event Managing! 🎉**
