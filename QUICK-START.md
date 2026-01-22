# 🚀 Love Compass - Quick Reference

## ✅ Current Status

Everything is running! Here's your setup:

| Component | Status | Port | Access |
|-----------|--------|------|--------|
| **MySQL** | 🐳 Docker | 3306 | localhost:3306 |
| **API** | 💻 Local | 3000 | http://localhost:3000 |
| **Frontend** | 💻 Local | 5173 | http://localhost:5173 |

## 🌐 Access the App

Open your browser to: **http://localhost:5173**

You should see the beautiful Love Compass landing page!

---

## 📝 What's Running Where

### Terminal #3 - API Server
- Running in background
- Check logs: Open terminal file `3.txt`
- Restart: Stop the process and run `cd apps/api && npm run dev`

### Terminal #4 - Frontend Server  
- Running in background
- Check logs: Open terminal file `4.txt`
- Restart: Stop the process and run `cd apps/web && npm run dev`

---

## 🎮 Getting Started

### 1. Create Your Account
- Click "Get Started" on the landing page
- Fill in your name, email, and password
- Click "Create Account"

### 2. Create a Couple
- After registration, you'll see the onboarding page
- Click "Create Couple"
- Click "Generate Invite Code"
- Share the code with your partner

### 3. Partner Joins
- Your partner goes to the app
- Creates their account
- Enters the invite code on the "Join Couple" section

### 4. Start Swiping!
- Both of you can now see the categories
- Choose a deck (e.g., "Digital Boundaries")
- Swipe through the cards:
  - **Left (←)**: Don't Care
  - **Up (↑)**: Important but Flexible
  - **Right (→)**: Non-Negotiable

### 5. View Results
- After BOTH partners complete the deck
- Click to view the reveal
- See your North Stars, Terrain, and Compass Points!

---

## 🛠️ Daily Commands

### Start Everything
```powershell
# Start MySQL (if not running)
docker-compose -f docker-compose.dev.yml up -d

# Start API (Terminal 1)
cd "W:\Love Compass\apps\api"
npm run dev

# Start Frontend (Terminal 2)
cd "W:\Love Compass\apps\web"
npm run dev
```

### Stop Everything
```powershell
# Stop API: Ctrl+C in Terminal 1
# Stop Frontend: Ctrl+C in Terminal 2

# Stop MySQL
docker-compose -f docker-compose.dev.yml down
```

### View Database
```powershell
cd "W:\Love Compass\apps\api"
npm run prisma:studio
# Opens at http://localhost:5555
```

---

## 📊 Database Info

Your database has:
- ✅ **4 Categories**: Digital Boundaries, Social Battery, Ex Factor, Money Mindset
- ✅ **4 Decks**: One per category
- ✅ **48 Cards**: 12 thoughtful scenario cards per deck
- ✅ **24 Date Ideas**: Curated suggestions with tags

---

## 🔍 Useful URLs

- **Frontend**: http://localhost:5173
- **API Health Check**: http://localhost:3000/api/v1/categories (requires auth)
- **Prisma Studio**: http://localhost:5555 (run `npm run prisma:studio` first)

---

## 🐛 Troubleshooting

### API not responding
```powershell
# Check if running
netstat -an | findstr :3000

# Restart
cd "W:\Love Compass\apps\api"
npm run dev
```

### Frontend not loading
```powershell
# Check if running
netstat -an | findstr :5173

# Restart
cd "W:\Love Compass\apps\web"
npm run dev
```

### Database connection issues
```powershell
# Check if MySQL is running
docker ps

# If not running, start it
docker-compose -f docker-compose.dev.yml up -d

# Check logs
docker logs love-compass-db
```

### Can't see changes in the app
- **API**: Restart the server (Ctrl+C, then `npm run dev`)
- **Frontend**: Hard refresh browser (Ctrl+Shift+R)

---

## 📱 Testing the App

### Test Flow
1. Create 2 accounts (use different emails)
2. First account creates couple
3. First account generates invite
4. Second account joins with invite code
5. Both accounts select same deck
6. Both accounts swipe through cards
7. View the reveal page to see compatibility

### Sample Test Data
- **Email 1**: user1@test.com
- **Email 2**: user2@test.com
- **Password**: password123 (or anything 8+ characters)

---

## 🎨 Features to Try

✅ **Landing Page**: Beautiful animated gradients
✅ **Auth System**: Login/Register with validation
✅ **Onboarding**: Create or join couple flow
✅ **Categories**: Browse 4 value categories
✅ **Deck Play**: Smooth swipe animations (drag or keyboard)
✅ **Reveal Page**: North Stars, Terrain, Compass Points
✅ **Date Ideas**: Filter by tags (Adventure, Cozy, etc.)

---

## 💡 Pro Tips

1. **Use keyboard shortcuts** in deck play:
   - `←` = Don't Care
   - `↑` = Important but Flexible  
   - `→` = Non-Negotiable

2. **Open Prisma Studio** to see the database in real-time:
   ```powershell
   cd apps/api
   npm run prisma:studio
   ```

3. **Test with one browser** by using:
   - Regular window for User 1
   - Incognito window for User 2

4. **Check API logs** to debug issues:
   - View terminal #3 for API logs
   - Look for error messages

---

**Enjoy exploring Love Compass! 💕🧭**

If you need help, check:
- `README.md` - Full documentation
- `SETUP-HYBRID.md` - Detailed setup guide
- `PROJECT_SUMMARY.md` - Architecture overview
