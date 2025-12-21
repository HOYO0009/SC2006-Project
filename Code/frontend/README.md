# HomeCast Frontend

A modern property search and management platform built with Next.js 14, React 18, and TypeScript.

## Technology Stack

- **Framework**: Next.js 14.x
- **UI Library**: React 18.x
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.x
- **UI Components**: shadcn/ui + Radix UI
- **Maps**: Leaflet + React Leaflet
- **Icons**: Lucide React
- **HTTP Client**: Fetch API

## Features

- 🏠 Property search and listings
- 🗺️ Interactive map with property locations
- 📊 Property preference survey with scoring algorithm
- ⭐ Favorites management
- 📍 Nearby amenities display (MRT, schools, parks, etc.)
- 👤 User authentication and profiles
- 🏢 Agent dashboard for property management
- 📧 Customer inquiry system
- 📱 Fully responsive design

## Prerequisites

- Node.js 18.x or later
- npm or pnpm package manager
- Backend API running on `http://localhost:4000`

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Available Scripts

### Development Mode
```bash
npm run dev
# or
pnpm dev
```
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### Production Build
```bash
npm run build
# or
pnpm build
```
Builds the application for production

### Start Production Server
```bash
npm run start
# or
pnpm start
```
Starts the production server (must run `build` first)

### Linting
```bash
npm run lint
# or
pnpm lint
```
Runs ESLint to check code quality

## Project Structure

```
frontend/
├── app/                          # Next.js 14 App Router
│   ├── layout.tsx               # Root layout component
│   ├── page.tsx                 # Home page
│   ├── globals.css              # Global styles
│   ├── login/                   # User login page
│   ├── signup/                  # User signup page
│   ├── properties/              # Property listings
│   │   └── [id]/               # Individual property details
│   ├── favourites/              # User favorites page
│   ├── map/                     # Map view page
│   ├── survey/                  # Property preference survey
│   ├── agent-login/             # Agent login page
│   ├── agent-signup/            # Agent signup page
│   └── agent-dashboard/         # Agent dashboard
│       ├── create-listing/     # Create property listing
│       ├── my-listings/        # Agent's listings
│       └── inquiries/          # Customer inquiries
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── navigation.tsx           # Main navigation bar
│   ├── search-section.tsx       # Property search component
│   ├── property-listings.tsx    # Property list display
│   ├── property-details.tsx     # Property detail view
│   ├── map-view.tsx            # Map component
│   ├── survey-form.tsx         # Survey form
│   ├── login-form.tsx          # User login form
│   ├── signup-form.tsx         # User signup form
│   ├── create-listing-form.tsx # Agent listing form
│   └── contact-agent-dialog.tsx # Inquiry form
├── hooks/                        # Custom React hooks
│   ├── use-favourites.ts        # Favorites management
│   ├── use-toast.ts             # Toast notifications
│   └── use-mobile.ts            # Mobile detection
├── lib/                          # Utility functions
│   └── utils.ts                 # Helper utilities
├── public/                       # Static assets
├── styles/                       # Additional styles
└── next.config.mjs              # Next.js configuration
```

## Key Components

### Pages

- **Home** (`app/page.tsx`): Landing page with search functionality
- **Properties** (`app/properties/page.tsx`): Property listings with filters
- **Property Details** (`app/properties/[id]/page.tsx`): Individual property view with amenities
- **Map** (`app/map/page.tsx`): Interactive map showing all properties
- **Survey** (`app/survey/page.tsx`): User preference survey for property matching
- **Favourites** (`app/favourites/page.tsx`): Saved properties
- **Agent Dashboard** (`app/agent-dashboard/page.tsx`): Agent management interface

### Components

- **Navigation**: Responsive navigation bar with authentication state
- **SearchSection**: Property search with MRT/town filters
- **PropertyListings**: Grid view of properties with pagination
- **PropertyDetails**: Detailed property information with nearby amenities
- **MapView**: Leaflet-based interactive map
- **SurveyForm**: Multi-step survey for property preferences
- **ContactAgentDialog**: Customer inquiry form

### Custom Hooks

- **useFavourites**: Manages user's favorite properties
- **useToast**: Toast notification system
- **useMobile**: Responsive design helper

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:4000` |

## API Integration

The frontend communicates with the backend via REST API:

- Authentication: `/api/auth/*`
- Properties: `/api/properties/*`
- Inquiries: `/api/inquiries/*`
- Favourites: `/api/favourites/*`
- Amenities: `/api/*/nearest`
- Scoring: `/api/scoring/calculate`

## Styling Guidelines

### Tailwind CSS

This project uses Tailwind CSS for styling. Key utilities:

- Layout: `flex`, `grid`, `container`
- Spacing: `p-*`, `m-*`, `gap-*`
- Typography: `text-*`, `font-*`
- Colors: Theme-based color palette
- Responsive: `md:*`, `lg:*`, `xl:*`

### Component Styling

- Use shadcn/ui components for consistency
- Apply Tailwind utilities for custom styling
- Follow mobile-first responsive design
- Use CSS variables for theming

## State Management

- **Local State**: React useState for component-level state
- **Global State**: LocalStorage for user session and favorites
- **Server State**: Fetch API with manual cache management

## Routing

Next.js App Router (v14) for:
- File-based routing
- Server and client components
- Dynamic routes with `[id]` folders
- Nested layouts

## Authentication Flow

1. User/Agent logs in via login form
2. Backend returns JWT token and user data
3. Token stored in localStorage
4. Subsequent requests include user data
5. Protected routes check for valid session
6. Logout clears localStorage

## Map Integration

Uses Leaflet with OpenStreetMap tiles:

- Interactive property markers
- Custom marker icons
- Zoom and pan controls
- Responsive map sizing
- Geocoding via Nominatim API

## Performance Optimization

- Server-side rendering with Next.js
- Image optimization with Next.js Image
- Code splitting per route
- Lazy loading for maps
- Debounced search inputs
- Limited query results (max 1000 properties)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Configure environment variables
4. Deploy automatically

### Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm run start
```

3. Serve on port 3000 or configure with environment variable

## Troubleshooting

### Map not loading
- Check internet connection
- Verify Leaflet CSS is imported
- Check browser console for errors

### API requests failing
- Verify backend is running on port 4000
- Check CORS configuration
- Verify API URL in environment variables

### Build errors
- Clear `.next` directory
- Delete `node_modules` and reinstall
- Check Node.js version (18+)

## Contributing

1. Follow TypeScript best practices
2. Use ESLint configuration
3. Write meaningful component names
4. Comment complex logic
5. Test on multiple browsers
6. Ensure mobile responsiveness

## License

This project is part of the HomeCast application.
