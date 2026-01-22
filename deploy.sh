#!/bin/bash

# Love Compass - Production Deployment Script
# Run this on your EC2 instance after initial setup

set -e

echo "🚀 Love Compass Deployment Script"
echo "=================================="
echo ""

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "❌ Error: .env.production file not found!"
    echo "Please copy env.production.example to .env.production and configure it:"
    echo "  cp env.production.example .env.production"
    echo "  nano .env.production"
    exit 1
fi

echo "✅ Environment file found"
echo ""

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker is not installed!"
    echo "Please install Docker first. See AWS-DEPLOYMENT-GUIDE.md"
    exit 1
fi

echo "✅ Docker is installed"
echo ""

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: Docker Compose is not installed!"
    echo "Please install Docker Compose first. See AWS-DEPLOYMENT-GUIDE.md"
    exit 1
fi

echo "✅ Docker Compose is installed"
echo ""

# Stop existing containers if running
echo "📦 Stopping existing containers (if any)..."
docker-compose -f docker-compose.prod.yml down 2>/dev/null || true
echo ""

# Build and start containers
echo "🔨 Building and starting containers..."
echo "This may take 5-10 minutes on first run..."
echo ""

docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build

echo ""
echo "⏳ Waiting for services to start..."
sleep 10

# Check container status
echo ""
echo "📊 Container Status:"
docker-compose -f docker-compose.prod.yml ps

echo ""
echo "=================================="
echo "✅ Deployment Complete!"
echo "=================================="
echo ""
echo "Your app should be accessible at:"
echo "  Frontend: http://$(curl -s ifconfig.me)"
echo "  API: http://$(curl -s ifconfig.me):3000/api/v1"
echo ""
echo "Useful commands:"
echo "  View logs:    docker-compose -f docker-compose.prod.yml logs -f"
echo "  Stop app:     docker-compose -f docker-compose.prod.yml down"
echo "  Restart:      docker-compose -f docker-compose.prod.yml restart"
echo ""
echo "📖 For more info, see AWS-DEPLOYMENT-GUIDE.md"
