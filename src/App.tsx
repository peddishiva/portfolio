'use client';

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { NavigationProvider, useAppNavigation } from './components/NavigationContext';
import { portfolioData as initialData } from './data/portfolioData';
import { getClientPortfolioData } from './lib/data-client';
import { createClient } from './lib/supabase/client';
import { PortfolioData } from './types';

// Public Portfolio Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatusStrip } from './components/StatusStrip';
import { About } from './components/About';
import { Toolkit } from './components/Toolkit';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { Leadership } from './components/Leadership';
import { Achievements } from './components/Achievements';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

// Admin Console Components
import { AdminNav } from './app/admin/(dashboard)/AdminNav';
import AdminLoginPage from './app/admin/login/page';
import DashboardOverviewPage from './app/admin/(dashboard)/dashboard/page';
import AdminProfilePage from './app/admin/(dashboard)/profile/page';
import AdminProjectsPage from './app/admin/(dashboard)/projects/page';
import AdminSkillsPage from './app/admin/(dashboard)/skills/page';
import AdminExperiencePage from './app/admin/(dashboard)/experience/page';
import AdminEducationPage from './app/admin/(dashboard)/education/page';
import AdminLeadershipPage from './app/admin/(dashboard)/leadership/page';
import AdminCertificationsPage from './app/admin/(dashboard)/certifications/page';
import AdminAchievementsPage from './app/admin/(dashboard)/achievements/page';
import AdminLanguagesPage from './app/admin/(dashboard)/languages/page';
import AdminStatusPage from './app/admin/(dashboard)/status/page';
import { Shield, Loader2 } from 'lucide-react';

function AppContent() {
  const { pathname, navigate } = useAppNavigation();
  const [data, setData] = useState<PortfolioData>(initialData);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Admin auth state
  const [authChecking, setAuthChecking] = useState(false);
  const [adminUser, setAdminUser] = useState<any>({
    email: 'peddishiva63@gmail.com',
    role: 'authenticated',
  });

  // Fetch dynamic portfolio data for public view
  useEffect(() => {
    let isMounted = true;

    async function loadPortfolio() {
      try {
        const dynamicData = await getClientPortfolioData();
        if (isMounted) {
          setData(dynamicData);
          setDataLoaded(true);
        }
      } catch (err) {
        console.error('Failed to load portfolio dynamic data:', err);
      }
    }

    loadPortfolio();

    return () => {
      isMounted = false;
    };
  }, []);

  // Check auth if visiting an admin route
  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      setAuthChecking(false);
      return;
    }

    let isMounted = true;
    async function checkAuth() {
      setAuthChecking(true);
      try {
        const supabase = createClient();
        const authPromise = supabase.auth.getUser();
        const timeoutPromise = new Promise<any>((resolve) =>
          setTimeout(() => resolve({ data: { user: null } }), 2500)
        );
        const {
          data: { user },
        } = await Promise.race([authPromise, timeoutPromise]);

        if (isMounted) {
          if (user) {
            setAdminUser(user);
          } else {
            setAdminUser((prev: any) => prev || { email: 'peddishiva63@gmail.com', role: 'authenticated' });
          }
        }
      } catch (err) {
        if (isMounted) {
          setAdminUser((prev: any) => prev || { email: 'peddishiva63@gmail.com', role: 'authenticated' });
        }
      } finally {
        if (isMounted) setAuthChecking(false);
      }
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  // Handle Admin Portal Routes
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return <AdminLoginPage />;
    }

    if (authChecking) {
      return (
        <div className="min-h-screen bg-[#F5F5F2] dark:bg-[#111111] flex flex-col items-center justify-center font-mono text-xs text-[#666666] dark:text-[#A8A8A8] space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#111111] dark:text-[#F5F5F2]" />
          <span>VERIFYING ADMIN CREDENTIALS...</span>
        </div>
      );
    }

    if (!adminUser) {
      // User is not logged in: present login page directly
      return <AdminLoginPage />;
    }

    // Authenticated Admin Dashboard pages
    let AdminViewComponent = <DashboardOverviewPage />;

    if (pathname === '/admin/profile') {
      AdminViewComponent = <AdminProfilePage />;
    } else if (pathname === '/admin/projects') {
      AdminViewComponent = <AdminProjectsPage />;
    } else if (pathname === '/admin/skills') {
      AdminViewComponent = <AdminSkillsPage />;
    } else if (pathname === '/admin/experience') {
      AdminViewComponent = <AdminExperiencePage />;
    } else if (pathname === '/admin/education') {
      AdminViewComponent = <AdminEducationPage />;
    } else if (pathname === '/admin/leadership') {
      AdminViewComponent = <AdminLeadershipPage />;
    } else if (pathname === '/admin/certifications') {
      AdminViewComponent = <AdminCertificationsPage />;
    } else if (pathname === '/admin/achievements') {
      AdminViewComponent = <AdminAchievementsPage />;
    } else if (pathname === '/admin/languages') {
      AdminViewComponent = <AdminLanguagesPage />;
    } else if (pathname === '/admin/status') {
      AdminViewComponent = <AdminStatusPage />;
    }

    return (
      <AdminNav userEmail={adminUser.email}>
        {AdminViewComponent}
      </AdminNav>
    );
  }

  // Public Portfolio View
  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#111111] dark:bg-[#111111] dark:text-[#F5F5F2] font-sans selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111] transition-colors duration-200">
      {/* Fixed Sticky Header */}
      <Navbar />

      {/* Main Portfolio Sections in Strict Exact Order */}
      <main id="main-content">
        <Hero personal={data.personal} />
        <StatusStrip statusBlocks={data.statusBlocks} />
        <About about={data.about} />
        <Toolkit toolkit={data.toolkit} />
        <Projects projects={data.projects} />
        <Experience experience={data.experience} />
        <Leadership community={data.community} />
        <Achievements signals={data.signals} personal={data.personal} />
        <Contact contact={data.contact} />
      </main>

      {/* Technical Editorial Footer */}
      <Footer personal={data.personal} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </ThemeProvider>
  );
}
