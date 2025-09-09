# Multilingual Campus Chatbot Frontend

A modern React 18 frontend for the Multilingual Campus Chatbot system built with Vite, Tailwind CSS, and Zustand state management.

## 🚀 Features

- **🤖 AI-Powered Chat Interface**: Real-time chat with multilingual support
- **🌐 5 Language Support**: English, Hindi, Marwari, Mewari, Shekhawati
- **📱 Responsive Design**: Mobile-first design with adaptive layouts
- **🔐 Authentication**: JWT-based auth with role-based access control
- **📊 Admin Dashboard**: Comprehensive admin interface for content management
- **📚 Document Management**: Upload and process PDFs for knowledge base
- **📅 Slot Booking**: Integration with staff booking system
- **🎨 Modern UI**: Beautiful interface with Tailwind CSS and Headless UI

## 🛠 Tech Stack

- **React 18** - Latest React with modern features
- **Vite** - Fast development server and build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing
- **Heroicons** - Beautiful SVG icons
- **Headless UI** - Accessible UI components
- **Axios** - HTTP client for API requests
- **React Hot Toast** - Toast notifications
- **React Markdown** - Markdown rendering
- **Framer Motion** - Smooth animations

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── chat/           # Chat interface components
│   ├── layout/         # Layout components (Sidebar, etc.)
│   └── ui/             # Base UI components (Button, Input, etc.)
├── pages/              # Page components
│   ├── LandingPage.jsx
│   ├── ChatPage.jsx
│   └── AdminDashboard.jsx
├── store/              # Zustand state management
├── api.js              # API client configuration
├── App.jsx             # Main app component with routing
└── main.jsx            # React root
```

## 🚦 Getting Started

### Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`

### Installation

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open browser**: Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview  # Preview production build
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the frontend root:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=CampusBot
```

### API Configuration

The API client is configured in `src/api.js`:

- **Base URL**: `http://localhost:8000/api/v1`
- **Authentication**: JWT Bearer tokens
- **Auto-refresh**: Automatic token refresh on expiry
- **Error handling**: Global error handling with toast notifications

## 📖 Usage Guide

### For Students

1. **Registration**: Create account with academic details
2. **Login**: Sign in with email and password
3. **Chat**: Ask questions in your preferred language
4. **Sidebar**: Access notices, deadlines, chat history, and profile
5. **Slot Booking**: Book appointments when AI assistance isn't sufficient

### For Administrators

1. **Admin Login**: Use admin credentials to access dashboard
2. **Content Management**: Create/edit notices and deadlines
3. **Document Upload**: Upload PDFs to expand knowledge base
4. **Analytics**: Monitor system performance and user engagement
5. **User Management**: View user activity and manage accounts

## 🎨 UI Components

### Base Components

- **Button** - Various styles and sizes
- **Input** - Form inputs with validation
- **Modal** - Accessible modal dialogs
- **Spinner** - Loading indicators

### Chat Components

- **ChatInterface** - Main chat UI with message bubbles
- **MessageBubble** - Individual message rendering
- **LanguageSelector** - Multi-language support
- **FeedbackModal** - User feedback collection

### Layout Components

- **Sidebar** - Tabbed sidebar with notices, deadlines, etc.
- **ProtectedRoute** - Authentication guards

## 🌐 Multilingual Support

The app supports 5 languages with automatic detection and translation:

- **English (en)** - Default
- **Hindi (hi)** - हिन्दी
- **Marwari (mrw)** - मारवाड़ी
- **Mewari (mew)** - मेवाड़ी
- **Shekhawati (shk)** - शेखावटी

Language preferences are stored per user and persist across sessions.

## 🔄 State Management

Using Zustand for predictable state management:

### Stores

- **authStore** - Authentication and user data
- **chatStore** - Chat messages and sessions
- **noticesStore** - Campus notices
- **deadlinesStore** - Academic deadlines
- **slotsStore** - Appointment booking
- **uiStore** - UI state and preferences

### Features

- **Persistence** - Auth state persisted in localStorage
- **Optimistic Updates** - Immediate UI updates
- **Error Handling** - Global error management
- **Real-time Sync** - State sync with backend

## 📱 Responsive Design

- **Mobile-first** - Designed for mobile devices
- **Adaptive Layout** - Sidebar collapses on mobile
- **Touch-friendly** - Large touch targets
- **Fast Loading** - Optimized bundle size

## 🧪 Development

### Code Style

- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting (if configured)
- **Component Structure** - Functional components with hooks
- **File Naming** - PascalCase for components, camelCase for utilities

### Best Practices

- **Component Composition** - Small, reusable components
- **Custom Hooks** - Extracted logic in custom hooks
- **Error Boundaries** - Graceful error handling
- **Accessibility** - ARIA labels and keyboard navigation
- **Performance** - Code splitting and lazy loading

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm run build
# Deploy dist/ folder to Vercel
```

### Netlify

```bash
npm run build
# Deploy dist/ folder to Netlify
```

### Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

## 🔧 Troubleshooting

### Common Issues

1. **API Connection**: Ensure backend is running on port 8000
2. **CORS Errors**: Backend CORS should allow frontend origin
3. **Build Errors**: Clear node_modules and reinstall
4. **Authentication**: Check JWT token expiry and refresh

### Debug Mode

```bash
VITE_DEBUG=true npm run dev
```

## 📄 API Integration

The frontend integrates with all backend API endpoints:

- **Authentication**: `/api/v1/auth/*`
- **Chat**: `/api/v1/chat/*`
- **Content**: `/api/v1/notices`, `/api/v1/deadlines`
- **Admin**: `/api/v1/admin/*`
- **Slots**: `/api/v1/slots/*`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Built with ❤️ for SIH2025**