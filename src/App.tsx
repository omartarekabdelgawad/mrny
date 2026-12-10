import { HashRouter, Route, Routes } from 'react-router';
import { HomeView } from './features/home/HomeView';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="*" element={<HomeView />} />
      </Routes>
    </HashRouter>
  );
}
