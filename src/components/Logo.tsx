import React from 'react';
import logoImg from '../assets/logo.png';

interface LogoProps {
  className?: string;
  showText?: boolean;
  layout?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  showText = true,
  layout = 'vertical',
  size = 'md',
}) => {
  // Sizing definitions
  const sizes = {
    sm: 'h-8 w-auto object-contain',
    md: 'h-12 w-auto object-contain',
    lg: 'h-16 w-auto object-contain',
    xl: 'h-24 w-auto object-contain',
  };

  if (layout === 'vertical') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <img src={logoImg} alt="Helpdesk Logo" className={sizes[size]} />
        {showText && (
          <div className="mt-4">
            <h1 className="font-display font-extrabold text-2xl tracking-wide text-brand-teal leading-none">
              HELPDESK
            </h1>
            <p className="font-display font-semibold text-[10px] tracking-[0.25em] text-brand-gold uppercase mt-1">
              SISTEM IT
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img src={logoImg} alt="Helpdesk Logo" className={sizes[size]} />
      {showText && (
        <div className="text-left leading-none">
          <span className="font-display font-extrabold text-lg text-brand-teal tracking-wide block">Helpdesk</span>
          <span className="font-display font-semibold text-[10px] tracking-[0.25em] text-brand-gold uppercase block mt-1">Sistem IT</span>
        </div>
      )}
    </div>
  );
};
