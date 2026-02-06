# EggYolk Web App

This is the desktop web version of the EggYolk Member App, transformed from React Native to a responsive React web application.

## Features

- **Desktop-Optimized Layout**: Designed specifically for large screen displays
- **Responsive Design**: Works seamlessly across different screen sizes
- **All Original Pages**: Complete implementation of all pages from the React Native version
- **Modern Tech Stack**: Built with React 18, TypeScript, Redux Toolkit, and Tailwind CSS
- **Clean Architecture**: Well-organized folder structure with reusable components

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Layout.tsx       # Main layout wrapper
│   └── LoadingProvider.tsx
├── pages/               # Page components
│   ├── Home.tsx         # Main homepage
│   ├── Cart.tsx         # Shopping cart
│   ├── Menu.tsx         # Menu/product listing
│   ├── Store.tsx        # Store listing
│   ├── Search.tsx       # Search functionality
│   ├── auth/            # Authentication pages
│   ├── address/         # Address management
│   ├── order/           # Order management
│   ├── promotion/       # Promotions and membership
│   └── policy/          # Policy pages
├── store/               # Redux store configuration
│   ├── index.ts
│   └── reducers/
│       └── appReducer.ts
├── hooks/               # Custom React hooks
│   └── useStore.ts
├── utils/               # Utility functions
│   └── index.ts
├── App.tsx              # Main App component with routing
└── index.tsx            # Application entry point
```

## Pages Implemented

Based on your React Native app's linking configuration, all these pages have been implemented:

### Main Pages
- **Home** (`/`) - Landing page with hero section and featured content
- **Cart** (`/cart`) - Shopping cart with item management
- **Menu** (`/menu`) - Food menu with categories and search
- **Store** (`/store`) - Store listing page
- **Store Detail** (`/store/:id`) - Individual store details
- **Search** (`/search`) - Search functionality
- **Product Detail** (`/product/:id`) - Product details page

### Authentication
- **Login** (`/auth/login`) - User login
- **Register** (`/auth/register`) - User registration
- **Register Success** (`/auth/register-success`) - Registration confirmation

### Order Management
- **Order** (`/order`) - Order placement
- **Order Payment** (`/order-payment`) - Payment processing
- **Order Success** (`/order-success/:id`) - Order confirmation
- **Order History** (`/order/history`) - Past orders
- **Order Detail** (`/order/detail/:id`) - Order details

### Address Management
- **Address List** (`/address`) - Address management
- **Add Address** (`/address/add`) - Add new address
- **Edit Address** (`/address/edit/:id`) - Edit existing address

### Promotions & Membership
- **Membership** (`/promotion/membership`) - Membership program
- **Membership Rank** (`/promotion/membership-rank`) - Membership tiers

### Static Pages
- **Terms** (`/term`) - Terms of service
- **Privacy** (`/privacy`) - Privacy policy
- **Policy** (`/policy`) - General policies
- **Profile Edit** (`/profile-edit`) - User profile editing

### Special Pages
- **Wrong QR** (`/wrong-qr`) - QR code error handling
- **Product Categories** (`/home-product-category`) - Product categorization

## Desktop Optimizations

### Layout Improvements
- **Wide Container**: Uses `desktop-container` class for optimal desktop width
- **Grid Layouts**: Responsive grid systems for better content organization
- **Navigation**: Desktop-friendly navigation with proper hover states
- **Typography**: Optimized font sizes and spacing for desktop viewing

### Responsive Features
- **Breakpoint System**: Tailwind CSS breakpoints for different screen sizes
- **Flexible Grids**: Auto-adjusting columns based on screen size
- **Mobile-First**: Still works perfectly on mobile devices
- **Touch-Friendly**: Maintains touch interactions for hybrid devices

### UI Components
- **Cards**: Clean card-based design for content blocks
- **Buttons**: Hover effects and proper sizing for desktop
- **Forms**: Optimized form layouts with proper spacing
- **Navigation**: Sticky header with desktop navigation menu

## Getting Started

1. **Install Dependencies**
   ```bash
   cd react-web-app
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## Technical Details

### Technologies Used
- **React 18** - Latest React with new features
- **TypeScript** - Type safety and better development experience
- **Redux Toolkit** - State management (matching your original setup)
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Persist** - State persistence

### State Management
The Redux store maintains the same structure as your React Native app:
- App state management
- User authentication state
- Order management
- Shopping cart state

### Routing
React Router is configured to match your original linking configuration with all the same routes and parameters.

## Next Steps

1. **Copy Assets**: Copy your `assets/` folder from the React Native app
2. **Implement API Calls**: Connect to your existing backend APIs
3. **Add Real Data**: Replace placeholder content with actual data
4. **Styling**: Customize colors and branding to match your design
5. **Testing**: Add tests for your components and pages
6. **Deployment**: Deploy to your preferred hosting platform

## Migration Notes

- **Navigation**: Replaced React Navigation with React Router
- **Styling**: Converted from NativeWind to regular Tailwind CSS
- **Components**: Replaced React Native components with HTML elements
- **Responsive**: Added desktop-specific layouts and optimizations
- **State**: Maintained the same Redux structure for easy migration

This web app provides a solid foundation that you can build upon to create a full-featured desktop version of your EggYolk Member App.
