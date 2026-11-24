import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { 
  Maximize2, Minimize2, RotateCcw, Play, Pause, Eye, 
  Layers, Tag, Compass, Sparkles, Navigation, Info, HelpCircle,
  Download, Share2, Loader2, Check
} from 'lucide-react';
import { FloorPlan3DModelData, FloorPlanRoom, FloorPlanFurniture } from '../types';

interface FloorPlan3DViewerProps {
  modelData: FloorPlan3DModelData;
  isLight?: boolean;
  language?: string;
  className?: string;
}

export function FloorPlan3DViewer({
  modelData,
  isLight = false,
  language = 'en',
  className = ''
}: FloorPlan3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const labelsGroupRef = useRef<THREE.Group | null>(null);
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});

  // UI state
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [viewPreset, setViewPreset] = useState<'perspective' | 'topDown' | 'firstPerson'>('perspective');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControlsGuide, setShowControlsGuide] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isHe = language === 'he';

  // Helper: create procedural canvas textures for realistic flooring
  const createFloorTexture = useCallback((type: string = 'hardwood'): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    if (type === 'tile') {
      // Light ceramic tile with clean grout lines
      ctx.fillStyle = '#e8ecef';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#c5ccd0';
      ctx.lineWidth = 4;
      const tileSize = 64;
      for (let x = 0; x <= 512; x += tileSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      for (let y = 0; y <= 512; y += tileSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
    } else if (type === 'marble') {
      // Luxurious Italian marble texture with organic subtle veining
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(180, 190, 200, 0.35)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, 0);
        ctx.bezierCurveTo(
          Math.random() * 512, 170,
          Math.random() * 512, 340,
          Math.random() * 512, 512
        );
        ctx.stroke();
      }
    } else if (type === 'carpet') {
      // Warm textured textile carpet
      ctx.fillStyle = '#dcd7cd';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3500; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (type === 'concrete') {
      // Modern architectural polished concrete
      ctx.fillStyle = '#b8bec2';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
      }
    } else {
      // Default: Natural Warm Oak Hardwood Planks
      ctx.fillStyle = '#deb887';
      ctx.fillRect(0, 0, 512, 512);
      const plankHeight = 32;
      for (let y = 0; y < 512; y += plankHeight) {
        ctx.fillStyle = (y / plankHeight) % 2 === 0 ? '#d4ad7b' : '#c9a170';
        ctx.fillRect(0, y, 512, plankHeight - 2);
        ctx.fillStyle = 'rgba(70, 45, 20, 0.2)';
        ctx.fillRect(0, y + plankHeight - 2, 512, 2);
        // Random vertical plank seams
        const offset = ((y / plankHeight) * 137) % 200;
        for (let x = offset; x < 512; x += 160) {
          ctx.fillRect(x, y, 2, plankHeight - 2);
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  // Helper: create floating text label sprite
  const createRoomLabelSprite = (text: string, area: number): THREE.Sprite => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Rounded pill badge background
      ctx.fillStyle = 'rgba(15, 23, 17, 0.85)';
      const r = 24;
      ctx.beginPath();
      ctx.roundRect(16, 16, 480, 128, [r]);
      ctx.fill();

      // Border glow
      ctx.strokeStyle = '#2ecc71';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Room name
      ctx.font = 'bold 38px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(text, 256, 70);

      // Area tag
      ctx.font = '600 24px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
      ctx.fillStyle = '#2ecc71';
      ctx.fillText(`${area > 0 ? area.toFixed(1) : ''} m²`, 256, 112);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(3.2, 1.0, 1.0);
    return sprite;
  };

  // Helper: create procedural 3D furniture piece
  const createFurnitureMesh = (furniture: FloorPlanFurniture): THREE.Group => {
    const group = new THREE.Group();
    const type = furniture.type.toLowerCase();

    // Wood, fabric, metal materials
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6e4a2d, roughness: 0.7 });
    const fabricMat = new THREE.MeshStandardMaterial({ color: 0x3d4e5a, roughness: 0.9 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.3 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.4, metalness: 0.6 });
    const plantGreen = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.8 });
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });

    if (type.includes('sofa') || type.includes('couch')) {
      // 3-piece sectional sofa
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.9), fabricMat);
      base.position.y = 0.2;
      base.castShadow = true;
      group.add(base);

      const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.25), fabricMat);
      back.position.set(0, 0.55, -0.32);
      back.castShadow = true;
      group.add(back);

      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, 0.9), fabricMat);
      leftArm.position.set(-1.0, 0.45, 0);
      group.add(leftArm);

      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.45, 0.9), fabricMat);
      rightArm.position.set(1.0, 0.45, 0);
      group.add(rightArm);
    } else if (type.includes('bed')) {
      // Queen size bed with mattress & pillows
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 2.1), woodMat);
      frame.position.y = 0.175;
      frame.castShadow = true;
      group.add(frame);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 0.15), woodMat);
      headboard.position.set(0, 0.5, -1.0);
      headboard.castShadow = true;
      group.add(headboard);

      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.3, 1.9), whiteMat);
      mattress.position.set(0, 0.45, 0.05);
      mattress.castShadow = true;
      group.add(mattress);

      // Pillows
      const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe0e6ed, roughness: 0.8 });
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), pillowMat);
      p1.position.set(-0.45, 0.65, -0.65);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.4), pillowMat);
      p2.position.set(0.45, 0.65, -0.65);
      group.add(p1, p2);
    } else if (type.includes('table') && !type.includes('coffee')) {
      // Dining table + 4 chairs
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.9), woodMat);
      top.position.y = 0.75;
      top.castShadow = true;
      group.add(top);

      // Table legs
      [-0.7, 0.7].forEach(lx => {
        [-0.35, 0.35].forEach(lz => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), metalMat);
          leg.position.set(lx, 0.375, lz);
          leg.castShadow = true;
          group.add(leg);
        });
      });

      // Chairs around table
      [
        { cx: 0, cz: 0.6, rot: 0 },
        { cx: 0, cz: -0.6, rot: Math.PI },
        { cx: -0.9, cz: 0, rot: Math.PI / 2 },
        { cx: 0.9, cz: 0, rot: -Math.PI / 2 }
      ].forEach(ch => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.4), woodMat);
        seat.position.set(ch.cx, 0.45, ch.cz);
        seat.rotation.y = ch.rot;
        const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.04), woodMat);
        chairBack.position.set(ch.cx, 0.65, ch.cz - 0.18);
        chairBack.rotation.y = ch.rot;
        group.add(seat, chairBack);
      });
    } else if (type.includes('coffee')) {
      // Sleek modern coffee table
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6), woodMat);
      top.position.y = 0.38;
      top.castShadow = true;
      group.add(top);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.4), metalMat);
      leg.position.y = 0.175;
      group.add(leg);
    } else if (type.includes('kitchen') || type.includes('counter')) {
      // Kitchen island / counter with sink
      const island = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.8), whiteMat);
      island.position.y = 0.44;
      island.castShadow = true;
      group.add(island);

      const sink = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.4), metalMat);
      sink.position.set(-0.5, 0.89, 0);
      group.add(sink);

      const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8), metalMat);
      faucet.position.set(-0.5, 1.0, -0.15);
      group.add(faucet);
    } else if (type.includes('tv') || type.includes('media')) {
      // TV unit with flat screen
      const consoleTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.4), woodMat);
      consoleTable.position.y = 0.225;
      consoleTable.castShadow = true;
      group.add(consoleTable);

      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.04), metalMat);
      screen.position.set(0, 0.85, 0);
      screen.castShadow = true;
      group.add(screen);
    } else if (type.includes('toilet')) {
      // Bathroom toilet fixture
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.6), ceramicMat);
      base.position.y = 0.2;
      group.add(base);
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.25), ceramicMat);
      tank.position.set(0, 0.55, -0.2);
      group.add(tank);
    } else if (type.includes('vanity') || type.includes('sink')) {
      // Bathroom vanity & mirror
      const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.5), whiteMat);
      vanity.position.y = 0.4;
      group.add(vanity);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.02), new THREE.MeshStandardMaterial({ color: 0xddeeff, roughness: 0.1, metalness: 0.8 }));
      mirror.position.set(0, 1.3, -0.23);
      group.add(mirror);
    } else if (type.includes('wardrobe') || type.includes('closet')) {
      // Tall closet wardrobe
      const closet = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.6), woodMat);
      closet.position.y = 1.1;
      closet.castShadow = true;
      group.add(closet);
    } else if (type.includes('plant')) {
      // House plant in ceramic pot
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.35, 12), whiteMat);
      pot.position.y = 0.175;
      group.add(pot);
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35), plantGreen);
      foliage.position.y = 0.5;
      group.add(foliage);
    } else {
      // Fallback furniture: subtle accent table
      const generic = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), woodMat);
      generic.position.y = 0.3;
      generic.castShadow = true;
      group.add(generic);
    }

    return group;
  };

  // Keyboard navigation listener (W/A/S/D / Arrows / Q/E / Space / R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not capture if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      keysPressedRef.current[e.code] = true;

      if (e.code === 'KeyR') {
        resetCamera();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsAutoRotating(prev => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Set Camera Preset Views
  const applyViewPreset = useCallback((preset: 'perspective' | 'topDown' | 'firstPerson') => {
    setViewPreset(preset);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    if (preset === 'topDown') {
      camera.position.set(0, 18, 0.01);
      controls.target.set(0, 0, 0);
      controls.maxPolarAngle = Math.PI / 2.05;
      controls.minPolarAngle = 0;
    } else if (preset === 'firstPerson') {
      // Eye level inside main room
      camera.position.set(0, 1.7, 2.5);
      controls.target.set(0, 1.5, -2);
      controls.maxPolarAngle = Math.PI / 1.8;
      controls.minPolarAngle = Math.PI / 4;
    } else {
      // Isometric 3D Orbit Perspective
      camera.position.set(11, 12, 13);
      controls.target.set(0, 1.0, 0);
      controls.maxPolarAngle = Math.PI / 2.1;
      controls.minPolarAngle = 0.1;
    }
    controls.update();
  }, []);

  const resetCamera = useCallback(() => {
    applyViewPreset('perspective');
  }, [applyViewPreset]);

  // Capture current 3D frame as high-resolution JPG with PropertyGenius watermark & metadata
  const captureFrameBlob = useCallback(async (): Promise<Blob | null> => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const canvas = canvasRef.current;
    if (!renderer || !scene || !camera || !canvas) return null;

    // Force pristine synchronous render of current 3D camera view
    renderer.render(scene, camera);

    // Create high-resolution export canvas (preserving full 3D viewport fidelity)
    const exportCanvas = document.createElement('canvas');
    const width = Math.max(canvas.width || 1280, 1280);
    const height = Math.max(canvas.height || 720, 720);
    exportCanvas.width = width;
    exportCanvas.height = height;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return null;

    // 1. Draw 3D scene from WebGL canvas
    ctx.drawImage(canvas, 0, 0, width, height);

    // 2. Add modern architectural watermark bar at bottom
    const watermarkHeight = Math.max(42, Math.round(height * 0.065));
    ctx.fillStyle = 'rgba(10, 16, 12, 0.90)';
    ctx.fillRect(0, height - watermarkHeight, width, watermarkHeight);

    // Emerald top accent border
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, height - watermarkHeight);
    ctx.lineTo(width, height - watermarkHeight);
    ctx.stroke();

    // Brand and metadata text
    const fontSize = Math.max(13, Math.round(watermarkHeight * 0.36));
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = '#2ecc71';
    const brandText = 'PropertyGenius';
    ctx.fillText(brandText, 24, height - (watermarkHeight / 2) + (fontSize / 3));

    const brandWidth = ctx.measureText(brandText).width;
    ctx.font = `normal ${Math.round(fontSize * 0.92)}px sans-serif`;
    ctx.fillStyle = '#f1f5f9';
    const metaNote = '  •  Generated by PropertyGenius (www.propertygenius.app) using the floor plan 3D feature';
    ctx.fillText(metaNote, 24 + brandWidth, height - (watermarkHeight / 2) + (fontSize / 3));

    return new Promise<Blob | null>((resolve) => {
      exportCanvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/jpeg', 0.95);
    });
  }, []);

  // Download default / current frame of generated 3D model as JPG
  const handleDownload = async () => {
    try {
      setIsCapturing(true);
      const blob = await captureFrameBlob();
      if (!blob) throw new Error('Failed to capture 3D frame');

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `propertygenius-floorplan-3d-${dateStr}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setToastMessage(isHe ? 'תמונת ה-3D הורדה בהצלחה (JPG)' : '3D model frame downloaded (JPG)');
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error('Download error:', err);
      setToastMessage(isHe ? 'הורדת התמונה נכשלה' : 'Failed to download image');
      setTimeout(() => setToastMessage(null), 3500);
    } finally {
      setIsCapturing(false);
    }
  };

  // Share default / current frame via native system share widget (AirDrop, WhatsApp, Mail, etc.)
  const handleShare = async () => {
    try {
      setIsCapturing(true);
      const blob = await captureFrameBlob();
      if (!blob) throw new Error('Failed to capture 3D frame');

      const shareText = isHe
        ? 'Generated by PropertyGenius (www.propertygenius.app) using the floor plan 3D feature'
        : 'Generated by PropertyGenius (www.propertygenius.app) using the floor plan 3D feature';

      const shareTitle = isHe ? 'מודל תוכנית קומה 3D - PropertyGenius' : 'PropertyGenius 3D Floor Plan Model';
      const file = new File([blob], 'propertygenius-floorplan-3d.jpg', { type: 'image/jpeg' });

      // Try native system sharing with file attachment
      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          files: [file]
        });
        setToastMessage(isHe ? 'שותף בהצלחה!' : 'Shared successfully!');
        setTimeout(() => setToastMessage(null), 3500);
      } else if (typeof navigator !== 'undefined' && navigator.share) {
        // Fallback for native sharing without direct file attachment support
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'propertygenius-floorplan-3d.jpg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: 'https://www.propertygenius.app'
        }).catch(() => {});
        setToastMessage(isHe ? 'שותף בהצלחה!' : 'Shared successfully!');
        setTimeout(() => setToastMessage(null), 3500);
      } else {
        // Fallback for browsers without Web Share: save JPG and copy metadata text to clipboard
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'propertygenius-floorplan-3d.jpg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        try {
          await navigator.clipboard.writeText(shareText);
        } catch {}

        setToastMessage(
          isHe
            ? 'התמונה הורדה וטקסט השיתוף הועתק ללוח!'
            : 'JPG saved! Share text copied to clipboard.'
        );
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return; // User cancelled system modal
      console.error('Share error:', err);
      setToastMessage(isHe ? 'שיתוף נכשל' : 'Sharing failed');
      setTimeout(() => setToastMessage(null), 3500);
    } finally {
      setIsCapturing(false);
    }
  };

  // Main Three.js Scene Setup & Render Loop
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const bgColor = isLight ? 0xf4f7f5 : 0x0a100c;
    scene.background = new THREE.Color(bgColor);

    // Subtle atmospheric fog for architectural depth
    scene.fog = new THREE.FogExp2(bgColor, 0.025);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(11, 12, 13);
    cameraRef.current = camera;

    // 3. Renderer with high-end PBR color pipeline & preserveDrawingBuffer for instant frame export
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isLight ? 1.1 : 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // 4. Orbit Controls (360° mouse navigation + smooth damping)
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.1; // Don't flip below floor
    controls.minDistance = 2;
    controls.maxDistance = 35;
    controls.target.set(0, 1.0, 0);
    controlsRef.current = controls;

    // 5. Lighting: Warm ambient + natural directional sun with soft shadows
    const ambientLight = new THREE.AmbientLight(isLight ? 0xffffff : 0x88a090, isLight ? 0.8 : 0.6);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7e6, 1.5);
    sunLight.position.set(12, 18, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 40;
    const d = 15;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Accent soft fill light from opposite angle
    const fillLight = new THREE.DirectionalLight(0xa5d8ff, 0.5);
    fillLight.position.set(-10, 10, -10);
    scene.add(fillLight);

    // 6. Architectural Materials
    const wallHeight = modelData.ceilingHeight || 2.8;
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: isLight ? 0xffffff : 0x223026,
      roughness: 0.8,
      metalness: 0.05
    });
    const exteriorWallMaterial = new THREE.MeshStandardMaterial({
      color: isLight ? 0xe2e8f0 : 0x16211a,
      roughness: 0.9,
      metalness: 0.05
    });
    const wallCapMaterial = new THREE.MeshStandardMaterial({
      color: 0x2ecc71,
      roughness: 0.3
    });

    // 7. Ground Foundation / Base Slab
    const groundGeo = new THREE.BoxGeometry(40, 0.2, 40);
    const groundMat = new THREE.MeshStandardMaterial({
      color: isLight ? 0xedf2f7 : 0x080c09,
      roughness: 0.95
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    // Architectural grid on ground
    const grid = new THREE.GridHelper(40, 40, 0x2ecc71, isLight ? 0xd0d7de : 0x1a261d);
    grid.position.y = -0.04;
    scene.add(grid);

    // 8. Construct Rooms, Floors, Walls, Furniture & Labels
    const rooms = modelData.rooms && modelData.rooms.length > 0 ? modelData.rooms : [
      { id: 'living', name: 'Living Room', x: 0, z: 0, width: 5.5, depth: 4.5, flooringType: 'hardwood', color: '#deb887' }
    ];

    const furnitureGroup = new THREE.Group();
    furnitureGroupRef.current = furnitureGroup;
    scene.add(furnitureGroup);

    const labelsGroup = new THREE.Group();
    labelsGroupRef.current = labelsGroup;
    scene.add(labelsGroup);

    const wallThickness = 0.15;

    rooms.forEach((room: FloorPlanRoom) => {
      const roomWidth = Math.max(room.width || 4, 1.5);
      const roomDepth = Math.max(room.depth || 4, 1.5);
      const rx = room.x || 0;
      const rz = room.z || 0;

      // Floor Mesh with procedural texture
      const floorTexture = createFloorTexture(room.flooringType || 'hardwood');
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTexture,
        roughness: 0.5,
        metalness: 0.1
      });
      const floorGeo = new THREE.BoxGeometry(roomWidth, 0.08, roomDepth);
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.position.set(rx, 0.04, rz);
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);

      // Room Walls (North, South, East, West)
      // Cut door or window if specified
      const halfW = roomWidth / 2;
      const halfD = roomDepth / 2;

      const wallsToCreate = [
        // North wall
        { w: roomWidth, d: wallThickness, wx: rx, wz: rz - halfD, side: 'north' },
        // South wall
        { w: roomWidth, d: wallThickness, wx: rx, wz: rz + halfD, side: 'south' },
        // West wall
        { w: wallThickness, d: roomDepth, wx: rx - halfW, wz: rz, side: 'west' },
        // East wall
        { w: wallThickness, d: roomDepth, wx: rx + halfW, wz: rz, side: 'east' }
      ];

      wallsToCreate.forEach(wConfig => {
        const wallGeo = new THREE.BoxGeometry(wConfig.w, wallHeight, wConfig.d);
        const wallMesh = new THREE.Mesh(wallGeo, wallMaterial);
        wallMesh.position.set(wConfig.wx, wallHeight / 2, wConfig.wz);
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        scene.add(wallMesh);

        // Architectural wall cap top trim
        const capGeo = new THREE.BoxGeometry(wConfig.w + 0.02, 0.05, wConfig.d + 0.02);
        const capMesh = new THREE.Mesh(capGeo, wallCapMaterial);
        capMesh.position.set(wConfig.wx, wallHeight + 0.025, wConfig.wz);
        scene.add(capMesh);
      });

      // Floating room label
      const roomArea = roomWidth * roomDepth;
      const labelSprite = createRoomLabelSprite(room.name || 'Room', roomArea);
      labelSprite.position.set(rx, wallHeight + 0.9, rz);
      labelsGroup.add(labelSprite);

      // Procedural 3D Furniture pieces
      if (room.furniture && room.furniture.length > 0) {
        room.furniture.forEach(item => {
          const itemMesh = createFurnitureMesh(item);
          itemMesh.position.set(rx + (item.x || 0), 0, rz + (item.z || 0));
          if (item.rotation) {
            itemMesh.rotation.y = item.rotation;
          }
          furnitureGroup.add(itemMesh);
        });
      }
    });

    // 9. Render & Animation Loop with WASD keyboard panning
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const keys = keysPressedRef.current;

      // WASD / Arrow Keys Smooth Camera Navigation
      const moveSpeed = 6.0 * delta;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3();
      right.crossVectors(forward, camera.up).normalize();

      if (keys['KeyW'] || keys['ArrowUp']) {
        camera.position.addScaledVector(forward, moveSpeed);
        controls.target.addScaledVector(forward, moveSpeed);
      }
      if (keys['KeyS'] || keys['ArrowDown']) {
        camera.position.addScaledVector(forward, -moveSpeed);
        controls.target.addScaledVector(forward, -moveSpeed);
      }
      if (keys['KeyA'] || keys['ArrowLeft']) {
        camera.position.addScaledVector(right, -moveSpeed);
        controls.target.addScaledVector(right, -moveSpeed);
      }
      if (keys['KeyD'] || keys['ArrowRight']) {
        camera.position.addScaledVector(right, moveSpeed);
        controls.target.addScaledVector(right, moveSpeed);
      }
      if (keys['KeyE']) {
        // Elevate camera
        camera.position.y += moveSpeed;
        controls.target.y += moveSpeed;
      }
      if (keys['KeyQ']) {
        // Lower camera
        camera.position.y = Math.max(0.5, camera.position.y - moveSpeed);
        controls.target.y = Math.max(0.2, controls.target.y - moveSpeed);
      }

      // Auto-rotation (360° virtual tour)
      if (controls.autoRotate !== isAutoRotating) {
        controls.autoRotate = isAutoRotating;
        controls.autoRotateSpeed = 1.2;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 10. Handle window / container resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Cleanup on unmount
    return () => {
      resizeObserver.disconnect();
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      controls.dispose();
      renderer.dispose();
    };
  }, [modelData, isLight, isAutoRotating, createFloorTexture]);

  // Synchronize furniture visibility toggle
  useEffect(() => {
    if (furnitureGroupRef.current) {
      furnitureGroupRef.current.visible = showFurniture;
    }
  }, [showFurniture]);

  // Synchronize labels visibility toggle
  useEffect(() => {
    if (labelsGroupRef.current) {
      labelsGroupRef.current.visible = showLabels;
    }
  }, [showLabels]);

  // Toggle Fullscreen mode
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden border transition-all ${
        isFullscreen ? 'h-screen w-screen rounded-none z-50' : 'h-[440px] md:h-[500px]'
      } ${
        isLight 
          ? 'bg-slate-50 border-[#d1dbd2] shadow-md' 
          : 'bg-[#090f0b] border-[#2ecc71]/40 shadow-2xl'
      } ${className}`}
    >
      {/* Three.js Canvas Element */}
      <canvas 
        ref={canvasRef} 
        className="w-full h-full block cursor-grab active:cursor-grabbing outline-none"
        tabIndex={0}
      />

      {/* Top Floating Badge Bar & Main Header Controls (Same Top Row) */}
      <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none z-10">
        {/* Left Labels: Aligned to the top of the widget in the same row */}
        <div className="flex items-center gap-2 pointer-events-auto h-9">
          <div className="bg-[#0f1611]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#2ecc71]/40 flex items-center gap-2 shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2ecc71] animate-pulse" />
            <span className="text-[11px] font-black tracking-wider text-[#2ecc71] uppercase">
              {isHe ? 'מודל 3D אדריכלי אינטראקטיבי' : '3D Interactive Floor Plan'}
            </span>
          </div>

          {modelData.totalAreaSqM && (
            <div className="hidden sm:flex bg-[#0f1611]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white text-[11px] font-bold shadow-lg">
              {modelData.totalAreaSqM} m² {modelData.buildingType ? `• ${modelData.buildingType}` : ''}
            </div>
          )}
        </div>

        {/* Right Controls: Top row with Info & Expand buttons; Share & Download aligned right below Expand */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-none">
          {/* Top row: Info and Expand buttons (same row as the left labels) */}
          <div className="flex items-center gap-1.5 pointer-events-auto h-9">
            {/* Help / Guide button */}
            <button
              type="button"
              onClick={() => setShowControlsGuide(!showControlsGuide)}
              className="w-9 h-9 rounded-xl bg-[#0f1611]/85 backdrop-blur-md border border-white/10 text-white hover:text-[#2ecc71] hover:border-[#2ecc71]/40 transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
              title={isHe ? 'מדריך מקלדת וניווט' : 'Keyboard & Navigation Help'}
            >
              <HelpCircle size={16} />
            </button>

            {/* Expand / Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-xl bg-[#0f1611]/85 backdrop-blur-md border border-white/10 text-white hover:text-[#2ecc71] hover:border-[#2ecc71]/40 transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
              title={isHe ? 'מסך מלא' : 'Toggle Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>

          {/* Share button (directly below expand, aligned to the right, no tooltip) */}
          <button
            type="button"
            onClick={handleShare}
            disabled={isCapturing}
            className="w-9 h-9 rounded-xl bg-[#0f1611]/85 backdrop-blur-md border border-white/10 text-white hover:text-[#2ecc71] hover:border-[#2ecc71]/40 transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer disabled:opacity-50 pointer-events-auto"
          >
            {isCapturing ? <Loader2 size={16} className="animate-spin text-[#2ecc71]" /> : <Share2 size={16} />}
          </button>

          {/* Download button (last, directly below share, aligned to the right, no tooltip) */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={isCapturing}
            className="w-9 h-9 rounded-xl bg-[#0f1611]/85 backdrop-blur-md border border-white/10 text-white hover:text-[#2ecc71] hover:border-[#2ecc71]/40 transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer disabled:opacity-50 pointer-events-auto"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Modern Feedback Toast on Download or Share */}
      {toastMessage && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-[#0f1611]/95 border border-[#2ecc71]/60 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-2xl z-30 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
          <span className="w-2 h-2 rounded-full bg-[#2ecc71] animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Keyboard Navigation Guide Modal / Tooltip */}
      {showControlsGuide && (
        <div className="absolute top-14 right-3 sm:right-14 max-w-xs bg-[#0f1611]/95 backdrop-blur-md border border-[#2ecc71]/40 rounded-2xl p-4 shadow-2xl z-20 text-white text-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="font-extrabold text-[#2ecc71] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <Compass size={14} />
              {isHe ? 'ניווט 360° במודל' : '360° Navigation Controls'}
            </span>
            <button 
              type="button"
              onClick={() => setShowControlsGuide(false)}
              className="text-[#869486] hover:text-white"
            >
              ×
            </button>
          </div>
          <div className="space-y-2 text-[11px] text-[#cbd5e1]">
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'סיבוב 360°:' : 'Rotate 360°:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">Left Drag / Touch</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'תקריב (זום):' : 'Zoom In/Out:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">Scroll / Pinch</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'תנועה במרחב:' : 'Move / Pan:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">W A S D / Arrows</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'גובה מצלמה:' : 'Camera Height:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">Q / E</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'סיור אוטומטי:' : 'Auto Tour:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">Spacebar</kbd>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869486]">{isHe ? 'איפוס זווית:' : 'Reset View:'}</span>
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">R</kbd>
            </div>
          </div>
        </div>
      )}

      {/* Modern Bottom Dock Controls */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
        {/* Left: View Mode Presets */}
        <div className="bg-[#0f1611]/90 backdrop-blur-md p-1 rounded-2xl border border-white/10 flex items-center gap-1 shadow-2xl pointer-events-auto">
          <button
            type="button"
            onClick={() => applyViewPreset('perspective')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${
              viewPreset === 'perspective' 
                ? 'bg-[#2ecc71] text-[#00471b] shadow-sm' 
                : 'text-white hover:bg-white/10'
            }`}
          >
            {isHe ? 'איזומטרי 3D' : '3D Orbit'}
          </button>
          <button
            type="button"
            onClick={() => applyViewPreset('topDown')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${
              viewPreset === 'topDown' 
                ? 'bg-[#2ecc71] text-[#00471b] shadow-sm' 
                : 'text-white hover:bg-white/10'
            }`}
          >
            {isHe ? 'מבט מלמעלה' : 'Dollhouse'}
          </button>
          <button
            type="button"
            onClick={() => applyViewPreset('firstPerson')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${
              viewPreset === 'firstPerson' 
                ? 'bg-[#2ecc71] text-[#00471b] shadow-sm' 
                : 'text-white hover:bg-white/10'
            }`}
          >
            {isHe ? 'סיור פנימי' : 'Walk-in'}
          </button>
        </div>

        {/* Right: Feature Toggles (Auto Tour, Furniture, Room Labels, Reset) */}
        <div className="bg-[#0f1611]/90 backdrop-blur-md p-1 rounded-2xl border border-white/10 flex items-center gap-1 shadow-2xl pointer-events-auto">
          {/* 360 Auto-Rotate Tour */}
          <button
            type="button"
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all ${
              isAutoRotating 
                ? 'bg-[#2ecc71] text-[#00471b]' 
                : 'text-white hover:bg-white/10'
            }`}
            title={isHe ? 'סיור סיבובי 360°' : '360° Auto Rotation'}
          >
            {isAutoRotating ? <Pause size={14} /> : <Play size={14} />}
            <span className="hidden md:inline">{isHe ? 'סיור 360°' : 'Auto Tour'}</span>
          </button>

          {/* Toggle Furniture */}
          <button
            type="button"
            onClick={() => setShowFurniture(!showFurniture)}
            className={`p-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all ${
              showFurniture 
                ? 'text-[#2ecc71] bg-[#2ecc71]/15' 
                : 'text-[#869486] hover:bg-white/10'
            }`}
            title={isHe ? 'הצג/הסתר רהיטים' : 'Toggle 3D Furniture'}
          >
            <Layers size={15} />
          </button>

          {/* Toggle Room Labels */}
          <button
            type="button"
            onClick={() => setShowLabels(!showLabels)}
            className={`p-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all ${
              showLabels 
                ? 'text-[#2ecc71] bg-[#2ecc71]/15' 
                : 'text-[#869486] hover:bg-white/10'
            }`}
            title={isHe ? 'הצג/הסתר תוויות חדרים' : 'Toggle Room Labels'}
          >
            <Tag size={15} />
          </button>

          {/* Reset Camera */}
          <button
            type="button"
            onClick={resetCamera}
            className="p-1.5 rounded-xl text-white hover:text-[#2ecc71] hover:bg-white/10 transition-all"
            title={isHe ? 'איפוס מצלמה (מקש R)' : 'Reset Camera (Key R)'}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
