import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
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

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#F5F5F2] text-[#111111] dark:bg-[#111111] dark:text-[#F5F5F2] font-sans selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111] transition-colors duration-200">
        {/* Fixed Sticky Header */}
        <Navbar />

        {/* Main Portfolio Sections in Strict Exact Order */}
        <main id="main-content">
          <Hero />
          <StatusStrip />
          <About />
          <Toolkit />
          <Projects />
          <Experience />
          <Leadership />
          <Achievements />
          <Contact />
        </main>

        {/* Technical Editorial Footer */}
        <Footer />
      </div>
    </ThemeProvider>
  );
}
