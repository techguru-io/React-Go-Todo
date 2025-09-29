# Free Deployment Guide

## 🆓 100% Free Deployment Steps

### Step 1: Deploy Backend to Railway (Free)
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Railway will auto-detect Go and deploy
6. Add environment variables:
   - `MONGODB_URI`: Use Railway's MongoDB addon (free)
   - `JWT_SECRET`: Generate a random string
   - `PORT`: Railway sets this automatically

### Step 2: Deploy Frontend to Vercel (Free)
1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "New Project" → Import your repository
4. Set build settings:
   - Framework Preset: Next.js
   - Root Directory: frontend
   - Build Command: npm run build
   - Output Directory: .next
5. Add environment variable:
   - `NEXT_PUBLIC_API_URL`: Your Railway backend URL + /api

### Step 3: Connect MongoDB (Free)
1. In Railway dashboard, click "Add Service"
2. Select "Database" → "MongoDB"
3. Railway will provide connection string automatically
4. Copy the connection string to your backend environment variables

## 💰 Cost Breakdown
- **Vercel**: $0/month (free tier)
- **Railway**: $0/month (free credits cover small apps)
- **MongoDB**: $0/month (Railway's free MongoDB)
- **Total**: $0/month

## 🚀 One-Click Deploy Buttons

### Deploy to Railway:
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/deploy)

### Deploy to Vercel:
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

## 📝 Environment Variables Needed

### Backend (Railway):
```
MONGODB_URI=mongodb://railway-provided-connection-string
JWT_SECRET=your-super-secret-jwt-key
PORT=8080
```

### Frontend (Vercel):
```
NEXT_PUBLIC_API_URL=https://your-railway-app.railway.app/api
```

## 🔧 Manual Setup Commands

### Railway CLI:
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Vercel CLI:
```bash
npm install -g vercel
cd frontend
vercel --prod
```

## 📊 Free Tier Limits

### Vercel:
- ✅ Unlimited personal projects
- ✅ 100GB bandwidth/month
- ✅ Unlimited deployments
- ✅ Custom domains

### Railway:
- ✅ $5/month free credits
- ✅ 500 hours execution time
- ✅ 1GB RAM per service
- ✅ 1GB disk space

## 🎯 Recommended for Beginners
**Vercel + Railway** is the easiest and most reliable free option!
