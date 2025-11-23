import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Left Panel - Branding */}
      <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-pink-50 to-rose-100 p-8">
        <div className="max-w-md text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <span className="text-2xl font-bold text-white">FG</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Flamingo Garment</h1>
          <p className="text-slate-600 text-lg mb-8">Style Defined Digitally</p>
          <div className="mt-8">
            <div className="w-64 h-64 bg-gradient-to-br from-primary-200 to-pink-300 rounded-full opacity-50"></div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
};