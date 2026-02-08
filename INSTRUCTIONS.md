# How to Share Your MCP Server

This guide explains how to share your MCP server with someone on a different network using a tool called ngrok.

## Step 1: What to Share with Your Brother

You need to give him the project files. The easiest way is to zip the entire folder and send it to him. At a minimum, he needs:

- `network_client.js` (the client he will run)
- `package.json` and `package-lock.json` (so he can install the correct software)
- `server.js` (for the WebSocket MCP server)
- `beginner-mcps/` (extra beginner-friendly MCP servers)
- This `INSTRUCTIONS.md` file.

---

## Step 2: Instructions for YOU (The Server Host)

### 1. Start Your Server
Open a terminal in your project folder and run your WebSocket server file:
```bash
node server.js
```
You should see a message like "MCP Server is running on WebSocket port: 3000". Leave this terminal running.

### 2. Install and Run ngrok
- If you don't have it, [download ngrok here](https://ngrok.com/download) and follow the setup instructions.
- Open a **new, separate terminal** and run this command. It will create a secure public URL for your local server that is listening on port `3000`.
```bash
ngrok http 3000
```

### 3. Get the Public URL
- After running the command, ngrok will display a "Forwarding" URL. It will look something like `https://random-string-123.ngrok-free.app`.
- You need the **`wss`** (WebSocket Secure) version of this URL. To get it, just replace `https` with `wss`.

For example, if ngrok gives you `https://cunning-monster-rarely.ngrok-free.app`, the URL you need to share is **`wss://cunning-monster-rarely.ngrok-free.app`**.

**Send this `wss://...` URL to your brother.**

---

## Step 3: Instructions for YOUR BROTHER (The Client)

### 1. Unzip the Project
Unzip the folder you sent him into a location he can access.

### 2. Install Dependencies
He must open a terminal, navigate into the project folder, and run this command to install the required libraries:
```bash
npm install
```

### 3. Run the Client
To connect, he will run the `network_client.js` script and pass the `wss://...` URL you gave him as a command-line argument.

For example:
```bash
node network_client.js wss://cunning-monster-rarely.ngrok-free.app
```

If it works, he will see a list of your server's tools and the contents of your project directory. You will see connection and activity logs in your running `server.js` terminal.

---

## Step 4: Beginner-Friendly MCP Servers (Local Only)

These MCPs run over **stdio** (not WebSocket) and are great for learning. Each one has simple tools.

### Run the Math MCP
```bash
node beginner-mcps/math_server.js
```

### Run the Text MCP
```bash
node beginner-mcps/text_server.js
```

### Run the Time MCP
```bash
node beginner-mcps/time_server.js
```

You can connect to these with any MCP-compatible client that supports stdio.
