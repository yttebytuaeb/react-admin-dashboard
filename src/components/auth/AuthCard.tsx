import React from 'react';

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export const AuthCard: React.FC<AuthCardProps> = ({ children, title, subtitle }) => {
  return (
    <div className="w-full p-8 space-y-8 bg-white rounded-2xl shadow-lg border border-slate-200">
      <div className="text-center">
        {/* Mobile Logo */}
        <div className="md:hidden flex justify-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-pink-500 rounded-xl flex items-center justify-center">
            <span className="text-xl font-bold text-white">FG</span>
          </div>
        </div>
        <h2 className="text-3xl font-bold text-slate-800">{title}</h2>
        {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
};