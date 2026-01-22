# Love Compass

A production-ready couples values discovery engine using a blind-swipe deck mechanic. Two partners complete the same Journey independently (12 randomly selected cards), then reveal a Compatibility Map showing shared values (North Stars) and differences (Terrain), with personalized conversation prompts (Compass Points).

## 🎯 Features

### Journey Flow (Simplified!)
- **No Onboarding Required**: Create a journey immediately after signup - no couple setup needed!
- **Create & Share**: Generate a unique journey with 12 random cards and share an invite link
- **Anyone Can Join**: The invite link works for anyone - they become your journey partner
- **Max 2 Participants**: Each journey connects exactly 2 people
- **Blind Results**: Neither partner can view results until BOTH complete all 12 cards
- **Progress Tracking**: Real-time visibility of your and your partner's completion status
- **Journey History**: View all past and current journeys with statuses and results
- **Smart Card Selection**: 56+ cards ensure variety and uniqueness in every journey

### Core Features
- **Blind Swipe Mechanic**: Swipe right (non-negotiable), up (important but flexible), or left (don't care)
- **Compatibility Mapping**: Visualize shared values and differences after both partners complete
- **Compass Points**: Get personalized conversation prompts for mismatched values
- **Date Night Ideas**: Curated suggestions based on shared values
- **4 Categories**: Digital Boundaries, Social Battery, Ex Factor, Money Mindset
- **56+ High-Quality Cards**: Real scenarios with thoughtful prompts (14 per category)
- **20+ Date Ideas**: Tagged and filterable by vibe

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- TailwindCSS + shadcn/ui components
- Framer Motion (smooth animations)
- React Router
- React Hook Form + Zod validation
- TanStack Query (React Query)
- Zustand (state management)

### Backend
- Node.js + TypeScript
- NestJS framework
- REST API (versioned /api/v1)
- MySQL 8
- Prisma ORM
- JWT authentication (access + refresh tokens)
- Bcrypt password hashing

### DevOps
- Docker Compose for local development
- Environment validation with Zod

## 📁 Project Structure

```
love-compass/
├── apps/
│   ├── api/                    # NestJS backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma  # Database schema
│   │   │   └── seed.ts        # Seed data
│   │   ├── src/
│   │   │   ├── auth/          # JWT authentication
│   │   │   ├── users/
│   │   │   ├── couples/       # Couple management & invites
│   │   │   ├── categories/
│   │   │   ├── decks/         # Deck & reveal logic
│   │   │   ├── responses/     # Card responses
│   │   │   └── date-ideas/
│   │   └── Dockerfile
│   │
│   └── web/                    # React frontend
│       ├── src/
│       │   ├── components/    # UI components
│       │   ├── pages/         # App pages
│       │   ├── lib/           # API client & utils
│       │   ├── store/         # Zustand stores
│       │   └── types/         # TypeScript types
│       └── Dockerfile
│
├── docker-compose.yml          # Full stack orchestration
├── package.json                # Workspace root
└── README.md
```

## 🚀 Quick Start with Docker

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm 9+

### 1. Clone the Repository

```bash
git clone <repository-url>
cd love-compass
```

### 2. Start Everything with Docker Compose

```bash
docker-compose up
```

This will:
- Start MySQL database on port 3306
- Start API server on http://localhost:3000
- Start web app on http://localhost:5173

### 3. Run Database Migrations & Seed Data

In a new terminal:

```bash
# Enter the API container
docker exec -it love-compass-api sh

# Run migrations
npm run prisma:migrate

# Seed the database
npm run prisma:seed

# Exit container
exit
```

### 4. Access the Application

Open your browser to **http://localhost:5173**

## 🔧 Local Development (Without Docker)

### 1. Setup MySQL

Install MySQL 8 and create a database:

```sql
CREATE DATABASE love_compass;
CREATE USER 'lovecompass'@'localhost' IDENTIFIED BY 'compasspass123';
GRANT ALL PRIVILEGES ON love_compass.* TO 'lovecompass'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install API dependencies
cd apps/api
npm install

# Install Web dependencies
cd ../web
npm install

cd ../..
```

### 3. Configure Environment Variables

**Backend** (`apps/api/.env`):

```env
DATABASE_URL="mysql://lovecompass:compasspass123@localhost:3306/love_compass"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production"
JWT_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"
NODE_ENV="development"
PORT=3000
```

**Frontend** (`apps/web/.env`):

```env
VITE_API_URL=http://localhost:3000/api/v1
```

### 4. Run Migrations & Seed

```bash
cd apps/api

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed
```

### 5. Start Development Servers

**Terminal 1 - API:**
```bash
cd apps/api
npm run dev
```

**Terminal 2 - Web:**
```bash
cd apps/web
npm run dev
```

Access the app at http://localhost:5173

## 📊 Database Schema

### Key Models

- **User**: Authentication and profile
- **Couple**: Two users paired together
- **CoupleMember**: Join table with roles (creator/member)
- **Invite**: Time-limited invite codes
- **Category**: Deck categories (Digital Boundaries, etc.)
- **Deck**: Collection of cards in a category
- **Card**: Individual scenario cards
- **Response**: User's choice for a card (NON_NEGOTIABLE, IMPORTANT_FLEXIBLE, DONT_CARE)
- **DeckCompletion**: Tracks when user finishes a deck
- **DateIdea**: Curated date suggestions with tags

## 🔑 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Create account
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user

### Couples
- `POST /api/v1/couples/create` - Create new couple
- `POST /api/v1/couples/invite` - Generate invite code
- `POST /api/v1/couples/join` - Join couple with code
- `GET /api/v1/couples/my-couple` - Get user's couple

### Decks
- `GET /api/v1/categories` - List categories
- `GET /api/v1/decks?categoryId=` - List decks
- `GET /api/v1/decks/:id` - Get deck details
- `GET /api/v1/decks/:id/cards` - Get deck cards
- `GET /api/v1/decks/:id/progress` - Get user progress
- `POST /api/v1/decks/:id/complete` - Mark deck complete
- `GET /api/v1/decks/:id/reveal` - Get compatibility reveal (both must complete first)

### Responses
- `POST /api/v1/responses` - Save card response

### Date Ideas
- `GET /api/v1/date-ideas?tags=` - Get date ideas (filterable by tags)

## 🎨 Design System

### Colors
- **Primary**: Rose/Pink gradient (`#e11d48` to `#ec4899`)
- **Backgrounds**: Subtle pink/purple gradients
- **Accents**: Yellow (North Stars), Purple (Terrain), Pink (Compass Points)

### Typography
- **Headings**: Space Grotesk (modern, geometric)
- **Body**: Inter (clean, readable)

### Components
- **Border Radius**: 1rem (rounded-2xl) for premium feel
- **Shadows**: Soft, layered shadows
- **Animations**: Framer Motion for smooth transitions
- **Accessibility**: Keyboard navigation, focus states, reduced-motion support

## 🎮 User Flows

### 1. Onboarding
1. User creates account or logs in
2. User creates a couple OR joins via invite code
3. First user generates invite code for partner
4. Partner joins using the code
5. Both navigate to categories

### 2. Deck Play
1. Select category (Digital Boundaries, Social Battery, etc.)
2. Swipe through 12+ cards:
   - **Right**: Non-negotiable
   - **Up**: Important but flexible
   - **Left**: Don't care
3. Responses auto-save
4. Complete deck when finished

### 3. Reveal
1. Both partners must complete deck
2. View Compatibility Map:
   - **North Stars**: Matching values
   - **Terrain**: Differences to navigate
   - **Compass Points**: Conversation prompts
3. Navigate to date ideas

### 4. Date Night
1. Browse 20+ curated date ideas
2. Filter by tags (Adventure, Cozy, Creative, etc.)
3. View price levels and vibes

## 🧪 Testing

### Backend Tests
```bash
cd apps/api
npm test
```

### Frontend Tests
```bash
cd apps/web
npm test
```

## 🏗️ Production Deployment

### Environment Variables (Production)

**Critical**: Change these secrets in production!

```env
# Backend
DATABASE_URL="mysql://user:password@host:3306/love_compass"
JWT_SECRET="<generate-strong-secret>"
JWT_REFRESH_SECRET="<generate-strong-secret>"
NODE_ENV="production"

# Frontend
VITE_API_URL="https://api.yourdomain.com/api/v1"
```

### Build Commands

**Backend:**
```bash
cd apps/api
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd apps/web
npm run build
# Serve the dist/ folder with nginx or similar
```

### Production Considerations

1. **Database**: Use managed MySQL (AWS RDS, DigitalOcean, etc.)
2. **API**: Deploy on VPS or container service (Railway, Render, Fly.io)
3. **Frontend**: Deploy on Vercel, Netlify, or Cloudflare Pages
4. **SSL**: Use Let's Encrypt or cloud provider SSL
5. **Environment**: Never commit `.env` files
6. **Secrets**: Rotate JWT secrets regularly
7. **Backup**: Regular database backups
8. **Monitoring**: Add error tracking (Sentry, LogRocket)

## 📝 Scripts

### Root
- `npm run dev` - Start all services with Docker
- `npm run build` - Build all apps
- `npm run lint` - Lint all apps
- `npm run format` - Format with Prettier

### API (`apps/api`)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run migrations
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio GUI
- `npm test` - Run tests

### Web (`apps/web`)
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill processes on ports
lsof -ti:3000 | xargs kill  # API
lsof -ti:5173 | xargs kill  # Web
lsof -ti:3306 | xargs kill  # MySQL
```

### Database Connection Issues
- Ensure MySQL is running
- Check DATABASE_URL in `.env`
- Verify database and user exist
- Check firewall/network settings

### Prisma Issues
```bash
cd apps/api
rm -rf node_modules
npm install
npm run prisma:generate
```

### Docker Issues
```bash
# Reset everything
docker-compose down -v
docker-compose up --build

# View logs
docker-compose logs -f api
docker-compose logs -f web
```

## 📚 Documentation

- **[Journey Flow Guide](JOURNEY-FLOW-GUIDE.md)** - Complete guide to the Journey system, API endpoints, data model, and testing checklist
- **[Quick Start Guide](QUICK-START.md)** - Fast reference for hybrid setup (MySQL in Docker, API & Web local)
- **[Hybrid Setup Guide](SETUP-HYBRID.md)** - Detailed hybrid development setup instructions

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is proprietary and confidential.

## 🙏 Acknowledgments

- Design inspiration: Modern SaaS applications
- UI Components: shadcn/ui
- Icons: Lucide React
- Fonts: Google Fonts (Space Grotesk, Inter)

---

**Built with ❤️ for couples navigating values together**
