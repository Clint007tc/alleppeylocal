'use client';

import React, { memo, useMemo } from 'react';
import AppImage from './AppImage';

interface AppLogoProps {
  src?: string;
  size?: number;
  className?: string;
  onClick?: () => void;
  variant?: 'full' | 'compact';
}

const AppLogo = memo(function AppLogo({
  src = '/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png',
  size = 64,
  className = '',
  onClick,
  variant = 'full',
}: AppLogoProps) {
  const containerClassName = useMemo(() => {
    const classes = ['flex items-center'];
    if (onClick) classes.push('cursor-pointer hover:opacity-80 transition-opacity');
    if (className) classes.push(className);
    return classes.join(' ');
  }, [onClick, className]);

  return (
    <div className={containerClassName} onClick={onClick}>
      <AppImage
        src={src}
        alt="Hidden Road Tours"
        width={size}
        height={size}
        className="flex-shrink-0 object-contain"
        priority={true}
        unoptimized={src.endsWith('.svg')}
      />
    </div>
  );
});

export default AppLogo;
