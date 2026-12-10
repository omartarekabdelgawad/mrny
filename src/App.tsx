import { domMax, LazyMotion, MotionConfig } from 'motion/react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import styles from './App.module.css';
import { RepositoriesContext } from './app/RepositoriesContext';
import { useAppViewModel } from './app/useAppViewModel';
import { Background } from './components/Background';
import { ErrorScreen } from './components/ErrorScreen';
import { Intro } from './components/Intro';
import { Logo } from './components/Logo';
import { TabBar } from './components/TabBar';
import type { Repositories } from './data/repositories';
import { AwardsView } from './features/awards/AwardsView';
import { AwardUnlockedView } from './features/awards/AwardUnlockedView';
import { ExerciseFormView } from './features/exercises/ExerciseFormView';
import { ExerciseLibraryView } from './features/exercises/ExerciseLibraryView';
import { HistoryView } from './features/history/HistoryView';
import { SessionDetailView } from './features/history/SessionDetailView';
import { SessionEditView } from './features/history/SessionEditView';
import { HomeView } from './features/home/HomeView';
import { ExerciseProgressView } from './features/progress/ExerciseProgressView';
import { ProgressView } from './features/progress/ProgressView';
import { SettingsView } from './features/settings/SettingsView';
import { DayEditorView } from './features/templates/DayEditorView';
import { DaysView } from './features/templates/DaysView';
import { ActiveWorkoutView } from './features/workout/ActiveWorkoutView';
import { SummaryView } from './features/workout/SummaryView';

export function App({ repositories }: { repositories: Repositories }) {
  return (
    <RepositoriesContext value={repositories}>
      <ErrorScreen>
        {/* "user" follows Reduce Motion: then only fades are left. */}
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domMax} strict>
            <HashRouter>
              <Screens />
            </HashRouter>
          </LazyMotion>
        </MotionConfig>
      </ErrorScreen>
    </RepositoriesContext>
  );
}

function Screens() {
  const { phase, location, tab, showTabs, showIntro, finishIntro } = useAppViewModel();

  if (phase !== 'ready') {
    return (
      <main className={styles.launch}>
        <Logo />
        {phase === 'failed' && <p>MRNY can't open its storage. Close the app and open it again.</p>}
      </main>
    );
  }

  return (
    <>
      <Background />
      <Routes location={location}>
        <Route path="/" element={<HomeView />} />
        <Route path="/days" element={<DaysView />} />
        <Route path="/days/new" element={<DayEditorView key="new" />} />
        <Route path="/days/:id" element={<DayEditorView />} />
        <Route path="/workout" element={<ActiveWorkoutView />} />
        <Route path="/unlocked/:id" element={<AwardUnlockedView />} />
        <Route path="/summary/:id" element={<SummaryView />} />
        <Route path="/awards" element={<AwardsView />} />
        <Route path="/settings" element={<SettingsView />} />
        <Route path="/history" element={<HistoryView />} />
        <Route path="/history/:id" element={<SessionDetailView />} />
        <Route path="/history/:id/edit" element={<SessionEditView />} />
        <Route path="/progress" element={<ProgressView />} />
        <Route path="/exercises" element={<ExerciseLibraryView />} />
        <Route path="/exercises/new" element={<ExerciseFormView key="new" />} />
        <Route path="/exercises/:id" element={<ExerciseProgressView />} />
        <Route path="/exercises/:id/edit" element={<ExerciseFormView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showTabs && <TabBar active={tab} />}
      {showIntro && <Intro onDone={finishIntro} />}
    </>
  );
}
