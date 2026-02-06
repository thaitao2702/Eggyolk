import React, { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="desktop-container">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">EggYolk</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="/" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium">
                Home
              </a>
              <a href="/menu" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium">
                Menu
              </a>
              <a href="/store" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium">
                Store
              </a>
              <a href="/cart" className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium">
                Cart
              </a>
            </nav>
            {/* Mobile menu button */}
            <div className="md:hidden">
              <button className="text-gray-600 hover:text-primary-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="desktop-container">
          <div className="py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">EggYolk</h3>
                <p className="text-gray-600 text-sm">
                  Your favorite food delivery app, now optimized for desktop.
                </p>
              </div>
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">Quick Links</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><a href="/menu" className="hover:text-primary-600">Menu</a></li>
                  <li><a href="/store" className="hover:text-primary-600">Stores</a></li>
                  <li><a href="/promotion/membership" className="hover:text-primary-600">Membership</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">Support</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li><a href="/term" className="hover:text-primary-600">Terms</a></li>
                  <li><a href="/privacy" className="hover:text-primary-600">Privacy</a></li>
                  <li><a href="/policy" className="hover:text-primary-600">Policy</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">Contact</h4>
                <p className="text-sm text-gray-600">
                  Email: support@eggyolk.com<br />
                  Phone: +1 (555) 123-4567
                </p>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-center text-sm text-gray-600">
                © 2025 EggYolk. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
