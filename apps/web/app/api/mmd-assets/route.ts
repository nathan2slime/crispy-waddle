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
const MODEL_DIRECTORY_IGNORE_PARTS = [
  "accessory",
  "diff",
  "extra",
  "optional",
  "parts",
  "supplement",
  "texture",
  "textures",
  "\u5c0f\u7269",
  "\u5dee\u5206",
  "\u30d1\u30fc\u30c4",
  "\u88dc\u8db3",
];
const MODEL_SCAN_MAX_DEPTH = 3;
const MODEL_FOLDER_LABELS: Record<string, string> = {
  "ruynore-mononobe-alice": "Alice",
  "serizawa-renge": "Renge",
  "yyb-megurine-luka": "Luka",
};
const MODEL_VARIANT_LABELS: Record<string, string> = {
  JS: "JS",
  lightweight: "Lite",
  "碧華式暗鳴ニュイ-Prima- Toon": "Toon",
  アリスバンド: "Alice Band",
  イキリボンなし: "No Ribbon",
  右結びロール: "Side Roll",
  右結びロールアリスバンド: "Side Roll Alice Band",
  右結びロールリボンなし: "Side Roll No Ribbon",
  右結びロール斜めリボン: "Side Roll Diag Ribbon",
  左かきあげ: "Left Sweep",
  左かきあげアリスバンド: "Left Sweep Alice Band",
  左かきあげリボンなし: "Left Sweep No Ribbon",
  左かきあげ右結びハネ: "Sweep + Side Flip",
  左かきあげ右結びハネお団子斜めリボン: "Side Flip Bun Ribbon",
  左かきあげ右結びハネアリスバンド: "Side Flip Alice Band",
  左かきあげ右結びハネリボンなし: "Side Flip No Ribbon",
  左かきあげ右結びハネ斜めリボン: "Side Flip Diag Ribbon",
  左かきあげ右結びハネ束ね髪: "Side Flip Tied",
  左かきあげ右結びロール: "Sweep + Side Roll",
  左かきあげ右結びロールアリスバンド: "Sweep + Roll Alice Band",
  左かきあげ右結びロールリボンなし: "Sweep + Roll No Ribbon",
  束ね髪: "Tied Hair",
  活きリボン: "Live Ribbon",
  通常もみあげお団子イキリボン: "Bun Live Ribbon",
  ChuuuuuLip: "ChuuuuuLip",
  MUTE: "MUTE",
  アニマル: "Animal",
  クリパ: "Christmas Party",
  コート: "Coat",
  サーカスガール: "Circus Girl",
  スク水: "School Swimsuit",
  スノーガール: "Snow Girl",
  セーラー水着: "Sailor Swimsuit",
  ニットワンピ: "Knit Dress",
  パーカー: "Hoodie",
  ブルーム: "Bloom",
  フローラ: "Flora",
  メイド15: "Maid 15",
  レッスン着: "Lesson Outfit",
  ワンピース: "One Piece",
  体操服: "Gym Uniform",
  制服: "Uniform",
  大神樹祭18: "Shinju Festival 18",
  怪盗: "Phantom Thief",
  新制服: "New Uniform",
  水着15: "Swimsuit 15",
  私服: "Casual",
};
const MODEL_PRIMARY_NAMES = new Set(["物述有栖"]);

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

type MMDModelFile = {
  fileName: string;
  relativePath: string;
  urlPath: string;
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
    return [...(await readdir(directory))].sort((left, right) => left.localeCompare(right));
  } catch {
    return [];
  }
};

const readModelFiles = async (
  directory: string,
  baseDirectory = directory,
  depth = 0,
): Promise<MMDModelFile[]> => {
  const entries = await readDirents(directory);
  const modelFiles = entries
    .filter(
      (entry) => entry.isFile() && MODEL_EXTENSIONS.has(path.extname(entry.name).toLowerCase()),
    )
    .map((entry) => ({
      fileName: entry.name,
      relativePath: path.relative(baseDirectory, path.join(directory, entry.name)),
      urlPath: path
        .relative(baseDirectory, path.join(directory, entry.name))
        .split(path.sep)
        .join("/"),
    }));

  if (depth >= MODEL_SCAN_MAX_DEPTH) {
    return modelFiles;
  }

  const nestedModelFiles = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory() && !shouldIgnoreModelDirectory(entry.name))
      .map((entry) => readModelFiles(path.join(directory, entry.name), baseDirectory, depth + 1)),
  );

  return [...modelFiles, ...nestedModelFiles.flat()];
};

const sortModelFiles = (files: MMDModelFile[]) => {
  return [...files].sort((left, right) => {
    const leftIsDefault = isDefaultModelName(path.parse(left.fileName).name);
    const rightIsDefault = isDefaultModelName(path.parse(right.fileName).name);

    if (leftIsDefault !== rightIsDefault) {
      return leftIsDefault ? -1 : 1;
    }

    if (left.fileName.length !== right.fileName.length) {
      return left.fileName.length - right.fileName.length;
    }

    return left.relativePath.localeCompare(right.relativePath);
  });
};

const shouldIgnoreModelDirectory = (directoryName: string) => {
  const normalizedName = directoryName.toLowerCase();

  return MODEL_DIRECTORY_IGNORE_PARTS.some((part) => normalizedName.includes(part));
};

const isDefaultModelName = (value: string) => {
  return ["full", "model"].includes(value.toLowerCase());
};

const getModelBaseName = (folderName: string) => {
  return MODEL_FOLDER_LABELS[folderName] ?? toTitle(folderName);
};

const getModelVariantLabel = (variantName: string) => {
  return MODEL_VARIANT_LABELS[variantName] ?? toTitle(variantName);
};

const getModelAssetName = (folderName: string, modelFile: string, hasMultipleModels: boolean) => {
  const modelName = path.parse(modelFile).name;
  const baseName = getModelBaseName(folderName);

  if (!hasMultipleModels) {
    return baseName;
  }

  if (isDefaultModelName(modelName)) {
    return baseName;
  }

  return `${baseName} - ${getModelVariantLabel(modelName)}`;
};

const getModelVariantName = (modelFile: MMDModelFile, primaryModelFile: MMDModelFile) => {
  const modelName = path.parse(modelFile.fileName).name;
  const primaryModelName = path.parse(primaryModelFile.fileName).name;
  const variantPrefix = `${primaryModelName}_`;

  if (modelName.startsWith(variantPrefix)) {
    return modelName.slice(variantPrefix.length);
  }

  return modelName.replace(/^蓮華/, "").replace(/ver\d+(?:\.\d+)?v?$/i, "");
};

const isPrimaryModelFile = (modelFile: MMDModelFile) => {
  const modelName = path.parse(modelFile.fileName).name;

  return isDefaultModelName(modelName) || MODEL_PRIMARY_NAMES.has(modelName);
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
        const modelFiles = sortModelFiles(await readModelFiles(girlDir));
        const primaryModelFile = modelFiles[0];

        if (!primaryModelFile) {
          return null;
        }

        const previewFile =
          files.find(
            (file) => /^ex\./i.test(file) && IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()),
          ) ??
          files.find((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase())) ??
          null;

        return modelFiles.map((modelFile) => ({
          id: `${entry.name}/${path.parse(modelFile.relativePath).name}`,
          name: isPrimaryModelFile(modelFile)
            ? getModelBaseName(entry.name)
            : getModelAssetName(
                entry.name,
                getModelVariantName(modelFile, primaryModelFile),
                modelFiles.length > 1,
              ),
          modelUrl: `/mmd/girls/${entry.name}/${modelFile.urlPath}`,
          previewUrl: previewFile ? `/mmd/girls/${entry.name}/${previewFile}` : null,
        }));
      }),
  );

  return girls.flatMap((girl) => girl ?? []);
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
