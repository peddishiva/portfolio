import { getPortfolioData } from '@/lib/data';
import { DesktopPortfolio } from '@/components/desktop/DesktopPortfolio';

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPortfolioData();

  return <DesktopPortfolio data={data} />;
}
