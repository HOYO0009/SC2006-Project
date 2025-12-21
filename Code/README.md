# HomeCast - Real Estate Property Finder

A full-stack real estate application for finding and managing properties in Singapore.

## Features

- 🏠 Browse 10,000+ properties with detailed information
- 🗺️ Interactive map with property markers and clustering
- ⭐ Save favorite properties
- 🔍 Advanced search and filtering
- 📊 Property matching based on user preferences
- 📱 Responsive design for mobile and desktop
- 🔐 User authentication (User & Agent accounts)
- 🏢 Agent dashboard with inquiry management
- 📝 Property listings management for agents

## Tech Stack

**Frontend:** Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui, Leaflet  
**Backend:** Node.js, Express.js, MySQL  
**Authentication:** JWT with bcrypt  
**Maps:** Leaflet with React Leaflet Cluster  
**Deployment:** GitHub Codespaces ready

## Project Structure

```
HomeCast/
├── frontend/                 # Next.js 14 application
│   ├── app/                 # App router pages
│   │   ├── page.tsx        # Home page
│   │   ├── login/          # Login page
│   │   ├── signup/         # Signup page
│   │   ├── properties/     # Property listings
│   │   ├── map/            # Map view
│   │   ├── favourites/     # User favorites
│   │   ├── survey/         # Property preference survey
│   │   └── agent-dashboard/ # Agent dashboard
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── navigation.tsx  # Navigation bar
│   │   ├── property-*.tsx  # Property components
│   │   ├── map-*.tsx       # Map components
│   │   └── *.tsx           # Other components
│   ├── lib/                # Utilities
│   ├── hooks/              # Custom React hooks
│   └── public/             # Static assets
│
├── backend/                 # Node.js + Express API
│   └── src/
│       ├── index.js        # Express server entry
│       ├── db.js           # MySQL connection pool
│       └── routes/         # API endpoints
│           ├── auth.js     # Authentication routes
│           ├── properties.js # Property routes
│           ├── favourites.js # Favorites routes
│           ├── inquiries.js  # Inquiry routes
│           ├── scoring.js    # Property scoring engine
│           └── amenities.js  # Nearby amenities
│
├── database/               # MySQL schema and data
│   ├── init.sql           # Database initialization
│   ├── properties.sql     # Property data (~10k records)
│   ├── mrt_exits.sql      # MRT station data
│   ├── parks.sql          # Parks data
│   └── hawkers.sql        # Hawker centre data
│
└── scripts/               # Data sync and utilities
    ├── startupSync.js     # Initial hawker centres sync
    ├── autoSyncProperties.js    # Sync property data
    ├── autoSyncMRTExits.js      # Sync MRT data
    ├── autoSyncParks.js         # Sync parks data
    ├── autoSyncSchools.js       # Sync schools data
    ├── autoSyncGyms.js          # Sync gyms data
    ├── autoSyncClinics.js       # Sync clinics data
    └── autoSyncHawkerCentres_NEW.js # Sync hawker centres
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18 or higher ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **pnpm** (for frontend): `npm install -g pnpm`
- **MySQL** 8.0 or higher ([Download](https://dev.mysql.com/downloads/mysql/))
- **Git** ([Download](https://git-scm.com/downloads))

## Local Development Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/homecast.git
cd homecast
```

### Step 2: Install Dependencies

Install dependencies for all parts of the project:

```bash
# Install root dependencies (if any)
npm install

# Install frontend dependencies
cd frontend
pnpm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..
```

### Step 3: Set Up MySQL Database

**Option A: Using MySQL Command Line**

```bash
# Start MySQL service (if not running)
# Windows: Start MySQL service from Services
# macOS: brew services start mysql
# Linux: sudo systemctl start mysql

# Create database and import schema (this will create all tables)
mysql -u root -p < database/init.sql
```

**Option B: Using MySQL Workbench (GUI)**

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Click **Server** → **Data Import**
4. Select **Import from Self-Contained File**
5. Select `database/init.sql` and click **Start Import**

### Step 4: Configure Environment Variables

**Backend Configuration:**

```bash
# Copy the example file
cp backend/.env.example backend/.env

# Edit backend/.env with your settings
# Windows: notepad backend\.env
# macOS/Linux: nano backend/.env
```

Update `backend/.env` with your MySQL credentials:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=homecast
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=*
```

**Frontend Configuration:**

```bash
# Copy the example file
cp frontend/.env.example frontend/.env

# Edit frontend/.env
# Windows: notepad frontend\.env
# macOS/Linux: nano frontend/.env
```

Update `frontend/.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 5: Run Data Sync Scripts

These scripts populate the database with amenities data from Singapore government APIs:

```bash
# Sync hawker centres (startup data)
node scripts/startupSync.js

# Sync all amenities (optional - may take several minutes)
node scripts/autoSyncProperties.js
node scripts/autoSyncMRTExits.js
node scripts/autoSyncParks.js
node scripts/autoSyncSchools.js
node scripts/autoSyncGyms.js
node scripts/autoSyncClinics.js
node scripts/autoSyncHawkerCentres_NEW.js
```

**Note:** These scripts fetch real data from data.gov.sg APIs. They may take time depending on your internet connection.

### Step 6: Start the Application

You'll need **2 terminal windows** (or tabs):

**Terminal 1 - Backend Server:**

```bash
cd backend
npm start
```

Expected output:
```
Server running on port 3001
Connected to MySQL database
```

**Terminal 2 - Frontend Development Server:**

```bash
cd frontend
pnpm dev
```

Expected output:
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Step 7: Access the Application

Open your browser and navigate to:

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:3001](http://localhost:3001)

### Step 8: Create Test Accounts

**User Account:**
1. Go to [http://localhost:3000/signup](http://localhost:3000/signup)
2. Fill in the signup form
3. Login and test features

## GitHub Codespaces Setup

For cloud-based development without local setup:

1. Go to your GitHub repository
2. Click the green **Code** button
3. Select the **Codespaces** tab
4. Click **Create codespace on main**
5. Wait for the environment to build (3-5 minutes)

Once the codespace opens, run:

```bash
# Set up MySQL database
./scripts/setup-codespaces-db.sh

# Configure environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit .env files with codespace URLs
# Update NEXT_PUBLIC_API_URL to use your codespace forwarded port

# Start backend
cd backend && npm start

# In another terminal, start frontend
cd frontend && pnpm dev
```

Access forwarded ports from the **Ports** tab in Codespaces.

## Available Scripts

### Frontend Scripts

```bash
cd frontend

pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

### Backend Scripts

```bash
cd backend

npm start         # Start server with nodemon
npm run dev       # Development mode
```

### Data Sync Scripts

```bash
# From project root
node scripts/startupSync.js                    # Hawker centres
node scripts/autoSyncProperties.js             # Properties
node scripts/autoSyncMRTExits.js              # MRT stations
node scripts/autoSyncParks.js                 # Parks
node scripts/autoSyncSchools.js               # Schools
node scripts/autoSyncGyms.js                  # Gyms
node scripts/autoSyncClinics.js               # Clinics
node scripts/autoSyncHawkerCentres_NEW.js     # Updated hawker centres
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/agent/signup` - Agent registration
- `POST /api/auth/agent/login` - Agent login
- `GET /api/users/:id` - Get user details

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create property (Agent only)
- `PUT /api/properties/:id` - Update property (Agent only)
- `DELETE /api/properties/:id` - Delete property (Agent only)
- `GET /api/properties/agent/:agentId` - Get agent's properties
- `GET /api/properties/agent/:agentId/count` - Count agent's properties

### Favourites
- `POST /api/favourites` - Add to favorites
- `DELETE /api/favourites` - Remove from favorites
- `GET /api/favourites/:userId` - Get user's favorites

### Inquiries
- `POST /api/inquiries` - Submit inquiry
- `GET /api/inquiries/agent/:agentId` - Get agent's inquiries
- `GET /api/inquiries/agent/:agentId/count` - Count agent's inquiries
- `PATCH /api/inquiries/:id/status` - Update inquiry status

### Scoring
- `POST /api/scoring/calculate` - Calculate property scores based on preferences

### Amenities
- `GET /api/amenities/nearest-schools` - Get nearby schools
- `GET /api/amenities/nearest-mrt` - Get nearby MRT stations
- `GET /api/amenities/nearest-parks` - Get nearby parks
- `GET /api/amenities/nearest-gyms` - Get nearby gyms
- `GET /api/amenities/nearest-clinics` - Get nearby clinics
- `GET /api/amenities/nearest-hawkers` - Get nearby hawker centres

## Database Schema

Key tables:
- `users` - User accounts
- `agents` - Agent accounts
- `admins` - Admin accounts
- `properties` - Property listings
- `inquiries` - Customer inquiries to agents
- `favourites` - User's saved properties
- `mrt_exits` - MRT station locations
- `parks` - Park locations
- `schools` - School locations
- `gyms` - Gym locations
- `clinics` - Clinic locations
- `hawker_centres` - Hawker centre locations

See `database/init.sql` for full schema.

## Troubleshooting

### Port Already in Use

```bash
# Windows - Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### MySQL Connection Error

- Verify MySQL is running
- Check credentials in `backend/.env`
- Ensure database `homecast` exists
- Test connection: `mysql -u root -p -e "USE homecast;"`

### Module Not Found

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install

# For frontend
cd frontend
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Frontend Can't Connect to Backend

- Verify `NEXT_PUBLIC_API_URL` in `frontend/.env`
- Ensure backend is running on port 3001
- Check CORS settings in `backend/.env`

### Database Import Fails

```bash
# Check if database exists
mysql -u root -p -e "SHOW DATABASES;"

# Drop and recreate if needed
mysql -u root -p -e "DROP DATABASE IF EXISTS homecast; CREATE DATABASE homecast;"

# Re-import
mysql -u root -p homecast < database/init.sql
```

## Documentation

- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [GitHub Import Guide](scripts/GITHUB_IMPORT_GUIDE.txt)

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review [scripts/GITHUB_IMPORT_GUIDE.txt](scripts/GITHUB_IMPORT_GUIDE.txt)
- Open an issue on GitHub

---

**Built with ❤️ for Singapore's real estate market**
