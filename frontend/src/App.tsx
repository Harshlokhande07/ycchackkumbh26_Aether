import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RunHistoryProvider } from './context/RunHistoryContext';
import { AppLayout } from './layouts/AppLayout';
import { BenchmarkPage } from './pages/BenchmarkPage';
import { CrisprPage } from './pages/CrisprPage';
import { GenomicsPage } from './pages/GenomicsPage';
import { OverviewPage } from './pages/OverviewPage';
import { PopulationPage } from './pages/PopulationPage';
import { RewildingPage } from './pages/RewildingPage';

export function App() {
  return (
    <RunHistoryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="genomics" element={<GenomicsPage />} />
            <Route path="crispr" element={<CrisprPage />} />
            <Route path="population" element={<PopulationPage />} />
            <Route path="rewilding" element={<RewildingPage />} />
            <Route path="benchmark" element={<BenchmarkPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RunHistoryProvider>
  );
}

export default App;
