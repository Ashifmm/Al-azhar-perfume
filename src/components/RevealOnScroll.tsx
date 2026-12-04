import React from 'react';

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export const RevealOnScroll: React.FC<RevealOnScrollProps> = React.memo(
  ({ children, className = '' }) => {
    return <div className={className}>{children}</div>;
  }
);
