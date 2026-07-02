"use client";

import { useEffect, useState } from "react";
import { MMDPageBackground } from "@/components/mmd/mmd-page-background";
import { DashboardLoading } from "@/features/tasks/components/dashboard-loading";
import {
  type MMDAssetsResponse,
  MMDSettingsPanel,
} from "@/features/tasks/components/mmd-settings-panel";
import { ProfileCard } from "@/features/tasks/components/profile-card";
import { SessionErrorCard } from "@/features/tasks/components/session-error-card";
import { SignInPrompt } from "@/features/tasks/components/sign-in-prompt";
import { TaskEditModal } from "@/features/tasks/components/task-edit-modal";
import { WeekCalendar } from "@/features/tasks/components/week-calendar";
import { useCalendarWeek } from "@/features/tasks/hooks/use-calendar-week";
import { useDashboardSession } from "@/features/tasks/hooks/use-dashboard-session";
import { useTaskPlanning } from "@/features/tasks/hooks/use-task-planning";
import {
  getStoredMMDStagePreferences,
  setStoredMMDStagePreferences,
} from "@/features/tasks/mmd-stage-preferences-store";

const DEFAULT_MMD_ASSETS: MMDAssetsResponse = {
  animations: [],
  girls: [],
  musics: [],
};

export const CalendarDashboard = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasLoadedMmdAssets, setHasLoadedMmdAssets] = useState(false);
  const [mmdAssets, setMmdAssets] = useState<MMDAssetsResponse>(DEFAULT_MMD_ASSETS);
  const [mmdStagePreferences, setMmdStagePreferences] = useState(getStoredMMDStagePreferences);
  const {
    goToToday,
    moveWeek,
    selectedDate,
    setSelectedDate,
    taskQueryParams,
    todayKey,
    weekDates,
    weekLabel,
  } = useCalendarWeek();
  const {
    handleLogout,
    isLoadingUser,
    isLoggingOut,
    isSignedOut,
    retrySession,
    sessionErrorMessage,
    user,
  } = useDashboardSession();
  const {
    beginInlineCreate,
    cancelInlineCreate,
    creatingDate,
    deleteTask,
    draftTitle,
    duplicateTask,
    editingTask,
    isCreatingTask,
    isDeletingTask,
    isUpdatingTask,
    saveTaskDetails,
    setDraftTitle,
    setEditingTask,
    somedayTasks,
    submitInlineTask,
    tasksByDate,
    toggleTaskCompletion,
  } = useTaskPlanning({
    selectedDate,
    shouldSkipTasks: !user,
    taskQueryParams,
  });
  const selectedAnimation = mmdAssets.animations.find(
    (animation) => animation.url === mmdStagePreferences.selectedAnimationUrl,
  );
  const selectedGirl = mmdAssets.girls.find(
    (girl) => girl.modelUrl === mmdStagePreferences.selectedGirlUrl,
  );

  useEffect(() => {
    setStoredMMDStagePreferences(mmdStagePreferences);
  }, [mmdStagePreferences]);

  useEffect(() => {
    let isMounted = true;

    const loadMmdAssets = async () => {
      const response = await fetch("/api/mmd-assets");

      if (!response.ok) {
        return;
      }

      const assets = (await response.json()) as MMDAssetsResponse;

      if (!isMounted) {
        return;
      }

      setMmdAssets(assets);
      setHasLoadedMmdAssets(true);
      setMmdStagePreferences((current) => ({
        selectedAnimationUrl:
          current.selectedAnimationUrl &&
          assets.animations.some((animation) => animation.url === current.selectedAnimationUrl)
            ? current.selectedAnimationUrl
            : (assets.animations[0]?.url ?? current.selectedAnimationUrl),
        selectedGirlUrl: assets.girls.some((girl) => girl.modelUrl === current.selectedGirlUrl)
          ? current.selectedGirlUrl
          : (assets.girls[0]?.modelUrl ?? current.selectedGirlUrl),
        selectedMusicUrl:
          current.selectedMusicUrl &&
          assets.musics.some((music) => music.url === current.selectedMusicUrl)
            ? current.selectedMusicUrl
            : null,
      }));
    };

    loadMmdAssets().catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoadingUser) {
    return <DashboardLoading />;
  }

  if (sessionErrorMessage) {
    return <SessionErrorCard message={sessionErrorMessage} retrySession={retrySession} />;
  }

  if (isSignedOut || !user) {
    return <SignInPrompt />;
  }

  return (
    <main className="relative isolate min-h-svh bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      {hasLoadedMmdAssets && selectedGirl ? (
        <MMDPageBackground
          audioUrl={mmdStagePreferences.selectedMusicUrl ?? undefined}
          modelUrl={selectedGirl.modelUrl}
          vpdUrl={selectedAnimation?.vpdUrl ?? undefined}
          vmdUrls={
            mmdStagePreferences.selectedAnimationUrl
              ? [mmdStagePreferences.selectedAnimationUrl]
              : []
          }
        />
      ) : null}
      <div className="relative z-10 grid gap-6">
        <WeekCalendar
          beginInlineCreate={beginInlineCreate}
          cancelInlineCreate={cancelInlineCreate}
          creatingDate={creatingDate}
          draftTitle={draftTitle}
          goToToday={goToToday}
          isCreatingTask={isCreatingTask}
          moveWeek={moveWeek}
          onTaskClick={setEditingTask}
          onToggleComplete={toggleTaskCompletion}
          profileSlot={<ProfileCard onOpenSettings={() => setIsSettingsOpen(true)} user={user} />}
          setDraftTitle={setDraftTitle}
          setSelectedDate={setSelectedDate}
          somedayTasks={somedayTasks}
          submitInlineTask={submitInlineTask}
          tasksByDate={tasksByDate}
          todayKey={todayKey}
          weekDates={weekDates}
          weekLabel={weekLabel}
        />
      </div>
      <TaskEditModal
        isDeleting={isDeletingTask}
        isSaving={isUpdatingTask}
        onClose={() => setEditingTask(null)}
        onDelete={deleteTask}
        onDuplicate={duplicateTask}
        onSave={saveTaskDetails}
        task={editingTask}
      />
      <MMDSettingsPanel
        assets={mmdAssets}
        isLoggingOut={isLoggingOut}
        onClose={() => setIsSettingsOpen(false)}
        onLogout={handleLogout}
        onSelectAnimation={(animation) =>
          setMmdStagePreferences((current) => ({
            ...current,
            selectedAnimationUrl: animation.url,
          }))
        }
        onSelectGirl={(girl) =>
          setMmdStagePreferences((current) => ({
            ...current,
            selectedGirlUrl: girl.modelUrl,
          }))
        }
        onSelectMusic={(music) =>
          setMmdStagePreferences((current) => ({
            ...current,
            selectedMusicUrl: music?.url ?? null,
          }))
        }
        open={isSettingsOpen}
        selectedAnimationUrl={mmdStagePreferences.selectedAnimationUrl}
        selectedGirlUrl={mmdStagePreferences.selectedGirlUrl}
        selectedMusicUrl={mmdStagePreferences.selectedMusicUrl}
        user={user}
      />
    </main>
  );
};
