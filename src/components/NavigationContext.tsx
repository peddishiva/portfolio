'use client';

import React, { createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

interface NavigationContextType {
  pathname: string;
  navigate: (to: string) => void;
}

const NavigationContext = createContext<NavigationContextType>({
  pathname: '/admin/dashboard',
  navigate: () => {},
});

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() || '/admin/dashboard';
  const router = useRouter();

  const navigate = (to: string) => {
    router.push(to);
  };

  return (
    <NavigationContext.Provider value={{ pathname, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useAppNavigation = () => {
  const context = useContext(NavigationContext);
  const nextPathname = usePathname();
  const router = useRouter();

  return {
    pathname: nextPathname || context.pathname,
    navigate: (to: string) => router.push(to),
  };
};

export const AppLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }> = ({
  href,
  children,
  onClick,
  target,
  ...props
}) => {
  const isExternal =
    target === '_blank' ||
    href.startsWith('http') ||
    href.startsWith('mailto:') ||
    href.startsWith('#');

  if (isExternal) {
    return (
      <a href={href} target={target} onClick={onClick} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} {...props}>
      {children}
    </Link>
  );
};

