import { useState } from 'react';
import type { ShowcaseItem } from './data/gameData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { HeroSection } from './sections/HeroSection';
import { OverviewSection } from './sections/OverviewSection';
import { FightersSection } from './sections/FightersSection';
import { CombatSystemSection } from './sections/CombatSystemSection';
import { GameModesSection } from './sections/GameModesSection';
import { ShowcaseSection } from './sections/ShowcaseSection';
import { VisualUniverseSection } from './sections/VisualUniverseSection';
import { DownloadCenterSection } from './sections/DownloadCenterSection';
import { FinalTransmissionSection } from './sections/FinalTransmissionSection';

export function App() {
  const [activeMedia, setActiveMedia] = useState<ShowcaseItem | null>(null);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo principal
      </a>

      <Navbar />

      <main id="main-content">
        <HeroSection />
        <OverviewSection />
        <FightersSection />
        <CombatSystemSection />
        <GameModesSection />
        <ShowcaseSection onSelectMedia={setActiveMedia} />
        <VisualUniverseSection />
        <DownloadCenterSection />
        <FinalTransmissionSection />
      </main>

      <Footer />

      <LightboxModal item={activeMedia} onClose={() => setActiveMedia(null)} />
    </>
  );
}
export default App;
