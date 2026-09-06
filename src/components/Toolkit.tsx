import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { Terminal, Cpu, Layers, Wrench, Sparkles } from 'lucide-react';

export const Toolkit: React.FC = () => {
  const { toolkit } = portfolioData;
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  const getCategoryIcon = (number: string) => {
    switch (number) {
      case '01':
        return <Terminal className="w-4 h-4" />;
      case '02':
        return <Cpu className="w-4 h-4" />;
      case '03':
        return <Layers className="w-4 h-4" />;
      case '04':
        return <Wrench className="w-4 h-4" />;
      case '05':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Terminal className="w-4 h-4" />;
    }
  };

  return (
    <section
      id="toolkit"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {toolkit.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {toolkit.headline}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 02 // TECHNICAL STACK ]
          </span>
        </div>

        {/* Categories Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {toolkit.categories.map((category) => {
            const isHovered = activeCategoryId === category.id;
            return (
              <div
                key={category.id}
                onMouseEnter={() => setActiveCategoryId(category.id)}
                onMouseLeave={() => setActiveCategoryId(null)}
                className={`border p-6 transition-all duration-150 flex flex-col justify-between ${
                  category.isProjectLevel
                    ? 'lg:col-span-2 border-dashed border-[#D8D8D5] dark:border-[#333333] bg-[#E8E8E5] dark:bg-[#1D1D1D]'
                    : 'border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818]'
                } ${
                  isHovered
                    ? 'border-[#111111] dark:border-[#F5F5F2] shadow-xs translate-y-[-2px]'
                    : ''
                }`}
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#D8D8D5] dark:border-[#333333]">
                    <div className="flex items-center gap-2 text-[#111111] dark:text-[#F5F5F2]">
                      {getCategoryIcon(category.number)}
                      <span className="font-mono text-xs font-bold tracking-widest">
                        {category.number} // {category.title}
                      </span>
                    </div>

                    {category.isProjectLevel ? (
                      <span className="font-mono text-[10px] tracking-wider px-2 py-0.5 bg-[#D8D8D5] dark:bg-[#333333] text-[#111111] dark:text-[#F5F5F2] uppercase font-semibold">
                        PROJECT-APPLIED
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] tracking-wider text-[#666666] dark:text-[#A8A8A8]">
                        CORE
                      </span>
                    )}
                  </div>

                  {category.description && (
                    <p className="font-sans text-xs text-[#666666] dark:text-[#A8A8A8] mb-5">
                      {category.description}
                    </p>
                  )}

                  {/* Skills Pills / Rectangular Chips */}
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill, sIdx) => (
                      <div
                        key={sIdx}
                        className={`px-3 py-1.5 font-mono text-xs transition-colors flex items-center gap-1.5 border ${
                          skill.highlight
                            ? 'bg-[#111111] dark:bg-[#F5F5F2] text-[#F5F5F2] dark:text-[#111111] border-[#111111] dark:border-[#F5F5F2] font-semibold'
                            : 'bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] border-[#D8D8D5] dark:border-[#333333] hover:border-[#111111] dark:hover:border-[#F5F5F2]'
                        }`}
                      >
                        <span>{skill.name}</span>
                        {skill.tag && (
                          <span
                            className={`text-[9px] px-1 py-0.2 tracking-wider ${
                              skill.highlight
                                ? 'bg-white/20 dark:bg-black/20 text-current'
                                : 'bg-[#E8E8E5] dark:bg-[#252525] text-[#666666] dark:text-[#A8A8A8]'
                            }`}
                          >
                            {skill.tag}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtle bottom note if project level */}
                {category.isProjectLevel && (
                  <div className="mt-6 pt-3 border-t border-dashed border-[#D8D8D5] dark:border-[#333333] font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8]">
                    * Implemented within production architectures, applied RAG pipelines, audio models, and voice automation agents.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
