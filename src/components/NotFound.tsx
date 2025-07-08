import React from 'react';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="relative">
          {/* Abstract Background Shape */}
          <div className="absolute inset-0 transform -rotate-6">
            <div className="absolute inset-0 bg-primary opacity-10 rounded-3xl"></div>
          </div>
          
          {/* Content */}
          <div className="relative bg-white rounded-2xl shadow-xl p-8 transform transition-transform hover:scale-105">
            {/* 404 Number */}
            <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
            
            {/* Message */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              عذراً، الصفحة غير موجودة
            </h2>
            <p className="text-gray-600 mb-8">
              يبدو أن الصفحة التي تبحث عنها غير موجودة أو تم نقلها
            </p>
            
            {/* Return Button */}
            <button
              onClick={() => window.location.href = '/'}
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transform transition-all hover:scale-105 hover:shadow-lg"
            >
              <Home className="h-5 w-5" />
              <span>العودة للرئيسية</span>
            </button>
            
            {/* Decorative Elements */}
            <div className="absolute -top-6 -right-6 w-12 h-12 bg-primary/10 rounded-full"></div>
            <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-primary/10 rounded-full"></div>
            <div className="absolute top-1/2 right-0 w-4 h-4 bg-primary/10 rounded-full transform translate-x-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;