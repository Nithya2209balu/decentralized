# Decentralized Social Media Web App

A blockchain-powered social media platform with MetaMask authentication, allowing users to create posts, comment, like, and follow others using decentralized identity verification.

## 🚀 Features

### User Features
- **Wallet Authentication**: Connect with MetaMask for decentralized login
- **User Profiles**: Customizable profiles with bio and profile picture
- **Post Creation**: Create posts with text and media (images/videos)
- **Social Interactions**: Like, comment, and engage with posts
- **Follow System**: Follow/unfollow users and view personalized feed
- **Search & Explore**: Discover users and trending content
- **Real-time Updates**: Instant feedback on all interactions

### Admin Features
- Content moderation
- User statistics dashboard
- Report management

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Python 3.8+**
- **Node.js 16+** and npm
- **MongoDB** (local or cloud instance)
- **Ganache** (for local blockchain)
- **MetaMask** browser extension

## 🛠️ Installation

### 1. Clone the Repository
```bash
cd "c:\Users\USER\Documents\student project\decentralized_project"
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env

# Edit .env and configure your settings
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

### 4. Start Ganache
- Download and install [Ganache](https://trufflesuite.com/ganache/)
- Start Ganache on port 7545 (default)
- Note one of the wallet addresses and private keys for testing

### 5. Start MongoDB
Make sure MongoDB is running on `localhost:27017` or update the connection string in `.env`

## 🎮 Running the Application

### Start Backend Server
```bash
cd backend
python run.py
```
Backend will run on `http://localhost:5000`

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:3000`

## 🔧 Configuration

### Backend Environment Variables (backend/.env)
```env
MONGO_URI=mongodb://localhost:27017/
DB_NAME=decentralized_social_media
JWT_SECRET=your-secret-key
WEB3_PROVIDER=http://127.0.0.1:7545
CHAIN_ID=1337
DEBUG=True
```

### Frontend Environment Variables (frontend/.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📖 Usage Guide

### 1. Connect Wallet
- Open the app in your browser
- Click "Connect with MetaMask"
- Approve the connection in MetaMask
- Sign the authentication message

### 2. Create Your Profile
- After connecting, you'll be automatically redirected to the home feed
- Edit your profile by clicking your avatar → Profile → Edit

### 3. Create Posts
- From the home feed, use the "Create Post" form
- Write your content and optionally attach media
- Click "Post" to publish

### 4. Interact with Content
- ❤️ Like posts
- 💬 Comment on posts
- 👥 Follow other users
- 🔍 Search and explore

## 📁 Project Structure

```
decentralized_project/
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Auth middleware
│   │   └── utils/           # Helper functions
│   ├── uploads/             # Media files
│   ├── requirements.txt
│   └── run.py
│
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page views
│   │   ├── context/         # React context
│   │   ├── utils/           # Utilities
│   │   └── index.css        # Styles
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🔐 Security Features

- **Wallet-based Authentication**: No passwords, uses cryptographic signatures
- **JWT Tokens**: Secure session management
- **Input Validation**: All user inputs are sanitized
- **CORS Protection**: Configured for secure API access
- **Blockchain Verification**: Ethereum address validation

## 🎨 Design Features

- **Glassmorphism UI**: Modern frosted-glass effect
- **Gradient Backgrounds**: Vibrant color schemes
- **Smooth Animations**: Engaging micro-interactions
- **Responsive Design**: Works on all devices
- **Custom Scrollbars**: Branded experience throughout

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/nonce` - Get authentication nonce
- `POST /api/auth/verify` - Verify signature and get token

### Users
- `GET /api/user/profile` - Get current user profile
- `PUT /api/user/profile` - Update profile
- `GET /api/user/profile/:id` - Get user by ID

### Posts
- `GET /api/post/` - Get all posts
- `POST /api/post/` - Create post
- `PUT /api/post/:id` - Update post
- `DELETE /api/post/:id` - Delete post
- `GET /api/post/feed` - Get personalized feed

### Interactions
- `POST /api/interaction/like` - Like a post
- `POST /api/interaction/unlike` - Unlike a post

### Comments
- `POST /api/comment/` - Create comment
- `GET /api/comment/post/:id` - Get post comments

### Follow
- `POST /api/follow/` - Follow user
- `DELETE /api/follow/` - Unfollow user

### Search
- `GET /api/search/users?q=query` - Search users
- `GET /api/search/posts?q=query` - Search posts
- `GET /api/search/trending` - Get trending posts

## 🐛 Troubleshooting

### MetaMask Not Connecting
- Ensure MetaMask is installed and unlocked
- Check that you're on the Ganache network (Chain ID: 1337)
- Try refreshing the page

### Backend Errors
- Verify MongoDB is running
- Check Ganache is running on port 7545
- Ensure all Python dependencies are installed

### Frontend Build Issues
- Delete `node_modules` and run `npm install` again
- Clear npm cache: `npm cache clean --force`

## 🚀 Production Deployment

For production deployment:

1. **Use a testnet** (Sepolia, Goerli) instead of Ganache
2. **Secure your JWT secrets** with strong random strings
3. **Use HTTPS** for all connections
4. **Configure CORS** properly for your domain
5. **Use MongoDB Atlas** or similar cloud database
6. **Add rate limiting** to API endpoints
7. **Implement proper error logging**

## 📝 License

This project is created for educational purposes.

## 👥 Support

For issues and questions:
- Check the Troubleshooting section
- Review the code comments
- Ensure all prerequisites are installed correctly

## 🎯 Future Enhancements

- IPFS integration for decentralized media storage
- Smart contract for on-chain post verification
- Direct messaging between users
- Notification system
- Mobile app version
- Advanced admin dashboard
