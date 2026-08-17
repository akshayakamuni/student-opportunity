# Student Opportunity Pro - Client

React + Vite frontend for the Student Opportunity Pro platform.

## Quick Start

### Install Dependencies
```bash
npm install
```

### Development Server
```bash
npm run dev
```
Opens at `http://localhost:5173` with Hot Module Replacement (HMR)

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Lint Code
```bash
npm run lint
```

## Project Structure

- `src/App.jsx` - Main application component with tab navigation
- `src/App.css` - Application styling
- `src/main.jsx` - React entry point
- `src/index.css` - Global styles
- `public/` - Static assets

## Features

The application includes:
- **Opportunities Tab** - Browse and filter career opportunities
- **Applications Tab** - Track submitted applications
- **Profile Tab** - Manage user information and preferences
- **Resources Tab** - Access learning materials and preparation guides

## Communication with Backend

The frontend communicates with the Express.js backend running on `http://localhost:5000`.

API calls should be made to endpoints like:
- `http://localhost:5000/api/opportunities`
- `http://localhost:5000/api/applications`
- etc.

## Technologies

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **CSS3** - Styling with responsive design
- **ESLint** - Code quality

## Development Notes

- HMR is enabled - changes auto-refresh
- CORS is configured on the backend to allow requests from the frontend
- Environment variables can be added in `.env` file as needed

## Next Steps

1. Implement API data fetching for each tab
2. Add form components for data submission
3. Add authentication/login flow
4. Implement filtering and search functionality
5. Add user profile management features

