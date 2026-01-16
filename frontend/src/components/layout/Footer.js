import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-transparent w-full mt-24">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="flex flex-col items-center justify-center">
          <p className="text-center text-sm text-white/70">
            &copy; {new Date().getFullYear()} CARNAVRAU - Pato Branco/PR
          </p>
          <p className="flex items-center text-center text-xs text-white/50 mt-2">
            Uma produção <Heart className="w-4 h-4 mx-1 text-primary-500" /> 46 Produções
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
