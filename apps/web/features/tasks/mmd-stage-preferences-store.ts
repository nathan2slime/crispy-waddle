export const DEFAULT_MMD_MODEL_URL = "/mmd/girls/angel-castle/model.pmx";
export const DEFAULT_MMD_ANIMATION_URL = "/mmd/animations/walk-animation/animation.vmd";

const MMD_STAGE_PREFERENCES_STORAGE_KEY = "mikanote-mmd-stage-preferences";

/** Persisted MMD background preferences selected in the settings panel. */
export type MMDStagePreferences = {
  selectedAnimationUrl: string | null;
  selectedGirlUrl: string;
  selectedMusicUrl: string | null;
};

const DEFAULT_MMD_STAGE_PREFERENCES: MMDStagePreferences = {
  selectedAnimationUrl: DEFAULT_MMD_ANIMATION_URL,
  selectedGirlUrl: DEFAULT_MMD_MODEL_URL,
  selectedMusicUrl: null,
};

const normalizeStoredAnimationUrl = (url: string | null | undefined) => {
  if (!url) {
    return url ?? null;
  }

  const legacyAnimationMatch = url.match(/^\/mmd\/animations\/([^/]+)\.vmd$/);

  if (!legacyAnimationMatch) {
    return url;
  }

  return `/mmd/animations/${legacyAnimationMatch[1]}/animation.vmd`;
};

const isStoredMMDStagePreferences = (value: unknown): value is Partial<MMDStagePreferences> => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const preferences = value as Partial<MMDStagePreferences>;

  return (
    (typeof preferences.selectedAnimationUrl === "string" ||
      preferences.selectedAnimationUrl === null ||
      preferences.selectedAnimationUrl === undefined) &&
    (typeof preferences.selectedGirlUrl === "string" ||
      preferences.selectedGirlUrl === undefined) &&
    (typeof preferences.selectedMusicUrl === "string" ||
      preferences.selectedMusicUrl === null ||
      preferences.selectedMusicUrl === undefined)
  );
};

/** Reads saved MMD preferences from local storage with safe defaults. */
export const getStoredMMDStagePreferences = () => {
  if (typeof window === "undefined") {
    return DEFAULT_MMD_STAGE_PREFERENCES;
  }

  const storedPreferences = window.localStorage.getItem(MMD_STAGE_PREFERENCES_STORAGE_KEY);

  if (!storedPreferences) {
    return DEFAULT_MMD_STAGE_PREFERENCES;
  }

  try {
    const parsedPreferences: unknown = JSON.parse(storedPreferences);

    if (!isStoredMMDStagePreferences(parsedPreferences)) {
      return DEFAULT_MMD_STAGE_PREFERENCES;
    }

    return {
      ...DEFAULT_MMD_STAGE_PREFERENCES,
      ...parsedPreferences,
      selectedAnimationUrl: normalizeStoredAnimationUrl(parsedPreferences.selectedAnimationUrl),
    };
  } catch {
    return DEFAULT_MMD_STAGE_PREFERENCES;
  }
};

/** Saves selected MMD preferences to local storage. */
export const setStoredMMDStagePreferences = (preferences: MMDStagePreferences) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(MMD_STAGE_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
};
