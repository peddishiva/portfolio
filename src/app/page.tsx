import { getPortfolioData } from '@/lib/data';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { StatusStrip } from '@/components/StatusStrip';
import { About } from '@/components/About';
import { Toolkit } from '@/components/Toolkit';
import { Projects } from '@/components/Projects';
import { Experience } from '@/components/Experience';
import { Leadership } from '@/components/Leadership';
import { Achievements } from '@/components/Achievements';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <div className="min-h-screen bg-[#F5F5F2] dark:bg-[#111111] text-[#111111] dark:text-[#F5F5F2] font-sans antialiased selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111] transition-colors duration-200">
      <Navbar personal={data.personal} />
      <main id="main-content" tabIndex={-1} className="outline-none">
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
      <Footer personal={data.personal} />
    </div>
  );
}
