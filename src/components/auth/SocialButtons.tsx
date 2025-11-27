import React from 'react';

interface SocialButtonsProps {
  onProviderLogin: (provider: string) => void;
}

export const SocialButtons: React.FC<SocialButtonsProps> = ({ onProviderLogin }) => {
  const providers = [
    { name: 'Google', icon: 'G', color: 'border-slate-300 hover:bg-slate-50' },
    { name: 'GitHub', icon: '⚙️', color: 'border-slate-300 hover:bg-slate-50' },
    { name: 'Facebook', icon: 'f', color: 'border-slate-300 hover:bg-slate-50' },
  ];

  return (
    <div className="mt-6">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-slate-500">Or continue with</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {providers.map((provider) => (
          <button
            key={provider.name}
            onClick={() => onProviderLogin(provider.name.toLowerCase())}
            className={`w-full inline-flex justify-center py-2 px-4 border ${provider.color} rounded-md shadow-sm bg-white text-sm font-medium text-slate-700`}
          >
            <span className="sr-only">Sign in with {provider.name}</span>
            {provider.icon}
          </button>
        ))}
      </div>
    </div>
  );
};