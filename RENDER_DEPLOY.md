# Deploy RDP Central to Render.com

This guide walks you through deploying RDP Central to Render, giving you a **publicly accessible remote support system** with auto-SSL and persistent storage.

---

## 💰 Cost

- **Web Service:** $7/month (Starter plan required for persistent disk)
- **Persistent Disk:** ~$0.25/GB/month (1GB recommended to start = $0.25/month)
- **Total:** ~$7.25/month
- **Free tier:** Not available (persistent disk requires paid plan)

---

## 🚀 Quick Deploy (Automatic)

### Step 1: Push to GitHub

Make sure your code is pushed to GitHub:

```bash
cd "C:\Users\NDII\Desktop\MeshCentral"
git add .
git commit -m "Add Render deployment config"
git push origin master
```

### Step 2: Deploy to Render

1. Go to https://render.com and sign up or log in
2. Click **New +** → **Blueprint**
3. Connect your GitHub account if not already connected
4. Find and select your repository: `elliotscanada-rgb/remotedesktop`
5. Give it a name: `rdp-central`
6. Click **Apply**

Render reads `render.yaml` automatically and:
- Creates the web service
- Attaches a 1GB persistent disk at `/var/data`
- Installs dependencies
- Starts MeshCentral with the right flags
- Gives you a URL like: `https://rdp-central.onrender.com`

### Step 3: Wait for Build (~2-3 minutes)

Watch the logs as Render:
1. Runs `npm install`
2. Starts MeshCentral
3. MeshCentral creates its database and certificates in `/var/data`
4. Service becomes live

### Step 4: Access Your Server

Open your Render URL (e.g., `https://rdp-central.onrender.com`):
- No certificate warnings (Render provides real SSL automatically)
- Create your admin account
- You're ready!

---

## 🔧 Manual Deploy (Alternative)

If you prefer to configure manually instead of using `render.yaml`:

### Step 1: Create New Web Service

1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect your GitHub repo: `elliotscanada-rgb/remotedesktop`
4. Configure:
   - **Name:** `rdp-central`
   - **Region:** Oregon (US West) or closest to you
   - **Branch:** `master`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node meshcentral.js --datapath /var/data --port $PORT --tlsoffload 0.0.0.0/0 --cert $RENDER_EXTERNAL_HOSTNAME`
   - **Plan:** Starter ($7/month)

### Step 2: Add Environment Variables

Under **Environment** section, add:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `SESSION_KEY` | (Click "Generate" to create a random secret) |

### Step 3: Add Persistent Disk

Scroll to **Disk** section:
- **Name:** `rdp-central-data`
- **Mount Path:** `/var/data`
- **Size:** 1 GB

Click **Create Web Service**

---

## ✅ Verify It Works

### 1. Check Logs
In Render dashboard, go to your service → **Logs** tab.

You should see:
```
MeshCentral v1.3.2
Data directory: /var/data
MeshCentral HTTP redirection server running on port 10000
MeshCentral HTTPS server running on port 10000
Server has no users, next new account will be site administrator
```

### 2. Create Admin Account
Open your Render URL (found in dashboard under your service name):
- `https://your-service-name.onrender.com`
- Create username + password
- You're logged in as admin

### 3. Test Customer Link Generation
In browser console (`F12` → Console):
```javascript
showCustomerHelpPanel()
```

Generate a test link, open it in incognito window — you should see the blue RDP Central landing page.

---

## 🌍 Using a Custom Domain (Optional)

Instead of `rdp-central.onrender.com`, use your own domain:

### Step 1: Add Domain in Render
1. Go to your service → **Settings** → **Custom Domain**
2. Click **Add Custom Domain**
3. Enter your domain: `support.yourdomain.com`
4. Render shows DNS records to add:
   ```
   Type: CNAME
   Name: support
   Value: rdp-central.onrender.com
   ```

### Step 2: Update DNS
Add the CNAME record in your domain registrar (Cloudflare, Namecheap, etc.)

### Step 3: Wait for SSL
Render automatically provisions a Let's Encrypt SSL certificate for your domain (~5 minutes).

### Step 4: Update Config (if needed)
MeshCentral will auto-detect the domain from the `--cert $RENDER_EXTERNAL_HOSTNAME` flag. If you need to override, add an environment variable:
- Key: `CERT_NAME`
- Value: `support.yourdomain.com`

Then update start command to use it:
```bash
node meshcentral.js --datapath /var/data --port $PORT --tlsoffload 0.0.0.0/0 --cert ${CERT_NAME:-$RENDER_EXTERNAL_HOSTNAME}
```

---

## 🔐 Important Notes

### 1. First Deploy Takes Longer
The first deploy (~3-5 minutes) includes:
- Installing 30+ npm packages
- MeshCentral generating certificates
- Creating the database
- Downloading Windows agent templates

Subsequent deploys are faster (~1-2 minutes).

### 2. Data Persists Across Deploys
Everything in `/var/data` survives:
- User accounts
- Device registrations
- Customer sessions
- SSL certificates
- Database

Redeploying or restarting your service won't lose any data.

### 3. Zero-Downtime Deploys NOT Available
Because of the persistent disk, Render must:
1. Stop the old instance
2. Unmount the disk
3. Mount the disk to the new instance
4. Start the new instance

**Result:** ~10-20 seconds of downtime during redeploys.

### 4. Scaling Limitation
You cannot scale to multiple instances when using a persistent disk (a disk can only mount to one instance at a time).

For production high-availability:
- Use Render's managed Postgres instead of file-based database
- Remove the disk and store files in S3/Cloudflare R2
- Then enable auto-scaling

---

## 🧪 Testing Customer Connection

Once deployed:

1. **Create a device group** in MeshCentral dashboard
2. **Generate a customer link** via console: `showCustomerHelpPanel()`
3. **Send the link** to a test device (different computer or phone)
4. **Customer clicks link** → downloads agent → runs it
5. **Agent auto-connects** to your Render server
6. **Status shows 🟢 Connected** in admin panel
7. **Click Connect** → remote desktop opens

---

## 🛠️ Troubleshooting

### "Build failed" in Render logs
**Solution:** Check that `package.json` exists in your repo root. Run `npm install` locally to verify it works.

### "Port already in use"
**Solution:** This shouldn't happen on Render (each service gets isolated). If it does, restart the service from Render dashboard.

### Customer agent installs but doesn't connect
**Solutions:**
- Check Render logs for errors during agent connection
- Verify the `--tlsoffload` flag is set correctly (allows connections from any IP)
- Ensure `--cert $RENDER_EXTERNAL_HOSTNAME` matches your actual Render URL

### "Service keeps restarting"
**Solution:** Check logs for the actual error. Common issues:
- Disk mount path missing (should be `/var/data`)
- Port binding issue (use `$PORT` environment variable)
- Cert validation fails (use `--tlsoffload` to skip client TLS checks)

### How to access the database directly
**Option 1:** Render Shell
1. Go to service → **Shell** tab
2. `cd /var/data`
3. `ls -la` to see all files
4. Database is in `meshcentral.db` (SQLite format)

**Option 2:** Download backup
1. Shell: `cd /var/data && tar -czf backup.tar.gz *`
2. Use `wormhole send backup.tar.gz` (Magic Wormhole pre-installed)
3. From your local machine: `wormhole receive` with the code

---

## 📊 Monitoring

### Render Dashboard Metrics
Your service page shows:
- **CPU usage**
- **Memory usage**
- **Disk usage** (should stay under 1GB to start)
- **Request count**
- **Response times**

### Increase Disk Size (if needed)
1. Go to service → **Disk** tab
2. Click **Increase Size**
3. Choose new size (1GB → 2GB, 5GB, etc.)
4. No downtime — size increase is instant
5. **Warning:** You cannot decrease disk size later!

---

## 🔄 Updates & Maintenance

### Updating RDP Central Code
```bash
# Local changes
git add .
git commit -m "Update RDP Central"
git push origin master
```

Render auto-deploys on every push to `master` branch.

### Disabling Auto-Deploy
In service → **Settings** → scroll to **Build & Deploy**:
- Toggle off **Auto-Deploy**
- Now you manually deploy via "Manual Deploy" button

### Viewing Logs
Real-time logs: Service → **Logs** tab  
Historical logs: Filter by date range in dashboard

---

## 💡 Cost Optimization Tips

1. **Use smallest disk possible** — start with 1GB, only increase if storage warnings appear
2. **Don't scale instances** — one instance is enough for small-medium usage (~100 customers)
3. **Suspend service when not needed** — no charges while suspended (but service is offline)
4. **Use Render's free Postgres** — if you outgrow file-based DB, migrate to Postgres (more scalable, same $7/mo plan)

---

## ✅ Deployment Checklist

Before going live:

- [ ] Code pushed to GitHub (`git push origin master`)
- [ ] Render service created (via Blueprint or manual)
- [ ] Persistent disk attached at `/var/data` (1GB min)
- [ ] Service deployed successfully (check logs)
- [ ] Admin account created on first visit
- [ ] Device group created
- [ ] Test customer link generated and working
- [ ] Test agent installs and connects
- [ ] Remote desktop connection works
- [ ] (Optional) Custom domain configured
- [ ] (Optional) Team members invited to Render dashboard

---

## 🎯 Next Steps

Your RDP Central is now live and accessible from anywhere!

1. **Share your URL** with your team
2. **Generate customer links** when needed
3. **Monitor usage** via Render dashboard
4. **Scale disk** as your customer base grows
5. **Add custom domain** for professional branding

---

## 🆘 Support

- **Render Documentation:** https://render.com/docs
- **MeshCentral Forum:** https://forum.meshcentral.com
- **This Repository Issues:** https://github.com/elliotscanada-rgb/remotedesktop/issues

---

**You're all set!** RDP Central is now running in the cloud with auto-SSL, persistent storage, and zero infrastructure management. 🎉
