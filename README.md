# Krishi Varsa Frontend

A modern, responsive web application for the Krishi Varsa crop diversity platform.

## 🚀 Quick Start

### Prerequisites
- Backend server running on `http://localhost:5000`
- Modern web browser (Chrome, Firefox, Edge, Safari)

### Option 1: Direct File Access
Simply open `index.html` in your browser:
```
file:///e:/kodeneurons_projects/krushivarsa/frontend/index.html
```

### Option 2: Local Server (Recommended)
Using Python:
```powershell
cd e:\kodeneurons_projects\krushivarsa\frontend
python -m http.server 3000
```
Then open: `http://localhost:3000`

Using Node.js (npx):
```powershell
cd e:\kodeneurons_projects\krushivarsa\frontend
npx serve
```

## 📁 Project Structure

```
frontend/
├── index.html              # Main entry point
├── css/
│   └── styles.css         # Complete design system
├── js/
│   ├── api.js            # API client
│   ├── auth.js           # Authentication manager
│   ├── components.js     # Reusable UI components
│   ├── app.js            # Main application & routing
│   └── pages/            # Page components
│       ├── home.js
│       ├── login.js
│       ├── register.js
│       ├── profile.js
│       ├── crops.js
│       ├── varieties.js
│       ├── variety-detail.js
│       ├── notices.js
│       ├── user-dashboard.js
│       └── admin-dashboard.js
└── assets/               # Generated images
```

## 🎯 Features

### Public Features (No Login Required)
- Browse crops and varieties catalog
- View variety details with images
- See platform statistics
- Read active notices

### User Features (Farmers & Institutions)
- Register and await approval
- Add new crop varieties with images
- Manage submitted varieties
- Edit and delete own varieties
- Track verification status

### Admin Features
- Approve/reject user registrations
- Verify submitted varieties
- Manage crops (CRUD)
- Manage platform notices
- View platform statistics

## 🔧 Configuration

### Backend URL
Edit `js/api.js` if backend is on different host/port:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## 👥 Test Users

### Admin
```
Email: admin@krishivarsa.com
Password: Admin@123
```

Create admin if not exists:
```powershell
cd e:\kodeneurons_projects\krushivarsa
node seedAdmin.js
```

## 📝 Testing Workflow

1. **Start Backend**:
   ```powershell
   cd e:\kodeneurons_projects\krushivarsa
   npm run dev
   ```

2. **Open Frontend**:
   - Direct: Open `index.html`
   - Or serve: `python -m http.server 3000`

3. **Test Registration Flow**:
   - Register as new user (Farmer/Institution)
   - Login as admin
   - Approve new user
   - Login as new user
   - Add variety

4. **Test Admin Features**:
   - User approval
   - Variety verification
   - Crop management
   - Notice management

## 🎨 Design Highlights

- **Modern UI**: Glassmorphism effects, gradients, smooth animations
- **Responsive**: Works on mobile, tablet, and desktop
- **Agricultural Theme**: Green color palette with harvest gold accents
- **Accessible**: Semantic HTML, proper ARIA labels
- **Fast**: Vanilla JavaScript, no build step required

## 🌐 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

Requires ES6+ JavaScript support.

## 📚 API Endpoints Used

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `GET /api/users/pending` - Get pending users (admin)
- `PUT /api/users/:id/approve` - Approve user (admin)
- `GET /api/users` - Get all users (admin)
- `DELETE /api/users/:id` - Delete user (admin)
- `GET /api/crops` - Get all crops
- `POST /api/crops` - Create crop (admin)
- `PUT /api/crops/:id` - Update crop (admin)
- `DELETE /api/crops/:id` - Delete crop (admin)
- `GET /api/varieties` - Get all varieties
- `GET /api/varieties/:id` - Get variety details
- `POST /api/varieties` - Create variety (authenticated)
- `PUT /api/varieties/:id` - Update variety (authenticated)
- `DELETE /api/varieties/:id` - Delete variety (authenticated)
- `GET /api/varieties/user/mine` - Get user varieties
- `GET /api/varieties/admin/pending` - Get pending verifications (admin)
- `PUT /api/varieties/:id/verify` - Verify variety (admin)
- `GET /api/admin/dashboard/stats` - Get statistics (admin)
- `POST /api/admin/notices` - Create notice (admin)
- `GET /api/admin/notices` - Get all notices (admin)
- `PUT /api/admin/notices/:id` - Update notice (admin)
- `DELETE /api/admin/notices/:id` - Delete notice (admin)
- `GET /api/public/crops` - Public crops
- `GET /api/public/varieties` - Public varieties
- `GET /api/public/varieties/:id` - Public variety details
- `GET /api/public/notices` - Active notices
- `GET /api/public/statistics` - Platform statistics

## 🛠️ Technology Stack

- HTML5
- CSS3 (Custom Properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- Google Fonts (Poppins, Inter)
- No frameworks or build tools required

## 📦 Total Code

- ~3,700+ lines of JavaScript
- ~480 lines of CSS
- 13 page components
- 25+ reusable UI components
- 25+ API endpoints integrated

## 🐛 Troubleshooting

### API Errors
- Verify backend is running on port 5000
- Check browser console for errors
- Ensure CORS is enabled on backend

### Images Not Loading
- Images served from: `http://localhost:5000/uploads/images/`
- Verify uploads directory exists in backend

### Login Issues
- Clear localStorage: `localStorage.clear()`
- Check network tab for API responses
- Verify credentials are correct

## 📄 License

Part of the Krishi Varsa platform.

## 🙏 Credits

Built with ❤️ for agricultural biodiversity conservation.
