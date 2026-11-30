import { Footer } from "./components/layout/Footer";
import { TopBar } from "./components/layout/TopBar";
import { UniversityDirectory } from "./features/universities/UniversityDirectory";
import { FilterPanel } from "./components/layout/FilterPanel";

export default function App() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-surface">
      <TopBar />
      <div className="grid flex-1 md:grid-cols-[minmax(0,1fr)_15rem]">
        <main className="min-w-0 px-6 py-4">
          <UniversityDirectory />
        </main>
        <FilterPanel />
      </div>
      <Footer />
    </div>
  );
}
