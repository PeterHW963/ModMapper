import { Footer } from "./components/layout/Footer";
import { TopBar } from "./components/layout/TopBar";
import { UniversityDirectory } from "./features/universities/UniversityDirectory";
import { UniversityMappings } from "./features/mappings/UniversityMappings";
import { FilterPanel } from "./components/layout/FilterPanel";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-surface">
      <TopBar />
      <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(15rem,20%)] md:grid-rows-[minmax(0,1fr)]">
        <main className="min-w-0 overflow-y-auto px-6 py-4">
          <Routes>
            <Route
              path="/"
              element={
                <div className="px-6 py-4">
                  <UniversityDirectory />
                </div>
              }
            />
            <Route path="/universities/:id" element={<UniversityMappings />} />
            <Route path="*" element={<p className="p-6">Page not found.</p>} />
          </Routes>
        </main>
        <FilterPanel />
      </div>
      <Footer />
    </div>
  );
}
