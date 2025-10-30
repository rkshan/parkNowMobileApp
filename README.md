# ParkNow - Smart Parking Reservation System

A full-stack mobile application for finding, reserving, and managing parking spots in real-time.

## 🚀 Features

- **Real-time Parking Availability** - View live parking spot status via WebSocket
- **Interactive Map** - Browse nearby parking spots with clustering for 50+ locations
- **Instant Reservations** - Reserve spots with conflict detection and atomic transactions
- **Admin Dashboard** - Manage parking spots and view live reservations
- **Offline Support** - Cache parking data for offline viewing
- **JWT Authentication** - Secure user authentication and authorization
- **Optimistic UI** - Instant feedback for better user experience

## 📋 Tech Stack

### Backend
- **Node.js** with TypeScript
- **Express.js** - REST API framework
- **Socket.io** - Real-time bidirectional communication
- **MySQL** - Relational database
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Frontend
- **React Native** (Expo Managed Workflow)
- **TypeScript** - Type safety
- **Expo Router** - Navigation
- **React Native Maps** - Map visualization
- **Socket.io Client** - Real-time updates
- **AsyncStorage** - Offline caching

## 📁 Project Structure

```
parknow/
├── server/                 # Backend Node.js application
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Auth & validation middleware
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── sockets/       # Socket.io handlers
│   │   └── utils/         # Utilities
│   ├── tests/             # Server tests
│   ├── database/          # SQL scripts
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── Dockerfile
│   └── .env.example
├── app/                   # React Native Expo client
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── screens/       # App screens
│   │   ├── services/      # API & Socket services
│   │   ├── navigation/    # Navigation config
│   │   ├── hooks/         # Custom hooks
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utilities
│   ├── assets/
│   └── app.json
├── docker-compose.yml
├── ARCHITECTURE.md
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js >= 18.x
- MySQL >= 8.0
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### 1. Clone Repository
```bash
git clone <repository-url>
cd parknow
```

### 2. Database Setup

#### Option A: Using Docker (Recommended)
```bash
docker-compose up -d mysql
```

#### Option B: Local MySQL
1. Install MySQL
2. Create database:
```sql
CREATE DATABASE parknow;
```

### 3. Configure Environment

**Server:**
```bash
cd server
cp .env.example .env
# Edit .env with your database credentials
```

Required environment variables:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=parknow
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=3000
NODE_ENV=development
```

### 4. Run Database Migrations
```bash
# From server directory
npm run migrate
npm run seed
```

### 5. Install Dependencies & Start Server
```bash
cd server
npm install
npm run dev
```

Server should be running on `http://localhost:3000`

### 6. Start Client Application
```bash
cd app
npm install
expo start
```

Scan QR code with Expo Go app (iOS/Android) or press:
- `a` - Android emulator
- `i` - iOS simulator
- `w` - Web browser

## 🧪 Running Tests

### Server Tests
```bash
cd server
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # With coverage
```

### Concurrent Reservation Stress Test
```bash
cd server
npm run test:concurrent
```

### Client Tests
```bash
cd app
npm test
```

## 📡 API Documentation

### Authentication
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}

Response: { "token": "jwt-token", "user": {...} }
```

### Spots
```http
GET /api/spots?lat=40.7128&lng=-74.0060&radius_km=5&available=true
Authorization: Bearer <token>
```

```http
GET /api/spots/:id
Authorization: Bearer <token>
```

```http
POST /api/spots (Admin only)
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Downtown Parking",
  "description": "Covered parking",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "price_per_hour": 5.00
}
```

### Reservations
```http
POST /api/reservations
Authorization: Bearer <token>
Content-Type: application/json

{
  "spot_id": 1,
  "start_at": "2025-10-27T10:00:00Z",
  "end_at": "2025-10-27T12:00:00Z"
}
```

```http
GET /api/reservations
Authorization: Bearer <token>
```

```http
POST /api/reservations/:id/cancel
Authorization: Bearer <token>
```

## 🔌 Socket Events

### Client → Server
- `client:subscribe` - Subscribe to geographic area updates
  ```json
  { "token": "jwt", "lat": 40.7128, "lng": -74.0060, "radius": 5 }
  ```

### Server → Client
- `spot:updated` - Spot availability changed
  ```json
  { "spot_id": 1, "is_available": false, "current_reservation_id": 123 }
  ```
- `reservation:created` - New reservation created
  ```json
  { "reservation": {...} }
  ```
- `reservation:cancelled` - Reservation cancelled
  ```json
  { "reservation_id": 123 }
  ```

## 🏗️ Architecture Highlights

### Concurrency & Conflict Resolution
- **Transactional Reservations**: Uses MySQL transactions with `SELECT ... FOR UPDATE` row locking
- **Race Condition Prevention**: Atomic operations prevent double-booking
- **Optimistic UI**: Client shows pending state while server processes
- **Error Handling**: Clear conflict messages returned to user

### Real-time Updates
- **Socket.io Rooms**: Geographic rooms for efficient updates
- **Spot-specific Rooms**: `spot:<id>` for targeted updates
- **Auto-reconnection**: Client handles disconnections gracefully

### Security
- **JWT Authentication**: Stateless token-based auth
- **Password Hashing**: Bcrypt with salt rounds
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: Prevent abuse of reservation endpoint
- **SQL Injection Prevention**: Parameterized queries

### Performance
- **Database Indexes**: On latitude, longitude, spot_id, start_at, end_at
- **Marker Clustering**: Efficient rendering of 50+ spots
- **Offline Caching**: AsyncStorage for last-known state
- **Connection Pooling**: MySQL connection pool for efficiency

### Scaling Considerations
- **Horizontal Scaling**: Use Redis adapter for Socket.io across multiple servers
- **Sticky Sessions**: Load balancer configuration for WebSocket
- **Database Replication**: Read replicas for spot queries
- **Caching Layer**: Redis for frequently accessed data

## 🎬 Demo Video

[Link to Demo Video](./DEMO.mp4)

**Video includes:**
- User registration and login
- Map browsing with clustering
- Real-time availability updates
- Reservation flow with conflict handling
- Admin dashboard functionality
- Offline mode demonstration

## � Performance Tests

### Concurrent Reservation Test
Test 100 concurrent requests to reserve the same spot:
- ✅ Only 1 successful reservation
- ✅ 99 conflict errors returned
- ✅ Average response time: <200ms
- ✅ No data corruption

## 🚢 Deployment

### Using Docker Compose
```bash
docker-compose up -d
```

### Manual Deployment
See [DEPLOYMENT.md](./DEPLOYMENT.md) for Heroku, Railway, or AWS deployment instructions.

## 📈 CI/CD

GitHub Actions pipeline includes:
- Linting (ESLint)
- Type checking (TypeScript)
- Unit tests
- Build verification
- Code coverage reports

## 🎯 Future Enhancements

- [ ] Payment integration (Stripe)
- [ ] Push notifications (Expo Notifications)
- [ ] Image upload for parking spots
- [ ] Navigation/directions to spots
- [ ] Analytics dashboard
- [ ] IoT sensor integration
- [ ] Background fetch for availability
- [ ] E2E tests with Detox

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines.

## 📄 License

MIT License - see [LICENSE](./LICENSE)

## 👥 Authors

[Your Name]

## 🐛 Bug Reports

Please use GitHub Issues for bug reports and feature requests.

---

**Built with ❤️ for efficient parking management**
