# 🚀 Love Compass - Hybrid Setup Guide

**MySQL in Docker + API & Frontend running locally**

This is the recommended development setup - you get the convenience of Docker for the database, but run your code natively for better performance and easier debugging.

---

## 📋 Prerequisites

- **Docker Desktop** (for MySQL container)
- **Node.js 18+** and **npm 9+**

---

## Step 1: Start MySQL in Docker

Open PowerShell in the project root:

```powershell
cd "W:\Love Compass"

# Start MySQL container
docker-compose -f docker-compose.dev.yml up -d
```

**What this does:**
- Starts MySQL 8 in a Docker container
- Accessible at `localhost:3306`
- Database: `love_compass`
- User: `lovecompass`
- Password: `compasspass123`
- Data persists in Docker volume

**Verify MySQL is running:**
```powershell
docker ps
# Should show: love-compass-db
```

**View MySQL logs:**
```powershell
docker logs love-compass-db
# Look for: "ready for connections"
```

---

## Step 2: Install Dependencies

```powershell
# Backend dependencies
cd apps/api
npm install

# Frontend dependencies
cd ../web
npm install

# Return to root
cd ../..
```

---

## Step 3: Setup Database

The `.env` files are already created with the correct settings!

Now initialize the database:

```powershell
cd apps/api

# Generate Prisma client
npm run prisma:generate

# Run database migrations (creates tables)
npm run prisma:migrate

# Seed sample data (4 categories, 48 cards, 24 date ideas)
npm run prisma:seed
```

**You should see:**
```
✅ Created categories
✅ Created decks
✅ Created Digital Boundaries cards
✅ Created Social Battery cards
✅ Created Ex Factor cards
✅ Created Money Mindset cards
✅ Created date ideas
🎉 Seed completed successfully!
```

---

## Step 4: Run the Application

Open **two separate PowerShell terminals**:

### Terminal 1 - Backend API

```powershell
cd "W:\Love Compass\apps\api"
npm run dev
```

**Success looks like:**
```
[Nest] Starting Nest application...
[Nest] InstanceLoader modules initialized
📦 Prisma connected to database
🚀 Love Compass API running on http://localhost:3000
```

### Terminal 2 - Frontend

```powershell
cd "W:\Love Compass\apps\web"
npm run dev
```

**Success looks like:**
```
VITE v5.0.11 ready in 543 ms
➜ Local:   http://localhost:5173/
➜ Network: use --host to expose
```

---

## Step 5: Access the App

Open your browser to: **http://localhost:5173**

You should see the beautiful Love Compass landing page! 🎉

---

## 🎮 Daily Development Workflow

### Starting Your Day:

```powershell
# 1. Start MySQL (if not already running)
docker-compose -f docker-compose.dev.yml up -d

# 2. Start API (Terminal 1)
cd apps/api
npm run dev

# 3. Start Frontend (Terminal 2)
cd apps/web
npm run dev
```

### Ending Your Day:

```powershell
# Stop API and Frontend
Ctrl+C in both terminals

# Stop MySQL (optional - or leave it running)
docker-compose -f docker-compose.dev.yml down
```

---

## 🛠️ Useful Commands

### MySQL Management

```powershell
# Start MySQL
docker-compose -f docker-compose.dev.yml up -d

# Stop MySQL (keeps data)
docker-compose -f docker-compose.dev.yml down

# Stop MySQL and delete data
docker-compose -f docker-compose.dev.yml down -v

# View MySQL logs
docker logs -f love-compass-db

# Access MySQL CLI
docker exec -it love-compass-db mysql -u lovecompass -p
# Password: compasspass123
```

### Database Management

```powershell
cd apps/api

# Open Prisma Studio (visual database editor)
npm run prisma:studio
# Opens at http://localhost:5555

# Reset database (careful!)
npm run prisma:migrate reset

# Re-seed data
npm run prisma:seed
```

### Development

```powershell
# Backend
cd apps/api
npm run dev          # Start dev server
npm run build        # Build for production
npm test             # Run tests
npm run lint         # Lint code

# Frontend  
cd apps/web
npm run dev          # Start dev server
npm run build        # Build for production
npm test             # Run tests
npm run lint         # Lint code
```

---

## 🐛 Troubleshooting

### "Cannot connect to MySQL"

1. Check if MySQL container is running:
   ```powershell
   docker ps
   ```

2. If not running, start it:
   ```powershell
   docker-compose -f docker-compose.dev.yml up -d
   ```

3. Wait for it to be ready:
   ```powershell
   docker logs love-compass-db
   # Look for: "ready for connections"
   ```

### "Port 3306 already in use"

You might have MySQL installed locally. Either:
- Stop local MySQL service
- Change the port in `docker-compose.dev.yml`:
  ```yaml
  ports:
    - '3307:3306'  # Use 3307 on host
  ```
  Then update `apps/api/.env`:
  ```
  DATABASE_URL="mysql://lovecompass:compasspass123@localhost:3307/love_compass"
  ```

### "Port 3000 or 5173 already in use"

Kill the process:
```powershell
# Find process on port 3000
netstat -ano | findstr :3000

# Kill it (replace PID)
taskkill /PID <PID> /F
```

### "Prisma Client errors"

Regenerate the client:
```powershell
cd apps/api
npm run prisma:generate
```

### API not hot-reloading

This is normal with local development. Restart the server:
```powershell
# In the API terminal
Ctrl+C
npm run dev
```

### Frontend not showing changes

Hard refresh:
- Windows: `Ctrl + Shift + R`
- Or clear browser cache

---

## ✅ Advantages of This Setup

- ✅ **Fast code execution** (native Node.js)
- ✅ **Easy debugging** (attach debugger directly)
- ✅ **Better IDE integration** (IntelliSense, etc.)
- ✅ **No Docker overhead** for code
- ✅ **Simple database management** (Docker handles MySQL)
- ✅ **Hot reload works perfectly**

---

## 📊 What's Running Where

| Component | Location | Port | Access |
|-----------|----------|------|--------|
| MySQL | Docker | 3306 | localhost:3306 |
| API | Local | 3000 | http://localhost:3000 |
| Frontend | Local | 5173 | http://localhost:5173 |

---

## 🎯 Next Steps

1. **Create an account**: Click "Get Started" on the landing page
2. **Create a couple**: Follow the onboarding flow
3. **Generate invite code**: Share with your partner
4. **Start swiping**: Try the Digital Boundaries deck
5. **View reveal**: See your compatibility map after both complete

---

## 🔧 Optional: VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug API",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "cwd": "${workspaceFolder}/apps/api",
      "console": "integratedTerminal"
    }
  ]
}
```

Now you can debug the API with breakpoints! 🐛

---

**Happy Coding! 💕🧭**
