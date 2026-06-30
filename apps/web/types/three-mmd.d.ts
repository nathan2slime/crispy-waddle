declare module "three/addons/animation/MMDAnimationHelper.js" {
  import type * as THREE from "three";

  export type MMDAnimationHelperOptions = {
    afterglow?: number;
  };

  export type MMDAnimationHelperAddOptions = {
    animation?: THREE.AnimationClip | THREE.AnimationClip[];
    physics?: boolean;
  };

  export type MMDAnimationHelperPoseOptions = {
    resetPose?: boolean;
  };

  export class MMDAnimationHelper {
    constructor(options?: MMDAnimationHelperOptions);
    add(mesh: THREE.SkinnedMesh, options?: MMDAnimationHelperAddOptions): void;
    pose(mesh: THREE.SkinnedMesh, vpd: unknown, options?: MMDAnimationHelperPoseOptions): void;
    remove(mesh: THREE.SkinnedMesh): void;
    update(delta: number): void;
  }
}

declare module "three/addons/loaders/MMDLoader.js" {
  import type * as THREE from "three";

  export type MMDAnimationResult = {
    mesh: THREE.SkinnedMesh;
    animation: THREE.AnimationClip | THREE.AnimationClip[];
  };

  export class MMDLoader {
    constructor(manager?: THREE.LoadingManager);

    load(
      url: string,
      onLoad: (mesh: THREE.SkinnedMesh) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (event: unknown) => void,
    ): void;

    loadWithAnimation(
      modelUrl: string,
      vmdUrls: string | string[],
      onLoad: (result: MMDAnimationResult) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (event: unknown) => void,
    ): void;

    loadVPD(
      url: string,
      isUnicode: boolean,
      onLoad: (vpd: unknown) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (event: unknown) => void,
    ): void;
  }
}
