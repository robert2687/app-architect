
import React from 'react';

interface IconProps {
  children: React.ReactNode;
  className?: string;
}

const Icon: React.FC<IconProps> = ({ children, className }) => {
  return <span className={`inline-block w-5 h-5 ${className}`}>{children}</span>;
};

export default Icon;
