# AEGIS - Advanced Emergency Geospatial Intelligence System

Rapid disaster intelligence from satellite data. Real-time analysis, explainable AI, and operational decision support for emergency management.

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### Setup

```bash
# Clone and enter the project
cd aegis

# Backend setup
cd aegis-backend
pip install -r requirements.txt
cp ../.env.example .env

# Frontend setup
cd ../aegis-ui
npm install
npm run build

# Start the server
cd ../aegis-backend
python app.py
```

Open **http://localhost:5000** in your browser.

### Demo Credentials

| Role     | Username | Password      | Capabilities                          |
|----------|----------|---------------|---------------------------------------|
| ADMIN    | admin    | admin12345    | Full access, user management, security dashboard |
| ANALYST  | analyst  | analyst12345  | Manage analyses, inspect data         |
| USER     | user     | user12345     | View events, run analysis, view results |

**Register a new account** to start with USER role, or use the pre-seeded accounts above.

### Demo Mode

AEGIS runs in **demo mode** by default (no external API keys required). Pre-loaded disaster events use simulated satellite data. To connect to live satellite providers, set the API keys in `.env`:

```bash
NASA_FIRMS_API_KEY=your_key_here
SENTINEL_CLIENT_ID=your_id_here
SENTINEL_CLIENT_SECRET=your_secret_here
```

## Architecture

```
aegis/
  aegis-backend/           Flask + Python API
    app.py                 Main application, middleware, static serving
    models/database.py     SQLAlchemy ORM, 8 tables
    middleware/auth.py      Argon2id hashing, RBAC, session management
    middleware/rate_limiter.py   Sliding window rate limiter
    engine/analysis_engine.py    NDVI/NDWI, ML classification, priority ranking
    engine/demo_data.py    5 pre-loaded disaster events
    routes/auth.py         Registration, login, logout, sessions
    routes/events.py       Event CRUD, analysis pipeline, zone details
    routes/admin.py        User management, security dashboard, audit logs

  aegis-ui/                React + Vite SPA
    src/pages/             Landing, Login, Register, Dashboard, Analysis, Settings, Admin, Terms, Privacy
    src/components/        Map (Leaflet), Navbar, SkeletonLoader
    src/contexts/          AuthContext (session state)
    src/styles/            CSS design system (dark emergency theme)
```

### Data Flow

```
User -> React SPA -> Flask API -> Analysis Engine -> SQLite DB
                |                    |
                |                    v
                |            NDVI/NDWI Computation
                |            ML Severity Classification
                |            Zone Detection
                |            Priority Ranking
                |            Population/Infrastructure Estimation
                v
          Interactive Map (Leaflet)
```

## Features

### Working Demo
1. Register or login with demo credentials
2. View 5 pre-loaded disaster events on the dashboard
3. Click "Analyze" on any event
4. Watch the analysis progress bar complete
5. See the interactive map with damage zones
6. Review explainable priority rankings
7. Inspect NDVI/NDWI satellite indices (before/after)
8. Click a zone to see population exposure and infrastructure scores
9. Check the admin dashboard (requires ADMIN role)

### Analysis Pipeline
- **NDVI computation**: Normalized Difference Vegetation Index
- **NDWI computation**: Normalized Difference Water Index
- **ML classification**: Severity scoring with factor breakdown
- **Zone detection**: Damage, evacuation, and safe zones
- **Priority ranking**: Weighted multi-factor scoring with explanations
- **Population exposure**: Density-based estimation per zone
- **Infrastructure scoring**: Roads, buildings, utilities, healthcare
- **Confidence metrics**: Data quality and classification confidence

### Disaster Types
- Flood (storm surge, river overflow, urban drainage)
- Wildfire (fire fronts, burn scars, smoke impact)
- Earthquake (epicenter impact, structural collapse, aftershock)
- Storm (wind damage, storm surge, flooding)

## Security

### Authentication
- Password hashing: Argon2id (memory-hard, resistant to GPU attacks)
- Session tokens: 48-byte URL-safe random tokens
- Sessions stored server-side with SHA-256 hashed tokens
- HTTP-only cookies with SameSite=Lax
- Account lockout after 5 failed attempts (15-minute window)

### Authorization
- Role-based access control: USER, ANALYST, ADMIN
- Every backend endpoint verifies authentication and permissions
- Frontend route protection is supplementary, not relied upon

### API Security
- Rate limiting on all endpoints (stricter for auth)
- CORS restricted to trusted origins
- Security headers on every response:
  - Content-Security-Policy
  - X-Content-Type-Options: nosniff
  - X-Frame-Options: DENY
  - X-XSS-Protection: 1; mode=block
  - Referrer-Policy: strict-origin-when-cross-origin
  - Permissions-Policy: camera=(), microphone=(), geolocation=()
- Input validation on all user-controlled parameters
- SQL injection protection via SQLAlchemy ORM (parameterized queries)
- XSS protection via React's default escaping and CSP

### Database Security
- ORM-based access (no raw SQL with user input)
- Foreign key constraints
- Indexed queries for performance
- Separate database file from application code

### Environment Variables
- `.env.example` documents all variables with REQUIRED/OPTIONAL/DEMO-ONLY labels
- Startup validation warns about missing variables
- API keys never exposed to frontend JavaScript
- `.env` excluded from version control

## Design System

- **Theme**: Dark emergency management command center
- **Font**: IBM Plex Sans (professional, legible)
- **Icons**: Lucide React (consistent, semantic)
- **Colors**: Restrained severity palette (red/orange/amber/green/gray)
- **Layout**: Operational dashboard (top nav, map + analysis panel)
- **Skeleton loaders**: Contextual loading states for all async components
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation, visible focus states, color+text+icon severity indicators

## API Endpoints

### Authentication
| Method | Endpoint                  | Auth Required | Description              |
|--------|---------------------------|---------------|--------------------------|
| POST   | /api/auth/register        | No            | Create account           |
| POST   | /api/auth/login           | No            | Sign in                  |
| POST   | /api/auth/logout          | Yes           | Sign out                 |
| GET    | /api/auth/me              | Yes           | Current user info        |
| POST   | /api/auth/change-password | Yes           | Update password          |
| POST   | /api/auth/logout-all      | Yes           | Terminate all sessions   |

### Events & Analysis
| Method | Endpoint                          | Auth Required | Role Required |
|--------|-----------------------------------|---------------|---------------|
| GET    | /api/events                       | Yes           | Any           |
| GET    | /api/events/:id                   | Yes           | Any           |
| POST   | /api/events                       | Yes           | ANALYST+      |
| POST   | /api/events/:id/analyze           | Yes           | Any           |
| GET    | /api/events/:id/zones/:zoneId     | Yes           | Any           |

### Admin
| Method | Endpoint                          | Auth Required | Role Required |
|--------|-----------------------------------|---------------|---------------|
| GET    | /api/admin/users                  | Yes           | ADMIN         |
| POST   | /api/admin/users                  | Yes           | ADMIN         |
| PUT    | /api/admin/users/:id/role         | Yes           | ADMIN         |
| POST   | /api/admin/users/:id/deactivate   | Yes           | ADMIN         |
| GET    | /api/admin/security               | Yes           | ADMIN         |
| GET    | /api/admin/audit                  | Yes           | ADMIN         |

### System
| Method | Endpoint      | Auth Required | Description       |
|--------|---------------|---------------|-------------------|
| GET    | /api/health   | No            | Health check      |

## Environment Variables

### Required
```bash
DATABASE_URL=aegis.db              # SQLite database path
SESSION_SECRET=<random_string>     # Session signing key (64+ chars)
```

### Optional
```bash
NASA_FIRMS_API_KEY=                # NASA FIRMS fire data (demo mode if empty)
SENTINEL_CLIENT_ID=                # ESA Sentinel Hub (demo mode if empty)
SENTINEL_CLIENT_SECRET=            # ESA Sentinel Hub (demo mode if empty)
PORT=5000                          # Server port
DEBUG=false                        # Debug mode (MUST be false in production)
FLASK_ENV=production               # Environment
```

### Spend Limits
```bash
MAX_ANALYSES_PER_USER_PER_DAY=20
MAX_EXTERNAL_API_REQUESTS_PER_DAY=1000
MAX_UPLOAD_SIZE_MB=10
MAX_BACKGROUND_JOBS=5
```

## Production Deployment

### Checklist
- [ ] Set `DEBUG=false`
- [ ] Set strong `SESSION_SECRET` (64+ random characters)
- [ ] Enable HTTPS (reverse proxy recommended)
- [ ] Set `FLASK_ENV=production`
- [ ] Configure CORS for production domain
- [ ] Set secure cookie flags (Secure=True)
- [ ] Run `npm run security:scan` for secrets
- [ ] Review audit logs regularly

## License

Internal use. Not for distribution without authorization.
