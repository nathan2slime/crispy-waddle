import type { Dirent } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const PUBLIC_MMD_DIR = path.join(process.cwd(), "public", "mmd");
const IMAGE_EXTENSIONS = new Set([".bmp", ".jpg", ".jpeg", ".png", ".tga", ".webp"]);
const MODEL_EXTENSIONS = new Set([".pmd", ".pmx"]);
const MUSIC_EXTENSIONS = new Set([".aac", ".flac", ".m4a", ".mp3", ".ogg", ".wav"]);
const ANIMATION_FILE_NAME = "animation.vmd";
const POSE_EXTENSIONS = new Set([".vpd"]);

type MMDGirlAsset = {
  id: string;
  modelUrl: string;
  name: string;
  previewUrl: string | null;
};

type MMDFileAsset = {
  id: string;
  name: string;
  url: string;
};

type MMDAnimationAsset = MMDFileAsset & {
  vpdUrl: string | null;
};

const toTitle = (value: string) => {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const readDirents = async (directory: string): Promise<Dirent[]> => {
  try {
    return await readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
};

const readFileNames = async (directory: string): Promise<string[]> => {
  try {
    return await readdir(directory);
  } catch {
    return [];
  }
};

const listGirls = async (): Promise<MMDGirlAsset[]> => {
  const girlsDir = path.join(PUBLIC_MMD_DIR, "girls");
  const entries = await readDirents(girlsDir);
  const girls = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const girlDir = path.join(girlsDir, entry.name);
        const files = await readFileNames(girlDir);
        const modelFile = files.find((file) =>
          MODEL_EXTENSIONS.has(path.extname(file).toLowerCase()),
        );

        if (!modelFile) {
          return null;
        }

        const previewFile =
          files.find(
            (file) => /^ex\./i.test(file) && IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()),
          ) ??
          files.find((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase())) ??
          null;

        return {
          id: entry.name,
          name: toTitle(entry.name),
          modelUrl: `/mmd/girls/${entry.name}/${modelFile}`,
          previewUrl: previewFile ? `/mmd/girls/${entry.name}/${previewFile}` : null,
        };
      }),
  );

  return girls.filter((girl): girl is MMDGirlAsset => Boolean(girl));
};

const listFiles = async (folder: string, extensions: Set<string>): Promise<MMDFileAsset[]> => {
  const directory = path.join(PUBLIC_MMD_DIR, folder);
  const files = await readFileNames(directory);

  return files
    .filter((file) => extensions.has(path.extname(file).toLowerCase()))
    .map((file) => ({
      id: path.parse(file).name,
      name: toTitle(path.parse(file).name),
      url: `/mmd/${folder}/${file}`,
    }));
};

const listAnimations = async (): Promise<MMDAnimationAsset[]> => {
  const animationsDir = path.join(PUBLIC_MMD_DIR, "animations");
  const entries = await readDirents(animationsDir);
  const animations = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const animationDir = path.join(animationsDir, entry.name);
        const files = await readFileNames(animationDir);
        const animationFile = files.find((file) => file.toLowerCase() === ANIMATION_FILE_NAME);

        if (!animationFile) {
          return null;
        }

        const vpdFile =
          files.find((file) => POSE_EXTENSIONS.has(path.extname(file).toLowerCase())) ?? null;

        return {
          id: entry.name,
          name: toTitle(entry.name),
          url: `/mmd/animations/${entry.name}/${animationFile}`,
          vpdUrl: vpdFile ? `/mmd/animations/${entry.name}/${vpdFile}` : null,
        };
      }),
  );

  return animations.filter((animation): animation is MMDAnimationAsset => Boolean(animation));
};

export const GET = async () => {
  const [girls, musics, animations] = await Promise.all([
    listGirls(),
    listFiles("musics", MUSIC_EXTENSIONS),
    listAnimations(),
  ]);

  return NextResponse.json({ girls, musics, animations });
};
