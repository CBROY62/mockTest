# 🚀 Mock Test Platform Setup Guide

## 📋 Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (v4.4 or higher)
3. **Git** (for cloning)

## 🗄️ Step 1: MongoDB Setup

### Option A: Install MongoDB Locally

1. **Download MongoDB Community Server:**
   - Go to [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Download MongoDB Community Server for Windows
   - Run the installer and follow the setup wizard

2. **Start MongoDB Service:**
   ```bash
   # MongoDB should start automatically as a Windows service
   # To check if it's running, open Services (services.msc)
   # Look for "MongoDB" service and ensure it's running
   ```

### Option B: Use MongoDB Atlas (Cloud - Recommended)

1. **Create MongoDB Atlas Account:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Sign up for a free account
   - Create a new cluster (free tier available)

2. **Get Connection String:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

3. **Update .env file:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mock-test-platform
   ```

## 🔧 Step 2: Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   # Create .env file in backend directory
   ```

   Add the following content to `.env`:
   ```env
   # MongoDB Connection
   MONGODB_URI=mongodb://localhost:27017/mock-test-platform
   
   # JWT Secret
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   
   # Server Port
   PORT=5000
   
   # Google OAuth (Optional - for Google Sign-in)
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Start the backend server:**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # OR Production mode
   npm start
   ```

5. **Verify backend is running:**
   - Open browser and go to `http://localhost:5000`
   - You should see: `{"message":"Mock Test Platform API"}`

## 🎨 Step 3: Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the frontend development server:**
   ```bash
   npm start
   ```

4. **Verify frontend is running:**
   - Open browser and go to `http://localhost:3000`
   - You should see the login page

## 🧪 Step 4: Testing the Application

### 1. **Create Test Data (Optional)**

You can add some sample data to test the application:

```javascript
// Add this to backend/server.js temporarily for testing
// Remove after testing

const Test = require('./models/Test');
const Question = require('./models/Question');

// Sample test data
const createSampleData = async () => {
  try {
    // Create a sample test
    const test = new Test({
      title: "Sample Mathematics Test",
      subject: "Mathematics",
      examType: "JEE Main",
      duration: 60,
      type: "Free",
      level: "medium",
      price: 0,
      isActive: true
    });
    
    await test.save();
    
    // Create sample questions
    const questions = [
      {
        test: test._id,
        questionText: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correctOption: 1,
        explanation: "Basic addition: 2 + 2 = 4",
        subject: "Mathematics",
        level: "easy"
      },
      {
        test: test._id,
        questionText: "What is the square root of 16?",
        options: ["2", "4", "8", "16"],
        correctOption: 1,
        explanation: "4 × 4 = 16, so √16 = 4",
        subject: "Mathematics",
        level: "easy"
      }
    ];
    
    await Question.insertMany(questions);
    
    // Update test with questions
    test.questions = questions.map(q => q._id);
    await test.save();
    
    console.log("Sample data created successfully!");
  } catch (error) {
    console.error("Error creating sample data:", error);
  }
};

// Uncomment the line below to create sample data
// createSampleData();
```

### 2. **Test User Flow**

1. **Register/Login:**
   - Go to `http://localhost:3000`
   - Enter a mobile number (e.g., 9876543210)
   - Click "Send OTP"
   - Enter any 6-digit number as OTP (since it's mocked)
   - Click "Verify OTP"

2. **Browse Tests:**
   - After login, you'll be redirected to dashboard
   - Click "Take a New Test" or "Tests" in navbar
   - Browse available tests

3. **Take a Test:**
   - Click "Start Test" on any test
   - Answer questions and submit
   - View results and leaderboard

4. **Admin Panel:**
   - Create an admin user in MongoDB:
   ```javascript
   // In MongoDB shell or Compass
   db.users.updateOne(
     { mobile: "9876543210" },
     { $set: { role: "admin" } }
   )
   ```
   - Access admin panel at `/admin`

## 🔧 Troubleshooting

### MongoDB Issues:
1. **MongoDB not starting:**
   ```bash
   # Check if MongoDB service is running
   services.msc
   # Look for "MongoDB" and start it
   ```

2. **Connection refused:**
   - Ensure MongoDB is running on port 27017
   - Check firewall settings
   - Verify connection string in .env

### Backend Issues:
1. **Port already in use:**
   ```bash
   # Kill process on port 5000
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

2. **Module not found:**
   ```bash
   # Reinstall dependencies
   npm install
   ```

### Frontend Issues:
1. **Port 3000 in use:**
   - React will automatically suggest another port
   - Or kill the process using the same method as above

2. **API calls failing:**
   - Ensure backend is running on port 5000
   - Check CORS settings in backend
   - Verify API endpoints

## 📁 Project Structure

```
Mock Test/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── tailwind.config.js
└── SETUP_GUIDE.md
```

## 🚀 Production Deployment

For production deployment:

1. **Environment Variables:**
   - Use strong JWT secrets
   - Set up proper MongoDB Atlas cluster
   - Configure Google OAuth credentials

2. **Security:**
   - Enable HTTPS
   - Set up proper CORS
   - Use environment variables for secrets

3. **Performance:**
   - Enable compression
   - Set up caching
   - Use CDN for static assets

## 📞 Support

If you encounter any issues:
1. Check the console logs in browser and terminal
2. Verify all services are running
3. Ensure all dependencies are installed
4. Check network connectivity

Happy Testing! 🎉 



HS06l7KFwbxBhLGe