# 🚀 AWS EC2 Deployment Guide - Love Compass

This guide will walk you through deploying Love Compass on AWS EC2 using Docker Compose.

## 📋 Prerequisites

- AWS Account
- Git installed locally
- SSH client (built-in on Mac/Linux, use PowerShell on Windows)
- Your GitHub repository URL (or the project files)

---

## 💰 AWS Free Tier Details

✅ **Free for 12 months:**
- EC2 t2.micro instance (750 hours/month)
- 30GB EBS storage
- 15GB data transfer out

⚠️ **After 12 months:** ~$8-10/month

---

## 🎯 Step 1: Launch EC2 Instance

### 1.1 Go to AWS Console

1. Log in to [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **EC2 Dashboard**
3. Click **Launch Instance**

### 1.2 Configure Instance

**Basic Details:**
- **Name**: `love-compass-server`
- **AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)
- **Instance type**: `t2.micro` (1 vCPU, 1GB RAM)

**Key Pair:**
- Click **Create new key pair**
- **Name**: `love-compass-key`
- **Type**: RSA
- **Format**: 
  - `.pem` for Mac/Linux/PowerShell
  - `.ppk` for PuTTY (Windows)
- Click **Download** and save it securely

**Network Settings:**
- Click **Edit** 
- Check **Allow SSH traffic from**: Select "My IP" (or "Anywhere" if your IP changes often)
- Check **Allow HTTP traffic from the internet**
- Click **Add security group rule**:
  - **Type**: Custom TCP
  - **Port**: 3000
  - **Source**: Anywhere (0.0.0.0/0)
  - **Description**: API Backend

**Storage:**
- **Size**: 20-30 GB (Free tier includes 30GB)
- **Type**: gp3

### 1.3 Launch

1. Click **Launch Instance**
2. Wait for instance state to show "Running"
3. Click on your instance and note the **Public IPv4 address** (e.g., `54.123.45.67`)

---

## 🔧 Step 2: Connect to EC2 Instance

### On Windows (PowerShell):

```powershell
# Navigate to where you downloaded the key
cd Downloads

# Set permissions (only first time)
icacls love-compass-key.pem /inheritance:r
icacls love-compass-key.pem /grant:r "$($env:USERNAME):(R)"

# Connect to EC2
ssh -i love-compass-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### On Mac/Linux:

```bash
# Set permissions (only first time)
chmod 400 ~/Downloads/love-compass-key.pem

# Connect to EC2
ssh -i ~/Downloads/love-compass-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

**Note:** Replace `YOUR_EC2_PUBLIC_IP` with your actual EC2 public IP address.

---

## 📦 Step 3: Install Docker & Docker Compose

Once connected to your EC2 instance, run these commands:

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add ubuntu user to docker group
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version

# Logout and login again for group changes to take effect
exit
```

### Reconnect to EC2:

```bash
# Windows PowerShell / Mac / Linux
ssh -i love-compass-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

---

## 📤 Step 4: Deploy Your Application

### Option A: Deploy from GitHub (Recommended)

```bash
# Clone your repository
git clone https://github.com/YOUR_USERNAME/love-compass.git
cd love-compass
```

### Option B: Transfer files from local machine

From your **local machine** (not EC2):

```bash
# Windows PowerShell
scp -i love-compass-key.pem -r "W:\Love Compass" ubuntu@YOUR_EC2_IP:~/love-compass

# Mac/Linux
scp -i ~/Downloads/love-compass-key.pem -r ~/path/to/love-compass ubuntu@YOUR_EC2_IP:~/love-compass
```

Then on EC2:

```bash
cd love-compass
```

---

## ⚙️ Step 5: Configure Environment Variables

```bash
# Copy the example env file
cp env.production.example .env.production

# Edit the environment file
nano .env.production
```

### Update these values:

```bash
# MySQL Configuration
MYSQL_ROOT_PASSWORD=SuperSecure123!RootPass
MYSQL_USER=lovecompass
MYSQL_PASSWORD=SecureDBPass456!

# Backend API Configuration (Generate strong random secrets)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-make-it-random
JWT_REFRESH_SECRET=your-refresh-secret-key-also-min-32-chars-different-from-above

# Frontend URL (Use your EC2 Public IP)
FRONTEND_URL=http://YOUR_EC2_PUBLIC_IP

# Frontend API URL
VITE_API_URL=http://YOUR_EC2_PUBLIC_IP:3000/api/v1
```

**Important:** Replace `YOUR_EC2_PUBLIC_IP` with your actual EC2 IP address!

**To generate secure secrets**, you can use:

```bash
# Generate random secrets
openssl rand -base64 32
```

**Save and exit:**
- Press `Ctrl + X`
- Press `Y` to confirm
- Press `Enter`

---

## 🚀 Step 6: Build and Start the Application

```bash
# Build and start all containers
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

This will:
1. Build the API container
2. Build the Web container
3. Start MySQL database
4. Run database migrations
5. Seed initial data
6. Start the application

**First build takes 5-10 minutes.** ⏳

### Monitor the logs:

```bash
# Watch all logs
docker-compose -f docker-compose.prod.yml logs -f

# Watch specific service
docker-compose -f docker-compose.prod.yml logs -f api
docker-compose -f docker-compose.prod.yml logs -f web
docker-compose -f docker-compose.prod.yml logs -f mysql

# Press Ctrl+C to exit logs
```

### Check container status:

```bash
docker-compose -f docker-compose.prod.yml ps
```

You should see all 3 containers running:
- `love-compass-db` (MySQL)
- `love-compass-api` (Backend API)
- `love-compass-web` (Frontend)

---

## 🌐 Step 7: Access Your Application

Open your browser and visit:

- **Frontend**: `http://YOUR_EC2_PUBLIC_IP`
- **API**: `http://YOUR_EC2_PUBLIC_IP:3000/api/v1`
- **Health Check**: `http://YOUR_EC2_PUBLIC_IP/health`

**🎉 Congratulations! Your app is now live!**

---

## 🛠️ Useful Commands

### View Logs

```bash
# All logs
docker-compose -f docker-compose.prod.yml logs -f

# API logs only
docker-compose -f docker-compose.prod.yml logs -f api

# Last 100 lines
docker-compose -f docker-compose.prod.yml logs --tail=100 api
```

### Restart Services

```bash
# Restart all
docker-compose -f docker-compose.prod.yml restart

# Restart specific service
docker-compose -f docker-compose.prod.yml restart api
```

### Stop Application

```bash
docker-compose -f docker-compose.prod.yml down
```

### Update Application (After Code Changes)

```bash
# Pull latest code (if using Git)
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build
```

### Check Container Stats

```bash
# Memory, CPU usage
docker stats
```

### Clean Up (Remove old images)

```bash
docker system prune -a
```

---

## 🔒 Step 8: Security Enhancements (Recommended)

### 8.1 Restrict SSH Access

1. Go to **EC2 Dashboard** → **Security Groups**
2. Find your instance's security group
3. Edit **SSH (port 22)** rule
4. Change source from "Anywhere" to "My IP"

### 8.2 Setup Automatic Security Updates

```bash
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 8.3 Setup Firewall (UFW)

```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 3000/tcp  # API
sudo ufw enable
sudo ufw status
```

---

## 🌟 Step 9: Add Custom Domain (Optional)

### 9.1 Point Domain to EC2

1. Buy a domain (e.g., from Namecheap, GoDaddy)
2. Add an **A Record**:
   - **Host**: `@` (or `www`)
   - **Value**: Your EC2 Public IP
   - **TTL**: 3600

### 9.2 Update Environment Variables

```bash
nano .env.production

# Update these:
FRONTEND_URL=http://yourdomain.com
VITE_API_URL=http://yourdomain.com:3000/api/v1
```

Restart the app:

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### 9.3 Setup SSL with Let's Encrypt (HTTPS)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🔥 Troubleshooting

### Issue: Can't connect to website

**Check:**
```bash
# Are containers running?
docker-compose -f docker-compose.prod.yml ps

# Check logs for errors
docker-compose -f docker-compose.prod.yml logs api
```

### Issue: Database connection error

**Check:**
```bash
# Is MySQL healthy?
docker inspect love-compass-db | grep Health

# Restart MySQL
docker-compose -f docker-compose.prod.yml restart mysql
```

### Issue: Out of memory

```bash
# Check memory usage
free -h
docker stats

# Add swap space
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Issue: Port 80 already in use

```bash
# Check what's using port 80
sudo lsof -i :80

# Kill the process or change the port in docker-compose.prod.yml
```

### Issue: Need to reset everything

```bash
# Stop and remove everything
docker-compose -f docker-compose.prod.yml down -v

# Remove all Docker data (⚠️ destroys database)
docker system prune -a --volumes

# Rebuild from scratch
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 💾 Database Backup

### Create Manual Backup

```bash
# Backup database
docker exec love-compass-db mysqldump -u lovecompass -p love_compass > backup.sql

# Enter your MYSQL_PASSWORD when prompted
```

### Restore from Backup

```bash
# Restore database
docker exec -i love-compass-db mysql -u lovecompass -p love_compass < backup.sql
```

### Automated Daily Backups

```bash
# Create backup script
nano ~/backup-db.sh
```

Add:

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec love-compass-db mysqldump -u lovecompass -pYOUR_PASSWORD love_compass > ~/backups/backup_$DATE.sql
find ~/backups -type f -name "*.sql" -mtime +7 -delete
```

Make executable and add to cron:

```bash
chmod +x ~/backup-db.sh
mkdir ~/backups
crontab -e

# Add this line (runs daily at 2 AM):
0 2 * * * /home/ubuntu/backup-db.sh
```

---

## 📊 Monitoring & Logs

### View Live Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# API only
docker-compose -f docker-compose.prod.yml logs -f api

# Last 50 lines
docker-compose -f docker-compose.prod.yml logs --tail=50
```

### Monitor Resource Usage

```bash
# Real-time stats
docker stats

# Disk usage
df -h
docker system df
```

---

## 🎯 Production Checklist

Before going live with real users:

- [ ] Changed all default passwords in `.env.production`
- [ ] Generated strong JWT secrets (32+ characters)
- [ ] Restricted SSH access to your IP only
- [ ] Enabled automatic security updates
- [ ] Setup database backups
- [ ] Tested user registration and journey creation
- [ ] Verified both partners can complete journeys
- [ ] Checked reveal results work correctly
- [ ] Setup monitoring/alerting (optional)
- [ ] Added custom domain and SSL (optional)

---

## 💡 Tips

1. **EC2 IP changes on restart**: Use an Elastic IP to keep the same IP
2. **Free tier expires**: Set up billing alerts in AWS
3. **Backup regularly**: Automate database backups
4. **Monitor costs**: Check AWS billing dashboard weekly
5. **Scale later**: When needed, upgrade to larger instance types

---

## 📞 Support

If you encounter issues:

1. Check the logs: `docker-compose -f docker-compose.prod.yml logs -f`
2. Verify environment variables: `cat .env.production`
3. Check container status: `docker-compose -f docker-compose.prod.yml ps`
4. Review EC2 security group rules
5. Ensure EC2 has enough memory/disk space

---

**🎉 You're all set! Enjoy your deployed Love Compass app!**
