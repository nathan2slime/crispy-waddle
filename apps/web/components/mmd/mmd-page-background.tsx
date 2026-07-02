"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { MMDAnimationHelper } from "three/addons/animation/MMDAnimationHelper.js";
import { OutlineEffect } from "three/addons/effects/OutlineEffect.js";
import { MMDLoader } from "three/addons/loaders/MMDLoader.js";
import { cn } from "@/lib/utils";

type MMDPageBackgroundProps = {
  audioUrl?: string;
  className?: string;
  modelUrl: string;
  vpdUrl?: string;
  vmdUrls?: string[];
};

type MMDIkLink = {
  index: number;
};

type MMDIk = {
  effector: number;
  links: MMDIkLink[];
  target: number;
};

type MMDGrant = {
  affectRotation?: boolean;
  index: number;
  parentIndex: number;
};

type MMDMeshMetadata = {
  grants?: MMDGrant[];
  iks?: MMDIk[];
};

type MMDGeometry = THREE.BufferGeometry & {
  userData: THREE.BufferGeometry["userData"] & {
    MMD?: MMDMeshMetadata;
  };
};

const disposeMaterial = (material: THREE.Material | THREE.Material[]) => {
  if (Array.isArray(material)) {
    material.forEach((item) => {
      item.dispose();
    });
    return;
  }

  material.dispose();
};

const disposeObject = (object: THREE.Object3D) => {
  const objectMesh = object as THREE.Mesh;

  objectMesh.geometry?.dispose();

  if (objectMesh.material) {
    disposeMaterial(objectMesh.material);
  }
};

const isValidIk = (bones: THREE.Bone[], ik: MMDIk) => {
  if (!bones[ik.target] || !bones[ik.effector]) {
    return false;
  }

  let childBone = bones[ik.effector];

  for (const link of ik.links) {
    const parentBone = bones[link.index];

    if (!childBone || !parentBone || childBone.parent !== parentBone) {
      return false;
    }

    childBone = parentBone;
  }

  return true;
};

const sanitizeMMDMetadata = (loadedMesh: THREE.SkinnedMesh) => {
  const metadata = (loadedMesh.geometry as MMDGeometry).userData.MMD;

  if (!metadata) {
    return;
  }

  const bones = loadedMesh.skeleton.bones;

  if (metadata.iks) {
    metadata.iks = metadata.iks.filter((ik) => isValidIk(bones, ik));
  }

  if (metadata.grants) {
    metadata.grants = metadata.grants.filter((grant) => {
      return Boolean(bones[grant.index] && bones[grant.parentIndex]);
    });
  }
};

/** Renders a non-interactive MMD model layer above the page background. */
export const MMDPageBackground = ({
  audioUrl,
  className,
  modelUrl,
  vpdUrl,
  vmdUrls = [],
}: MMDPageBackgroundProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const vmdKey = vmdUrls.join("|");

  useEffect(() => {
    const animationUrls = vmdKey ? vmdKey.split("|") : [];
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let animationId = 0;
    let assetsReady = false;
    let audio: HTMLAudioElement | null = null;
    let disposed = false;
    let isAnimationHelperActive = false;
    let mesh: THREE.SkinnedMesh | null = null;

    const playAudio = () => {
      if (!audio || disposed) {
        return;
      }

      audio.play().catch(() => {
        document.addEventListener("pointerdown", playAudio, { once: true });
        document.addEventListener("keydown", playAudio, { once: true });
      });
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
    camera.position.set(0, 12, 35);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setClearAlpha(0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = "opacity 240ms ease";
    container.appendChild(renderer.domElement);

    const effect = new OutlineEffect(renderer);
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 20);
    scene.add(ambientLight, directionalLight);

    const loadingManager = new THREE.LoadingManager();
    loadingManager.onLoad = () => {
      assetsReady = true;

      if (mesh) {
        mesh.visible = true;
      }

      renderer.domElement.style.opacity = "1";
      playAudio();
    };

    if (audioUrl) {
      audio = new Audio(audioUrl);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.55;
      audio.load();
    }

    const loader = new MMDLoader(loadingManager);
    const helper = new MMDAnimationHelper({ afterglow: 2 });
    const clock = new THREE.Clock();

    const applyPose = (loadedMesh: THREE.SkinnedMesh) => {
      if (!vpdUrl) {
        return;
      }

      loader.loadVPD(vpdUrl, false, (vpd) => {
        if (!disposed) {
          try {
            helper.pose(loadedMesh, vpd, { resetPose: false });
          } catch {
            // Some third-party MMD models have incomplete grant/bone data.
          }
        }
      });
    };

    const disableAnimationHelper = () => {
      isAnimationHelperActive = false;

      if (!mesh) {
        return;
      }

      try {
        helper.remove(mesh);
      } catch {
        // Keep rendering the mesh even if the helper cannot detach cleanly.
      }
    };

    const addMesh = (loadedMesh: THREE.SkinnedMesh) => {
      sanitizeMMDMetadata(loadedMesh);
      loadedMesh.visible = assetsReady;
      mesh = loadedMesh;
      scene.add(loadedMesh);
    };

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const animate = () => {
      if (disposed) {
        return;
      }

      animationId = window.requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (isAnimationHelperActive) {
        try {
          helper.update(delta);
        } catch {
          disableAnimationHelper();
        }
      }

      effect.render(scene, camera);
    };

    if (animationUrls.length > 0) {
      loader.loadWithAnimation(modelUrl, animationUrls, (mmd) => {
        if (disposed) {
          return;
        }

        addMesh(mmd.mesh);
        try {
          helper.add(mmd.mesh, { animation: mmd.animation, physics: false });
          isAnimationHelperActive = true;
        } catch {
          isAnimationHelperActive = false;
        }
        applyPose(mmd.mesh);
      });
    } else {
      loader.load(modelUrl, (loadedMesh) => {
        if (disposed) {
          return;
        }

        addMesh(loadedMesh);
        applyPose(loadedMesh);
      });
    }

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationId);
      document.removeEventListener("pointerdown", playAudio);
      document.removeEventListener("keydown", playAudio);
      resizeObserver.disconnect();

      if (audio) {
        audio.pause();
        audio.src = "";
        audio.load();
      }

      if (mesh) {
        if (isAnimationHelperActive) {
          disableAnimationHelper();
        }

        scene.remove(mesh);
        mesh.traverse(disposeObject);
      }

      scene.traverse(disposeObject);

      renderer.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [audioUrl, modelUrl, vmdKey, vpdUrl]);

  return (
    <div
      ref={containerRef}
      className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden", className)}
      aria-hidden="true"
    />
  );
};
