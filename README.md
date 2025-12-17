# SportsBuddy

**SportsBuddy** is a modern full-stack web application designed to connect sports enthusiasts in real-time. Users can create and join sports events, manage friendships through a buddy system, and chat with their buddies. The platform also provides administrative functionalities to manage users, events, and sports-related data.

Built with **React.js** for the frontend and **Firebase** for backend services, SportsBuddy emphasizes responsive design, user-friendly interactions, and real-time data updates.

---

## Features

### User Features
- **Authentication:** Users can register and log in using email and password.
- **Profile Management:** Users can create, view, and edit their profiles, including:
  - Name, email, city, and area.
  - Profile picture and bio.
  - Favorite sport and skill level.
- **Buddy System:**
  - Send, accept, and reject buddy requests.
  - View friends list.
  - Real-time messaging with buddies.
- **Event Management:**
  - Create, edit, and view sports events.
  - Search events by city, area, or sport category.
  - View events created by other users.
- **Chat System:**
  - Real-time one-on-one chat between buddies.
  - Only participants can access messages.

### Admin Features
- Admin users can manage:
  - Users (view, delete)
  - Events (moderate, delete)
  - Master data: sports categories, cities, areas
- Admin-only privileges are enforced via Firebase security rules.

### UI/UX
- Responsive layout compatible with desktop and mobile devices.
- Animated forms and cards.
- SweetAlert2 notifications for key actions (e.g., buddy requests, event updates).
- Clean and organized design for easy navigation.

---

## Firebase Setup

1. **Authentication:**
   - Enable Email & Password authentication in Firebase Console.

2. **Firestore Collections:**
   - `users`: Stores user profiles and buddy relationships.
   - `events`: Stores sports events.
   - `chats`: Stores chat rooms and messages.
   - `sports_categories`, `cities`, `areas`: Master data for dropdowns in forms.
   - `admins`: Admin user credentials.

3. **Firebase Storage:**
   - Used for uploading and storing profile images and event images.

4. **Security Rules:**
   - Users can only edit their own profile or manage friendships.
   - Events can only be updated or deleted by the creator or admin.
   - Chats can only be accessed by participants.
   - Admin-only access for master data (sports, cities, areas).

```javascript
// Example snippet of Firestore rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() { ... }
    function isOnlyChangingAttendees(requestData, resourceData) { ... }
    function isChatParticipant(chatId) { ... }

    match /users/{userId} { ... }
    match /events/{eventId} { ... }
    match /sports_categories/{id} { ... }
    match /cities/{id} { ... }
    match /areas/{id} { ... }
    match /chats/{chatId} { ... }
  }
}


## Project Structure

sports-buddy/
│
├── public/                  # Static assets
│   └── default-avatar.png
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── EventCard.jsx
│   │   └── ScrollToTop.jsx
│   │
│   ├── pages/               # Main pages mapped to routes
│   │   ├── Home.jsx
│   │   ├── Register.jsx
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Profile.jsx
│   │   ├── EditProfile.jsx
│   │   ├── UserProfile.jsx
│   │   ├── ViewUser.jsx
│   │   ├── AddEvent.jsx
│   │   ├── EventDetails.jsx
│   │   ├── EditEvent.jsx
│   │   ├── Friends.jsx
│   │   └── Chat.jsx
│   │
│   ├── services/           # Firebase services and helper functions
│   │   ├── firebase.js
│   │   └── buddyService.js
│   │
│   ├── App.jsx             # Main app with routes
│   └── index.jsx           # React entry point
│
├── package.json
└── README.md


Admin login data:-
Email: sweetypradhan@gmail.com
Password: 000000

