# 🚀 AWS EC2 Deployment - Quick Checklist

Use this checklist to ensure smooth deployment to AWS EC2.

## ✅ Pre-Deployment Checklist

### Local Machine
- [ ] Code is committed to Git (recommended for easy deployment)
- [ ] All tests pass locally
- [ ] `.gitignore` excludes `.env*` files

### AWS Account
- [ ] AWS account created and verified
- [ ] EC2 t2.micro instance launched (Ubuntu 22.04 LTS)
- [ ] Security group configured:
  - [ ] Port 22 (SSH) from your IP
  - [ ] Port 80 (HTTP) from anywhere
  - [ ] Port 3000 (API) from anywhere
- [ ] Key pair downloaded and saved securely
- [ ] Elastic IP assigned (optional, but recommended)

---

## 🔧 Server Setup (One-time)

### 1. Connect to EC2
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### 2. Install Docker
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu
```

### 3. Install Docker Compose
```bash
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 4. Logout and reconnect
```bash
exit
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

---

## 📦 Application Deployment

### 1. Upload Code
```bash
# Option A: Clone from Git (recommended)
git clone https://github.com/YOUR_USERNAME/love-compass.git
cd love-compass

# Option B: SCP from local
# (run from local machine)
scp -i your-key.pem -r "W:\Love Compass" ubuntu@YOUR_EC2_IP:~/love-compass
```

### 2. Configure Environment
```bash
cd love-compass
cp env.production.example .env.production
nano .env.production
```

**Required changes in .env.production:**
- [ ] `MYSQL_ROOT_PASSWORD` - Strong password
- [ ] `MYSQL_PASSWORD` - Strong password (different from root)
- [ ] `JWT_SECRET` - Random 32+ characters
- [ ] `JWT_REFRESH_SECRET` - Random 32+ characters (different from JWT_SECRET)
- [ ] `FRONTEND_URL` - Your EC2 public IP: `http://54.123.45.67`
- [ ] `VITE_API_URL` - Your EC2 public IP + API: `http://54.123.45.67:3000/api/v1`

**Generate secrets:**
```bash
openssl rand -base64 32
```

### 3. Deploy
```bash
# Make deploy script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

Or manually:
```bash
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

### 4. Verify Deployment
```bash
# Check containers are running
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Check API health
curl http://localhost:3000/api/v1/auth/login
```

---

## 🌐 Post-Deployment Tests

### From your browser:
- [ ] Frontend loads: `http://YOUR_EC2_IP`
- [ ] Can register new account
- [ ] Can login successfully
- [ ] Can create a new journey
- [ ] Can copy invite link
- [ ] Second user can join via invite link
- [ ] Both users can swipe cards
- [ ] Reveal works after both complete

### From command line:
```bash
# Test API endpoint
curl http://YOUR_EC2_IP:3000/api/v1/categories

# Test frontend health
curl http://YOUR_EC2_IP/health
```

---

## 🔒 Security Hardening (Recommended)

- [ ] Enable UFW firewall
  ```bash
  sudo ufw allow 22/tcp
  sudo ufw allow 80/tcp
  sudo ufw allow 3000/tcp
  sudo ufw enable
  ```

- [ ] Setup automatic security updates
  ```bash
  sudo apt install unattended-upgrades -y
  sudo dpkg-reconfigure -plow unattended-upgrades
  ```

- [ ] Restrict SSH to your IP in AWS Security Group

- [ ] Setup database backups (see AWS-DEPLOYMENT-GUIDE.md)

- [ ] Add swap space for memory optimization
  ```bash
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```

---

## 📊 Monitoring

### Daily checks:
```bash
# Container status
docker-compose -f docker-compose.prod.yml ps

# Resource usage
docker stats

# Disk space
df -h

# Recent logs
docker-compose -f docker-compose.prod.yml logs --tail=50
```

### Setup alerts:
- [ ] AWS CloudWatch alarms for EC2 CPU/Memory
- [ ] AWS billing alerts
- [ ] Uptime monitoring (e.g., UptimeRobot - free)

---

## 🔄 Update Procedure

When you have code changes:

```bash
# On EC2
cd love-compass

# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

---

## 💾 Backup Procedure

### Manual backup:
```bash
# Create backup
docker exec love-compass-db mysqldump -u lovecompass -p love_compass > backup_$(date +%Y%m%d).sql

# Download to local machine (from local terminal)
scp -i your-key.pem ubuntu@YOUR_EC2_IP:~/backup_*.sql ./
```

### Restore:
```bash
# Upload backup to EC2 (from local)
scp -i your-key.pem backup.sql ubuntu@YOUR_EC2_IP:~/

# Restore on EC2
docker exec -i love-compass-db mysql -u lovecompass -p love_compass < backup.sql
```

---

## 🚨 Troubleshooting Quick Fixes

### Containers won't start:
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Restart
docker-compose -f docker-compose.prod.yml restart
```

### Out of memory:
```bash
# Check usage
free -h
docker stats

# Add swap (if not already done)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Database connection issues:
```bash
# Restart MySQL
docker-compose -f docker-compose.prod.yml restart mysql

# Check MySQL logs
docker logs love-compass-db
```

### Complete reset (⚠️ destroys data):
```bash
docker-compose -f docker-compose.prod.yml down -v
docker system prune -a
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## 📞 Support Resources

- **Full Guide**: See `AWS-DEPLOYMENT-GUIDE.md`
- **Docker Logs**: `docker-compose -f docker-compose.prod.yml logs -f`
- **Container Stats**: `docker stats`
- **AWS Status**: Check AWS Console → EC2 → Your Instance

---

## 🎯 Production Ready Checklist

Before announcing to users:

- [ ] All deployment steps completed
- [ ] Security hardening applied
- [ ] Database backups configured
- [ ] Monitoring/alerts setup
- [ ] Custom domain + SSL configured (optional)
- [ ] Tested full user journey end-to-end
- [ ] Documented admin procedures
- [ ] AWS billing alerts configured
- [ ] Recovery procedure tested

---

**🎉 You're ready to go live!**

For detailed instructions, see `AWS-DEPLOYMENT-GUIDE.md`
