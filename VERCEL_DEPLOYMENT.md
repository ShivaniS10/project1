# 🚀 Deploying EG Marketplace to Vercel

## Overview

**Frontend**: ✅ **YES** - Can be deployed directly to Vercel  
**Backend**: ⚠️ **Partial** - Can use Vercel Serverless Functions OR deploy separately

---

## Option 1: Frontend on Vercel + Backend Elsewhere (Recommended)

### Best For:
- Simple deployment
- Separate scaling of frontend and backend
- Using existing backend infrastructure

### Frontend Deployment to Vercel

#### Step 1: Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/EG-Marketplace.git
git push -u origin main
```

#### Step 2: Connect to Vercel

**Method A: Using Vercel CLI**
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (in root directory)
vercel --prod
```

**Method B: Using Vercel Dashboard**
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select `frontend` as root directory
5. Click Deploy

#### Step 3: Configure Environment Variables

In Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Add these variables:

```
VITE_API_URL=https://your-backend-domain.com
VITE_SOCKET_URL=https://your-backend-domain.com
VITE_STRIPE_PUBLIC_KEY=pk_live_xxxxx
```

3. Redeploy with: `vercel --prod`

#### Step 4: Auto-Redeploy on Git Push
- Vercel automatically deploys when you push to `main` branch
- No additional setup needed!

### Backend Deployment Options

Choose one of the following:

#### Option A: Heroku (Easiest)
```bash
# Create app
heroku create your-app-name

# Set environment variables
heroku config:set \
  MONGODB_URI="your_mongo_uri" \
  JWT_SECRET="your_secret" \
  SESSION_SECRET="your_session_secret" \
  STRIPE_SECRET_KEY="sk_live_xxxxx"

# Deploy
git push heroku main
```

#### Option B: Railway.app (Modern Alternative)
```bash
# Login and deploy
railway login
railway init
railway up
```

#### Option C: Render.com
1. Connect GitHub repository
2. Create new Web Service
3. Set build command: `npm install`
4. Set start command: `node server.js`
5. Add environment variables

#### Option D: Fly.io
```bash
# Install CLI
curl -L https://fly.io/install.sh | sh

# Deploy Docker containers
fly launch
fly deploy
```

#### Option E: AWS EC2/Lightsail + PM2
```bash
ssh into instance...
git clone repo
npm install
pm2 start server.js
pm2 startup
pm2 save
```

---

## Option 2: Full Stack on Vercel (Using Serverless Functions)

### Best For:
- Keeping everything in one place
- Simpler management
- Single platform billing

### Limitations:
- ⚠️ Requires restructuring backend as API routes
- ⚠️ Cold start times on serverless
- ⚠️ MongoDB connections need connection pooling
- ❌ Socket.IO real-time features limited

### How to Implement

#### Step 1: Restructure Backend to Serverless

Convert your Express routes to Vercel API routes.

**File structure:**
```
frontend/
  api/
    auth/
      login.js      ← POST /api/auth/login
      register.js   ← POST /api/auth/register
    products/
      index.js      ← GET /api/products
      [id].js       ← GET /api/products/[id]
    orders/
      index.js      ← GET /api/orders
      create.js     ← POST /api/orders
    ... other routes
  public/
  src/
  vercel.json
  package.json
```

#### Step 2: Example API Route

**`api/products/index.js`:**
```javascript
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await mongoose.connect(MONGODB_URI);
    
    const Product = mongoose.model('Product', new mongoose.Schema({
      title: String,
      price: Number,
      description: String,
      // ... other fields
    }));
    
    const products = await Product.find();
    return res.status(200).json(products);
    
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: error.message });
  }
}
```

#### Step 3: vercel.json Configuration

**`vercel.json`:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "MONGODB_URI": "@mongodb_uri",
    "JWT_SECRET": "@jwt_secret",
    "SESSION_SECRET": "@session_secret",
    "STRIPE_SECRET_KEY": "@stripe_secret_key",
    "STRIPE_API_KEY": "@stripe_api_key"
  },
  "functions": {
    "api/**/*.js": {
      "memory": 1024,
      "maxDuration": 30
    }
  }
}
```

#### Step 4: Environment Variables in Vercel Dashboard

Set these in Settings → Environment Variables:
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret
SESSION_SECRET=your_session_secret
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_API_KEY=pk_live_xxxxx
```

#### Step 5: Update Frontend API URLs

**`frontend/src/config/api.js`:**
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

export { API_BASE_URL, SOCKET_URL };
```

#### Step 6: Deploy

```bash
# Just push to GitHub - Vercel auto-deploys
git push origin main
```

---

## Recommended Setup: Vercel + Railway

This is the **best balance** for most projects:

### Frontend: Vercel
- ✅ Built for React/Vite
- ✅ Auto-deploy from GitHub
- ✅ Free tier available
- ✅ Global CDN

### Backend: Railway
- ✅ Better for Node.js apps
- ✅ Supports Socket.IO
- ✅ MongoDB included
- ✅ Easy environment variables
- ✅ Pay-per-use pricing

### Setup Instructions

#### 1. Deploy Backend to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create Railway project
railway init

# Configure MongoDB
railway add --plugin mongodb

# Deploy
railway up
```

#### 2. Get Backend URL from Railway

In Railway dashboard:
- Go to your project
- Note the domain: `https://your-app-xxxx.railway.app`

#### 3. Deploy Frontend to Vercel

```bash
vercel --prod
```

#### 4. Set Frontend Environment Variables

In Vercel Dashboard → Environment Variables:
```
VITE_API_URL=https://your-app-xxxx.railway.app
VITE_SOCKET_URL=https://your-app-xxxx.railway.app
VITE_STRIPE_PUBLIC_KEY=pk_live_xxxxx
```

Redeploy:
```bash
vercel --prod
```

---

## Cost Comparison

| Provider | Frontend | Backend | Database | Total/Month |
|----------|----------|---------|----------|------------|
| **Vercel Only** | Free | ~$50 | Included | ~$50 |
| **Vercel + Railway** | Free | ~$20 | Free tier | ~$20 |
| **Vercel + Heroku** | Free | $50 | Atlas Free | ~$50 |
| **Vercel + AWS** | Free | ~$10-30 | $15-50 | ~$25-80 |

---

## Step-by-Step: Vercel Frontend Deployment

### Quick Start (5 minutes)

#### 1. Update Frontend Build Configuration
```bash
cd frontend

# Ensure vite.config.js is correct
cat vite.config.js
```

Should look like:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

#### 2. Create vercel.json in Frontend
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_URL": "@vite_api_url",
    "VITE_SOCKET_URL": "@vite_socket_url",
    "VITE_STRIPE_PUBLIC_KEY": "@vite_stripe_public_key"
  }
}
```

#### 3. Push to GitHub
```bash
git push origin main
```

#### 4. Connect on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Select your repository
4. **Important**: Set "Root Directory" to `frontend`
5. Click "Deploy"

#### 5. Add Environment Variables

After deployment:
1. Settings → Environment Variables
2. Add:
   - `VITE_API_URL` = `https://your-backend-domain.com`
   - `VITE_SOCKET_URL` = `https://your-backend-domain.com`
   - `VITE_STRIPE_PUBLIC_KEY` = `pk_live_xxxxx`
3. Redeploy from "Deployments" tab

#### 6. Set Custom Domain (Optional)

1. Settings → Domains
2. Add your domain
3. Update DNS settings

---

## Troubleshooting Vercel Deployment

### Problem: Build Fails
```
Error: Cannot find module 'axios'
```
**Solution:**
```bash
# Ensure all dependencies in package.json
cd frontend
npm install

# Rebuild locally
npm run build

# Push changes
git add package-lock.json
git commit -m "Update dependencies"
git push origin main
```

### Problem: Blank Page or 404
```
Solution:
1. Check build output in Vercel dashboard
2. Verify API URL is correct
3. Check browser console for errors
4. Ensure backend is running and accessible
```

### Problem: CORS Errors
```
Error: Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
1. Update backend CORS settings
2. Add Vercel domain to FRONTEND_URL
3. Redeploy backend

```javascript
// In backend/server.js
const allowedOrigins = [
  'https://your-app.vercel.app',
  'https://your-custom-domain.com',
  'http://localhost:3000',
  'http://localhost:5173'
];
```

### Problem: Environment Variables Not Loaded
```
Solution:
1. Verify variables exist in Vercel dashboard
2. Prefix with VITE_ for frontend env vars
3. Rebuild: Settings → Deployments → Redeploy
4. Clear browser cache (Ctrl+Shift+Delete)
```

---

## Monitoring & Logs

### View Deployment Logs
```bash
# Verify build
vercel logs --tail

# View all deployments
vercel list
```

### Analytics
In Vercel Dashboard:
- Analytics tab shows page load times
- Real-time request analytics
- Error tracking

---

## Summary

| Approach | Setup Time | Monthly Cost | Best For |
|----------|-----------|--------------|----------|
| **Vercel Frontend + Heroku Backend** | 30 min | ~$50 | Simplicity |
| **Vercel Frontend + Railway Backend** | 20 min | ~$20 | Best Value |
| **Vercel Full Stack (Serverless)** | 1-2 hours | ~$50 | Single Platform |
| **Vercel Frontend + AWS** | 1 hour | ~$25-80 | Scalability |

---

**TL;DR**: Yes, host frontend on Vercel! Choose Railway, Heroku, or Render for backend.

For fastest setup: **Vercel Dashboard + Railway** ⚡
