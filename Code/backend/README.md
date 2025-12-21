# HomeCast Backend

RESTful API server for the HomeCast property management platform built with Node.js and Express.js.

## Technology Stack

- **Runtime**: Node.js 18.x
- **Framework**: Express.js 4.x
- **Database**: MySQL 8.0+
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Environment**: dotenv

## Features

- 🔐 JWT-based authentication for users and agents
- 🏠 Property CRUD operations
- 📧 Customer inquiry management
- ⭐ Favorites system
- 📍 Amenity proximity calculations
- 🎯 Property scoring algorithm based on user preferences
- 👥 User and agent management
- 🔒 Secure password hashing
- 🛡️ SQL injection prevention with parameterized queries

## Prerequisites

- Node.js 18.x or later
- MySQL 8.0 or later
- npm package manager

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=homecast
JWT_SECRET=your_jwt_secret_key
CORS_ORIGIN=http://localhost:3000
```

4. Initialize the database:
```bash
# Login to MySQL
mysql -u root -p

# Run the initialization script
source database/init.sql
```

## Database Setup

### Schema Initialization

The `database/init.sql` file creates:

- **users** table: Consumer accounts
- **agents** table: Real estate agent profiles
- **properties** table: Property listings
- **inquiries** table: Customer-agent communications
- **favourites** table: User saved properties
- **mrt_exits** table: MRT station locations
- **schools** table: School locations
- **parks** table: Park locations
- **gyms** table: Gym locations
- **clinics** table: Clinic locations
- **hawker_centres** table: Hawker centre locations
- **admins** table: Admin accounts

### Database Configuration

Edit your `.env` file with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=homecast
```

## Running the Server

### Development Mode

```bash
npm start
```

Server will run on `http://localhost:4000`

### Production Mode

Use a process manager like PM2:

```bash
# Install PM2 globally
npm install -g pm2

# Start the server
pm2 start src/index.js --name homecast-backend

# View logs
pm2 logs homecast-backend

# Restart
pm2 restart homecast-backend

# Stop
pm2 stop homecast-backend
```

## Project Structure

```
backend/
├── src/
│   ├── index.js                 # Main server file
│   ├── db.js                    # Database connection pool
│   └── routes/
│       ├── auth.js              # User authentication routes
│       ├── agent.js             # Agent authentication routes
│       ├── properties.js        # Property CRUD routes
│       ├── inquiries.js         # Inquiry management routes
│       ├── favourites.js        # Favorites routes
│       ├── amenities.js         # Amenity proximity routes
│       ├── scoring.js           # Property scoring algorithm
│       ├── admin.js             # Admin routes
│       └── logout.js            # Logout route
├── database/
│   └── init.sql                 # Database schema and seed data
├── .env                         # Environment variables (not in git)
├── .env.example                 # Environment template
└── package.json                 # Dependencies and scripts
```

## API Documentation

### Base URL

```
http://localhost:4000/api
```

### Authentication Endpoints

#### User Signup
```
POST /auth/signup
Body: { name, email, password, phone_number }
Response: { user: {...}, token }
```

#### User Login
```
POST /auth/login
Body: { email, password }
Response: { user: {...}, token }
```

#### Get User Profile
```
GET /users/:id
Response: { id, name, email, phone_number }
```

#### Agent Signup
```
POST /agent/signup
Body: { name, email, password, license_id, phone_number }
Response: { message }
```

#### Agent Login
```
POST /agent/login
Body: { email, password }
Response: { agentId, name, email, token }
```

### Property Endpoints

#### Get All Properties
```
GET /properties
Query: ?town=<town>&mrt=<station>&minPrice=<min>&maxPrice=<max>
Response: { properties: [...] }
```

#### Get Property by ID
```
GET /properties/:id
Response: { property object with agent details }
```

#### Create Property (Agent Only)
```
POST /properties
Body: { agent_id, block, street_name, town, flat_type, ... }
Response: { message, propertyId }
```

#### Get Agent's Listings Count
```
GET /agent/:agentId/listings/count
Response: { count }
```

### Inquiry Endpoints

#### Submit Inquiry
```
POST /inquiries
Body: { agentId, propertyId, customerName, customerEmail, customerPhone, message }
Response: { message, inquiryId }
```

#### Get Agent's Inquiries
```
GET /inquiries/agent/:agentId
Response: { inquiries: [...] }
```

#### Get Inquiry Count
```
GET /inquiries/agent/:agentId/count
Response: { count }
```

#### Update Inquiry Status
```
PATCH /inquiries/:id/status
Body: { status: 'new' | 'read' | 'replied' }
Response: { message }
```

### Favorites Endpoints

#### Get User Favorites
```
GET /favourites/:userId
Response: { favourites: [...] }
```

#### Add Favorite
```
POST /favourites
Body: { userId, propertyId }
Response: { message }
```

#### Remove Favorite
```
DELETE /favourites/:userId/:propertyId
Response: { message }
```

### Amenity Endpoints

All amenity endpoints follow the same pattern:

```
GET /<amenity_type>/nearest?address=<address>
```

Available amenity types:
- `/schools/nearest` - Returns 5 nearest schools
- `/mrt/nearest` - Returns nearest MRT exit
- `/clinics/nearest` - Returns nearest clinic
- `/hawkers/nearest` - Returns 3 nearest hawker centres
- `/parks/nearest` - Returns nearest park
- `/gyms/nearest` - Returns nearest gym

Response format:
```json
[
  {
    "name": "Amenity Name",
    "distance": 1234.56,
    "latitude": 1.234567,
    "longitude": 103.123456
  }
]
```

### Scoring Endpoint

#### Calculate Property Scores
```
POST /scoring/calculate
Body: {
  budget: { min, max },
  region: 'north' | 'south' | 'east' | 'west' | 'central',
  propertyTypes: ['hdb', 'condo', 'ec', 'landed'],
  bedrooms: ['1', '2', '3', '4', '5+'],
  amenityRatings: { school: 0-10, mrt: 0-10, ... }
}
Response: { properties: [...] } // Top 1000 scored properties
```

## Authentication Flow

1. User/Agent submits credentials
2. Server validates credentials against database
3. Password verified using bcrypt
4. JWT token generated with 7-day expiration
5. Token returned to client
6. Client includes token in subsequent requests
7. Server validates token for protected routes

## Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **JWT Authentication**: Secure token-based auth
- **SQL Injection Prevention**: Parameterized queries
- **CORS Protection**: Configured allowed origins
- **Input Validation**: Required field validation
- **Error Handling**: Consistent error responses

## Error Handling

Standard error response format:

```json
{
  "error": "Error message",
  "details": "Additional details (dev mode only)"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

## Database Connection

The backend uses MySQL connection pooling for efficient database access:

```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port number | Yes (default: 4000) |
| `DB_HOST` | MySQL host | Yes |
| `DB_USER` | MySQL username | Yes |
| `DB_PASSWORD` | MySQL password | Yes |
| `DB_NAME` | Database name | Yes |
| `JWT_SECRET` | Secret key for JWT | Yes |
| `CORS_ORIGIN` | Allowed frontend origin | Yes |

## CORS Configuration

CORS is configured to allow requests from the frontend:

```javascript
res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*')
res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS,PATCH')
res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
```

## Scoring Algorithm

Properties are scored based on user preferences:

**Score Components**:
- **Price Score** (25%): How well price matches budget
- **Location Score** (25%): Region preference match
- **Type Score** (15%): Property type preference
- **Bedroom Score** (15%): Bedroom count match
- **Amenities Score** (20%): Based on amenity importance ratings

**Formula**:
```
Final Score = (2.5 × price) + (2.5 × location) + (1.5 × type) + (1.5 × bedrooms) + (2.0 × amenities)
Maximum Score: 10.0
```

Results are sorted by score (descending) and limited to top 1000 properties.

## Distance Calculations

Haversine formula used for calculating distances between coordinates:

```javascript
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000 // Earth's radius in meters
  // ... Haversine calculation
  return distance // in meters
}
```

## Default Accounts

### Test User
- Email: `luqman@homecast.com`
- Password: `password123`

### Test Agent
- Email: `wei.jie@homecast.com`
- Password: `agent123`
- License ID: `L1234567A`

### Admin
- Email: `admin@homecast.com`
- Password: `homecast`

## Deployment

### Production Checklist

1. Set strong `JWT_SECRET` in production
2. Use environment-specific `.env` file
3. Enable HTTPS/SSL
4. Set up MySQL backups
5. Use process manager (PM2)
6. Configure reverse proxy (nginx)
7. Set up monitoring and logging
8. Implement rate limiting
9. Regular security updates

### PM2 Ecosystem File

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'homecast-backend',
    script: './src/index.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 4000
    }
  }]
}
```

Run with:
```bash
pm2 start ecosystem.config.js
```

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check credentials in `.env`
- Ensure database `homecast` exists
- Check firewall settings

### CORS Errors
- Verify `CORS_ORIGIN` matches frontend URL
- Check request headers
- Ensure OPTIONS requests are handled

### Authentication Issues
- Verify JWT_SECRET is set
- Check token expiration
- Validate user credentials

### Port Already in Use
```bash
# Find process using port 4000
netstat -ano | findstr :4000

# Kill the process (Windows)
taskkill /PID <process_id> /F

# Kill the process (Linux/Mac)
kill -9 <process_id>
```

## Testing

### Manual API Testing

Use tools like:
- Postman
- Thunder Client (VS Code extension)
- curl commands

Example curl request:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"luqman@homecast.com","password":"password123"}'
```

## Contributing

1. Follow Node.js best practices
2. Use async/await for database operations
3. Handle errors properly with try-catch
4. Use parameterized queries for SQL
5. Comment complex logic
6. Test API endpoints before committing

## License

This project is part of the HomeCast application.
