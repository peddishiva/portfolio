'use client';

import React, { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ArrowUp } from 'lucide-react';
import { PortfolioData } from '../types';

interface FooterProps {
  personal?: PortfolioData['personal'];
}

export const Footer: React.FC<FooterProps> = ({ personal: propPersonal }) => {
  const personal = propPersonal || portfolioData.personal;
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="site-footer"
      className="border-t border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] text-[#666666] dark:text-[#A8A8A8] py-12 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 bg-[#111111] dark:bg-[#F5F5F2]" />
              <h3 className="font-mono text-sm font-bold tracking-widest text-[#111111] dark:text-[#F5F5F2] uppercase">
                {personal.surname} {personal.name} // SYSTEM ARCHIVE
              </h3>
            </div>
            <p className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
              {personal.degree} · CMRIT · {personal.gradYear} · {personal.location}
            </p>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs text-[#666666] dark:text-[#A8A8A8]">
            <a
              href={personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors uppercase"
            >
              LinkedIn
            </a>
            <span>·</span>
            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors uppercase"
            >
              GitHub
            </a>
            <span>·</span>
            <a
              href={`mailto:${personal.email}`}
              className="hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors uppercase"
            >
              Email
            </a>
            <span>·</span>
            <a
              href="/admin"
              className="hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors uppercase opacity-75 hover:opacity-100"
            >
              Admin
            </a>
            <span>·</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-[#111111] dark:text-[#F5F5F2] hover:bg-[#E8E8E5] dark:hover:bg-[#202020] transition-colors uppercase ml-2 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] px-2.5 py-1 cursor-pointer"
            >
              <span>TOP</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8]">
          <div>
            © {currentYear} Shiva Peddi. Minimalist editorial engineering portfolio.
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>HYDERABAD LOCAL TIME: UTC+05:30</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
