# 🔗 Sniplink — URL Shortener

A sleek, modern URL shortener built with **Node.js**, **Express.js**, **MongoDB**, and vanilla **HTML/CSS/JavaScript**.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)

## ✨ Features

- 🔗 Shorten any long URL instantly
- 📋 One-click copy to clipboard
- ✅ URL validation (client + server side)
- 🔄 Automatic redirect via short codes
- 🎨 Premium dark mode UI with glassmorphism
- 📱 Fully responsive design
- ⚡ Duplicate URL detection

## 📁 Project Structure

```
url-shortener/
│
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── style.css           # Styles with dark mode & animations
│   └── script.js           # Client-side logic
│
├── backend/
│   ├── models/
│   │   └── Url.js          # Mongoose URL schema
│   ├── routes/
│   │   └── url.js          # API route handlers
│   ├── server.js           # Express server entry point
│   ├── package.json        # Backend dependencies
│   └── .env                # Environment variables
│
└── README.md
```

## 🛠️ Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/) (local install or [MongoDB Atlas](https://www.mongodb.com/atlas) cloud)

## 🚀 Setup & Run

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd url-shortener
```

### 2. Install dependencies

```bash
cd backend
npm install
```

### 3. Configure environment

Edit `backend/.env` to set your MongoDB connection string:

```env
MONGO_URI=mongodb://localhost:27017/urlshortener
PORT=5000
BASE_URL=http://localhost:5000
```

> **Using MongoDB Atlas?** Replace `MONGO_URI` with your Atlas connection string:
> ```
> MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/urlshortener
> ```

### 4. Start MongoDB (if running locally)

```bash
mongod
```

### 5. Start the server

```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### 6. Open the app

Visit **http://localhost:5000** in your browser.

## 📡 API Endpoints

### `POST /api/shorten`

Creates a shortened URL.

**Request:**
```json
{
  "url": "https://example.com/very/long/path/to/resource"
}
```

**Response (201):**
```json
{
  "shortUrl": "http://localhost:5000/aB3kL9mN",
  "shortCode": "aB3kL9mN",
  "originalUrl": "https://example.com/very/long/path/to/resource"
}
```

**Error (400):**
```json
{
  "error": "Invalid URL format. Please enter a valid URL (e.g., https://example.com)."
}
```

### `GET /:code`

Redirects to the original URL associated with the short code.

- **301 Redirect** on success
- **404** if the short code is not found

## 🗄️ Database Schema

```javascript
{
  originalUrl: String,   // The full original URL
  shortCode: String,     // Unique 8-character nanoid
  createdAt: Date        // Timestamp (auto-generated)
}
```

## 🧰 Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | HTML, CSS, JavaScript   |
| Backend   | Node.js, Express.js     |
| Database  | MongoDB, Mongoose       |
| Icons     | Lucide Icons            |
| Short IDs | nanoid                  |

## 📄 License

MIT License — feel free to use this project however you like.
