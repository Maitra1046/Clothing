import { Layout } from '@/components/layout/Layout';
import { HeroSection } from '@/components/home/HeroSection';
import { BestSellersSection } from '@/components/home/BestSellersSection';
import { NewArrivalsSection } from '@/components/home/NewArrivalsSection';
import { CustomSizingPromo } from '@/components/home/CustomSizingPromo';

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <BestSellersSection />
      <CustomSizingPromo />
      <NewArrivalsSection />
    </Layout>
  );
};

export default Index;
