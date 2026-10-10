'use client';

import React, { useState, useEffect, useRef } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ThemeToggle } from './ThemeToggle';
import { Menu, X, ArrowUpRight, Mail } from 'lucide-react';
import { PortfolioData } from '../types';

interface NavbarProps {
  personal?: PortfolioData['personal'];
}

export const Navbar: React.FC<NavbarProps> = ({ personal: propPersonal }) => {
  const personal = propPersonal || portfolioData.personal;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const programmaticTargetRef = useRef<string | null>(null);
  const scrollEndTimerRef = useRef<number | null>(null);

  // Exact reference nav links in display order
  const navLinks = [
    { label: 'WORK', href: '#projects', id: 'projects' },
    { label: 'ABOUT', href: '#about', id: 'about' },
    { label: 'EXPERIENCE', href: '#experience', id: 'experience' },
    { label: 'CONTACT', href: '#contact', id: 'contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // If programmatic scrolling is active (e.g. user clicked WORK), lock to target
      if (programmaticTargetRef.current) {
        const targetEl = document.getElementById(programmaticTargetRef.current);
        if (targetEl) {
          const targetOffset = Math.max(0, targetEl.offsetTop - 75);
          if (Math.abs(window.scrollY - targetOffset) <= 25) {
            programmaticTargetRef.current = null;
          }
        }
        return;
      }

      // Check if near bottom of page - activate contact
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (window.scrollY + windowHeight >= docHeight - 60) {
        setActiveSection('contact');
        return;
      }

      // Sections in physical DOM order from top to bottom
      const orderedSectionIds = ['about', 'projects', 'experience', 'contact'];
      const sections = orderedSectionIds
        .map((id) => ({ id, el: document.getElementById(id) }))
        .filter((item): item is { id: string; el: HTMLElement } => item.el !== null)
        .sort((a, b) => a.el.offsetTop - b.el.offsetTop);

      if (sections.length === 0) return;

      // Nav offset: 70px navbar + 60px active focal threshold
      const scrollPosition = window.scrollY + 130;

      // If before the first section (e.g. Hero / StatusStrip), no section active
      if (scrollPosition < sections[0].el.offsetTop) {
        setActiveSection('');
        return;
      }

      // Iterate backwards through strictly sorted sections
      // projects (offsetTop ~2300) is checked BEFORE about (offsetTop ~950)
      let current = '';
      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec.el.offsetTop <= scrollPosition) {
          current = sec.id;
          break;
        }
      }
      setActiveSection(current);
    };

    const handleScrollEnd = () => {
      programmaticTargetRef.current = null;
      handleScroll();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scrollend', handleScrollEnd);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', handleScrollEnd);
      if (scrollEndTimerRef.current) window.clearTimeout(scrollEndTimerRef.current);
    };
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const sectionId = href.replace('#', '');
    const target = document.querySelector(href) as HTMLElement | null;

    if (target) {
      const navOffset = 70;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = Math.max(0, elementPosition + window.pageYOffset - navOffset);

      // Lock active state immediately to the chosen target to prevent intermediate flashes
      programmaticTargetRef.current = sectionId;
      setActiveSection(sectionId);
      setMobileMenuOpen(false);

      if (scrollEndTimerRef.current) window.clearTimeout(scrollEndTimerRef.current);
      scrollEndTimerRef.current = window.setTimeout(() => {
        programmaticTargetRef.current = null;
      }, 900);

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    programmaticTargetRef.current = '';
    setActiveSection('');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      id="main-navigation"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        isScrolled
          ? 'bg-[#F5F5F2]/95 dark:bg-[#111111]/95 backdrop-blur-md border-b border-[#D8D8D5] dark:border-[#333333] py-3.5 shadow-xs'
          : 'bg-[#F5F5F2]/90 dark:bg-[#111111]/90 backdrop-blur-sm py-4 sm:py-5 border-b border-[#D8D8D5] dark:border-[#333333]'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#111111] focus:text-[#F5F5F2] dark:focus:bg-[#F5F5F2] dark:focus:text-[#111111] focus:font-mono focus:text-xs focus:font-bold focus:shadow-md focus:outline-none"
      >
        Skip to main content
      </a>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left Side: Monogram & Identity Logo ONLY */}
        <div className="flex items-center">
          <a
            id="nav-brand-logo"
            href="#"
            onClick={handleLogoClick}
            className="flex flex-col group cursor-pointer select-none"
            title="Return to top"
          >
            <span className="font-sans font-black text-2xl tracking-tighter text-[#111111] dark:text-[#F5F5F2] leading-none group-hover:opacity-75 transition-opacity">
              SP
            </span>
            <span className="text-[10px] font-mono text-[#666666] dark:text-[#A8A8A8] uppercase tracking-[0.2em] mt-0.5">
              Shiva P.
            </span>
          </a>
        </div>

        {/* Right Side: Navigation Links & Controls in exact requested order:
            WORK -> ABOUT -> EXPERIENCE -> CONTACT -> THEME TOGGLE -> GET IN TOUCH */}
        <div className="flex items-center space-x-4 sm:space-x-5 lg:space-x-7">
          {/* Desktop Navigation Links */}
          <nav
            id="desktop-nav-items"
            aria-label="Main Navigation"
            className="hidden md:flex items-center space-x-6 lg:space-x-8 text-[11px] font-mono uppercase tracking-widest"
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      scrollToSection(e as unknown as React.MouseEvent<HTMLAnchorElement>, link.href);
                    }
                  }}
                  tabIndex={0}
                  className={`relative py-1 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#111111] dark:text-[#F5F5F2] font-bold after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#111111] dark:after:bg-[#F5F5F2]'
                      : 'text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* GET IN TOUCH Button */}
          <a
            id="nav-contact-cta"
            href={`mailto:${personal.email}?subject=Inquiry%20from%20Portfolio`}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#111111] dark:bg-[#F5F5F2] text-[#F5F5F2] dark:text-[#111111] px-4 py-1.5 text-[10px] font-mono uppercase tracking-widest font-semibold hover:bg-black dark:hover:bg-white transition-colors cursor-pointer"
          >
            <span>GET IN TOUCH</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>

          {/* Mobile Hamburger Menu Toggle Button */}
          <button
            id="mobile-menu-toggle-btn"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] transition-colors cursor-pointer"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-drawer-menu"
          className="md:hidden border-b border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] px-4 pt-4 pb-6 space-y-3 transition-colors shadow-md"
        >
          <div className="flex items-center justify-between px-2 pb-2 border-b border-[#D8D8D5] dark:border-[#333333]">
            <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase">
              // INDEX NAVIGATION
            </span>
            <ThemeToggle showLabel={true} />
          </div>

          <div className="space-y-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  id={`mobile-nav-link-${link.id}`}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className={`flex items-center justify-between px-3 py-2.5 text-xs font-mono tracking-wider border-l-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#111111] dark:border-[#F5F5F2] text-[#111111] dark:text-[#F5F5F2] font-bold bg-[#E8E8E5] dark:bg-[#181818]'
                      : 'border-transparent text-[#666666] dark:text-[#A8A8A8] hover:bg-[#E8E8E5] dark:hover:bg-[#181818]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="text-[10px] text-[#888888]">↗</span>
                </a>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#D8D8D5] dark:border-[#333333]">
            <a
              href={`mailto:${personal.email}?subject=Inquiry%20from%20Portfolio`}
              className="w-full py-2.5 text-center text-xs font-mono uppercase tracking-wider bg-[#111111] dark:bg-[#F5F5F2] text-[#F5F5F2] dark:text-[#111111] font-semibold flex items-center justify-center gap-1.5 hover:bg-black dark:hover:bg-white transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>GET IN TOUCH</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
