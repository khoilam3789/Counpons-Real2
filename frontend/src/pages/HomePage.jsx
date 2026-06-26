import Hero from '../components/Hero/Hero';
import PopularStores from '../components/PopularStores/PopularStores';
import DealsOfToday from '../components/DealsOfToday/DealsOfToday';
import FeaturePosts from '../components/FeaturePosts/FeaturePosts';
import AboutSection from '../components/AboutSection/AboutSection';

const HomePage = () => {
  return (
    <div className="home-page fade-in">
      <Hero />
      <PopularStores />
      <DealsOfToday />
      <FeaturePosts />
      <AboutSection />
    </div>
  );
};

export default HomePage;
