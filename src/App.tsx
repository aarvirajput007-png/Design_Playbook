import { AppShell } from './layout/AppShell';
import { Iris } from './pages/Iris';
import { useRoute } from './lib/route';
import { Library } from './pages/Library';
import { Kits } from './pages/Kits';
import { Icons } from './pages/Icons';
import { Illustrations } from './pages/Illustrations';
import { Styles } from './pages/Styles';
import { CalculatorPage } from './pages/Calculator';
import { StudioPage } from './pages/Studio';
import { Guidelines } from './pages/Guidelines';
import { Discover } from './pages/Discover';
import { BoardPage } from './pages/Board';
import { TastePage } from './pages/Taste';

export function App() {
  const [page, navigate] = useRoute();
  return (
    <AppShell page={page} onNavigate={navigate}>
      {page === 'board' && <BoardPage />}
      {page === 'taste' && <TastePage />}
      {page === 'studio' && <StudioPage />}
      {page === 'library' && <Library />}
      {page === 'kits' && <Kits />}
      {page === 'icons' && <Icons />}
      {page === 'illustrations' && <Illustrations />}
      {page === 'styles' && <Styles />}
      {page === 'calculator' && <CalculatorPage />}
      {page === 'guidelines' && <Guidelines />}
      {page === 'iris' && <Iris />}
      {page === 'discover' && <Discover />}
    </AppShell>
  );
}
