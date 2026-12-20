/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Product } from "@/data/products";
import { useGetAllProductsQuery } from "@/redux/api/productApi";
import {
  ShoppingBagIcon,
  XIcon,
  CheckIcon,
  ArrowRightIcon,
} from "./Icons";

declare global {
  interface Window {
    THREE: any;
  }
}

interface LampConfig {
  id: string;
  name: string;
  category: string;
  color: string;
  price: number;
  originalPrice?: number;
  blurb: string;
  product: Product;
}

// Accent colours cycled across the products (glow, label stripe, pill dot)
const ACCENT_COLORS = ["#FF6A1A", "#F5F2EE", "#7FB069", "#FFD9A0", "#E23D6B", "#8E5CF7", "#17C3B2"];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia?.(REDUCED_MOTION_QUERY);
  mq?.addEventListener("change", cb);
  return () => mq?.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;

export function LampCarousel3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { addToCart, formatPrice, showToast } = useCart();

  // Only products with the "NEW" badge from the API
  const { data: apiProducts, isLoading } = useGetAllProductsQuery();
  const LAMPS_DATA = useMemo<LampConfig[]>(
    () =>
      (apiProducts ?? [])
        .filter((p) => p.badge?.trim().toUpperCase() === "NEW")
        .map((p, i) => ({
          color: ACCENT_COLORS[i % ACCENT_COLORS.length],
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          originalPrice: p.originalPrice,
          blurb: p.tagline,
          product: p,
        })),
    [apiProducts]
  );
  const lampCount = LAMPS_DATA.length;

  const [activeDetail, setActiveDetail] = useState<number | null>(null);
  const [activeLampLightOn, setActiveLampLightOn] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  // null = follow the system setting (no auto spin with reduced motion), else the user's choice
  const [orbitChoice, setOrbitChoice] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const isAutoOrbit = orbitChoice ?? !reducedMotion;
  const setIsAutoOrbit = setOrbitChoice;
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);
  const [frontIndex, setFrontIndex] = useState<number>(0);
  const [loadError, setLoadError] = useState<boolean>(false);

  // References to communicate with Three.js render loop without re-triggering effect
  const threeRef = useRef<{
    openDetail: (index: number) => void;
    closeDetail: () => void;
    toggleLampLight: (index: number) => void;
    step: (dir: 1 | -1) => void;
    goTo: (index: number) => void;
    openFront: () => void;
  } | null>(null);

  // Read by the render loop through refs, so toggling them never rebuilds the scene
  const autoOrbitRef = useRef(isAutoOrbit);
  const mutedRef = useRef(isMuted);
  const audioCtxRef = useRef<AudioContext | null>(null);
  useEffect(() => {
    autoOrbitRef.current = isAutoOrbit;
  }, [isAutoOrbit]);
  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  // Escape closes the inspection view
  useEffect(() => {
    if (activeDetail === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") threeRef.current?.closeDetail();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDetail]);

  // Play switch sound (one shared AudioContext instead of a new one per click)
  const playSound = useCallback((willBeOn: boolean) => {
    if (mutedRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current!;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = "sine";
      osc.frequency.setValueAtTime(willBeOn ? 880 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // ignore
    }
  }, []);

  useEffect(
    () => () => {
      audioCtxRef.current?.close().catch(() => {});
    },
    []
  );

  // Handle Add to Cart with Flight Particle Effect
  const handleAddToCart = useCallback((lampIndex: number) => {
    const lamp = LAMPS_DATA[lampIndex];
    if (!lamp) return;

    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 900);

    // Launch flying light particle towards cart button
    try {
      const particle = document.createElement("div");
      particle.className = "fixed z-50 pointer-events-none rounded-full shadow-2xl transition-all";
      const startX = window.innerWidth / 2;
      const startY = window.innerHeight / 2;
      const targetX = window.innerWidth - 60;
      const targetY = 32;

      particle.style.width = "40px";
      particle.style.height = "40px";
      particle.style.left = `${startX - 20}px`;
      particle.style.top = `${startY - 20}px`;
      particle.style.background = `radial-gradient(circle at 35% 30%, #ffffff, ${lamp.color} 60%, #1a0a00)`;
      particle.style.boxShadow = `0 0 28px ${lamp.color}`;
      particle.style.borderRadius = "50%";
      document.body.appendChild(particle);

      const startTime = performance.now();
      const duration = 650;
      const controlY = Math.min(startY, targetY) - 120;
      const controlX = (startX + targetX) / 2;

      const animateFlight = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const inv = 1 - progress;
        const curX = inv * inv * startX + 2 * inv * progress * controlX + progress * progress * targetX;
        const curY = inv * inv * startY + 2 * inv * progress * controlY + progress * progress * targetY;
        const scale = 1 - 0.6 * progress;

        particle.style.transform = `translate(${curX - startX}px, ${curY - startY}px) scale(${scale})`;

        if (progress < 1) {
          requestAnimationFrame(animateFlight);
        } else {
          particle.remove();
        }
      };

      requestAnimationFrame(animateFlight);
    } catch {
      // ignore
    }

    addToCart(lamp.product, 1);
    showToast(`${lamp.name} added to your Atelier Bag`);
  }, [addToCart, showToast, LAMPS_DATA]);

  // Main Three.js Scene Setup & Render Loop
  useEffect(() => {
    let isMounted = true;
    let animId: number;
    let cleanupEvents: () => void = () => {};
    if (LAMPS_DATA.length === 0) return;

    function initScene(THREE: any) {
      if (!isMounted || !canvasRef.current || !containerRef.current) return;

      const canvas = canvasRef.current;
      const container = containerRef.current;

      const isMobile = () => (container ? container.clientWidth < 640 : window.innerWidth < 640);

      // 1. RENDERER
      // Old / low-end phones may not support WebGL: hide the 3D section instead of crashing
      let renderer: any;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        setLoadError(true);
        return;
      }
      const maxDpr = () => (isMobile() ? 1.5 : 2);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));

      // 2. SCENE & CAMERA
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0, 12.5);

      // 3. LIGHTS
      const hemi = new THREE.HemisphereLight(0xffffff, 0x221a14, 0.85);
      const key = new THREE.DirectionalLight(0xffffff, 1.2);
      key.position.set(3, 4, 6);
      const rimL = new THREE.DirectionalLight(0xff8a3d, 0.95);
      rimL.position.set(-4, 2, -3);
      const spot = new THREE.PointLight(0xffd9a0, 0, 14, 1.6);
      scene.add(hemi, key, rimL, spot);
      const isLightTheme = () => !document.documentElement.classList.contains("theme-dark");

      // 4. PROCEDURAL ASSETS
      const gc = document.createElement("canvas");
      gc.width = gc.height = 128;
      const gx = gc.getContext("2d");
      if (gx) {
        const gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gg.addColorStop(0, "rgba(255,200,120,1)");
        gg.addColorStop(0.25, "rgba(255,160,70,0.5)");
        gg.addColorStop(0.5, "rgba(255,140,60,0.16)");
        gg.addColorStop(0.75, "rgba(255,120,40,0.04)");
        gg.addColorStop(1, "rgba(255,106,26,0)");
        gx.fillStyle = gg;
        gx.fillRect(0, 0, 128, 128);
      }
      const glowTex = new THREE.CanvasTexture(gc);

      function makeLabel(c: LampConfig) {
        const cv = document.createElement("canvas");
        cv.width = 512;
        cv.height = 128;
        const x = cv.getContext("2d");
        if (x) {
          const g = x.createLinearGradient(0, 0, 0, 128);
          g.addColorStop(0, "#1A1A1D");
          g.addColorStop(1, "#050506");
          x.fillStyle = g;
          x.fillRect(0, 0, 512, 128);
          x.textAlign = "center";
          for (let k = 0; k < 2; k++) {
            const o = k * 256;
            x.fillStyle = c.color;
            x.fillRect(o, 8, 256, 10);
            x.fillStyle = "#ffffff";
            const label = c.name.toUpperCase();
            let fs = 42;
            x.font = `900 ${fs}px Arial Black, Arial, sans-serif`;
            while (fs > 16 && x.measureText(label).width > 236) {
              fs -= 2;
              x.font = `900 ${fs}px Arial Black, Arial, sans-serif`;
            }
            x.fillText(label, o + 128, 64, 240);
            x.fillStyle = "#ffaa66";
            x.font = "700 16px Arial, sans-serif";
            x.fillText("VYQEN · 9W · E27", o + 128, 90);
            for (let b = 0; b < 28; b++) {
              x.fillStyle = "#dddddd";
              x.fillRect(o + 64 + b * 4.6, 102, b % 3 ? 1.5 : 2.5, 16);
            }
          }
        }
        const t = new THREE.CanvasTexture(cv);
        t.anisotropy = 4;
        return t;
      }

      // Smaller Cloudinary variant for textures
      const texUrl = (url: string) =>
        url.includes("res.cloudinary.com") && url.includes("/upload/")
          ? url.replace("/upload/", "/upload/w_800,q_auto/")
          : url;

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");

      // Max size of the product image panel
      const MAX_W = 2.5;
      const MAX_H = 2.6;
      const PANEL_BOTTOM = -1.15;

      function buildLamp(c: LampConfig, i: number) {
        const g = new THREE.Group();
        const u = g.userData;
        Object.assign(u, { i, on: true, lit: 1, rot: 0, tx: 0, tz: 0 });

        const metal = new THREE.MeshStandardMaterial({
          color: 0xc9c9cf,
          metalness: 0.85,
          roughness: 0.22,
        });

        // Pedestal with product name label
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.3, 48), [
          new THREE.MeshStandardMaterial({ map: makeLabel(c), metalness: 0.85, roughness: 0.22 }),
          metal,
          metal,
        ]);
        base.position.y = -1.35;

        // Image panel: dark frame + product photo on both faces
        const panel = new THREE.Group();
        const frameMat = new THREE.MeshStandardMaterial({
          color: 0x1a1a1d,
          metalness: 0.6,
          roughness: 0.35,
          emissive: c.color,
          emissiveIntensity: 0.15,
        });
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.06), frameMat);
        u.imgMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const front = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), u.imgMat);
        const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), u.imgMat);
        front.position.z = 0.032;
        back.position.z = -0.032;
        back.rotation.y = Math.PI;
        panel.add(frame, front, back);
        u.frameMat = frameMat;

        const sizePanel = (aspect: number) => {
          let w = MAX_W;
          let h = w / aspect;
          if (h > MAX_H) {
            h = MAX_H;
            w = h * aspect;
          }
          front.scale.set(w, h, 1);
          back.scale.set(w, h, 1);
          frame.scale.set(w + 0.1, h + 0.1, 1);
          panel.position.y = PANEL_BOTTOM + h / 2 + 0.05;
          u.glow.position.y = panel.position.y;
          u.glow.scale.set(w * 2, h * 2, 1);
        };

        const imageUrl = c.product.image;
        if (imageUrl) {
          loader.load(
            texUrl(imageUrl),
            (tex: any) => {
              if (!isMounted) return;
              tex.anisotropy = 4;
              u.imgMat.map = tex;
              u.imgMat.needsUpdate = true;
              const img = tex.image;
              if (img?.width && img?.height) sizePanel(img.width / img.height);
            },
            undefined,
            () => {
              // keep the plain frame if the image fails
            }
          );
        }

        const prox = new THREE.Mesh(
          new THREE.BoxGeometry(MAX_W + 0.2, MAX_H + 0.7, 0.6),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        prox.position.y = PANEL_BOTTOM + MAX_H / 2 - 0.2;
        prox.userData.lamp = g;
        u.prox = prox;

        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: c.color,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          })
        );
        glow.position.set(0, 0, -0.3);
        u.glow = glow;

        sizePanel(1);

        g.add(glow, base, panel, prox);
        g.position.set(0, -12, -3);
        scene.add(g);
        return g;
      }

      const lamps = LAMPS_DATA.map(buildLamp);
      const proxies = lamps.map((l) => l.userData.prox);
      const handles = proxies;

      // 5. ANIMATION & STATE
      let auto = 0;
      let pendingRot = 0;
      let lastT = 0;
      let targetP = 0;
      let pC = 0;
      let detailIndex: number | null = null;
      let burst = 0;
      let dragRot = 0;
      let dragVel = 0;
      let dragging = false;
      let prevX = 0;
      let hoverIndex = -1;
      let holdUntil = 0; // auto orbit waits until this time after an interaction
      let snapIndex = 0;
      let lastFront = -1;
      let introT0 = -1;
      const n = LAMPS_DATA.length;
      const stepAngle = (2 * Math.PI) / n;

      const ss = (a: number, b: number, x: number) => {
        x = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };
      const mix = (a: number, b: number, k: number) => a + (b - a) * k;
      const eo = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

      const angleOf = (i: number, p: number) => i * stepAngle + Math.PI / 2 - p * Math.PI * 1.4 - auto;

      // The lamp nearest the viewer
      function currentFront() {
        let best = 0;
        let bestSin = -Infinity;
        for (let i = 0; i < n; i++) {
          const s = Math.sin(angleOf(i, pC));
          if (s > bestSin) {
            bestSin = s;
            best = i;
          }
        }
        return best;
      }

      // Rotate the shortest way so lamp i ends up in front
      function snapTo(i: number) {
        const idx = ((i % n) + n) % n;
        const want = idx * stepAngle - pC * Math.PI * 1.4;
        let d = want - (auto + pendingRot);
        d = ((((d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
        pendingRot += d;
        snapIndex = idx;
        holdUntil = clock.getElapsedTime() + 6;
      }

      function carouselPose(i: number, p: number) {
        const mob = isMobile();
        const a = angleOf(i, p);
        const rx = mob ? 2.5 : 5.0;
        const rz = 3.2;
        return {
          x: Math.cos(a) * rx,
          y: 0.25,
          z: Math.sin(a) * rz - rz,
          s: 0.8 + (0.2 * (Math.sin(a) + 1)) / 2,
        };
      }

      const ray = new THREE.Raycaster();
      const mouse = new THREE.Vector2();
      const _v = new THREE.Vector3();

      function pick(e: PointerEvent | MouseEvent, list: any[]) {
        const r = canvas.getBoundingClientRect();
        mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(mouse, camera);
        return ray.intersectObjects(list, false);
      }

      function toggleLight(index: number) {
        const u = lamps[index].userData;
        u.on = !u.on;
        setActiveLampLightOn(u.on);
        playSound(u.on);
      }

      function openDetailView(index: number) {
        detailIndex = index;
        burst = Math.PI * 2;
        dragRot = 0;
        dragVel = 0;
        hoverIndex = -1;
        setActiveDetail(index);
        setActiveLampLightOn(lamps[index].userData.on);
      }

      function closeDetailView() {
        detailIndex = null;
        setActiveDetail(null);
      }

      // Expose to ref for UI buttons
      threeRef.current = {
        openDetail: (index: number) => openDetailView(index),
        closeDetail: () => closeDetailView(),
        toggleLampLight: (index: number) => toggleLight(index),
        // Left arrow brings the lamp on the left to the front
        step: (dir: 1 | -1) => {
          const base = Math.abs(pendingRot) > 0.01 ? snapIndex : currentFront();
          snapTo(base + dir);
        },
        goTo: (index: number) => snapTo(index),
        openFront: () => openDetailView(Math.abs(pendingRot) > 0.01 ? snapIndex : currentFront()),
      };

      // Pointer events for Canvas Dragging & Raycasting
      let downX = 0;
      let downY = 0;
      let downHandle = false;

      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
        downHandle = false;

        if (detailIndex !== null) {
          if (pick(e, [handles[detailIndex]]).length) {
            downHandle = true;
            return;
          }
          dragging = true;
          prevX = e.clientX;
          dragVel = 0;
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        } else {
          dragging = true;
          prevX = e.clientX;
          dragVel = 0;
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (dragging) {
          const delta = e.clientX - prevX;
          prevX = e.clientX;

          if (detailIndex !== null) {
            dragVel = delta * 0.012;
            dragRot += dragVel;
          } else {
            // Drag to spin the carousel
            auto += delta * 0.005;
          }
          return;
        }

        if (detailIndex !== null) {
          canvas.style.cursor = pick(e, [handles[detailIndex]]).length ? "pointer" : "grab";
          return;
        }

        const visibleProxies = proxies.filter((p) => p.parent.scale.x > 0.3);
        const hits = pick(e, visibleProxies);
        hoverIndex = hits.length ? hits[0].object.userData.lamp.userData.i : -1;
        canvas.style.cursor = hoverIndex >= 0 ? "pointer" : "default";
      };

      const onPointerUp = (e: PointerEvent) => {
        const movedDist = Math.hypot(e.clientX - downX, e.clientY - downY);
        const wasDragging = dragging;
        dragging = false;

        if (movedDist >= 8) {
          // Settle the carousel on the nearest lamp after a drag
          if (wasDragging && detailIndex === null) snapTo(currentFront());
          return;
        }

        if (detailIndex !== null) {
          if (downHandle) {
            toggleLight(detailIndex);
          } else {
            const hits = pick(e, [proxies[detailIndex]]);
            if (hits.length) {
              toggleLight(detailIndex);
            } else {
              closeDetailView();
            }
          }
          return;
        }

        const visibleProxies = proxies.filter((p) => p.parent.scale.x > 0.3);
        const hits = pick(e, visibleProxies);
        if (hits.length) {
          const targetIndex = hits[0].object.userData.lamp.userData.i;
          openDetailView(targetIndex);
        }
      };

      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      // Fired when the browser takes over the touch for vertical page scroll
      const onPointerCancel = () => {
        dragging = false;
        downHandle = false;
      };
      canvas.addEventListener("pointercancel", onPointerCancel);
      const onPointerLeave = () => {
        hoverIndex = -1;
      };
      canvas.addEventListener("pointerleave", onPointerLeave);

      // Scroll listener for subtle parallax advance
      const onScroll = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        targetP = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      };
      window.addEventListener("scroll", onScroll, { passive: true });

      // 6. RENDER LOOP
      const clock = new THREE.Clock();
      let running = false;

      function frame() {
        if (!isMounted || !running) return;
        animId = requestAnimationFrame(frame);

        const t = clock.getElapsedTime();
        const dt = Math.min(t - lastT, 0.1);
        lastT = t;

        // Auto orbit in carousel mode; holds while hovering, dragging or right after a click
        if (
          detailIndex === null &&
          autoOrbitRef.current &&
          !dragging &&
          hoverIndex < 0 &&
          t > holdUntil &&
          Math.abs(pendingRot) < 0.0005
        ) {
          auto += dt * 0.14;
        }

        // Smoothly apply arrow-button rotation
        if (Math.abs(pendingRot) > 0.0005) {
          const step = pendingRot * Math.min(1, dt * 6);
          auto += step;
          pendingRot -= step;
        } else {
          pendingRot = 0;
        }

        pC += (targetP - pC) * 0.08;
        const s2 = ss(0.62, 0.8, pC);

        if (!dragging) {
          dragRot += dragVel;
          dragVel *= 0.94;
        }
        burst += (0 - burst) * 0.05;

        if (detailIndex === null) {
          const f = currentFront();
          if (f !== lastFront) {
            lastFront = f;
            setFrontIndex(f);
          }
        }

        const mob = isMobile();

        const lightTheme = isLightTheme();
        lamps.forEach((L, i) => {
          const u = L.userData;
          const cp = carouselPose(i, pC);
          let tx = cp.x;
          let ty = cp.y;
          let tz = cp.z;
          let ts = cp.s;
          let tr = u.rot;
          let tzr = 0;
          let txr = 0;

          if (detailIndex !== null) {
            if (i === detailIndex) {
              // On phones the info sheet covers the bottom half, so lift the lamp up
              tx = mob ? 0 : 1.8;
              ty = mob ? 2.3 : 0.1;
              tz = 0;
              ts = mob ? 1.0 : 1.4;
              tr = dragRot + burst;
            } else {
              ts = 0; // Fade out other lamps
            }
          } else {
            tr = Math.sin(t * 0.6 + i) * 0.25;
            if (i === Math.min(4, lamps.length - 1)) {
              tx = mix(tx, mob ? 0 : 2.4, s2);
              ty = mix(ty, mob ? 0.6 : 0, s2);
              tz = mix(tz, 1.5, s2);
              ts = mix(ts, 1.35, s2);
              tr = mix(tr, Math.sin(t * 0.8) * 0.9 + 0.4, s2);
              tzr = 0.18 * s2;
              txr = 0.12 * s2;
            } else {
              ts = mix(ts, 0.5, s2);
            }

            if (hoverIndex === i) ts *= 1.08;

            const e = eo((t - introT0 - 0.3 - i * 0.12) / 1.4);
            ty -= (1 - e) * 10;
            tr += (1 - e) * 6;
          }

          const k = detailIndex !== null ? 0.09 : 0.12;
          L.position.x += (tx - L.position.x) * k;
          L.position.y += (ty - L.position.y) * k;
          L.position.z += (tz - L.position.z) * k;
          L.scale.setScalar(Math.max(L.scale.x + (ts - L.scale.x) * k, 0.0001));

          u.rot += (tr - u.rot) * (detailIndex === i ? 0.15 : k);
          u.tx += (txr - u.tx) * 0.1;
          u.tz += (tzr - u.tz) * 0.1;
          L.rotation.set(u.tx, u.rot, u.tz);

          // Light state interpolation (dims the photo when "off")
          u.lit += ((u.on ? 1 : 0) - u.lit) * 0.1;
          const b = 0.3 + u.lit * 0.7;
          u.imgMat.color.setRGB(b, b, b);
          u.frameMat.emissiveIntensity = 0.05 + u.lit * 0.25;
          // Additive glow vanishes on a light stage, so blend normally there
          const glowBlend = lightTheme ? THREE.NormalBlending : THREE.AdditiveBlending;
          if (u.glow.material.blending !== glowBlend) {
            u.glow.material.blending = glowBlend;
            u.glow.material.needsUpdate = true;
          }
          u.glow.material.opacity = u.lit * (lightTheme ? 0.35 : 0.55);
        });

        if (detailIndex !== null) {
          const L = lamps[detailIndex];
          L.localToWorld(_v.set(0, 0.55, 0.6));
          spot.position.copy(_v);
          spot.intensity = L.userData.lit * 4.5;
        } else {
          spot.intensity = 0;
        }

        renderer.render(scene, camera);
      }

      // 7. RESIZE HANDLER
      function resize() {
        if (!container || !canvas || !isMounted) return;
        const w = container.clientWidth || 400;
        const h = container.clientHeight || 600;
        const a = w / h;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr()));
        renderer.setSize(w, h, false);

        camera.aspect = a;
        camera.position.z = a < 1 ? 12.5 + (1 - a) * 9 : 12.5;
        camera.updateProjectionMatrix();
      }

      resize();
      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => resize());
        resizeObserver.observe(container);
      }

      // Only render while the stage is on screen and the tab is visible
      let inView = true;
      function updateRunning() {
        const shouldRun = isMounted && inView && !document.hidden;
        if (shouldRun && !running) {
          running = true;
          lastT = clock.getElapsedTime();
          if (introT0 < 0) introT0 = lastT;
          animId = requestAnimationFrame(frame);
        } else if (!shouldRun && running) {
          running = false;
          cancelAnimationFrame(animId);
        }
      }
      let io: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            updateRunning();
          },
          { rootMargin: "150px" }
        );
        io.observe(container);
      }
      document.addEventListener("visibilitychange", updateRunning);

      updateRunning();
      setIsLoaded(true);

      cleanupEvents = () => {
        running = false;
        cancelAnimationFrame(animId);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", updateRunning);
        if (resizeObserver) resizeObserver.disconnect();
        if (io) io.disconnect();
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerCancel);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        // Free GPU memory: geometries, materials and textures
        scene.traverse((obj: any) => {
          obj.geometry?.dispose?.();
          const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
          mats.forEach((m: any) => {
            m.map?.dispose?.();
            m.dispose?.();
          });
        });
        glowTex.dispose();
        renderer.dispose();
        threeRef.current = null;
      };
    }

    // Load Three.js if needed
    if (window.THREE) {
      initScene(window.THREE);
    } else {
      const existingScript = document.querySelector('script[src*="three.min.js"]');
      if (existingScript) {
        existingScript.addEventListener("load", () => {
          if (window.THREE) initScene(window.THREE);
        });
      } else {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
        script.async = true;
        script.onload = () => {
          if (window.THREE) initScene(window.THREE);
        };
        script.onerror = () => {
          if (isMounted) setLoadError(true);
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      isMounted = false;
      cleanupEvents();
    };
  }, [playSound, LAMPS_DATA]);

  const activeLamp = activeDetail !== null ? LAMPS_DATA[activeDetail] : null;
  const frontLamp = LAMPS_DATA[Math.min(frontIndex, Math.max(lampCount - 1, 0))];

  // Hide the section when there are no NEW products
  // No lamps, or the 3D view cannot run on this device: the home page grid already shows the lamps
  if ((!isLoading && lampCount === 0) || loadError) return null;

  // Keyboard: ← → to browse, Enter to inspect the front lamp
  const onStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (activeDetail !== null || e.target !== e.currentTarget) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      threeRef.current?.step(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      threeRef.current?.step(-1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      threeRef.current?.openFront();
    }
  };

  const pillBtn =
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-950/80 border border-orange-500/30 text-[11px] text-stone-300 hover:text-orange-300 hover:border-orange-400/60 transition-colors cursor-pointer backdrop-blur-md shadow-lg";
  const arrowBtn =
    "w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-stone-950/85 backdrop-blur-md border border-orange-500/30 hover:bg-stone-800 hover:border-orange-400/60 text-orange-400 hover:text-orange-300 transition-colors cursor-pointer shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400";

  return (
    <div className="space-y-6">
      {/* 1. Header with Luxury Serif Typography */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-stone-100 tracking-tight">
            New Ways{" "}
            <span className="italic font-normal bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
              to Glow.
            </span>
          </h2>
          <p className="text-stone-300 text-xs sm:text-sm font-light max-w-2xl mt-2 leading-relaxed">
            Browse our newest pieces. Tap any lamp to inspect it in 360° and add it straight to your bag.
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs uppercase tracking-widest text-orange-400 hover:text-orange-300 font-medium inline-flex items-center gap-2 self-start md:self-end group py-2"
        >
          <span>View Full Catalog</span>
          <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 2. Interactive 3D Stage */}
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onStageKeyDown}
        role="region"
        aria-roledescription="carousel"
        aria-label="New lamps. Use left and right arrow keys to browse, Enter to inspect."
        className="stage-carousel relative w-full h-[540px] sm:h-[580px] md:h-[620px] rounded-3xl overflow-hidden border border-orange-500/30 shadow-2xl select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70"
      >
        {/* Dynamic Warm Ambient Vignette */}
        <div className="absolute inset-0 stage-vignette pointer-events-none" />

        {/* 3D WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block touch-pan-y z-10"
          aria-hidden="true"
        />

        {/* Loading Spinner / error */}
        {!isLoaded && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center stage-loading space-y-3 pointer-events-none">
            {loadError ? (
              <span className="text-xs text-stone-400 text-center px-6">
                The 3D view could not load.{" "}
                <Link href="/products" className="text-orange-400 underline pointer-events-auto">
                  Browse the new lamps here
                </Link>
                .
              </span>
            ) : (
              <>
                <div className="w-10 h-10 rounded-full border-2 border-orange-500/30 border-t-orange-500 animate-spin" />
                <span className="text-xs text-orange-400 font-mono tracking-wider">Loading new lamps…</span>
              </>
            )}
          </div>
        )}

        {/* Top Floating Controls */}
        <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className={pillBtn}
            aria-pressed={!isMuted}
            title={isMuted ? "Turn switch sound on" : "Turn switch sound off"}
          >
            <span aria-hidden="true">{isMuted ? "🔇" : "🔊"}</span>
            <span className="hidden sm:inline">{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>

          {activeDetail === null && (
            <button
              type="button"
              onClick={() => setIsAutoOrbit(!isAutoOrbit)}
              className={pillBtn}
              aria-pressed={isAutoOrbit}
              title={isAutoOrbit ? "Stop auto rotation" : "Start auto rotation"}
            >
              <span aria-hidden="true">{isAutoOrbit ? "⏸" : "▶"}</span>
              <span className="hidden sm:inline">{isAutoOrbit ? "Pause" : "Auto Rotate"}</span>
            </button>
          )}
        </div>

        {/* DETAIL PANEL: bottom sheet on phones, side panel from sm up */}
        {activeDetail !== null && activeLamp && (
          <div
            role="dialog"
            aria-label={`${activeLamp.name} details`}
            className="absolute inset-x-0 bottom-0 max-h-[58%] overflow-y-auto rounded-t-3xl sm:rounded-none sm:inset-x-auto sm:inset-y-0 sm:left-0 sm:max-h-none sm:w-[380px] z-30 p-5 sm:p-8 flex flex-col justify-between gap-4 stage-panel backdrop-blur-sm pointer-events-auto animate-fade-in"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-orange-400 bg-orange-950/80 px-3 py-1 rounded-full border border-orange-500/40 truncate">
                {String(activeDetail + 1).padStart(2, "0")} / {String(lampCount).padStart(2, "0")} • {activeLamp.category}
              </span>

              <button
                type="button"
                onClick={() => threeRef.current?.closeDetail()}
                className="p-2 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-stone-100 border border-stone-700/60 transition-colors cursor-pointer shrink-0"
                title="Back to all lamps (Esc)"
                aria-label="Back to all lamps"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4 sm:my-auto sm:py-6">
              <div>
                <h3 className="font-serif text-2xl sm:text-4xl text-stone-100 font-light leading-tight">
                  {activeLamp.name}
                </h3>
                <div className="flex items-baseline gap-3 mt-2">
                  <span className="font-serif text-2xl font-semibold text-amber-300">
                    {formatPrice(activeLamp.price)}
                  </span>
                  {activeLamp.originalPrice ? (
                    <span className="text-xs text-stone-500 line-through">
                      {formatPrice(activeLamp.originalPrice)}
                    </span>
                  ) : null}
                </div>
              </div>

              {activeLamp.blurb && (
                <p className="text-xs text-stone-300 leading-relaxed font-light line-clamp-3 sm:line-clamp-none">
                  {activeLamp.blurb}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => threeRef.current?.toggleLampLight(activeDetail)}
                  aria-pressed={activeLampLightOn}
                  className={`flex-1 py-2.5 px-4 rounded-xl border text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeLampLightOn
                      ? "bg-orange-500/15 border-orange-500/50 text-orange-200"
                      : "bg-stone-900/90 border-stone-700/60 text-stone-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full ${activeLampLightOn ? "bg-orange-400 shadow-[0_0_8px_#fb923c]" : "bg-stone-600"}`}
                  />
                  <span>{activeLampLightOn ? "Light On · Turn Off" : "Light Off · Turn On"}</span>
                </button>
                <Link
                  href={`/products/${activeLamp.id}`}
                  className="py-2.5 px-4 rounded-xl border border-stone-700/60 bg-stone-900/90 text-xs text-stone-200 hover:text-orange-300 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Details</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="space-y-2 pt-3 sm:pt-4 border-t border-stone-800/80">
              <button
                type="button"
                onClick={() => handleAddToCart(activeDetail)}
                className={`w-full py-3.5 px-6 rounded-2xl font-medium text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
                  addedAnimation
                    ? "bg-emerald-600 text-white shadow-emerald-600/40"
                    : "bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-600/35"
                }`}
              >
                {addedAnimation ? (
                  <>
                    <CheckIcon className="w-4 h-4" />
                    <span>Added To Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBagIcon className="w-4 h-4" />
                    <span>Add To Bag · {formatPrice(activeLamp.price)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => threeRef.current?.closeDetail()}
                className="hidden sm:block w-full py-2 text-center text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
              >
                ‹ Back to all lamps
              </button>
            </div>
          </div>
        )}

        {/* Hint while inspecting (desktop) */}
        {activeDetail !== null && (
          <div className="hidden sm:block absolute bottom-5 right-6 z-20 text-[10px] uppercase tracking-widest text-stone-400/80 pointer-events-none">
            Drag to rotate • Tap the lamp to switch its light • Esc to go back
          </div>
        )}

        {/* BOTTOM HUD: front lamp caption, arrows and dots */}
        {activeDetail === null && frontLamp && (
          <div className="absolute bottom-4 inset-x-3 z-20 flex flex-col items-center gap-2.5 pointer-events-none">
            <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto max-w-full">
              <button
                type="button"
                onClick={() => threeRef.current?.step(1)}
                className={arrowBtn}
                title="Previous lamp"
                aria-label="Previous lamp"
              >
                <ArrowRightIcon className="w-4 h-4 rotate-180" />
              </button>

              <button
                type="button"
                onClick={() => threeRef.current?.openFront()}
                className="group min-w-0 w-[220px] sm:w-[280px] px-4 py-2 rounded-2xl bg-stone-950/80 backdrop-blur-md border border-orange-500/30 hover:border-orange-400/70 text-center transition-colors cursor-pointer shadow-2xl"
                aria-live="polite"
                aria-label={`Inspect ${frontLamp.name}, ${formatPrice(frontLamp.price)}`}
              >
                <span className="block text-sm text-stone-100 font-medium truncate">{frontLamp.name}</span>
                <span className="flex items-center justify-center gap-2 text-[11px]">
                  <span className="text-amber-300 font-semibold">{formatPrice(frontLamp.price)}</span>
                  {frontLamp.originalPrice ? (
                    <span className="text-stone-500 line-through">{formatPrice(frontLamp.originalPrice)}</span>
                  ) : null}
                  <span className="text-orange-400 group-hover:text-orange-300 uppercase tracking-widest text-[9px]">
                    · Inspect
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => threeRef.current?.step(-1)}
                className={arrowBtn}
                title="Next lamp"
                aria-label="Next lamp"
              >
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>

            {lampCount > 1 && lampCount <= 12 && (
              <div className="flex items-center pointer-events-auto" role="tablist" aria-label="Choose a lamp">
                {LAMPS_DATA.map((l, i) => (
                  <button
                    key={l.id}
                    type="button"
                    role="tab"
                    aria-selected={i === frontIndex}
                    aria-label={`Show ${l.name}`}
                    title={l.name}
                    onClick={() => threeRef.current?.goTo(i)}
                    className="p-1.5 cursor-pointer"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        i === frontIndex ? "w-6 bg-orange-400" : "w-1.5 bg-stone-500/70 hover:bg-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="hidden sm:block text-[10px] uppercase tracking-widest text-stone-400/80">
              Drag or use ← → to browse • Tap a lamp to inspect
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
