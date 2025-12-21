# HomeCast

A full-stack real estate platform for Singapore's housing market featuring 10,000+ property listings, interactive maps, and intelligent property recommendations.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat-square&logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange?style=flat-square&logo=mysql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)

## Features

### For Property Seekers
- **Advanced Search** - Filter by price, size, property type, bedrooms, and town
- **MRT Proximity Search** - Find properties within 2km of any MRT station using Haversine distance formula
- **Interactive Map** - Browse 10,000+ properties on a clustered Leaflet map
- **Nearby Amenities** - View nearest schools, MRT stations, parks, gyms, clinics, and hawker centers
- **Smart Recommendations** - Multi-factor scoring algorithm based on user preferences
- **Favorites** - Save and manage favorite properties

### For Agents
- **Listing Management** - Create, edit, and delete property listings
- **Inquiry Dashboard** - Track and respond to customer inquiries
- **Analytics** - View listing performance and inquiry statistics

### For Admins
- **User Management** - Manage platform users and agents
- **Secure Access** - Rate-limited authentication with role-based permissions

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod |
| **Backend** | Node.js, Express.js, JWT Authentication, bcrypt |
| **Database** | MySQL 8.0 with connection pooling |
| **Mapping** | Leaflet, React-Leaflet, MarkerCluster |
| **APIs** | data.gov.sg (amenities), Nominatim (geocoding) |

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Presentation Layer                         │
│   Auth UI │ Properties UI │ Favorites UI │ Map UI │ Agent UI   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                       App Logic Layer                            │
│  AuthController │ PropertyController │ FavouritesController     │
│  SurveyController │ AgentController │ GeocodingService          │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                      App Object Layer                            │
│         Domain Models: User, Property, Favourite, Agent         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                    Persistent Data Layer                         │
│              MySQL Database │ External Open Datasets             │
└─────────────────────────────────────────────────────────────────┘
```

<details>
<summary>View Full Architecture Diagram</summary>

![Architecture Diagram](Lab%205/Diagram%20Images/Architecture%20Diagram.png)

</details>

## Key Technical Implementations

### Property Scoring Algorithm
A weighted multi-factor scoring system that matches properties to user preferences:

```
Score = (2.5 × price) + (2.5 × location) + (1.5 × type) + (1.5 × bedrooms) + (2.0 × amenities)
```

- **Price Score (25%)** - Matches property price against user budget range
- **Location Score (25%)** - Region preference matching with Singapore town mapping
- **Property Type (15%)** - HDB, EC, Condo, Landed preference matching
- **Bedrooms (15%)** - Bedroom count with fuzzy matching
- **Amenities (20%)** - Based on user's amenity importance ratings

### Geolocation & Distance Calculations
- **Haversine Formula** - Calculates real-world distances between coordinates for MRT proximity search
- **Geocoding** - Nominatim API integration with rate limiting and fallback handling
- **Spatial Queries** - MySQL-based coordinate searches with optimized indexing

### Security
- **JWT Authentication** - Stateless authentication with 7-day token expiration
- **Password Hashing** - bcrypt with 10 salt rounds
- **Rate Limiting** - Protection against brute force attacks
  - Login: 5 attempts per 15 minutes
  - Signup: 3 attempts per hour
  - Admin: 3 attempts per 30 minutes
- **SQL Injection Prevention** - Parameterized queries throughout

## Database Schema

12 tables managing users, properties, and Singapore amenity data:

```
users          agents         admins         properties
  │              │              │                │
  └──────────────┴──────────────┴────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
   favourites      inquiries       amenities
                                  (mrt_exits, schools,
                                   parks, gyms, clinics,
                                   hawker_centres)
```

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/HomeCast.git
   cd HomeCast
   ```

2. **Set up the database**
   ```bash
   # Import the schema and data
   mysql -u root -p < Code/database/schema.sql
   ```

3. **Configure environment variables**
   ```bash
   # Backend
   cp Code/backend/.env.example Code/backend/.env
   # Edit with your database credentials and JWT secret

   # Frontend
   cp Code/frontend/.env.example Code/frontend/.env
   # Edit with your API URL
   ```

4. **Install dependencies**
   ```bash
   # Backend
   cd Code/backend && npm install

   # Frontend
   cd Code/frontend && npm install
   ```

5. **Start the development servers**
   ```bash
   # Backend (from Code/backend)
   npm run dev

   # Frontend (from Code/frontend)
   npm run dev
   ```

6. **Open the app**
   Navigate to `http://localhost:3000`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/signup` | POST | User registration |
| `/api/auth/login` | POST | User authentication |
| `/api/properties` | GET | List properties with filters |
| `/api/properties/mrt/:station` | GET | Properties near MRT station |
| `/api/favourites` | GET/POST/DELETE | Manage favorites |
| `/api/inquiries` | GET/POST | Customer inquiries |
| `/api/scoring` | POST | Calculate property scores |

<details>
<summary>View all API endpoints</summary>

See [docs/API.md](docs/API.md) for complete API documentation.

</details>

## Project Structure

```
HomeCast/
├── Code/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── routes/          # Express route handlers
│   │   │   ├── middleware/      # Auth & rate limiting
│   │   │   └── db.js            # Database connection
│   │   └── package.json
│   │
│   ├── frontend/
│   │   ├── app/                 # Next.js 14 App Router
│   │   ├── components/          # React components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── lib/                 # Utilities
│   │   └── package.json
│   │
│   └── database/
│       ├── schema.sql           # Database schema
│       └── *.js                 # Data sync scripts
│
└── Lab */                       # Project documentation & diagrams
```

## Documentation

- [Architecture Diagram](Lab%205/Diagram%20Images/Architecture%20Diagram.png)
- [Class Diagram](Lab%205/Diagram%20Images/Class%20Diagram.png)
- [Use Case Diagram](Lab%205/Diagram%20Images/Use%20Case%20Diagram.png)
- [Dialog Map (UI Flow)](Lab%205/Diagram%20Images/Dialog%20Map.png)

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Property data sourced from Singapore's open data initiatives
- Amenity data from [data.gov.sg](https://data.gov.sg)
- Geocoding powered by [Nominatim](https://nominatim.org)
