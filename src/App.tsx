import React, { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { OnboardingModal } from './components/layout/OnboardingModal';
import { DashboardView } from './components/dashboard/DashboardView';

const CalculatorView = lazy(() =>
  import('./components/calculator/CalculatorView').then((m) => ({ default: m.CalculatorView }))
);
const SimulatorView = lazy(() =>
  import('./components/simulator/SimulatorView').then((m) => ({ default: m.SimulatorView }))
);
const CutoffsView = lazy(() =>
  import('./components/cutoffs/CutoffsView').then((m) => ({ default: m.CutoffsView }))
);
const InstitutionsView = lazy(() =>
  import('./components/institutions/InstitutionsView').then((m) => ({ default: m.InstitutionsView }))
);
const AnnouncementsView = lazy(() =>
  import('./components/announcements/AnnouncementsView').then((m) => ({ default: m.AnnouncementsView }))
);
const PlannerView = lazy(() =>
  import('./components/planner/PlannerView').then((m) => ({ default: m.PlannerView }))
);
const StudyHubView = lazy(() =>
  import('./components/studyhub/StudyHubView').then((m) => ({ default: m.StudyHubView }))
);

const ModuleLoader: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-8 w-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="h-40 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-40 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
    </div>
  </div>
);

const ActiveModule: React.FC = () => {
  const { activeTab } = useApp();

  if (activeTab === 'dashboard') {
    return <DashboardView />;
  }

  return (
    <Suspense fallback={<ModuleLoader />}>
      {activeTab === 'calculator' && <CalculatorView />}
      {activeTab === 'simulator' && <SimulatorView />}
      {activeTab === 'cutoffs' && <CutoffsView />}
      {activeTab === 'institutions' && <InstitutionsView />}
      {activeTab === 'announcements' && <AnnouncementsView />}
      {activeTab === 'planner' && <PlannerView />}
      {activeTab === 'studyhub' && <StudyHubView />}
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell>
        <ActiveModule />
      </AppShell>
      <OnboardingModal />
    </AppProvider>
  );
};

export default App;
