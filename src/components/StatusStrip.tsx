import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { StatusBlock } from '../types';

interface StatusStripProps {
  statusBlocks?: StatusBlock[];
}

export const StatusStrip: React.FC<StatusStripProps> = ({ statusBlocks: propBlocks }) => {
  const statusBlocks = propBlocks || portfolioData.statusBlocks;

  return (
    <section
      id="status-strip"
      className="bg-white dark:bg-[#181818] border-b border-[#D8D8D5] dark:border-[#333333] transition-colors"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D8D8D5] dark:divide-[#333333]">
        {statusBlocks.map((block) => (
          <div
            key={block.number}
            className="p-6 sm:p-7 flex flex-col justify-between min-h-[120px] hover:bg-[#F5F5F2] dark:hover:bg-[#1D1D1D] transition-colors group"
          >
            <span className="text-[10px] font-mono text-[#666666] dark:text-[#A8A8A8] uppercase tracking-widest">
              {block.number} / {block.category}
            </span>
            <h4 className="text-xs sm:text-[13px] font-bold uppercase leading-snug tracking-tight text-[#111111] dark:text-[#F5F5F2] mt-3">
              {block.detail}
            </h4>
          </div>
        ))}
      </div>
    </section>
  );
};
