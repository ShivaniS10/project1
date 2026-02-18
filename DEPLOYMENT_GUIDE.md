# 🚀 EG Marketplace - Deployment & Setup Guide

This guide demonstrates how to run the EG Marketplace Backend and Frontend in **any environment** - local, Docker, or cloud platforms.

## 📋 Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Troubleshooting](#troubleshooting)

---

## Local Development Setup

### Prerequisites
- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **MongoDB** (local or Atlas)
- **npm** or **yarn** package manager

### Step 1: Clone Repository
```bash
git clone https://github.com/yourusername/EG-Marketplace.git
cd EG-Marketplace
```

### Step 2: Backend Setup

#### 2.1 Navigate to Backend
```bash
cd backend
```

#### 2.2 Install Dependencies
```bash
npm install
```

#### 2.3 Configure Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your values
code .env  # or any editor
```

**Important variables to set:**
```env
MONGODB_URI=mongodb+srv://your-user:your-password@your-cluster.mongodb.net/marketplace
JWT_SECRET=your-secret-key-12345
SESSION_SECRET=your-session-secret-67890
STRIPE_API_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
FRONTEND_URL=http://localhost:5173
```

#### 2.4 Start Backend
```bash
npm start
# Or for development with auto-reload:
npm run dev
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:3000
```

### Step 3: Frontend Setup

#### 3.1 Navigate to Frontend (new terminal)
```bash
cd frontend
```

#### 3.2 Install Dependencies
```bash
npm install
```

#### 3.3 Configure Environment Variables
```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your values
code .env.local
```

**Important variables to set:**
```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxx
```

#### 3.4 Start Frontend
```bash
npm run dev
```

Expected output:
```
VITE v4.4.9  ready in 324 ms

➜  Local:   http://localhost:5173/
➜  Press h to show help
```

### Step 4: Verify Setup
1. Open http://localhost:5173 in browser
2. Try navigating to Products
3. Check browser console for any errors
4. Backend should show socket connections

---

## Docker Deployment

### Benefits of Docker
✅ Same environment across all machines  
✅ Easy scaling  
✅ Works on Windows, Mac, Linux  
✅ No local MongoDB installation needed  
✅ All services in one command  

### Prerequisites
- **Docker** ([Download](https://www.docker.com/products/docker-desktop))
- **Docker Compose** (included with Docker Desktop)

### Step 1: Create .env File
```bash
# In root directory
cp backend/.env.example .env

# Edit the .env file
code .env
```

Set these variables:
```env
# Server
NODE_ENV=development
BACKEND_PORT=3000
FRONTEND_PORT=3001

# MongoDB
MONGO_USERNAME=admin
MONGO_PASSWORD=your-secure-password
MONGO_DB_NAME=marketplace
MONGO_PORT=27017

# API Configuration
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000

# Stripe (optional, can use test keys)
STRIPE_API_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx

# Admin
ADMIN_EMAIL=admin@egmarketplace.com
ADMIN_PASSWORD=SecurePassword123
ADMIN_USERNAME=AdminUser

# Frontend URL
FRONTEND_URL=http://localhost:3001
```

### Step 2: Build and Run Docker Containers
```bash
# Build and start all services (from root directory)
docker-compose up -d --build

# View logs
docker-compose logs -f

# Specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Step 3: Verify Services
```bash
# Check running containers
docker-compose ps

# Should see:
# - egmarketplace-mongo
# - egmarketplace-backend
# - egmarketplace-frontend
```

### Step 4: Access Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **MongoDB**: localhost:27017

### Docker Management Commands
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Rebuild a specific service
docker-compose build backend --no-cache

# Scale backend to 3 instances
docker-compose up -d --scale backend=3

# View resource usage
docker stats

# Execute command in running container
docker-compose exec backend npm run create-admin
```

---

## Production Deployment

### Option 1: Deploy to Heroku

#### 1.1 Prerequisites
- Heroku account ([Sign up](https://www.heroku.com/))
- Heroku CLI installed

#### 1.2 Backend Deployment
```bash
# Login to Heroku
heroku login

# Create Heroku app for backend
heroku create egmarketplace-api

# Set environment variables
heroku config:set \
  MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/marketplace" \
  JWT_SECRET="your-secure-secret" \
  SESSION_SECRET="your-session-secret" \
  STRIPE_SECRET_KEY="sk_live_xxxxx" \
  STRIPE_API_KEY="pk_live_xxxxx" \
  NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### 1.3 Frontend Deployment
Deploy frontend separately to Netlify or Vercel (see below).

### Option 2: Deploy to Netlify (Frontend Only)

```bash
# Build frontend
cd frontend
npm run build

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

Or connect GitHub repo to Netlify dashboard for automatic deploys.

**Set environment variables in Netlify dashboard:**
```
VITE_API_URL=https://your-api-domain.com
VITE_SOCKET_URL=https://your-api-domain.com
VITE_STRIPE_PUBLIC_KEY=pk_live_xxxxx
```

### Option 3: Deploy to AWS

#### Backend on EC2
```bash
# SSH into EC2
ssh -i keypair.pem ec2-user@your-instance-ip

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Clone and setup
git clone your-repo
cd EG-Marketplace/backend
npm install

# Create .env file
nano .env
# Paste your production environment variables

# Start with PM2
sudo npm install -g pm2
pm2 start server.js --name "egmarket-api"
pm2 startup
pm2 save
```

#### Frontend on S3 + CloudFront
```bash
# Build frontend
cd frontend
npm run build

# Configure AWS credentials
aws configure

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

### Option 4: Deploy to Google Cloud Run (Container-based)

```bash
# Build Docker image
docker build -t gcr.io/PROJECT_ID/egmarket-backend ./backend
docker build -t gcr.io/PROJECT_ID/egmarket-frontend ./frontend

# Push to Container Registry
docker push gcr.io/PROJECT_ID/egmarket-backend
docker push gcr.io/PROJECT_ID/egmarket-frontend

# Deploy to Cloud Run
gcloud run deploy egmarket-backend \
  --image gcr.io/PROJECT_ID/egmarket-backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars MONGODB_URI="your-uri",STRIPE_SECRET_KEY="sk_live_xxx"
```

---

## Environment Configuration

### Environment Variables by Service

#### Backend (.env)
```env
# Required
MONGODB_URI=                 # Database connection string
JWT_SECRET=                  # JWT signing key (min 32 chars in production)
SESSION_SECRET=              # Session signing key

# Stripe (required for payments)
STRIPE_API_KEY=             # Stripe public key
STRIPE_SECRET_KEY=          # Stripe secret key

# CORS
FRONTEND_URL=               # Frontend domain for CORS

# Optional
NODE_ENV=                   # development|production|test
PORT=                       # Server port (default: 3000)
ADMIN_EMAIL=                # Initial admin email
ADMIN_PASSWORD=             # Initial admin password
LOG_LEVEL=                  # error|warn|info|debug
```

#### Frontend (.env.local or build args)
```env
# Required
VITE_API_URL=               # Backend API URL
VITE_SOCKET_URL=            # WebSocket URL

# Stripe
VITE_STRIPE_PUBLIC_KEY=     # Stripe publishable key

# Optional
VITE_APP_NAME=              # App name
VITE_DEBUG_MODE=            # true|false
```

### Security Best Practices

1. **Never commit .env files** to version control
2. **Use strong secrets** (32+ characters, random)
   ```bash
   # Generate secrets
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Use different secrets** for each environment
4. **Rotate secrets regularly** in production
5. **Use temporary build args** for Docker

---

## Troubleshooting

### Backend Won't Start

**Problem**: `ECONNREFUSED` or MongoDB connection error
```
Solution:
1. Check MONGODB_URI in .env
2. Ensure MongoDB is running
3. Check credentials and database name
4. For Atlas: Add your IP to whitelist
```

**Problem**: Port 3000 already in use
```bash
# Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### Frontend Shows Blank Screen

**Problem**: API requests failing (check Network tab)
```
Solution:
1. Verify VITE_API_URL in .env.local
2. Check backend is running
3. Check CORS is properly configured
4. Clear browser cache and hard refresh (Ctrl+Shift+R)
```

### Docker Services Not Communicating

**Problem**: Backend can't reach MongoDB
```bash
# Check container logs
docker-compose logs mongodb
docker-compose logs backend

# Verify network
docker network inspect egmarketplace-network

# Rebuild and restart
docker-compose down
docker-compose up -d --build
```

### Stripe Integration Not Working

**Problem**: Payment button doesn't work
```
Solution:
1. Use correct Stripe keys (pk_test_ vs pk_live_)
2. Verify VITE_STRIPE_PUBLIC_KEY on frontend
3. Check Backend receives STRIPE_SECRET_KEY
4. Ensure keys match (test-to-test, live-to-live)
```

### File Permissions Issues (Linux/Mac)

```bash
# Fix Docker volume permissions
sudo chown -R $USER:$USER ./backend
sudo chown -R $USER:$USER ./frontend
docker-compose down
docker-compose up -d --build
```

---

## Quick Reference Commands

### Local Development
```bash
# (Terminal 1) Backend
cd backend && npm install && npm start

# (Terminal 2) Frontend
cd frontend && npm install && npm run dev
```

### Docker
```bash
docker-compose up -d --build          # Start
docker-compose down                    # Stop
docker-compose logs -f                 # View logs
docker-compose ps                      # Status
```

### Database
```bash
# MongoDB with Docker
docker exec -it egmarketplace-mongo mongosh -u admin -p password

# Create admin from script
docker-compose exec backend npm run create-admin
```

### Rebuilding
```bash
# Rebuild everything
docker-compose build --no-cache

# Rebuild specific service
docker-compose build backend --no-cache

# Rebuild and start
docker-compose up -d --build
```

---

## Production Checklist

- [ ] All secrets changed from defaults
- [ ] MongoDB on managed service (Atlas, RDS, etc.)
- [ ] HTTPS enabled (SSL/TLS certificates)
- [ ] CORS configured for specific domains only
- [ ] Rate limiting implemented
- [ ] Backups configured for database
- [ ] Monitoring and logging set up
- [ ] Error tracking (Sentry, etc.)
- [ ] Database indexes optimized
- [ ] CDN configured for static assets
- [ ] Load balancer configured
- [ ] Email notifications configured
- [ ] Payment processing in production mode
- [ ] Admin account created with strong password

---

## Support & Resources

- 📖 [Express.js Documentation](https://expressjs.com/)
- 📖 [React Documentation](https://react.dev/)
- 🐳 [Docker Documentation](https://docs.docker.com/)
- 🔑 [Stripe API Docs](https://stripe.com/docs/api)
- 📚 [MongoDB Documentation](https://docs.mongodb.com/)
- 🚀 [Heroku Deployment Guide](https://devcenter.heroku.com/)

---

**Last Updated**: February 18, 2026  
**Project**: EG Marketplace v1.0
