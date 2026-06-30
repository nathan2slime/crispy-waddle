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

const disposeMaterial = (material: THREE.Material | THREE.Material[]) => {
  if (Array.isArray(material)) {
    material.forEach((item) => {
      item.dispose();
    });
    return;
  }

  material.dispose();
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
          helper.pose(loadedMesh, vpd, { resetPose: false });
        }
      });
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
      helper.update(clock.getDelta());
      effect.render(scene, camera);
    };

    if (animationUrls.length > 0) {
      loader.loadWithAnimation(modelUrl, animationUrls, (mmd) => {
        if (disposed) {
          return;
        }

        const loadedMesh = mmd.mesh;
        loadedMesh.visible = assetsReady;
        mesh = loadedMesh;
        scene.add(loadedMesh);
        helper.add(loadedMesh, { animation: mmd.animation, physics: false });
        applyPose(loadedMesh);
      });
    } else {
      loader.load(modelUrl, (loadedMesh) => {
        if (disposed) {
          return;
        }

        loadedMesh.visible = assetsReady;
        mesh = loadedMesh;
        scene.add(loadedMesh);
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
        helper.remove(mesh);
        scene.remove(mesh);
      }

      scene.traverse((object) => {
        const objectMesh = object as THREE.Mesh;

        objectMesh.geometry?.dispose();

        if (objectMesh.material) {
          disposeMaterial(objectMesh.material);
        }
      });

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
