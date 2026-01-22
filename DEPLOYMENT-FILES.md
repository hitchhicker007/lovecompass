# 📁 Deployment Files Overview

This document explains all the deployment-related files created for AWS EC2 deployment.

---

## 📦 New Files Created

### 1. **`docker-compose.prod.yml`**
Production Docker Compose configuration that orchestrates 3 containers:
- MySQL database (with health checks and memory limits)
- NestJS API backend (with automatic migrations)
- React frontend (served via Nginx)

**Usage:**
```bash
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

---

### 2. **`env.production.example`**
Template for production environment variables.

**Setup:**
1. Copy to `.env.production`:
   ```bash
   cp env.production.example .env.production
   ```
2. Edit with your values:
   ```bash
   nano .env.production
   ```
3. Update:
   - Database passwords
   - JWT secrets (use `openssl rand -base64 32`)
   - EC2 public IP addresses

**⚠️ Never commit `.env.production` to Git!**

---

### 3. **`apps/web/Dockerfile.prod`**
Multi-stage Dockerfile for production frontend:
- **Build stage**: Compiles React app with Vite
- **Production stage**: Serves static files via Nginx Alpine
- Optimized for small image size (~50MB)
- Includes health checks

---

### 4. **`apps/web/nginx.conf`**
Nginx configuration for serving the React SPA:
- SPA routing (handles React Router)
- Gzip compression for assets
- Security headers
- Cache optimization for static assets
- Health check endpoint at `/health`

---

### 5. **`apps/api/Dockerfile`** (Updated)
Production-ready backend Dockerfile:
- Builds NestJS application
- Generates Prisma client
- Includes deployment initialization script
- Based on Node 20 Alpine for smaller size

---

### 6. **`apps/api/deploy-init.sh`**
Automated initialization script that runs on container startup:
- Runs database migrations
- Seeds initial data (idempotent)
- Starts the API server

**Features:**
- Safe to run multiple times
- Handles errors gracefully
- No manual intervention needed

---

### 7. **`deploy.sh`**
One-command deployment script for EC2.

**Usage:**
```bash
chmod +x deploy.sh
./deploy.sh
```

**What it does:**
- Validates environment setup
- Checks Docker/Docker Compose installation
- Stops old containers
- Builds and starts new containers
- Shows deployment status
- Displays useful commands

---

### 8. **`AWS-DEPLOYMENT-GUIDE.md`**
Comprehensive step-by-step deployment guide covering:
- AWS EC2 instance setup
- Docker installation
- Application deployment
- Security hardening
- Custom domain + SSL setup
- Troubleshooting
- Database backups
- Monitoring

**🎯 Start here for full deployment instructions!**

---

### 9. **`DEPLOYMENT-CHECKLIST.md`**
Quick reference checklist for:
- Pre-deployment verification
- Deployment steps
- Post-deployment testing
- Security hardening
- Monitoring setup
- Update procedures
- Backup/restore

**🎯 Use this during deployment to track progress!**

---

## 🚀 Quick Start Deployment

### On Your Local Machine:

1. **Commit your code** (if using Git)
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

### On AWS EC2:

1. **Install Docker** (one-time setup)
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker ubuntu
   ```

2. **Install Docker Compose** (one-time setup)
   ```bash
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Get your code**
   ```bash
   git clone https://github.com/YOUR_USERNAME/love-compass.git
   cd love-compass
   ```

4. **Configure environment**
   ```bash
   cp env.production.example .env.production
   nano .env.production  # Update with your values
   ```

5. **Deploy**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

6. **Access your app**
   ```
   http://YOUR_EC2_PUBLIC_IP
   ```

---

## 📂 File Structure

```
love-compass/
├── docker-compose.prod.yml          # Production orchestration
├── env.production.example           # Environment template
├── deploy.sh                        # Deployment script
├── AWS-DEPLOYMENT-GUIDE.md          # Full documentation
├── DEPLOYMENT-CHECKLIST.md          # Quick checklist
├── DEPLOYMENT-FILES.md              # This file
│
├── apps/
│   ├── api/
│   │   ├── Dockerfile               # API production Dockerfile
│   │   ├── deploy-init.sh           # Startup script
│   │   ├── prisma/
│   │   │   ├── schema.prisma        # Database schema
│   │   │   ├── seed.ts              # Initial data
│   │   │   └── migrations/          # Database migrations
│   │   └── src/                     # API source code
│   │
│   └── web/
│       ├── Dockerfile.prod          # Frontend production Dockerfile
│       ├── nginx.conf               # Nginx configuration
│       └── src/                     # Frontend source code
│
└── node_modules/                    # Dependencies (not deployed)
```

---

## 🔄 Deployment Workflow

```
┌─────────────────────┐
│   Local Machine     │
│  - Write code       │
│  - Test locally     │
│  - Commit to Git    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   GitHub/GitLab     │
│  - Store code       │
│  - Version control  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    AWS EC2          │
│  - Clone code       │
│  - Configure .env   │
│  - Run deploy.sh    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Docker Compose    │
│  - Build images     │
│  - Start containers │
│  - Run migrations   │
│  - Seed data        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Live Application  │
│  - MySQL on 3306    │
│  - API on 3000      │
│  - Web on 80        │
└─────────────────────┘
```

---

## 🎯 Common Commands

### Deployment
```bash
./deploy.sh                                            # Full deployment
docker-compose -f docker-compose.prod.yml up -d --build   # Manual deployment
```

### Monitoring
```bash
docker-compose -f docker-compose.prod.yml ps           # Container status
docker-compose -f docker-compose.prod.yml logs -f      # Live logs
docker stats                                           # Resource usage
```

### Management
```bash
docker-compose -f docker-compose.prod.yml restart      # Restart all
docker-compose -f docker-compose.prod.yml restart api  # Restart specific
docker-compose -f docker-compose.prod.yml down         # Stop all
```

### Backup
```bash
docker exec love-compass-db mysqldump -u lovecompass -p love_compass > backup.sql
```

### Updates
```bash
git pull origin main
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 🔒 Security Notes

1. **Never commit sensitive files:**
   - `.env.production`
   - `*.pem` key files
   - Database backups

2. **Always use strong passwords:**
   - 16+ characters
   - Mix of upper, lower, numbers, symbols

3. **Generate random secrets:**
   ```bash
   openssl rand -base64 32
   ```

4. **Restrict access:**
   - AWS Security Groups: Limit SSH to your IP
   - Use Elastic IP to prevent IP changes
   - Enable UFW firewall on EC2

---

## 💡 Pro Tips

1. **Use Elastic IP**: Your EC2 IP changes when you stop/start. Elastic IP is free if attached to a running instance.

2. **Add swap space**: t2.micro has only 1GB RAM. Add 2GB swap:
   ```bash
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

3. **Automate backups**: Setup a cron job for daily database backups (see AWS-DEPLOYMENT-GUIDE.md)

4. **Monitor costs**: Set up AWS billing alerts to avoid surprise charges

5. **Use Git**: Deploy from Git rather than SCP for easier updates

---

## 📚 Documentation Priority

1. **Quick Start**: Read `DEPLOYMENT-CHECKLIST.md`
2. **Full Details**: Read `AWS-DEPLOYMENT-GUIDE.md`
3. **File Reference**: This document (`DEPLOYMENT-FILES.md`)

---

## 🆘 Need Help?

**Check logs first:**
```bash
docker-compose -f docker-compose.prod.yml logs -f
```

**Common issues:**
- Connection refused → Check security groups (ports 80, 3000)
- Out of memory → Add swap space
- Database errors → Check MySQL container logs
- Build failures → Check Dockerfile syntax

**See detailed troubleshooting in `AWS-DEPLOYMENT-GUIDE.md`**

---

**🚀 Happy Deploying!**
