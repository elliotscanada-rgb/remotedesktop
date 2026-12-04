# RDP Central 🖥️

**Send a link. Customer clicks it. You're in.**

RDP Central lets you generate a one-click link you send to any customer. They tap it, a small helper installs automatically, and you can immediately remote-control their Windows computer — no technical knowledge required on their end.

---

## ✅ Requirements

- [Node.js v22 or newer](https://nodejs.org/en/download) — download the **LTS Windows Installer**
- Git (optional, only needed to clone)
- A Windows, Linux, or macOS machine to run the server

---

## 🚀 Quick Start (Windows)

### Option A — One-click setup script

1. Download or clone this repository
2. Double-click **`start.bat`** in the folder
3. Wait ~30 seconds for first-time setup
4. Open your browser to **`https://localhost`**
5. Create your admin account and log in

### Option B — Manual (any OS)

```bash
# 1. Clone the repo
git clone https://github.com/elliotscanada-rgb/remotedesktop.git
cd remotedesktop

# 2. Install dependencies
npm install

# 3. Start the server
node meshcentral
```

Open **`https://localhost`** in your browser. Accept the self-signed certificate warning on first run.

---

## 🔗 How to Use RDP Central

Once logged in as admin:

### 1. Create a Device Group
- Go to **My Devices** → click **Add Device Group**
- Name it anything (e.g. "Customers")

### 2. Generate a Customer Link
Open your browser's developer console (`F12` → Console tab) and run:

```javascript
showCustomerHelpPanel()
```

Or add the button to your dashboard — the panel lets you:
- Select the device group
- Enter the customer's name
- Choose their language (English, French, Arabic, Spanish, Portuguese)
- Set link expiry (2h, 24h, 3 days, or never)
- Click **Generate Link** and copy it

### 3. Send the Link to Your Customer
Share it via WhatsApp, SMS, email — any way you like.

### 4. Customer Opens the Link
They see a simple page in their own language:

> *"Click the button below to let your support assistant connect to your computer."*

They click **Download & Install RDP Central**, run the downloaded file, click "Yes" on the Windows prompt — that's it.

### 5. Connect
Back in your admin panel the session status changes to 🟢 **Connected**. Click **Connect** to start the remote desktop session.

---

## 🌍 Supported Languages

| Code | Language   |
|------|------------|
| `en` | English    |
| `fr` | Français   |
| `ar` | العربية (RTL) |
| `es` | Español    |
| `pt` | Português  |

---

## ⚙️ Configuration (optional)

After first run, a config file is created at:

```
~\meshcentral-data\config.json   (Windows)
~/meshcentral-data/config.json   (Linux/macOS)
```

Common settings:

```json
{
  "settings": {
    "port": 443,
    "allowLoginToken": true
  },
  "domains": {
    "": {
      "title": "RDP Central",
      "title2": "Remote Support"
    }
  }
}
```

Restart the server after any config change.

---

## 🌐 Running on a Server (so customers can reach you)

For customers on a different network to connect, the server needs a public IP or domain name.

**🚀 Recommended: Deploy to Render (easiest, ~$7/month)**

See **[RENDER_DEPLOY.md](RENDER_DEPLOY.md)** for complete step-by-step instructions.

**TL;DR:**
1. Push this repo to GitHub
2. Go to Render.com → New Blueprint → Connect your repo
3. Render reads `render.yaml` and deploys automatically (~3 min)
4. Your RDP Central is live at `https://your-service.onrender.com`
5. Auto-SSL, persistent storage, and zero config needed

**Other options:**
1. **VPS** — DigitalOcean, Linode, Vultr (~$6/month). Run the same commands on Linux.
2. **Port forward** — forward port 443 on your router to the machine running RDP Central.
3. **Reverse proxy** — put Nginx or Caddy in front for a real domain + free Let's Encrypt SSL.

For a real domain with auto-SSL, add to config.json:

```json
"letsencrypt": {
  "email": "you@yourdomain.com",
  "names": "yourdomain.com",
  "production": true
}
```

---

## 🛡️ Security Notes

- All traffic is encrypted over TLS (HTTPS/WSS)
- Each customer link has a unique token and expires automatically
- Customers can only be connected to by authenticated admins
- No data leaves your server — you self-host everything

---

## 🧰 Troubleshooting

| Problem | Fix |
|---------|-----|
| Browser shows "Your connection is not private" | Click Advanced → Proceed. This is normal on first run with a self-signed cert. |
| `node` command not found | Install Node.js from https://nodejs.org and restart your terminal |
| Port 443 already in use | Edit config.json and change `"port"` to `4443`, then open `https://localhost:4443` |
| Customer gets "Link expired" | Generate a new link with longer expiry |
| Agent installs but doesn't show as connected | Check Windows Firewall allows outbound HTTPS from the agent |

---

## 📁 Project Structure

```
remotedesktop/
├── customerhelp.js          ← RDP Central module (link gen, sessions, routes)
├── meshcentral.js           ← Main server entry point
├── webserver.js             ← HTTP/WS server
├── meshagent.js             ← Agent connection handler
├── views/
│   └── customer-help.handlebars   ← Customer landing page
├── public/scripts/
│   └── customer-help-admin.js     ← Admin panel UI
└── start.bat                ← One-click Windows launcher
```

---

## 📄 License

Apache 2.0 — built on top of [MeshCentral](https://github.com/Ylianst/MeshCentral) by Ylian Saint-Hilaire.
