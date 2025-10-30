# ParkNow App - Usage Guide

## 🚀 How to Run the Complete App

### 1. Start the Backend Server

```powershell
cd server
npm run dev
```

Server will run on `http://localhost:3001`

### 2. Start the Expo App

```powershell
# In the root folder
npm start
```

### 3. Open on Your Device

- **iPhone**: Scan QR code with Camera app
- **Android**: Scan QR code with Expo Go app
- **Web**: Press `w` in terminal

## 📱 App Features

### ✅ Implemented Screens

1. **Login Screen**
   - Email/password authentication
   - Demo credentials: `user@parknow.com` / `password123`
   - Switch to signup

2. **Signup Screen**
   - Create new account
   - Form validation
   - Switch back to login

3. **Map Screen** (Main Tab)
   - Interactive map with user location
   - 50 parking spots shown as markers
   - Green markers = Available
   - Red markers = Occupied
   - Real-time updates via Socket.io
   - Tap marker to view details

4. **Spot Detail Modal**
   - Spot information (title, address, price)
   - Availability status
   - Duration selector (1h, 2h, 3h, 4h, 8h, 12h)
   - Total price calculation
   - Reserve button

5. **Reservations Screen** (Tab)
   - List of your reservations
   - Active/Completed/Cancelled status
   - Cancel active reservations
   - Pull to refresh
   - Real-time updates

6. **Profile Screen** (Tab)
   - User information
   - Account menu items
   - Logout button

## 🔗 Backend Integration

### API Connections

All screens are connected to backend APIs:

- **Authentication**: Login/Signup → `/api/auth/login`, `/api/auth/signup`
- **Spots**: Map → `/api/spots` (with geospatial filtering)
- **Reservations**: Create/List/Cancel → `/api/reservations`
- **Socket.io**: Real-time updates for spot availability

### Real-time Features

- Socket.io automatically connects on map load
- Geographic subscriptions for nearby spots
- Live spot availability updates
- Live reservation notifications

## 📍 Test the App

### Step 1: Login
- Use demo account: `user@parknow.com` / `password123`
- Or create a new account

### Step 2: Browse Map
- Map shows 50 spots around NYC
- Green = Available, Red = Occupied
- Tap any marker to see details

### Step 3: Make a Reservation
1. Tap a green (available) marker
2. Select duration (e.g., 2 hours)
3. See total price calculation
4. Tap "Reserve Now"
5. Confirm reservation

### Step 4: View Reservations
- Switch to "Reservations" tab
- See all your bookings
- Active reservations can be cancelled

### Step 5: Real-time Updates
- Keep map open while someone else books
- Watch marker turn red in real-time
- See reservations list update automatically

## 🎨 UI Components

### Created Components
- `LoginScreen` - Email/password form
- `SignupScreen` - Registration form
- `MapScreen` - React Native Maps with markers
- `SpotDetailModal` - Booking interface
- `ReservationsScreen` - Bookings list
- `ProfileScreen` - User profile

### Shared Services
- `AuthContext` - Global auth state
- `api.ts` - All API calls
- `socket.ts` - WebSocket client
- `storage.ts` - AsyncStorage helpers

## 🔧 Configuration

### API Base URL

Located in `src/services/api.ts`:

```javascript
const API_BASE_URL = __DEV__
  ? 'http://localhost:3001/api'  // Development
  : 'https://your-production-api.com/api';  // Production
```

### Socket.io URL

Located in `src/services/socket.ts`:

```javascript
const SOCKET_URL = __DEV__
  ? 'http://localhost:3001'  // Development
  : 'https://your-production-api.com';  // Production
```

## 📦 Dependencies Installed

- `@react-navigation/native` - Navigation framework
- `@react-navigation/bottom-tabs` - Tab navigator
- `react-native-maps` - Map component
- `expo-location` - Location permissions
- `socket.io-client` - Real-time connection
- `axios` - HTTP client
- `@react-native-async-storage/async-storage` - Local storage

## 🐛 Troubleshooting

### Server Connection Issues
- Make sure backend is running on port 3001
- Check `http://localhost:3001/health` in browser
- For Android emulator, use `http://10.0.2.2:3001`

### Map Not Showing
- Grant location permissions when prompted
- Check internet connection
- Verify Google Maps API key (if using custom styling)

### Real-time Not Working
- Check Socket.io connection in logs
- Verify server is running
- Check firewall/network settings

### Login Fails
- Verify server is running
- Check credentials
- Look at network tab in Expo DevTools

## 🎯 Next Steps (Optional)

### Enhancements You Can Add:
1. Search for parking spots by address
2. Filters (price range, spot type)
3. Payment integration
4. Push notifications
5. Favorite spots
6. Booking history with receipts
7. Rating system
8. Admin panel for managing spots

## 📚 Code Structure

```
src/
├── components/          # Reusable UI components
│   └── SpotDetailModal.tsx
├── context/            # Global state management
│   └── AuthContext.tsx
├── screens/            # Main app screens
│   ├── LoginScreen.tsx
│   ├── SignupScreen.tsx
│   ├── MapScreen.tsx
│   ├── ReservationsScreen.tsx
│   └── ProfileScreen.tsx
├── services/           # Backend integration
│   ├── api.ts         # HTTP requests
│   ├── socket.ts      # WebSocket client
│   └── storage.ts     # AsyncStorage
└── types/             # TypeScript types
    └── index.ts
```

## ✅ Features Checklist

- ✅ User authentication (login/signup)
- ✅ JWT token management
- ✅ Interactive map with user location
- ✅ 50 parking spots with real markers
- ✅ Real-time availability updates
- ✅ Spot detail view
- ✅ Reservation creation
- ✅ Reservation management
- ✅ Cancel reservations
- ✅ User profile
- ✅ Bottom tab navigation
- ✅ Offline token storage
- ✅ Pull to refresh
- ✅ Loading states
- ✅ Error handling

## 🎉 You're All Set!

Your ParkNow app is fully functional with:
- Backend API connected
- Real-time Socket.io updates
- Complete booking flow
- User authentication
- Professional UI/UX

Just run `npm start` and start testing! 🚀
