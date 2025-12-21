# HomeCast API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
```
POST /auth/signup
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Login User
```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## Properties Endpoints

### List All Properties
```
GET /properties
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `minPrice` | number | Minimum price filter |
| `maxPrice` | number | Maximum price filter |
| `minSize` | number | Minimum size (sqft) |
| `maxSize` | number | Maximum size (sqft) |
| `propertyType` | string | Property type (HDB, Condo, EC, Landed) |
| `bedrooms` | number | Number of bedrooms |
| `town` | string | Town/location filter |
| `sort` | string | Sort field (price, name, id) |
| `order` | string | Sort order (asc, desc) |

**Response:** `200 OK`
```json
{
  "properties": [...],
  "total": 10000,
  "page": 1,
  "totalPages": 500
}
```

### Get Property by ID
```
GET /properties/:id
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Beautiful HDB Flat",
  "price": 450000,
  "size": 1200,
  "bedrooms": 3,
  "property_type": "HDB",
  "town": "Tampines",
  "latitude": 1.3521,
  "longitude": 103.9198,
  "description": "...",
  "image_url": "..."
}
```

### Search by MRT Station
```
GET /properties/mrt/:station
```

Finds properties within 2km radius of the specified MRT station using Haversine formula.

**Response:** `200 OK`
```json
{
  "properties": [...],
  "station": "Tampines",
  "radius_km": 2
}
```

### Search by Town
```
GET /properties/town/:town
```

---

## Favourites Endpoints

*All endpoints require authentication*

### Get User Favourites
```
GET /favourites
```

### Add to Favourites
```
POST /favourites
```

**Request Body:**
```json
{
  "property_id": 123
}
```

### Remove from Favourites
```
DELETE /favourites/:property_id
```

---

## Inquiries Endpoints

### Submit Inquiry
```
POST /inquiries
```

**Request Body:**
```json
{
  "property_id": 123,
  "agent_id": 5,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "91234567",
  "message": "I'm interested in this property..."
}
```

### Get Agent Inquiries (Agent Auth Required)
```
GET /inquiries
```

### Get Inquiry Count (Agent Auth Required)
```
GET /inquiries/count
```

---

## Agent Endpoints

### Agent Registration
```
POST /agent/signup
```

**Request Body:**
```json
{
  "name": "Jane Agent",
  "email": "jane@agency.com",
  "password": "securepassword",
  "license_id": "CEA12345"
}
```

### Agent Login
```
POST /agent/login
```

### Get Agent Listings (Agent Auth Required)
```
GET /agent/listings
```

### Create Listing (Agent Auth Required)
```
POST /agent/listings
```

### Update Listing (Agent Auth Required)
```
PUT /agent/listings/:id
```

### Delete Listing (Agent Auth Required)
```
DELETE /agent/listings/:id
```

---

## Scoring Endpoint

### Calculate Property Scores
```
POST /scoring
```

Calculates personalized property scores based on user survey preferences.

**Request Body:**
```json
{
  "budget_min": 300000,
  "budget_max": 500000,
  "preferred_region": "East",
  "property_type": "HDB",
  "bedrooms": 3,
  "amenities": {
    "schools": 5,
    "mrt": 4,
    "parks": 3,
    "gyms": 2,
    "clinics": 3,
    "hawkers": 4
  }
}
```

**Response:** `200 OK`
```json
{
  "properties": [
    {
      "id": 1,
      "name": "...",
      "score": 8.5,
      "price": 450000,
      ...
    }
  ]
}
```

---

## Amenities Endpoints

### Nearest Schools
```
GET /amenities/schools?lat=1.35&lng=103.9
```

### Nearest MRT
```
GET /amenities/mrt?lat=1.35&lng=103.9
```

### Nearest Parks
```
GET /amenities/parks?lat=1.35&lng=103.9
```

### Nearest Gyms
```
GET /amenities/gyms?lat=1.35&lng=103.9
```

### Nearest Clinics
```
GET /amenities/clinics?lat=1.35&lng=103.9
```

### Nearest Hawker Centres
```
GET /amenities/hawkers?lat=1.35&lng=103.9
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "error": "Error message description"
}
```

**Common Status Codes:**
| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| Login | 5 requests per 15 minutes |
| Signup | 3 requests per hour |
| Admin Login | 3 requests per 30 minutes |
| General API | No limit (recommended: 100 req/min) |
