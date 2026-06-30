"use client";

import { LogOut, Palette, UserRound } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/motion/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/motion/select";
import type { AuthUser } from "@/features/auth/types";
import type { DictionaryKey } from "@/features/i18n/dictionaries";
import type { AppLanguage } from "@/features/i18n/language-store";
import { useI18n } from "@/features/i18n/use-i18n";
import { cn } from "@/lib/utils";

export type MMDGirlAsset = {
  id: string;
  modelUrl: string;
  name: string;
  previewUrl: string | null;
};

export type MMDFileAsset = {
  id: string;
  name: string;
  url: string;
};

export type MMDAnimationAsset = MMDFileAsset & {
  vpdUrl: string | null;
};

export type MMDAssetsResponse = {
  animations: MMDAnimationAsset[];
  girls: MMDGirlAsset[];
  musics: MMDFileAsset[];
};

type SettingsSection = "general" | "account";

type MMDSettingsPanelProps = {
  assets: MMDAssetsResponse;
  isLoggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
  onSelectAnimation: (animation: MMDAnimationAsset) => void;
  onSelectGirl: (girl: MMDGirlAsset) => void;
  onSelectMusic: (music: MMDFileAsset | null) => void;
  open: boolean;
  selectedAnimationUrl: string | null;
  selectedGirlUrl: string;
  selectedMusicUrl: string | null;
  user: AuthUser;
};

const SETTINGS_SECTIONS = [
  { id: "general", labelKey: "general", icon: Palette },
  { id: "account", labelKey: "account", icon: UserRound },
] satisfies { id: SettingsSection; icon: typeof Palette; labelKey: DictionaryKey }[];

/** Settings panel for MMD visual choices and session actions. */
export const MMDSettingsPanel = ({
  assets,
  isLoggingOut,
  onClose,
  onLogout,
  onSelectAnimation,
  onSelectGirl,
  onSelectMusic,
  open,
  selectedAnimationUrl,
  selectedGirlUrl,
  selectedMusicUrl,
  user,
}: MMDSettingsPanelProps) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>("general");
  const { language, setLanguage, t } = useI18n();

  return (
    <BottomSheet
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      snapPoints={["auto"]}
    >
      <div className="grid gap-4 pb-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-[-0.03em]">{t("settings")}</h2>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[12rem_1fr]">
          <nav
            className="grid content-start gap-2 bg-accent-soft/20 p-4 rounded-2xl"
            aria-label="Settings sections"
          >
            {SETTINGS_SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  className={cn(
                    "flex items-center gap-2 rounded-2xl border border-border px-3 py-2 text-left text-sm font-extrabold transition",
                    isActive
                      ? "bg-foreground text-background"
                      : "bg-white text-foreground hover:bg-muted-soft",
                  )}
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {t(section.labelKey)}
                </button>
              );
            })}
          </nav>

          <div className="min-h-64 rounded-3xl bg-white/80 p-3">
            {activeSection === "general" ? (
              <CustomizationSettings
                animations={assets.animations}
                girls={assets.girls}
                musics={assets.musics}
                selectedAnimationUrl={selectedAnimationUrl}
                selectedGirlUrl={selectedGirlUrl}
                selectedMusicUrl={selectedMusicUrl}
                language={language}
                onSelectAnimation={onSelectAnimation}
                onSelectGirl={onSelectGirl}
                onSelectLanguage={setLanguage}
                onSelectMusic={onSelectMusic}
              />
            ) : null}
            {activeSection === "account" ? (
              <AccountSettings isLoggingOut={isLoggingOut} onLogout={onLogout} user={user} />
            ) : null}
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};

type CustomizationSettingsProps = {
  animations: MMDAnimationAsset[];
  girls: MMDGirlAsset[];
  musics: MMDFileAsset[];
  onSelectAnimation: (animation: MMDAnimationAsset) => void;
  onSelectGirl: (girl: MMDGirlAsset) => void;
  onSelectLanguage: (language: AppLanguage) => void;
  onSelectMusic: (music: MMDFileAsset | null) => void;
  language: AppLanguage;
  selectedAnimationUrl: string | null;
  selectedGirlUrl: string;
  selectedMusicUrl: string | null;
};

const CustomizationSettings = ({
  animations,
  girls,
  language,
  musics,
  onSelectAnimation,
  onSelectGirl,
  onSelectLanguage,
  onSelectMusic,
  selectedAnimationUrl,
  selectedGirlUrl,
  selectedMusicUrl,
}: CustomizationSettingsProps) => {
  const selectedGirl = girls.find((girl) => girl.modelUrl === selectedGirlUrl);
  const { t } = useI18n();

  return (
    <div className="grid gap-4">
      <div>
        <p className="mt-1 text-sm font-semibold text-text-muted">{t("stageDescription")}</p>
      </div>
      <div className="grid gap-2 text-sm font-bold">
        <p>{t("girl")}</p>
        <Select
          className="w-full"
          value={selectedGirl?.modelUrl ?? ""}
          disabled={girls.length === 0}
          onValueChange={(value) => {
            const nextGirl = girls.find((girl) => girl.modelUrl === value);
            if (nextGirl) {
              onSelectGirl(nextGirl);
            }
          }}
        >
          <SelectTrigger className="h-12 rounded-2xl border-input-border bg-white px-4 font-semibold">
            <SelectValue placeholder={girls.length === 0 ? t("noModelsFound") : t("selectModel")} />
          </SelectTrigger>
          <SelectContent>
            {girls.map((girl) => (
              <SelectItem key={girl.id} value={girl.modelUrl}>
                {girl.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {girls.length === 0 ? <EmptySettingsMessage message={t("noGirlsFound")} /> : null}
      <div className="grid gap-2 text-sm font-bold">
        <p>{t("language")}</p>
        <Select
          className="w-full"
          value={language}
          onValueChange={(value) => onSelectLanguage(value as AppLanguage)}
        >
          <SelectTrigger className="h-12 rounded-2xl border-input-border bg-white px-4 font-semibold">
            <SelectValue placeholder={t("selectLanguage")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="pt-BR">Português</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2 text-sm font-bold">
        <p>{t("music")}</p>
        <Select
          className="w-full"
          value={selectedMusicUrl ?? ""}
          onValueChange={(value) => {
            if (!value) {
              onSelectMusic(null);
              return;
            }

            const nextMusic = musics.find((music) => music.url === value);
            if (nextMusic) {
              onSelectMusic(nextMusic);
            }
          }}
        >
          <SelectTrigger className="h-12 rounded-2xl border-input-border bg-white px-4 font-semibold">
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">{t("none")}</SelectItem>
            {musics.map((music) => (
              <SelectItem key={music.id} value={music.url}>
                {music.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2 text-sm font-bold">
        <p>{t("animation")}</p>
        <Select
          className="w-full"
          value={selectedAnimationUrl ?? ""}
          disabled={animations.length === 0}
          onValueChange={(value) => {
            const nextAnimation = animations.find((animation) => animation.url === value);
            if (nextAnimation) {
              onSelectAnimation(nextAnimation);
            }
          }}
        >
          <SelectTrigger className="h-12 rounded-2xl border-input-border bg-white px-4 font-semibold">
            <SelectValue
              placeholder={animations.length === 0 ? t("noAnimationsFound") : t("selectAnimation")}
            />
          </SelectTrigger>
          <SelectContent>
            {animations.map((animation) => (
              <SelectItem key={animation.id} value={animation.url}>
                {animation.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

type AccountSettingsProps = {
  isLoggingOut: boolean;
  onLogout: () => void;
  user: AuthUser;
};

const AccountSettings = ({ isLoggingOut, onLogout, user }: AccountSettingsProps) => {
  const { t } = useI18n();

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3 rounded-3xl bg-background p-3">
        <div
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-base font-extrabold text-accent-foreground"
          style={user.avatarUrl ? { backgroundImage: `url(${user.avatarUrl})` } : undefined}
          aria-hidden="true"
        >
          {user.avatarUrl ? null : user.initials}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-extrabold">{user.name}</h3>
          <p className="truncate text-sm font-semibold text-text-muted">{user.email}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <Button
          className="w-fit rounded-2xl bg-danger px-4 text-sm font-extrabold text-white hover:bg-danger/90"
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
        >
          <LogOut className="size-4" aria-hidden="true" />
          {isLoggingOut ? t("signingOut") : t("signOut")}
        </Button>
      </div>
    </div>
  );
};

const EmptySettingsMessage = ({ message }: { message: string }) => {
  return (
    <p className="rounded-2xl bg-muted-soft p-3 text-sm font-bold text-text-muted">{message}</p>
  );
};
