# Deployment Fix Instructions

## Problem
The deployment was failing because frontend and backend dependencies were mixed in the same package.json, causing Render to try to install backend packages like puppeteer for a static site.

## Solution Applied

### 1. Separated Frontend and Backend Dependencies
- **Frontend** (`/package.json`): Only React, Vite, and UI dependencies
- **Backend** (`/server/package.json`): Only Express, MongoDB, and server dependencies

### 2. Created Proper Deployment Configuration
- **render.yaml**: Configured for separate frontend (static) and backend (Node.js) services

### 3. Deployment Options

#### Option A: Deploy Frontend Only (Recommended for now)
1. In Render dashboard, create a new **Static Site**
2. Connect your GitHub repository
3. Set build command: `npm install && npm run build`
4. Set publish directory: `dist`
5. Deploy

#### Option B: Deploy Both Frontend and Backend
1. Use the `render.yaml` file in the repository root
2. In Render dashboard, create services from the YAML file
3. This will create both frontend and backend services

### 4. Backend Deployment (Separate)
If you want to deploy the backend separately:
1. Create a new **Web Service** in Render
2. Set root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`

## Files Modified
- `/package.json` - Removed backend dependencies
- `/server/package.json` - Created with only backend dependencies
- `/render.yaml` - Added deployment configuration

## Next Steps
1. Commit and push these changes
2. Redeploy on Render using Option A above
3. The frontend should now deploy successfully without the node_modules errors