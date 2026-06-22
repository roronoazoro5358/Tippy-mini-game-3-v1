import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Backpack, 
  Volume2, 
  VolumeX, 
  Play, 
  RotateCcw, 
  Info, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight,
  AlertTriangle,
  Sparkles,
  Zap,
  Activity,
  Compass,
  ArrowRightCircle,
  Home,
  PlusCircle,
  Move,
  Save,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { Room, Item } from './types';
import { ROOMS, INITIAL_ITEMS, SHIELDS } from './data';
import LearnMoreModal from './components/LearnMoreModal';
import OutcomeModal from './components/OutcomeModal';
import defaultBoundaries from './boundaries.json';

// Scene Type definition
type SceneType = 'menu' | 'inside' | 'outside';

interface OutsideObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
}

const OUTSIDE_OBSTACLES: OutsideObstacle[] = [
  { x: 180, y: 110, w: 140, h: 80, name: 'Submerged Sedan' },
  { x: 440, y: 30, w: 45, h: 210, name: 'Fallen Utility Pole' },
  { x: 90, y: 350, w: 160, h: 55, name: 'Floating Logs' },
  { x: 380, y: 330, w: 90, h: 90, name: 'Dumpster Bin' },
  { x: 600, y: 190, w: 65, h: 80, name: 'Silt Barricades' },
  { x: 490, y: 460, w: 80, h: 50, name: 'Submerged Couch' }
];

interface InsideCollisionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  name?: string;
}

export interface BoundaryShape {
  id: string;
  type: 'box' | 'circle';
  x: number;
  y: number;
  width?: number; // for box
  height?: number; // for box
  radius?: number; // for circle
  name?: string;
}

const INSIDE_COLLISION_RECTS: InsideCollisionRect[] = [
  { x: 0, y: 0, width: 240, height: 280, name: 'Kitchen Counter & Left Wall' },
  { x: 490, y: 0, width: 20, height: 300, name: 'Top Central Divider' },
  { x: 280, y: 480, width: 220, height: 20, name: 'Central Wall Segment' },
  { x: 240, y: 580, width: 180, height: 180, name: 'Dining Table' },
  { x: 580, y: 270, width: 200, height: 100, name: 'Entertainment Shelf' }
];

function drawPixelSprite(ctx: CanvasRenderingContext2D, type: string, cx: number, cy: number) {
  ctx.save();
  if (type === 'docs') {
    // Elegant Document Folder (thick manila paper, papers sticking out, dark bounds)
    const startX = cx - 12;
    const startY = cy - 9;
    
    // Manila yellow folder outline shading
    ctx.fillStyle = '#4e342e'; // Dark outer line
    ctx.fillRect(startX, startY + 2, 24, 15);
    
    ctx.fillStyle = '#f5b041'; // Manila backing
    ctx.fillRect(startX + 1.5, startY + 3.5, 21, 12);
    
    // Front tab flap
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(startX + 3, startY, 7, 3);
    ctx.fillStyle = '#fcd34d'; // bright inner manila highlight
    ctx.fillRect(startX + 4.5, startY + 1, 4, 2);

    ctx.fillStyle = '#fcd34d'; // front cover
    ctx.fillRect(startX + 1.5, startY + 6, 21, 9.5);

    // Papers showing inside
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX + 6, startY + 2, 12, 4);
    ctx.fillStyle = '#94a3b8'; // text line pixel notches
    ctx.fillRect(startX + 8, startY + 4, 8, 1.5);
    ctx.fillRect(startX + 4.5, startY + 8, 14, 1.5);
    ctx.fillRect(startX + 4.5, startY + 11, 10, 1.5);
  }
  else if (type === 'aid') {
    // Medical First Aid Case with pixelated cross on top
    const startX = cx - 11;
    const startY = cy - 10;

    // Red case outer framing
    ctx.fillStyle = '#5c0606'; 
    ctx.fillRect(startX, startY, 22, 20);

    ctx.fillStyle = '#dc2626'; // primary red
    ctx.fillRect(startX + 1.5, startY + 1.5, 19, 17);
    ctx.fillStyle = '#ef4444'; // lid highlights
    ctx.fillRect(startX + 1.5, startY + 1.5, 19, 5);
    ctx.fillStyle = '#991b1b'; // bottom shadows
    ctx.fillRect(startX + 1.5, startY + 13, 19, 5.5);

    // Lock hinges
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(startX + 4, startY + 1.5, 3, 3);
    ctx.fillRect(startX + 15, startY + 1.5, 3, 3);

    // Carry Handle
    ctx.fillStyle = '#475569';
    ctx.fillRect(startX + 7.5, startY - 3, 7, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(startX + 9, startY - 2, 4, 2);

    // Red Cross pixel insignia
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX + 5.5, startY + 5.5, 11, 9.5);
    ctx.fillStyle = '#dc2626'; // Red cross blocks
    ctx.fillRect(startX + 9.5, startY + 7, 3, 6.5);
    ctx.fillRect(startX + 7.5, startY + 9, 7, 2.5);
  }
  else if (type === 'water') {
    // TWO highly detailed, distinct physical water bottles side-by-side (Image 13 layout)
    const drawBottle = (bx: number, by: number) => {
      // Small blue cap
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(bx - 3, by - 12, 6, 3);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(bx - 1.5, by - 11.5, 3, 2);

      ctx.fillStyle = '#0f172a'; // black bottle boundary
      ctx.fillRect(bx - 5.5, by - 9, 11, 21.5);

      ctx.fillStyle = '#dbeafe'; // clear body base
      ctx.fillRect(bx - 4, by - 7.5, 8, 18.5);

      ctx.fillStyle = '#2563eb'; // blue water filling level
      ctx.fillRect(bx - 4, by - 2.5, 8, 13);
      ctx.fillStyle = '#1e40af'; // shadow side
      ctx.fillRect(bx + 1, by - 2.5, 3, 13);

      // White shine light streak
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 2.5, by - 6, 1.5, 14.5);
      ctx.fillRect(bx - 2.5, by + 10, 4, 1.5);
    };

    drawBottle(cx - 5, cy + 3);
    drawBottle(cx + 5, cy - 3); // Pair of siblings with dimensional depth
  }
  else if (type === 'whistle') {
    // Beautiful green custom pea-less emergency safety whistle
    const startX = cx - 10;
    const startY = cy - 8;

    ctx.fillStyle = '#065f46';
    ctx.fillRect(startX, startY + 2, 20, 12);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(startX + 1.5, startY + 3.5, 17, 9);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(startX + 1.5, startY + 3.5, 17, 3);

    // Mouthpiece nozzle
    ctx.fillStyle = '#047857';
    ctx.fillRect(startX - 3, startY + 5, 4, 6);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(startX - 3, startY + 6.5, 3, 3);

    // Elegant orange safety lanyard string
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx + 8, cy, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  else if (type === 'powerbank') {
    // Elegant battery case with high-fidelity smartphone connected by curly charging cord
    const startX = cx - 12;
    const startY = cy - 8;

    // 1. Sleek Portable Power Bank (Silver/Grey with battery indicators)
    ctx.fillStyle = '#1e293b'; // dark border
    ctx.fillRect(startX, startY + 4, 11, 14);
    ctx.fillStyle = '#64748b'; // metal body
    ctx.fillRect(startX + 1, startY + 5, 9, 12);
    ctx.fillStyle = '#475569'; // metal shadow
    ctx.fillRect(startX + 7, startY + 5, 3, 12);

    // Glowing micro level indicator green LEDs
    const pulseLed = Math.floor(Date.now() / 350) % 2 === 0;
    ctx.fillStyle = pulseLed ? '#10b981' : '#047857';
    ctx.fillRect(startX + 3, startY + 7, 2, 2);
    ctx.fillRect(startX + 6, startY + 7, 2, 2);

    // 2. Crisp pixelated smartphone (bezel, glowing cyan screen)
    const sx = startX + 13;
    const sy = startY - 2;
    ctx.fillStyle = '#0f172a'; // black phone body
    ctx.fillRect(sx, sy, 11, 19);
    ctx.fillStyle = '#22d3ee'; // beautiful glowing cyber screen
    ctx.fillRect(sx + 1, sy + 1, 9, 17);

    // Screen dynamic icons
    ctx.fillStyle = '#f43f5e'; // Red indicator dot
    ctx.fillRect(sx + 2, sy + 3, 2, 2);
    ctx.fillStyle = '#eab308'; // GPS yellow dot
    ctx.fillRect(sx + 6, sy + 3, 2, 2);

    // Lightning charging sign
    const showCharge = Math.floor(Date.now() / 400) % 2 === 0;
    if (showCharge) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 4.5, sy + 9, 2, 5);
      ctx.fillRect(sx + 3.5, sy + 11, 4, 1.5);
    }

    // 3. Gray curved charger line connection
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(startX + 5, startY + 12);
    ctx.bezierCurveTo(startX + 8, startY + 18, sx + 5, sy + 21, sx + 5, sy + 18);
    ctx.stroke();
  }
  else if (type === 'laptop') {
    // Pro Gaming Laptop open angled body
    const startX = cx - 14;
    const startY = cy - 10;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(startX - 2, startY + 11, 32, 6);
    ctx.fillStyle = '#334155';
    ctx.fillRect(startX - 1, startY + 12, 30, 3.5);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(startX, startY, 28, 12);
    ctx.fillStyle = '#020617';
    ctx.fillRect(startX + 1.5, startY + 1.5, 25, 9);

    // Cyberpunk dynamic matrix lights screen
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(startX + 3, startY + 2.5, 22, 7);
    ctx.fillStyle = '#a855f7'; 
    ctx.fillRect(startX + 5, startY + 4, 3, 4);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(startX + 10, startY + 5, 5, 3);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(startX + 17, startY + 3, 6, 5.5);

    // Rainbow RGB backlit keyboard LEDs
    ctx.fillStyle = '#10b981';
    ctx.fillRect(startX + 1, startY + 12.5, 12, 1.5);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(startX + 14, startY + 12.5, 12, 1.5);
  }
  else if (type === 'teddy') {
    // Cute detailed pixel art plush teddy bear
    const startX = cx - 9;
    const startY = cy - 10;

    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(startX + 2, startY + 7, 14, 11);
    ctx.fillStyle = '#8a5a36';
    ctx.fillRect(startX + 3.5, startY + 8.5, 11, 8);

    // Round ears
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(startX + 1, startY, 5, 5);
    ctx.fillRect(startX + 12, startY, 5, 5);
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(startX + 2.5, startY + 1.5, 2, 2);
    ctx.fillRect(startX + 13.5, startY + 1.5, 2, 2);

    // Head
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(startX + 2, startY + 2, 14, 10);
    ctx.fillStyle = '#8a5a36';
    ctx.fillRect(startX + 3.5, startY + 3.5, 11, 7);

    // Eyes & snout
    ctx.fillStyle = '#000000';
    ctx.fillRect(startX + 5, startY + 5, 2, 2);
    ctx.fillRect(startX + 11, startY + 5, 2, 2);

    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(startX + 7, startY + 7, 4, 3);
    ctx.fillStyle = '#000000';
    ctx.fillRect(startX + 8, startY + 7, 2, 1);

    // Cute red ribbon bow tie
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(startX + 5, startY + 11, 8, 2);
    ctx.fillRect(startX + 3, startY + 10, 2.5, 4);
    ctx.fillRect(startX + 12.5, startY + 10, 2.5, 4);
  }
  else if (type === 'textbook') {
    // Detailed College Physics Textbook
    const startX = cx - 9;
    const startY = cy - 11;

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(startX, startY, 18, 22.5);

    // Paper page borders
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX + 14, startY + 1.5, 3.5, 19.5);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(startX + 14, startY + 4, 3.5, 1.5);
    ctx.fillRect(startX + 14, startY + 10, 3.5, 1.5);
    ctx.fillRect(startX + 14, startY + 16, 3.5, 1.5);

    // Cover page golden seal print details
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(startX + 4, startY + 5, 7.5, 7.5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(startX + 5.5, startY + 3.5, 4, 11);
    ctx.fillRect(startX + 2.5, startY + 6.5, 10, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX + 7, startY + 7, 1.5, 1.5);
  }
  ctx.restore();
}

export interface PlacedItem {
  id: string;
  type: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const ITEM_OPTIONS = [
  { name: 'Water Bottle', src: 'items/water_bottle.png' },
  { name: 'First Aid Kit', src: 'items/first_aid.png' },
  { name: 'Document Folder', src: 'items/folder.png' },
  { name: 'Powerbank', src: 'items/powerbank.png' }
];

export default function App() {
  // Scene-based Game Configuration States
  const [currentScene, setCurrentScene] = useState<SceneType>('menu');
  const [activeTab, setActiveTab] = useState<'normal' | 'hard'>('normal');
  const [gameStatus, setGameStatus] = useState<'welcome' | 'playing' | 'evacuated' | 'trapped'>('welcome');
  const [floodLevel, setFloodLevel] = useState<number>(0);
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' | 'info' } | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showLearnMore, setShowLearnMore] = useState<boolean>(false);

  // DEV TOOL LEVEL EDITOR STATE
  const [editorEnabled, setEditorEnabled] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<'collisions' | 'items'>('collisions');
  const [selectedItemType, setSelectedItemType] = useState<string>('Water Bottle');
  
  // Custom uploaded item registers (e.g., teddybear.png)
  const [customItemOptions, setCustomItemOptions] = useState<{name: string, src: string}[]>(() => {
    try {
      const saved = localStorage.getItem('custom_item_options_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('custom_item_options_v1', JSON.stringify(customItemOptions));
  }, [customItemOptions]);

  const [customNewName, setCustomNewName] = useState<string>('Teddy Bear');
  const [customNewPath, setCustomNewPath] = useState<string>('items/teddybear.png');

  const ALL_ITEM_OPTIONS = [...ITEM_OPTIONS, ...customItemOptions];

  const [editorTool, setEditorTool] = useState<'draw' | 'select'>('draw');
  const [selectedBoundaryId, setSelectedBoundaryId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [showBoundariesOverlay, setShowBoundariesOverlay] = useState<boolean>(false);
  
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>(() => {
    try {
      const saved = localStorage.getItem('placed_items_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed parsing placed_items_v2:", e);
    }
    return [];
  });

  useEffect(() => {
    if (placedItems) {
      localStorage.setItem('placed_items_v2', JSON.stringify(placedItems));
    }
  }, [placedItems]);

  const placedItemsRef = useRef<PlacedItem[]>([]);
  useEffect(() => {
    placedItemsRef.current = placedItems || [];
  }, [placedItems]);

  const itemAssetsRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    const preloads = [...ITEM_OPTIONS, ...customItemOptions];
    preloads.forEach(opt => {
      if (!itemAssetsRef.current[opt.name]) {
        const img = new Image();
        img.src = opt.src;
        img.onload = () => {
          console.log(`Preloaded asset image: ${opt.name}`);
        };
        itemAssetsRef.current[opt.name] = img;
      }
    });
  }, [customItemOptions]);
  
  // Developer Password Lock and Collapse States
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isDevPanelCollapsed, setIsDevPanelCollapsed] = useState<boolean>(true);
  const [isDevUnlocked, setIsDevUnlocked] = useState<boolean>(false);
  const [passwordValue, setPasswordValue] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  const [editorShapeType, setEditorShapeType] = useState<'box' | 'circle'>('box');
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [exportedCode, setExportedCode] = useState<string>('');

  // Scene-specific boundary state with dynamic storage & persistence
  const [sceneBoundaries, setSceneBoundaries] = useState<Record<'inside' | 'outside', BoundaryShape[]>>(() => {
    const savedInside = localStorage.getItem('boundaries_inside_v3');
    const savedOutside = localStorage.getItem('boundaries_outside_v3');
    return {
      inside: savedInside ? JSON.parse(savedInside) : (defaultBoundaries.inside || []),
      outside: savedOutside ? JSON.parse(savedOutside) : (defaultBoundaries.outside || [])
    };
  });

  const activeSceneKey = currentScene === 'outside' ? 'outside' : 'inside';
  const boundaries = sceneBoundaries[activeSceneKey] || [];

  const setBoundaries = (
    update: BoundaryShape[] | ((prev: BoundaryShape[]) => BoundaryShape[])
  ) => {
    setSceneBoundaries(prev => {
      const prevList = prev[activeSceneKey] || [];
      const newList = typeof update === 'function' ? update(prevList) : update;
      localStorage.setItem(`boundaries_${activeSceneKey}_v3`, JSON.stringify(newList));
      return {
        ...prev,
        [activeSceneKey]: newList
      };
    });
  };

  const boundariesRef = useRef<BoundaryShape[]>([]);
  useEffect(() => {
    boundariesRef.current = boundaries;
  }, [boundaries]);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 800);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 600);
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!editorEnabled) return;
    const coords = getCanvasCoords(e);
    
    if (editorMode === 'items') {
      const img = itemAssetsRef.current[selectedItemType];
      const width = img && img.naturalWidth ? img.naturalWidth : 32;
      const height = img && img.naturalHeight ? img.naturalHeight : 32;
      
      const newItem: PlacedItem = {
        id: `item_${Date.now()}`,
        type: selectedItemType,
        src: ALL_ITEM_OPTIONS.find(opt => opt.name === selectedItemType)?.src || '',
        x: coords.x,
        y: coords.y,
        width,
        height
      };
      
      setPlacedItems(prev => [...prev, newItem]);
      triggerToast(`Placed ${selectedItemType} at (${coords.x}, ${coords.y})`, "success");
      return;
    }
    
    if (editorTool === 'select') {
      // First, if there's already a selected boundary, check if we clicked its resize handle
      if (selectedBoundaryId) {
        const currentSelected = boundaries.find(s => s.id === selectedBoundaryId);
        if (currentSelected) {
          const handleTolerance = 15;
          let clickedResizeHandle = false;

          if (currentSelected.type === 'box') {
            const hx = currentSelected.x + (currentSelected.width ?? 0);
            const hy = currentSelected.y + (currentSelected.height ?? 0);
            if (Math.abs(coords.x - hx) <= handleTolerance && Math.abs(coords.y - hy) <= handleTolerance) {
              clickedResizeHandle = true;
            }
          } else {
            const hx = currentSelected.x + (currentSelected.radius ?? 0);
            const hy = currentSelected.y;
            if (Math.abs(coords.x - hx) <= handleTolerance && Math.abs(coords.y - hy) <= handleTolerance) {
              clickedResizeHandle = true;
            }
          }

          if (clickedResizeHandle) {
            setIsResizing(true);
            triggerToast("Resizing shape...", "info");
            return;
          }
        }
      }

      // Find the clicked boundary (scanned reverse order so latest/topmost gets selected first)
      const clicked = [...boundaries].reverse().find(shape => {
        if (shape.type === 'box') {
          const w = shape.width ?? 0;
          const h = shape.height ?? 0;
          return coords.x >= shape.x && coords.x <= shape.x + w &&
                 coords.y >= shape.y && coords.y <= shape.y + h;
        } else {
          const r = shape.radius ?? 0;
          const dx = coords.x - shape.x;
          const dy = coords.y - shape.y;
          return dx * dx + dy * dy <= r * r;
        }
      });

      if (clicked) {
        setSelectedBoundaryId(clicked.id);
        setDragOffset({
          x: coords.x - clicked.x,
          y: coords.y - clicked.y
        });
        triggerToast(`Selected: ${clicked.name || 'Shape'}`, "info");
      } else {
        setSelectedBoundaryId(null);
        setDragOffset(null);
      }
    } else {
      // Draw Mode
      setDragStart(coords);
      setDragCurrent(coords);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!editorEnabled) return;
    if (editorMode === 'items') return;
    const coords = getCanvasCoords(e);

    if (editorTool === 'select') {
      if (isResizing && selectedBoundaryId) {
        setBoundaries(prev => prev.map(shape => {
          if (shape.id === selectedBoundaryId) {
            if (shape.type === 'box') {
              return {
                ...shape,
                width: Math.max(4, Math.round(coords.x - shape.x)),
                height: Math.max(4, Math.round(coords.y - shape.y))
              };
            } else {
              return {
                ...shape,
                radius: Math.max(4, Math.round(Math.hypot(coords.x - shape.x, coords.y - shape.y)))
              };
            }
          }
          return shape;
        }));
      } else if (selectedBoundaryId && dragOffset) {
        setBoundaries(prev => prev.map(shape => {
          if (shape.id === selectedBoundaryId) {
            return {
              ...shape,
              x: Math.round(coords.x - dragOffset.x),
              y: Math.round(coords.y - dragOffset.y)
            };
          }
          return shape;
        }));
      }
    } else if (editorTool === 'draw' && dragStart) {
      setDragCurrent(coords);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!editorEnabled) return;
    if (editorMode === 'items') return;
    
    if (editorTool === 'select') {
      setDragOffset(null);
      setIsResizing(false);
    } else {
      if (!dragStart || !dragCurrent) return;
      const coords = getCanvasCoords(e);
      
      if (editorShapeType === 'box') {
        const x = Math.min(dragStart.x, coords.x);
        const y = Math.min(dragStart.y, coords.y);
        const width = Math.max(4, Math.abs(dragStart.x - coords.x));
        const height = Math.max(4, Math.abs(dragStart.y - coords.y));
        
        // Prevent accidental super tiny placements
        if (width < 3 || height < 3) {
          setDragStart(null);
          setDragCurrent(null);
          return;
        }

        const newBoundary: BoundaryShape = {
          id: `user_box_${Date.now()}`,
          type: 'box',
          x,
          y,
          width,
          height,
          name: `User Box ${boundaries.length + 1}`
        };
        setBoundaries(prev => [...prev, newBoundary]);
        setSelectedBoundaryId(newBoundary.id);
      } else {
        const r = Math.max(4, Math.round(Math.hypot(coords.x - dragStart.x, coords.y - dragStart.y)));
        
        if (r < 3) {
          setDragStart(null);
          setDragCurrent(null);
          return;
        }

        const newBoundary: BoundaryShape = {
          id: `user_circle_${Date.now()}`,
          type: 'circle',
          x: dragStart.x,
          y: dragStart.y,
          radius: r,
          name: `User Circle ${boundaries.length + 1}`
        };
        setBoundaries(prev => [...prev, newBoundary]);
        setSelectedBoundaryId(newBoundary.id);
      }
      
      setDragStart(null);
      setDragCurrent(null);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedBoundaryId) {
      triggerToast("Please click to select a shape first!", "error");
      return;
    }
    const targetShape = boundaries.find(b => b.id === selectedBoundaryId);
    setBoundaries(prev => prev.filter(shape => shape.id !== selectedBoundaryId));
    setSelectedBoundaryId(null);
    triggerToast(targetShape ? `Deleted: ${targetShape.name}` : "Deleted selected boundary shape", "info");
  };

  const handleExportCode = () => {
    const constName = `${activeSceneKey.toUpperCase()}_COLLISION_RECTS`;
    const block1 = `const ${constName} = [\n` + 
      boundaries.map(b => {
        if (b.type === 'box') {
          return `  { x: ${b.x}, y: ${b.y}, width: ${b.width}, height: ${b.height}${b.name ? `, name: '${b.name}'` : ''} }`;
        } else {
          return `  { x: ${b.x}, y: ${b.y}, radius: ${b.radius}${b.name ? `, name: '${b.name}'` : ''}, type: 'circle' }`;
        }
      }).join(",\n") + "\n];";

    const block2 = `const initialPlacedItems = [\n` +
      placedItems.map(it => {
        return `  { id: '${it.id}', type: '${it.type}', src: '${it.src}', x: ${it.x}, y: ${it.y}, width: ${it.width}, height: ${it.height} }`;
      }).join(",\n") + "\n];";

    const combined = `// BLOCK 1: Collision Coordinates\n${block1}\n\n// BLOCK 2: Initial Placed Items Asset Configuration\n${block2}`;
    setExportedCode(combined);
    triggerToast("Generated upgraded dual-block configuration snippet!", "success");
  };

  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleSaveToGameFiles = async () => {
    setIsSaving(true);
    triggerToast("Saving boundaries to permanent game source files...", "info");
    try {
      const res = await fetch("/api/save-boundaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sceneBoundaries),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        triggerToast("Saved permanently to game source files!", "success");
      } else {
        throw new Error(data.error || "Failed writing file");
      }
    } catch (err: any) {
      console.error(err);
      triggerToast(`Permanent save failed: ${err.message || 'Server error'}`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordValue.trim().toLowerCase() === 'tippy') {
      setIsDevUnlocked(true);
      setPasswordError('');
      setPasswordValue('');
      triggerToast("Developer tools unlocked successfully!", "success");
    } else {
      setPasswordError("Incorrect access password.");
      triggerToast("Access Denied", "error");
    }
  };

  // Keyboard references for seamless frame loops
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  
  // Image assets for background overlay
  const [houseBgLoaded, setHouseBgLoaded] = useState<boolean>(false);
  const houseBgImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/house_bg.png';
    img.onload = () => {
      houseBgImgRef.current = img;
      setHouseBgLoaded(true);
    };
    img.onerror = () => {
      console.warn("house_bg.png asset failed to load, playing with beautiful procedural fallbacks.");
    };
  }, []);

  // Player state structure with flashlight orientation vector (angle)
  const playerRef = useRef({ 
    x: 350, 
    y: 200, 
    r: 13, 
    isMoving: false, 
    legAngle: 0, 
    angle: Math.PI / 4 // pointing down-right towards target initially
  });
  const animationFrameId = useRef<number | null>(null);

  // Bag stats & limit configurations
  const maxCapacity = 6.0;
  const currentWeight = items
    .filter(it => packedIds.includes(it.id))
    .reduce((sum, it) => sum + it.weight, 0);

  // Web Audio Synthesizer Engine
  const playRetroSound = (type: 'pickup' | 'drop' | 'warning' | 'win' | 'lose' | 'scene_change') => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'pickup') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(380, ctx.currentTime);
        osc.frequency.setValueAtTime(760, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
      } else if (type === 'drop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'warning') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.setValueAtTime(110, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      } else if (type === 'scene_change') {
        // Futuristic portal sweep sound
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
        osc.start();
        osc.stop(ctx.currentTime + 0.38);
      } else if (type === 'win') {
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.22, ctx.currentTime);
        
        const playNote = (freq: number, start: number, dur: number) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = freq;
          o.connect(g);
          g.connect(ctx.destination);
          g.gain.setValueAtTime(0.18, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + dur);
          o.start(start);
          o.stop(start + dur);
        };
        const t = ctx.currentTime;
        playNote(523.25, t, 0.12);       // C5
        playNote(659.25, t + 0.1, 0.12);  // E5
        playNote(783.99, t + 0.2, 0.12);  // G5
        playNote(1046.50, t + 0.3, 0.45); // C6
      } else if (type === 'lose') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.65);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
        osc.start();
        osc.stop(ctx.currentTime + 0.7);
      }
    } catch {
      // safe fallback for locked AudioContext
    }
  };

  // Toast sound notifier helper
  const triggerToast = (msg: string, t: 'error' | 'success' | 'info') => {
    setToast({ message: msg, type: t });
    if (t === 'error') playRetroSound('warning');
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Restart Evacuation Challenge
  const handleRestart = () => {
    setCurrentScene('menu');
    setGameStatus('welcome');
    setFloodLevel(0);
    setPackedIds([]);
    setItems(INITIAL_ITEMS.map(it => ({ ...it })));
    playerRef.current = { x: 350, y: 200, r: 13, isMoving: false, legAngle: 0, angle: Math.PI / 4 };
    keysPressed.current = {};
    playRetroSound('pickup');
  };

  // Start the level
  const startGame = (diff: 'normal' | 'hard') => {
    setActiveTab(diff);
    setFloodLevel(0);
    setPackedIds([]);
    setItems(INITIAL_ITEMS.map(it => ({ ...it })));
    playerRef.current = { x: 350, y: 200, r: 13, isMoving: false, legAngle: 0, angle: Math.PI / 4 };
    keysPressed.current = {};
    setGameStatus('playing');
    setCurrentScene('inside');
    triggerToast("Evacuation Challenge Started! Pack up essential gear immediately!", "success");
    playRetroSound('pickup');

    setTimeout(() => {
      window.focus();
      canvasRef.current?.focus();
    }, 80);
  };

  // Water level interval timing (Shared countdown timer)
  // Disabled per developer request so users can explore slowly and play in relaxed mode!
  useEffect(() => {
    // In relaxed mode, we lock the water flood level at 0% to completely remove the urgency timer.
    setFloodLevel(0);
  }, [gameStatus]);

  // Packing Items Trigger
  const tryPackItem = (itemId: string) => {
    if (gameStatus !== 'playing') return;
    const item = items.find(it => it.id === itemId);
    if (!item) return;

    if (packedIds.includes(itemId)) {
      triggerToast("This item is already packed inside your bag!", "info");
      return;
    }

    if (currentWeight + item.weight > maxCapacity) {
      triggerToast(`Overburdened! Weight limit is ${maxCapacity}kg. Drop heavier items to fit!`, "error");
      return;
    }

    setPackedIds(prev => [...prev, itemId]);
    playRetroSound('pickup');
    triggerToast(`Packed: ${item.name} (+${item.weight}kg)`, "success");
  };

  // Dropping items on floor
  const handleDropItem = (itemId: string) => {
    if (gameStatus !== 'playing') return;
    const item = items.find(it => it.id === itemId);
    if (!item) return;

    // Drop near player's coordinate space inside scene 1
    if (currentScene === 'inside') {
      setItems(prev =>
        prev.map(it => {
          if (it.id === itemId) {
            return {
              ...it,
              x: Math.min(760, Math.max(40, playerRef.current.x + (Math.random() * 40 - 20))),
              y: Math.min(560, Math.max(40, playerRef.current.y + (Math.random() * 40 - 20)))
            };
          }
          return it;
        })
      );
    }

    setPackedIds(prev => prev.filter(id => id !== itemId));
    playRetroSound('drop');
    triggerToast(`Removed: ${item.name}`, "info");
  };

  // Quick Action pack nearest STANDING item (E Key / controller button)
  const packNearestItem = () => {
    if (currentScene !== 'inside') return;
    let nearest: Item | null = null;
    let minDist = 65; // Stands adjacent, forgiving distance

    items.forEach(it => {
      if (packedIds.includes(it.id)) return;
      const dx = playerRef.current.x - it.x;
      const dy = playerRef.current.y - it.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        nearest = it;
      }
    });

    if (nearest) {
      tryPackItem((nearest as Item).id);
    } else {
      triggerToast("No backpack items nearby. Stand next to glowing pulses!", "info");
    }
  };

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current[key] = true;

      // Check if user is typing in form inputs / textareas to prevent taking over normal text inputs
      const targetTag = (e.target as HTMLElement)?.tagName?.toUpperCase();
      const isInput = targetTag === 'INPUT' || targetTag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;

      if (editorEnabled && isDevUnlocked && !isInput) {
        if (key === 'd') {
          e.preventDefault();
          setEditorMode('collisions');
          setEditorTool('draw');
          triggerToast("Draw Mode active: Click & drag on canvas to place collision boxes", "info");
          return;
        } else if (key === 's') {
          e.preventDefault();
          setEditorMode('collisions');
          setEditorTool('select');
          triggerToast("Select / Drag Mode active: Click blocks of room objects to drag or delete them.", "info");
          return;
        } else if (key === 'delete' || key === 'backspace') {
          e.preventDefault();
          if (selectedBoundaryId) {
            handleDeleteSelected();
          } else {
            triggerToast("No boundary selected to delete. Select a shape with 'S' first!", "info");
          }
          return;
        }
      }

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' ', 'escape'].includes(key)) {
        e.preventDefault();
      }

      if (key === 'escape') {
        handleRestart();
      }

      if (key === 'e') {
        packNearestItem();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current[key] = false;
    };

    const handleBlur = () => {
      keysPressed.current = {};
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [items, packedIds, gameStatus, currentScene, editorEnabled, isDevUnlocked, selectedBoundaryId, boundaries, editorMode]);

  // Main Canvas Physics/Rendering engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameStatus !== 'playing') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const tick = () => {
      if (!isRunning) return;

      const player = playerRef.current;
      
      // Calculate Wading Physics Speed modifiers
      let currentVelocityMultiplier = 1.0;

      if (currentScene === 'inside') {
        // Evaluate dynamic room height offsets inside
        let RoomElevation = 0;
        ROOMS.forEach(room => {
          if (
            player.x >= room.bounds.x &&
            player.x <= room.bounds.x + room.bounds.w &&
            player.y >= room.bounds.y &&
            player.y <= room.bounds.y + room.bounds.h
          ) {
            RoomElevation = room.elevation;
          }
        });

        const rawWaterHeight = (floodLevel / 100) * 1.5 + RoomElevation; 
        const waterDepth = Math.max(0, Math.min(1.8, rawWaterHeight));
        if (waterDepth > 0.05) {
          // Slowed down heavily by indoor chest wading
          currentVelocityMultiplier = Math.max(0.3, 1.0 - (waterDepth / 1.4));
        }
      } else {
        // Outside scene (The Flood-swept Street!)
        // CONSTANT baseline wading penalty, PLUS severe luggage load slowdown!
        // Carrying 6.0kg of heavy goods drops your speed dramatically in deep street tides
        const weightSlowdown = currentWeight * 0.095; // maximum weight leads to ~57% speed drop
        currentVelocityMultiplier = Math.max(0.24, 0.65 - weightSlowdown);
      }

      const activeBaseSpeed = currentScene === 'inside' ? 4.1 : 3.6;
      const speed = activeBaseSpeed * currentVelocityMultiplier;

      let dx = 0;
      let dy = 0;

      if (!editorEnabled) {
        if (keysPressed.current['w'] || keysPressed.current['arrowup']) dy -= speed;
        if (keysPressed.current['s'] || keysPressed.current['arrowdown']) dy += speed;
        if (keysPressed.current['a'] || keysPressed.current['arrowleft']) dx -= speed;
        if (keysPressed.current['d'] || keysPressed.current['arrowright']) dx += speed;

        if (dx !== 0 && dy !== 0) {
          dx *= 0.70715;
          dy *= 0.70715;
        }

        // Check player motion legs shuffling and facing angles
        if (dx !== 0 || dy !== 0) {
          player.isMoving = true;
          player.legAngle += 0.28;
          player.angle = Math.atan2(dy, dx); // smooth flashlight angle updates
        } else {
          player.isMoving = false;
          player.legAngle = 0;
        }
      } else {
        player.isMoving = false;
        player.legAngle = 0;
      }

      // X-Axis Sliding Collision Block Check
      let nextX = player.x + dx;
      if (nextX < player.r) nextX = player.r;
      if (nextX > 800 - player.r) nextX = 800 - player.r;

      let hitWallX = false;
      // 1. Check user custom boundaries for BOTH scenes
      for (const shape of boundariesRef.current) {
        if (shape.type === 'box') {
          const cx = Math.max(shape.x, Math.min(nextX, shape.x + (shape.width ?? 0)));
          const cy = Math.max(shape.y, Math.min(player.y, shape.y + (shape.height ?? 0)));
          const distSq = (nextX - cx) * (nextX - cx) + (player.y - cy) * (player.y - cy);
          if (distSq < player.r * player.r) {
            hitWallX = true;
            break;
          }
        } else {
          const sDx = nextX - shape.x;
          const sDy = player.y - shape.y;
          const distSq = sDx * sDx + sDy * sDy;
          const minDist = player.r + (shape.radius ?? 0);
          if (distSq < minDist * minDist) {
            hitWallX = true;
            break;
          }
        }
      }

      // 2. Extra street obstacles for outside scene
      if (!hitWallX && currentScene === 'outside') {
        for (const box of OUTSIDE_OBSTACLES) {
          const cx = Math.max(box.x, Math.min(nextX, box.x + box.w));
          const cy = Math.max(box.y, Math.min(player.y, box.y + box.h));
          const distSq = (nextX - cx) * (nextX - cx) + (player.y - cy) * (player.y - cy);
          if (distSq < player.r * player.r) {
            hitWallX = true;
            break;
          }
        }
      }
      if (!hitWallX) player.x = nextX;

      // Y-Axis Sliding Collision Block Check
      let nextY = player.y + dy;
      if (nextY < player.r) nextY = player.r;
      if (nextY > 600 - player.r) nextY = 600 - player.r;

      let hitWallY = false;
      // 1. Check user custom boundaries for BOTH scenes
      for (const shape of boundariesRef.current) {
        if (shape.type === 'box') {
          const cx = Math.max(shape.x, Math.min(player.x, shape.x + (shape.width ?? 0)));
          const cy = Math.max(shape.y, Math.min(nextY, shape.y + (shape.height ?? 0)));
          const distSq = (player.x - cx) * (player.x - cx) + (nextY - cy) * (nextY - cy);
          if (distSq < player.r * player.r) {
            hitWallY = true;
            break;
          }
        } else {
          const sDx = player.x - shape.x;
          const sDy = nextY - shape.y;
          const distSq = sDx * sDx + sDy * sDy;
          const minDist = player.r + (shape.radius ?? 0);
          if (distSq < minDist * minDist) {
            hitWallY = true;
            break;
          }
        }
      }

      // 2. Extra street obstacles for outside scene
      if (!hitWallY && currentScene === 'outside') {
        for (const box of OUTSIDE_OBSTACLES) {
          const cx = Math.max(box.x, Math.min(player.x, box.x + box.w));
          const cy = Math.max(box.y, Math.min(nextY, box.y + box.h));
          const distSq = (player.x - cx) * (player.x - cx) + (nextY - cy) * (nextY - cy);
          if (distSq < player.r * player.r) {
            hitWallY = true;
            break;
          }
        }
      }
      if (!hitWallY) player.y = nextY;

      // TRANSIT CHECK: Transition Trigger from Inside to Outside the House
      if (currentScene === 'inside') {
        const doorOpeningY = player.y >= 490 && player.y <= 550;
        const reachedDoorway = player.x >= 555 && doorOpeningY;
        if (reachedDoorway) {
          playRetroSound('scene_change');
          setCurrentScene('outside');
          triggerToast("Escaped through front doorway! Wading Sweep into the heavy rain storm!", "success");
          // Reset player x, y coordinate at Top-Left of high rain street scene
          player.x = 75;
          player.y = 80;
          player.angle = Math.PI / 4; // look down-right
        }
      } else {
        // VICTORY WIN CHECK outside: stand on the rescue vessel region
        const touchedRescueVessel = player.x >= 630 && player.y >= 445;
        if (touchedRescueVessel) {
          setGameStatus('evacuated');
          playRetroSound('win');
          isRunning = false;
          return;
        }
      }

      // CLEAR & RENDERS CANVASES
      ctx.clearRect(0, 0, 800, 600);

      // ================= RENDERING SCENE 1: INSIDE THE HOUSE =================
      if (currentScene === 'inside') {
        if (houseBgLoaded && houseBgImgRef.current) {
          ctx.drawImage(houseBgImgRef.current, 0, 0, 800, 600);
        } else {
          // Elegant procedural fallback background
          ctx.fillStyle = '#0f172a'; // rich dark indigo fallback background
          ctx.fillRect(0, 0, 800, 600);

          // Paint outlines of standard rects if asset fails (using our active boundaries list)
          boundariesRef.current.forEach(shape => {
            if (shape.type === 'box') {
              ctx.fillStyle = 'rgba(148, 163, 184, 0.15)';
              ctx.fillRect(shape.x, shape.y, shape.width ?? 0, shape.height ?? 0);
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
              ctx.lineWidth = 1;
              ctx.strokeRect(shape.x, shape.y, shape.width ?? 0, shape.height ?? 0);
              
              ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
              ctx.font = 'extrabold 8px monospace';
              if (shape.name) {
                ctx.fillText(shape.name.toUpperCase(), shape.x + 8, shape.y + 16);
              }
            }
          });
        }

        // DRAW PLACED ITEMS ON TOP OF BACKGROUND
        const activePlacedItems = placedItemsRef.current || [];
        activePlacedItems.forEach(it => {
          if (!it) return;
          const imgType = it.type || '';
          const img = itemAssetsRef.current ? itemAssetsRef.current[imgType] : null;
          const itemX = typeof it.x === 'number' ? it.x : 0;
          const itemY = typeof it.y === 'number' ? it.y : 0;
          const itemW = typeof it.width === 'number' ? it.width : 32;
          const itemH = typeof it.height === 'number' ? it.height : 32;

          try {
            if (img && img.complete && img.naturalWidth > 0 && itemW > 0 && itemH > 0) {
              ctx.drawImage(img, itemX - itemW / 2, itemY - itemH / 2, itemW, itemH);
            } else {
              ctx.fillStyle = '#fbbf24';
              ctx.fillRect(itemX - itemW / 2, itemY - itemH / 2, itemW || 32, itemH || 32);
            }
          } catch (err) {
            console.warn("Failed drawing placed item asset image, drawing fallback square instead:", err);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(itemX - itemW / 2, itemY - itemH / 2, itemW || 32, itemH || 32);
          }
        });

        // DRAW FRONT DOORWAY FLASHING EXIT SIGN (y: 490 to 550 along wall line x: 560)
        ctx.save();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.fillRect(535, 490, 40, 60);

        const flashPulse = Math.floor(Date.now() / 320) % 2 === 0;
        ctx.strokeStyle = flashPulse ? '#10b981' : '#34d399';
        ctx.lineWidth = 3;
        ctx.strokeRect(535, 490, 40, 60);

        ctx.fillStyle = 'white';
        ctx.font = 'extrabold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STREET', 555, 514);
        ctx.fillText('EXIT ▶', 555, 532);
        ctx.restore();

        // DRAW UNPACKED SAVED GO-BAG ITEMS WITH ADVANCED 16-BIT Programmatic Pixel Art
        items.forEach(it => {
          if (packedIds.includes(it.id)) return;

          // Highlight color-coded glowing target rings (orange, red, yellow, blue, green, etc.)
          const radarSpread = (Math.sin(Date.now() / 150) + 1) / 2;
          ctx.beginPath();
          ctx.arc(it.x, it.y, 16 + radarSpread * 8, 0, Math.PI * 2);
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 2.0;
          ctx.stroke();

          // Draw highly detailed top-down pixel art sprite over the target ring!
          drawPixelSprite(ctx, it.iconType, it.x, it.y);

          // Interaction standby overlay instruction bubble
          const distToHero = Math.sqrt((player.x - it.x) ** 2 + (player.y - it.y) ** 2);
          if (distToHero <= 65) {
            ctx.save();
            const line1 = it.name;
            const line2 = "Press [E] to Pack";

            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            const w1 = ctx.measureText(line1).width;
            const w2 = ctx.measureText(line2).width;
            const bubbleWidth = Math.max(w1, w2) + 16;
            const bubbleHeight = 28;

            const bx = it.x - bubbleWidth / 2;
            const by = it.y - 48;

            // Draw custom premium pixel-art style chat/tooltip bubble
            ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'; // translucent dark slate
            ctx.fillRect(bx, by, bubbleWidth, bubbleHeight);

            ctx.strokeStyle = it.color; // highlighted color coded border matching the target ring
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx, by, bubbleWidth, bubbleHeight);

            // Text alignment
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Draw Item Name in bold highlight
            ctx.fillStyle = '#f8fafc'; // close to pure white
            ctx.fillText(line1, it.x, by + 8);

            // Draw Action guide
            ctx.fillStyle = '#38bdf8'; // glowing sky-blue
            ctx.font = '8px "JetBrains Mono", monospace';
            ctx.fillText(line2, it.x, by + 20);

            // Elegant little anchor triangle pointing to the item
            ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
            ctx.beginPath();
            ctx.moveTo(it.x - 4, by + bubbleHeight);
            ctx.lineTo(it.x + 4, by + bubbleHeight);
            ctx.lineTo(it.x, by + bubbleHeight + 4);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = it.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(it.x - 4, by + bubbleHeight);
            ctx.lineTo(it.x, by + bubbleHeight + 4);
            ctx.lineTo(it.x + 4, by + bubbleHeight);
            ctx.stroke();

            ctx.restore();
          }
        });
      }

      // ================= RENDERING SCENE 2: OUTSIDE FLOODED STREET =================
      if (currentScene === 'outside') {
        // Deep storm water river background rendering
        ctx.fillStyle = '#101c2c';
        ctx.fillRect(0, 0, 800, 600);

        // Drawing sidewalk curb lanes
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 110);
        ctx.lineTo(800, 110);
        ctx.moveTo(0, 480);
        ctx.lineTo(800, 480);
        ctx.stroke();

        ctx.fillStyle = '#162334';
        ctx.fillRect(0, 0, 800, 110);
        ctx.fillRect(0, 480, 800, 120);

        // Severe flood flows movement lines across the screen represent sweeping rapids
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 1.5;
        const streetRiverFlowOffset = (Date.now() / 140) % 65;
        for (let rowY = 130; rowY < 480; rowY += 35) {
          ctx.beginPath();
          for (let stepX = -60; stepX <= 860; stepX += 40) {
            const adjustedX = stepX + streetRiverFlowOffset;
            const curveY = rowY + Math.sin(adjustedX * 0.05) * 5;
            if (stepX === -60) ctx.moveTo(adjustedX, curveY);
            else ctx.lineTo(adjustedX, curveY);
          }
          ctx.stroke();
        }

        // DRAW DEBRIS OBSTACLES (submersed cars, warning drums, utility pole, trash)
        OUTSIDE_OBSTACLES.forEach(box => {
          ctx.save();
          // Drop shadows in dark street waters
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.fillRect(box.x + 3, box.y + 6, box.w, box.h);

          if (box.name === 'Submerged Sedan') {
            // Draw nice detailed outline of sedan car
            ctx.fillStyle = '#334155'; // Dark grey submersed metal body
            ctx.fillRect(box.x, box.y, box.w, box.h);
            ctx.fillStyle = '#1e293b'; // Glass windshield
            ctx.fillRect(box.x + 20, box.y + 5, box.w - 40, box.h - 55);
            ctx.fillStyle = '#475569'; // hood
            ctx.fillRect(box.x + 10, box.y + box.h - 25, box.w - 20, 20);

            // Flashing yellow hazard headlights indicator
            const flashHazardsOn = Math.floor(Date.now() / 400) % 2 === 0;
            ctx.fillStyle = flashHazardsOn ? '#f59e0b' : '#3c2502';
            ctx.beginPath();
            ctx.arc(box.x + 20, box.y + box.h - 8, 4, 0, Math.PI * 2); // left headlight
            ctx.arc(box.x + box.w - 20, box.y + box.h - 8, 4, 0, Math.PI * 2); // right headlight
            ctx.fill();

            if (flashHazardsOn) {
              ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(box.x + 20, box.y + box.h - 8, 12, 0, Math.PI * 2);
              ctx.arc(box.x + box.w - 20, box.y + box.h - 8, 12, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          else if (box.name === 'Fallen Utility Pole') {
            // Dark log pole with wires crossing
            ctx.fillStyle = '#451a03'; // Wooden trunk
            ctx.fillRect(box.x + 15, box.y, 15, box.h);
            ctx.fillStyle = '#22252a'; // T-bar attachment top
            ctx.fillRect(box.x, box.y + 35, 45, 8);

            // Metallic copper coils wires
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(box.x, box.y + 39);
            ctx.bezierCurveTo(box.x - 20, box.y + 120, box.x - 5, box.y + 200, box.x - 30, box.y + 260);
            ctx.stroke();
          }
          else if (box.name === 'Floating Logs') {
            // Set of 3 round logs bound together
            ctx.fillStyle = '#7c2d12'; // Log 1
            ctx.fillRect(box.x, box.y + 5, box.w, 15);
            ctx.fillStyle = '#9a3412'; // Log 2
            ctx.fillRect(box.x + 15, box.y + 20, box.w - 15, 14);
            ctx.fillStyle = '#7c2d12'; // Log 3
            ctx.fillRect(box.x + 5, box.y + 34, box.w - 10, 15);

            // Ring textures on logs endings
            ctx.strokeStyle = '#451a03';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(box.x, box.y + 5, box.w, 15);
            ctx.strokeRect(box.x + 15, box.y + 20, box.w - 15, 14);
          }
          else if (box.name === 'Dumpster Bin') {
            // Dark green rusty container
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(box.x, box.y, box.w, box.h);
            ctx.strokeStyle = '#047857';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(box.x, box.y, box.w, box.h);

            // Striped yellow alert ribbon
            ctx.fillStyle = '#eab308';
            ctx.fillRect(box.x + 10, box.y + 15, box.w - 20, 8);
            ctx.fillStyle = '#1e293b'; // black stripes
            for (let stripesX = box.x + 15; stripesX < box.x + box.w - 15; stripesX += 16) {
              ctx.beginPath();
              ctx.moveTo(stripesX, box.y + 15);
              ctx.lineTo(stripesX + 6, box.y + 23);
              ctx.lineTo(stripesX + 10, box.y + 23);
              ctx.lineTo(stripesX + 4, box.y + 15);
              ctx.closePath();
              ctx.fill();
            }
          }
          else if (box.name === 'Silt Barricades') {
            // Orange warning stripes block
            ctx.fillStyle = '#ea580c';
            ctx.fillRect(box.x, box.y, box.w, box.h);
            ctx.fillStyle = '#ffffff'; // white accent blocks
            ctx.fillRect(box.x + 10, box.y + 10, box.w - 20, 15);
            ctx.fillRect(box.x + 10, box.y + box.h - 25, box.w - 20, 15);
          }
          else {
            ctx.fillStyle = '#111827';
            ctx.fillRect(box.x, box.y, box.w, box.h);
          }

          // Descriptive name tags
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.font = 'extrabold 8px monospace';
          ctx.fillText(box.name.toUpperCase(), box.x + 8, box.y + box.h / 2 + 3);
          ctx.restore();
        });

        // DRAW GLOWING FLASHER RESCUE RAFT BOAT (BOTTOM-RIGHT)
        ctx.save();
        const rescueBoatX = 640;
        const rescueBoatY = 460;

        // Raft shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(rescueBoatX + 4, rescueBoatY + 4, 130, 80);

        // Inflatable Orange Tube Outer capsules
        ctx.fillStyle = '#ea580c'; // International evacuation orange
        ctx.strokeStyle = '#ffedd5';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(rescueBoatX + 65, rescueBoatY + 40, 60, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner safe capsule deck
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.ellipse(rescueBoatX + 65, rescueBoatY + 40, 48, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        // High frequency flasher warning beacon
        const beaconAlertOn = Math.floor(Date.now() / 250) % 2 === 0;
        ctx.beginPath();
        ctx.arc(rescueBoatX + 10, rescueBoatY + 40, 5, 0, Math.PI * 2);
        ctx.fillStyle = beaconAlertOn ? '#34d399' : '#047857'; // Brilliant emerald beacon
        ctx.fill();

        if (beaconAlertOn) {
          ctx.beginPath();
          ctx.arc(rescueBoatX + 10, rescueBoatY + 40, 18, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.fillStyle = 'white';
        ctx.font = 'extrabold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RESCUE RAFT', rescueBoatX + 66, rescueBoatY + 36);
        ctx.fillText('EXIT DOCK ▶▶', rescueBoatX + 66, rescueBoatY + 48);

        ctx.restore();
      }

      // Draw active boundary collision shapes (for debug and editor visibility) on top of whichever scene is rendered
      if (editorEnabled || showBoundariesOverlay) {
        ctx.save();
        boundariesRef.current.forEach(shape => {
          const isSelected = shape.id === selectedBoundaryId;
          if (shape.type === 'box') {
            ctx.fillStyle = isSelected ? 'rgba(239, 68, 68, 0.55)' : 'rgba(239, 68, 68, 0.35)'; // Red translucent
            ctx.fillRect(shape.x, shape.y, shape.width ?? 0, shape.height ?? 0);
            
            if (isSelected) {
              ctx.strokeStyle = '#fbbf24'; // Premium gold selection border
              ctx.lineWidth = 2.5;
              ctx.setLineDash([4, 4]);
              ctx.strokeRect(shape.x - 1, shape.y - 1, (shape.width ?? 0) + 2, (shape.height ?? 0) + 2);
              ctx.setLineDash([]);

              if (editorTool === 'select') {
                ctx.save();
                ctx.fillStyle = '#fbbf24';
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 1.5;
                const hSize = 10;
                const hx = shape.x + (shape.width ?? 0);
                const hy = shape.y + (shape.height ?? 0);
                ctx.fillRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
                ctx.strokeRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
                ctx.restore();
              }
            } else {
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(shape.x, shape.y, shape.width ?? 0, shape.height ?? 0);
            }

            // Print shape names if they exist
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            if (shape.name) {
              ctx.fillText(shape.name.toUpperCase(), shape.x + 5, shape.y + 13);
            }
          } else {
            ctx.beginPath();
            ctx.arc(shape.x, shape.y, shape.radius ?? 0, 0, Math.PI * 2);
            ctx.fillStyle = isSelected ? 'rgba(239, 68, 68, 0.55)' : 'rgba(239, 68, 68, 0.35)';
            ctx.fill();
            
            if (isSelected) {
              ctx.beginPath();
              ctx.arc(shape.x, shape.y, (shape.radius ?? 0) + 1, 0, Math.PI * 2);
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 2.5;
              ctx.setLineDash([4, 4]);
              ctx.stroke();
              ctx.setLineDash([]);

              if (editorTool === 'select') {
                ctx.save();
                ctx.fillStyle = '#fbbf24';
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 1.5;
                const hSize = 10;
                const hx = shape.x + (shape.radius ?? 0);
                const hy = shape.y;
                ctx.fillRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
                ctx.strokeRect(hx - hSize / 2, hy - hSize / 2, hSize, hSize);
                ctx.restore();
              }
            } else {
              ctx.beginPath();
              ctx.arc(shape.x, shape.y, shape.radius ?? 0, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            if (shape.name) {
              ctx.fillText(shape.name.toUpperCase(), shape.x - (shape.radius ?? 0) + 5, shape.y + 3);
            }
          }
        });
        ctx.restore();
      }

      // Draw temp click-and-drag shape preview
      if (editorEnabled && dragStart && dragCurrent) {
        ctx.save();
        if (editorShapeType === 'box') {
          const tempX = Math.min(dragStart.x, dragCurrent.x);
          const tempY = Math.min(dragStart.y, dragCurrent.y);
          const tempW = Math.abs(dragStart.x - dragCurrent.x);
          const tempH = Math.abs(dragStart.y - dragCurrent.y);

          ctx.fillStyle = 'rgba(59, 130, 246, 0.4)'; // blue translucent for active drag
          ctx.fillRect(tempX, tempY, tempW, tempH);
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 2;
          ctx.strokeRect(tempX, tempY, tempW, tempH);
        } else {
          const tempR = Math.round(Math.hypot(dragCurrent.x - dragStart.x, dragCurrent.y - dragStart.y));
          ctx.beginPath();
          ctx.arc(dragStart.x, dragStart.y, tempR, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
          ctx.fill();
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // ================= 9. PLY HERO RENDERER =================
      // Water footprint ripples around hero wader
      const deltaFootwaves = (Date.now() / 160) % 3;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + deltaFootwaves * 5, 0, Math.PI * 2);
      ctx.strokeStyle = currentScene === 'inside' 
        ? `rgba(147, 197, 253, ${0.65 - deltaFootwaves / 3})` 
        : `rgba(96, 165, 250, ${0.55 - deltaFootwaves / 3})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // DYNAMIC CO-AXIAL FLASHLIGHT CONE (Rotates as they turn)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      // Flashlight sweep cone width (0.32 radians angle around rotation direction player.angle)
      ctx.arc(
        player.x, 
        player.y, 
        currentScene === 'inside' ? 85 : 120, // longer beam in outside storm darkness help navigation!
        player.angle - 0.28, 
        player.angle + 0.28
      );
      ctx.closePath();
      const torchGradient = ctx.createRadialGradient(
        player.x, 
        player.y, 
        3, 
        player.x, 
        player.y, 
        currentScene === 'inside' ? 85 : 120
      );
      torchGradient.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      torchGradient.addColorStop(0.5, 'rgba(254, 240, 138, 0.15)');
      torchGradient.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = torchGradient;
      ctx.fill();
      ctx.restore();

      // Walking shuffler mini legs animation
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 4;

      if (player.isMoving) {
        const oscMovement = Math.sin(player.legAngle) * 5;
        // Left Foot
        ctx.beginPath();
        ctx.arc(player.x - 6, player.y + 11 + oscMovement, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        // Right Foot
        ctx.beginPath();
        ctx.arc(player.x + 6, player.y + 11 - oscMovement, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(player.x - 5, player.y + 12, 4.5, 0, Math.PI * 2);
        ctx.arc(player.x + 5, player.y + 12, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // High-Vis Neon Orange flotation jacket body circle
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c'; // Neon evacaution jacket orange
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Silver retro reflective straps visual detail
      ctx.fillStyle = '#e2e8f0'; // silver tape
      ctx.fillRect(player.x - 8, player.y - 3, 16, 2.5);
      ctx.fillRect(player.x - 8, player.y + 3, 16, 2.5);

      // Carried backpack
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(player.x - 9, player.y - 11, 18, 6.5);
      ctx.strokeStyle = currentWeight > 4.5 ? '#ef4444' : '#10b981'; // alert if overburdened
      ctx.lineWidth = 1;
      ctx.strokeRect(player.x - 9, player.y - 11, 18, 6.5);

      // White hardhat helmet visor
      ctx.beginPath();
      ctx.arc(player.x, player.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15'; // yellow safety cap
      ctx.fill();
      ctx.fillStyle = '#1e3a8a'; // custom vision safety visor
      ctx.fillRect(player.x - 3.5, player.y - 1, 7, 3);
      ctx.restore();

      // ================= GLOBAL RAIN FALL EFFECT OVERLAY =================
      if (currentScene === 'outside') {
        ctx.strokeStyle = 'rgba(156, 163, 175, 0.36)';
        ctx.lineWidth = 1.1;
        for (let rParticle = 0; rParticle < 50; rParticle++) {
          // Sync rain movement based on millisecond timestamp variables
          const rx = (Math.sin(rParticle * 15.3 + Date.now() * 0.008) * 0.5 + 0.5) * 800;
          const ry = ((rParticle * 12.8 + Date.now() * 0.72) % 600);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 7, ry + 15); // blow angle slight leftward skew wind direction
          ctx.stroke();
        }
      }

      // ================= 10. SUBTLE ARCHED RETRO PIXEL-ART BORDER =================
      ctx.save();
      ctx.strokeStyle = '#1e293b'; // dark steel outer casing frame
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 792, 592);

      ctx.strokeStyle = '#38bdf8'; // glossy light blue neon line inlay
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, 784, 584);

      // Gold reinforcement rivets at four corners matching arcade screens
      const drawCornerRivet = (rx: number, ry: number) => {
        ctx.fillStyle = '#f59e0b'; // golden seal
        ctx.fillRect(rx - 3, ry - 3, 6, 6);
        ctx.fillStyle = '#ffffff'; // light glint highlight
        ctx.fillRect(rx - 2, ry - 2, 2, 2);
        ctx.fillStyle = '#7c2d12'; // deep shadow shading
        ctx.fillRect(rx + 1, ry + 1, 2, 2);
      };
      drawCornerRivet(8, 8);
      drawCornerRivet(792, 8);
      drawCornerRivet(8, 592);
      drawCornerRivet(792, 592);
      ctx.restore();

      animationFrameId.current = requestAnimationFrame(tick);
    };

    animationFrameId.current = requestAnimationFrame(tick);
    return () => {
      isRunning = false;
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [items, packedIds, floodLevel, gameStatus, activeTab, currentScene, currentWeight, boundaries, editorEnabled, editorTool, selectedBoundaryId, showBoundariesOverlay, editorShapeType, dragStart, dragCurrent]);

  return (
    <div id="flood-evacuation-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* 1. UPPER UTILITY NAVBAR */}
      <header className="bg-slate-900 border-b border-slate-800 py-4 px-6 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/20 text-blue-400 p-2.5 rounded-2xl border border-blue-500/30 animate-pulse">
              <Backpack className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                Flood Evacuation Challenge
                <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/25 py-0.5 px-2 rounded-full font-bold">Pixel Hydrology V2</span>
              </h1>
              <p className="text-xs text-slate-400">Evaluate street rapids, block obstacles, and lightweight pack limits in 2 scenes (Inside / Outside)</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentScene !== 'menu' && (
              <button
                id="quit-game-btn"
                onClick={handleRestart}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-extrabold text-xs rounded-xl border border-rose-500/30 transition flex items-center gap-1.5 cursor-pointer shadow-md"
                title="Stop game and return to Main Menu [ESC]"
              >
                <Home className="w-4 h-4 shrink-0 animate-pulse" /> STOP & MENU
              </button>
            )}

            <button
              onClick={() => setIsMuted(prev => !prev)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
              title={isMuted ? "Unmute sound notes" : "Mute audio sound"}
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
            </button>

            <button
              id="gobag-manual-btn"
              onClick={() => setShowLearnMore(true)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <Info className="w-4 h-4" /> Go-Bag Hydrology Manual
            </button>
          </div>
        </div>
      </header>

      {/* 2. LEVEL STATS DOCK */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COMPONENT: CORE CANVAS SCREEN AND NOTIFIERS */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          
          {/* FLOOD LEVEL & TIMER WARNING TRACKER */}
          {currentScene !== 'menu' && (
            <div className="w-full bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl flex justify-between items-center gap-4 shadow-xl z-10 font-sans">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] text-slate-400 uppercase tracking-widest font-mono font-bold flex items-center gap-2">
                    <span>STORM SURGE WATER PROGRESS</span>
                    <span className="text-white">•</span>
                    <span className="text-emerald-400 font-extrabold">RELAXED MODE</span>
                    <span className="text-white">•</span>
                    <span className="text-sky-400">SCENE: {currentScene.toUpperCase()}</span>
                  </div>
                  <div className="font-mono text-[11px] text-white font-extrabold truncate">
                    🟢 Water rising paused! Pack all items and explore the top-down pixel art with peace of mind.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs font-bold text-emerald-400">PAUSED</span>
                <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-350"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border-4 border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col xl:flex-row">
            
            {/* CANVAS WRAPPER */}
            <div className="relative flex-1 bg-slate-950 min-w-0" style={{ maxWidth: '800px' }}>

              {/* SCENE MENU / TITLE SCREEN */}
              <AnimatePresence>
                {currentScene === 'menu' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-30 flex flex-col justify-center items-center p-6 text-center"
                  >
                    <div className="max-w-lg flex flex-col items-center">
                      <div className="bg-sky-500/10 text-sky-400 p-4 rounded-3xl border border-sky-500/20 mb-4 animate-pulse">
                        <Compass className="w-9 h-9" />
                      </div>
                      
                      <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2 uppercase font-sans">
                        STORM EVACUATION CHALLENGE v2
                      </h2>
                      <p className="text-slate-300 text-xs mb-6 max-w-md leading-relaxed font-sans">
                        A fast-spreading flash mud-slide is flooding your home street! Lower room levels inundate first. Select up to <b>6.0 kg of high-utility essential tools</b> inside, then wade through the heavy deep rain storm outside to reach the rescue raft!
                      </p>

                      {/* Quick scene layout breakdown */}
                      <div className="grid grid-cols-2 gap-3 w-full mb-6 text-left">
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                          <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Scene 1: Inside house
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            Step around Bedroom, Kitchen and Hallways. Stand near key assets and click E to Pack. Avoid heavy toys or books that tire you.
                          </p>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                          <div className="text-[10px] text-sky-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5" /> Scene 2: Rain street
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            Wade out into windstorm floods. Dodging sunken cars, logs and poles. Heavy cargo will penalize and drop your speed!
                          </p>
                        </div>
                      </div>

                      <div className="bg-slate-900/60 p-3 rounded-xl w-full text-xs text-left mb-6 border border-slate-800">
                        <div className="text-slate-400 font-mono text-[11px] mb-1">🎮 Control Shortcuts:</div>
                        <div className="grid grid-cols-2 text-[10px] text-slate-400 font-mono">
                          <div>• Movement: <span className="text-white">WASD / ARROWS</span></div>
                          <div>• Action Pack: <span className="text-sky-400">E key</span></div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 w-full">
                        <button
                          id="start-normal-btn"
                          onClick={() => startGame('normal')}
                          className="flex-1 py-3 bg-blue-600 hover:bg-blue-550 text-white font-extrabold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 text-xs uppercase cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-white" /> Start Normal Surge
                        </button>
                        <button
                          id="start-hard-btn"
                          onClick={() => startGame('hard')}
                          className="flex-1 py-3 bg-red-650 hover:bg-red-605 text-white font-extrabold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-red-950/40 text-xs uppercase cursor-pointer"
                        >
                          <AlertTriangle className="w-4 h-4" /> Severe Surge (Hard)
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* LEVEL CANVAS ELEMENT */}
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                tabIndex={0}
                onClick={() => canvasRef.current?.focus()}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                className="block w-full h-[450px] sm:h-[600px] bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Developer Control Panel */}
            {isDevPanelCollapsed ? (
              <div 
                id="dev-control-panel-collapsed"
                onClick={() => setIsDevPanelCollapsed(false)}
                className="w-full xl:w-14 h-14 xl:h-[600px] bg-slate-900 border-t xl:border-t-0 xl:border-l border-slate-800 p-3 xl:p-4 flex xl:flex-col items-center justify-between xl:justify-center gap-4 text-slate-100 shrink-0 font-sans z-15 backdrop-blur-md cursor-pointer hover:bg-slate-850 transition-all duration-300"
                title="Expand developer collision boundary tools (Requires administrator password)"
              >
                <div className="flex xl:flex-col items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 hidden xl:block" style={{ writingMode: 'vertical-lr' }}>
                    DEV TOOLS
                  </span>
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400 xl:hidden">
                    DEV PANEL (CLICK TO UNLOCK)
                  </span>
                </div>
                <div>
                  <ChevronUp className="w-4 h-4 text-slate-500 xl:hidden animate-bounce" />
                  <ChevronDown className="w-4 h-4 text-slate-500 hidden xl:block rotate-90" />
                </div>
              </div>
            ) : (
              <div id="dev-control-panel" className="w-full xl:w-80 bg-slate-900/90 border-t xl:border-t-0 xl:border-l border-slate-800 p-5 flex flex-col gap-4 text-slate-100 shrink-0 font-sans z-10 backdrop-blur-md max-h-[600px] overflow-y-auto scrollbar-thin">
                {!isDevUnlocked ? (
                  /* Password Access Lock Screen */
                  <form onSubmit={handleVerifyPassword} className="flex flex-col gap-4 h-full my-auto py-2 w-full">
                    <div className="border-b border-slate-850 pb-2 flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" /> Access Locked
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsDevPanelCollapsed(true)}
                        className="text-[10px] text-slate-400 hover:text-white cursor-pointer font-bold animate-pulse"
                      >
                        CLOSE
                      </button>
                    </div>

                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <div className="p-3.5 bg-amber-500/10 border border-amber-500/35 rounded-full mb-3 text-amber-400 shadow-md shadow-amber-500/5 animate-pulse">
                        <Lock className="w-6 h-6" />
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wide">Authentication Required</h3>
                      <p className="text-[10px] text-slate-400 mt-1 lines-relaxed max-w-[200px]" style={{ margin: '0.25rem auto' }}>
                        Drawing and permanent save access are locked. Enter administrator code.
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Admin Password
                      </label>
                      <div className="relative">
                        <input
                          id="dev-password-input"
                          type={showPassword ? "text" : "password"}
                          value={passwordValue}
                          onChange={(e) => {
                            setPasswordValue(e.target.value);
                            setPasswordError('');
                          }}
                          placeholder="Enter password..."
                          required
                          className="w-full pl-3 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-white placeholder-slate-655 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(prev => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {passwordError && (
                        <span className="text-[10px] text-rose-500 font-bold mt-1">
                          ⚠️ {passwordError}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 mt-2">
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-550 text-white font-extrabold text-xs rounded-xl border border-blue-500/25 active:scale-95 transition flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider cursor-pointer font-sans"
                      >
                        <Unlock className="w-3.5 h-3.5" /> Unlock System
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsDevPanelCollapsed(true);
                          setPasswordValue('');
                          setPasswordError('');
                        }}
                        className="w-full py-2 bg-slate-950 hover:bg-slate-850 text-slate-400 font-bold text-xs rounded-xl border border-slate-850 active:scale-95 transition flex items-center justify-center gap-1 cursor-pointer font-sans"
                      >
                        Collapse Options
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Expanded Controls (Unlocked) */
                  <>
                    <div className="border-b border-slate-850 pb-3 flex items-center justify-between">
                      <span className="font-black text-sm text-amber-400 uppercase tracking-tight flex items-center gap-1.5">
                        <Activity className="w-4 h-4 shrink-0 animate-pulse" /> Developer Panel
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setIsDevUnlocked(false);
                            setEditorEnabled(false);
                            setSelectedBoundaryId(null);
                            setIsDevPanelCollapsed(true);
                            triggerToast("Developer tools locked and collapsed.", "info");
                          }}
                          className="px-2 py-0.5 bg-rose-950/40 hover:bg-rose-900/60 text-[9px] text-rose-400 font-mono font-bold border border-rose-900/40 rounded transition flex items-center gap-1 cursor-pointer"
                          title="Lock developer panel"
                        >
                          <Lock className="w-2.5 h-2.5" /> LOCK
                        </button>
                        <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-850 border border-slate-750 px-2 py-0.5 rounded">
                          v2.0-EDITOR
                        </span>
                      </div>
                    </div>

              {/* Toggles (Editor & Overlay) */}
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col gap-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    id="enable-editor-mode-checkbox"
                    type="checkbox"
                    checked={editorEnabled}
                    onChange={(e) => {
                      setEditorEnabled(e.target.checked);
                      if (e.target.checked) {
                        triggerToast("Level Editor Active: Pause/Draw/Drag boundaries.", "info");
                      } else {
                        setSelectedBoundaryId(null);
                        triggerToast("Returning to game mode.", "success");
                      }
                    }}
                    className="w-4.5 h-4.5 rounded border-slate-800 text-blue-500 focus:ring-blue-500 bg-slate-900 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-200 group-hover:text-amber-400 transition">
                    Enable Editor Mode
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group border-t border-slate-850 pt-2.5">
                  <input
                    id="show-boundaries-always-checkbox"
                    type="checkbox"
                    checked={showBoundariesOverlay}
                    onChange={(e) => {
                      setShowBoundariesOverlay(e.target.checked);
                      triggerToast(e.target.checked ? "Collision overlays visible." : "Collision overlays hidden.", "info");
                    }}
                    className="w-4.5 h-4.5 rounded border-slate-800 text-cyan-500 focus:ring-cyan-500 bg-slate-900 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition">
                    Show Overlay in Game
                  </span>
                </label>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Toggle overlays during normal gameplay. By default, boundaries are fully hidden to keep original scene graphics pristine.
                </p>
              </div>

              {/* Editor Active Zone */}
              <div className={`flex flex-col gap-3.5 transition-opacity duration-200 ${editorEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                
                {/* DUAL-MODE RADIO SWITCH */}
                <div className="border-t border-slate-850 pt-3">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Workflow Mode</div>
                  <div className="flex gap-4 bg-slate-950 p-2.5 rounded-xl border border-slate-850 font-sans">
                    <label className="flex items-center gap-2 text-slate-300 text-xs font-bold leading-none cursor-pointer flex-1">
                      <input 
                        type="radio" 
                        name="editor-mode-switch"
                        value="collisions"
                        checked={editorMode === 'collisions'}
                        onChange={() => {
                          setEditorMode('collisions');
                          setSelectedBoundaryId(null);
                          triggerToast("Switched to Collision Layer Mapper", "info");
                        }}
                        className="accent-blue-500 w-4 h-4 cursor-pointer"
                      />
                      <span>Draw Collisions</span>
                    </label>
                    <label className="flex items-center gap-2 text-slate-300 text-xs font-bold leading-none cursor-pointer flex-1">
                      <input 
                        type="radio" 
                        name="editor-mode-switch"
                        value="items"
                        checked={editorMode === 'items'}
                        onChange={() => {
                          setEditorMode('items');
                          setSelectedBoundaryId(null);
                          triggerToast("Switched to Visual Item Placer", "info");
                        }}
                        className="accent-emerald-500 w-4 h-4 cursor-pointer"
                      />
                      <span>Place Items</span>
                    </label>
                  </div>
                </div>

                {editorMode === 'collisions' ? (
                  <>
                    {/* TOOL MODE selector */}
                    <div className="border-t border-slate-850 pt-3">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Editor Tool</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="tool-draw-btn"
                          onClick={() => {
                            setEditorTool('draw');
                            setSelectedBoundaryId(null);
                            triggerToast("Draw Mode active: Click & drag to place standard solid blocks", "info");
                          }}
                          className={`py-2 px-2.5 text-xs font-extrabold rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                            editorTool === 'draw'
                              ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                              : 'bg-slate-950 border-slate-850 text-slate-300 hover:bg-slate-850'
                          }`}
                        >
                          <PlusCircle className="w-3.5 h-3.5 shrink-0" /> Draw Shape
                        </button>
                        <button
                          id="tool-select-btn"
                          onClick={() => {
                            setEditorTool('select');
                            triggerToast("Select / Drag Mode active: Click blocks of room objects to drag or delete them.", "info");
                          }}
                          className={`py-2 px-2.5 text-xs font-extrabold rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                            editorTool === 'select'
                              ? 'bg-amber-600 border-amber-500 text-white shadow-lg'
                              : 'bg-slate-950 border-slate-850 text-slate-300 hover:bg-slate-850'
                          }`}
                        >
                          <Move className="w-3.5 h-3.5 shrink-0" /> Select & Drag
                        </button>
                      </div>
                    </div>

                    {editorTool === 'draw' ? (
                      <div className="flex flex-col gap-2">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Shape Type</div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            id="draw-box-mode-btn"
                            onClick={() => {
                              setEditorShapeType('box');
                              triggerToast("Ready to draw: Solid Box block", "info");
                            }}
                            className={`py-2 px-3 text-xs font-extrabold rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                              editorShapeType === 'box'
                                ? 'bg-slate-800 border-slate-700 text-white shadow-lg'
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
                            }`}
                          >
                            <span className="w-2.5 h-2.5 bg-current rounded-sm" /> Solid Box
                          </button>
                          <button
                            id="draw-circle-mode-btn"
                            onClick={() => {
                              setEditorShapeType('circle');
                              triggerToast("Ready to draw: Solid Circle", "info");
                            }}
                            className={`py-2 px-3 text-xs font-extrabold rounded-xl border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                              editorShapeType === 'circle'
                                ? 'bg-slate-800 border-slate-700 text-white shadow-lg'
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
                            }`}
                          >
                            <span className="w-2.5 h-2.5 bg-current rounded-full" /> Solid Circle
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 flex flex-col gap-2">
                        <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1">
                          <Compass className="w-3.5 h-3.5" /> Drag & Delete Instruction
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">
                          Click directly on any red collision boundary on the canvas. Drag to position, or click <b>Delete Selected Shape</b> below.
                        </p>
                        
                        {selectedBoundaryId ? (
                          <div className="mt-1 p-2 bg-slate-900 border border-slate-850 rounded-lg text-[10px] font-mono flex flex-col gap-1 text-slate-300">
                            <div className="text-white font-extrabold flex justify-between">
                              <span>SELECTED SHAPE</span>
                              <span className="text-amber-450">[ACTIVE]</span>
                            </div>
                            <div>ID: <span className="text-sky-400">{selectedBoundaryId.slice(0, 10)}...</span></div>
                            <div>Type: <span className="text-sky-400">{boundaries.find(b => b.id === selectedBoundaryId)?.type.toUpperCase()}</span></div>
                            <div>Name: <span className="text-emerald-400">{boundaries.find(b => b.id === selectedBoundaryId)?.name || 'Unnamed shape'}</span></div>
                            
                            <button
                              id="delete-selected-shape-btn"
                              onClick={handleDeleteSelected}
                              className="mt-2 w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-lg transition text-center uppercase tracking-wider cursor-pointer font-sans"
                            >
                              ✕ Delete Selected Shape
                            </button>
                          </div>
                        ) : (
                          <div className="text-center py-2 text-[10px] text-slate-500 italic">
                            No shape selected. Click a block on the canvas to inspect & drag it.
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Select Pixel Item Asset</div>
                    <select
                      id="item-placer-dropdown"
                      value={selectedItemType}
                      onChange={(e) => {
                        setSelectedItemType(e.target.value);
                        triggerToast(`Selected asset: ${e.target.value}`, "info");
                      }}
                      className="w-full py-2 px-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer font-sans"
                    >
                      {ITEM_OPTIONS.map(opt => (
                        <option key={opt.name} value={opt.name}>
                          {opt.name}
                        </option>
                      ))}
                    </select>

                    <div className="mt-1 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50 flex flex-col gap-1.5 font-sans">
                      <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <PlusCircle className="w-3.5 h-3.5" /> Item Placer Instruction
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Click directly anywhere on the canvas of the active house view. This centers and registers the actual pixel-art item <b>{selectedItemType}</b>.
                      </p>
                      
                      {placedItems.length > 0 && (
                        <div className="p-1.5 bg-slate-900 border border-slate-850 rounded-lg text-[9px] font-mono text-emerald-400 text-center font-bold">
                          💼 TOTAL ITEM OBJECTS PLACED: {placedItems.length}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Undo and global clears */}
                <div className="border-t border-slate-850 pt-3">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">History & Reset Actions</div>
                  <div className="flex flex-col gap-2 font-sans">
                    <div className="flex gap-2">
                      <button
                        id="undo-boundary-btn"
                        onClick={() => {
                          if (boundaries.length > 0) {
                            setBoundaries(prev => prev.slice(0, -1));
                            triggerToast("Removed last boundary shape", "info");
                          } else {
                            triggerToast("No shapes to undo", "error");
                          }
                        }}
                        className="flex-1 py-2 bg-slate-950 hover:bg-slate-850 text-slate-200 border border-slate-850 font-bold text-[11px] rounded-xl active:scale-95 transition flex items-center justify-center gap-1.2 cursor-pointer font-sans"
                        title="Undo most recently created boundary shape"
                      >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" /> Undo Shape
                      </button>
                      <button
                        id="undo-item-btn"
                        onClick={() => {
                          if (placedItems.length > 0) {
                            setPlacedItems(prev => prev.slice(0, -1));
                            triggerToast("Removed last placed item", "info");
                          } else {
                            triggerToast("No placed items to undo", "error");
                          }
                        }}
                        className="flex-1 py-2 bg-slate-950 hover:bg-slate-850 text-slate-200 border border-slate-850 font-bold text-[11px] rounded-xl active:scale-95 transition flex items-center justify-center gap-1.2 cursor-pointer font-sans"
                        title="Undo most recently placed pixel item"
                      >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" /> Undo Item
                      </button>
                    </div>
                    <button
                      id="clear-all-editor-btn"
                      onClick={() => {
                        if (confirm("Are you sure you want to clear BOTH all boundaries AND placed items?")) {
                          setBoundaries([]);
                          setPlacedItems([]);
                          setSelectedBoundaryId(null);
                          triggerToast("Reset: Cleared all boundaries and placed item graphics!", "success");
                        }
                      }}
                      className="w-full py-2 bg-rose-950/45 hover:bg-rose-900/50 text-rose-400 border border-rose-900/50 font-extrabold text-[11px] rounded-xl active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer uppercase font-sans tracking-wide"
                    >
                      Clear All Shapes & Items
                    </button>
                  </div>
                </div>

              </div>

              {/* Code Export Panel */}
              <div className="border-t border-slate-800 pt-4 flex flex-col gap-3 mt-auto font-sans">
                <button
                  id="save-to-game-files-btn"
                  disabled={isSaving}
                  onClick={handleSaveToGameFiles}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-550 disabled:bg-emerald-800 disabled:opacity-60 text-white font-extrabold text-xs rounded-xl border border-emerald-500/25 active:scale-95 transition flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider cursor-pointer font-sans"
                  title="Directly save the customized boundaries to the game's actual source code database"
                >
                  <Save className={`w-4 h-4 shrink-0 ${isSaving ? 'animate-spin' : ''}`} />
                  {isSaving ? "Saving to source files..." : "Save to Game Files"}
                </button>

                <button
                  id="export-boundaries-btn"
                  onClick={handleExportCode}
                  className="w-full py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" /> Export Code Snippet
                </button>

                {exportedCode && (
                  <div className="flex flex-col gap-1.5 mt-1">
                    <span className="text-[10px] text-amber-400 font-mono font-bold uppercase flex items-center justify-between">
                      <span>JSON & Type Snippet:</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(exportedCode);
                          triggerToast("Copied to clipboard!", "success");
                        }}
                        className="text-[9px] text-blue-400 hover:underline cursor-pointer lowercase"
                      >
                        [copy snippet]
                      </button>
                    </span>
                    <textarea
                      id="exported-code-textarea"
                      readOnly
                      value={exportedCode}
                      className="w-full h-36 bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl font-mono text-[9px] text-emerald-400 leading-normal focus:outline-none focus:ring-1 focus:ring-blue-500 scrollbar-thin"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>

          {/* INTERNALS MOBILITY PANEL FOR MOBILE USERS */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 font-sans">
            <div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">TACTICAL CONTROLLER PANEL</div>
              <p className="text-xs text-slate-350">Maneuver and stand close to items, then tap the controller action to load bags.</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Virtual arrows movement layout buttons */}
              <div className="grid grid-cols-3 gap-1 shadow-md">
                <div />
                <button 
                  onMouseDown={() => { keysPressed.current['arrowup'] = true; }} 
                  onMouseUp={() => { keysPressed.current['arrowup'] = false; }} 
                  onTouchStart={(e) => { e.preventDefault(); keysPressed.current['arrowup'] = true; }}
                  onTouchEnd={() => { keysPressed.current['arrowup'] = false; }}
                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 p-2.5 rounded-lg border border-slate-700 active:scale-95 transition cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <div />
                
                <button 
                  onMouseDown={() => { keysPressed.current['arrowleft'] = true; }} 
                  onMouseUp={() => { keysPressed.current['arrowleft'] = false; }} 
                  onTouchStart={(e) => { e.preventDefault(); keysPressed.current['arrowleft'] = true; }}
                  onTouchEnd={() => { keysPressed.current['arrowleft'] = false; }}
                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 p-2.5 rounded-lg border border-slate-700 active:scale-95 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button 
                  onMouseDown={() => { keysPressed.current['arrowdown'] = true; }} 
                  onMouseUp={() => { keysPressed.current['arrowdown'] = false; }} 
                  onTouchStart={(e) => { e.preventDefault(); keysPressed.current['arrowdown'] = true; }}
                  onTouchEnd={() => { keysPressed.current['arrowdown'] = false; }}
                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 p-2.5 rounded-lg border border-slate-700 active:scale-95 transition cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button 
                  onMouseDown={() => { keysPressed.current['arrowright'] = true; }} 
                  onMouseUp={() => { keysPressed.current['arrowright'] = false; }} 
                  onTouchStart={(e) => { e.preventDefault(); keysPressed.current['arrowright'] = true; }}
                  onTouchEnd={() => { keysPressed.current['arrowright'] = false; }}
                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 p-2.5 rounded-lg border border-slate-700 active:scale-95 transition cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Action Pack controller button */}
              {currentScene === 'inside' && (
                <button
                  onMouseDown={() => { packNearestItem(); }}
                  className="px-5 py-6 bg-emerald-600 hover:bg-emerald-550 border border-emerald-500/20 text-white font-black text-xs rounded-xl active:scale-95 transition uppercase tracking-widest cursor-pointer"
                >
                  [E] PACK GEAR
                </button>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT SIDEBAR COMPONENT: BACKPACK INVENTORY SLOTS */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          
          {/* TO-GO PACK STATUS CAPACITIES PANEL */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col gap-4 font-sans">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <span className="font-black text-sm text-white uppercase tracking-tight flex items-center gap-1.5">
                <Backpack className="w-4.5 h-4.5 text-blue-400" /> Carried Go-Bag Payload
              </span>
              <span className="text-[10px] font-mono font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/25 px-2 py-0.5 rounded-full">
                MAX 6.0 KG LIMIT
              </span>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Current Weight</div>
                <div className={`text-xl font-black ${currentWeight > 5.0 ? 'text-red-400' : currentWeight >= 3.0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {currentWeight.toFixed(1)} / 6.0 kg
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Cargo Count</div>
                <div className="text-xl font-black text-slate-100">{packedIds.length} Packed Items</div>
              </div>
            </div>

            {/* WEIGHT BAR PROGRESS */}
            <div className="bg-slate-950 w-full h-3.5 rounded-xl overflow-hidden border border-slate-850">
              <div 
                className={`h-full transition-all duration-300 ${
                  currentWeight > 5.0 ? 'bg-red-500' : currentWeight >= 3.0 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (currentWeight / maxCapacity) * 100)}%` }}
              />
            </div>

            {/* WADING STREET ADVERT WARNING */}
            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-850 text-slate-300 leading-relaxed text-[11px] flex gap-2">
              <Info className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <b className="text-slate-200">Fluid Mechanics Slowdown Alert:</b> Speed outside on the storm road declines based on luggage weight. Keeping your backpack lightweight increases walking efficiency!
              </div>
            </div>
          </div>

          {/* ITEMIZED INVENTORY ACTIVE SLOTS */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest pb-2 border-b border-slate-805 font-mono">
              GEAR SLOTS & CRITIQUES
            </h3>

            <div className="flex flex-col gap-2.5">
              {items.map(it => {
                const isPacked = packedIds.includes(it.id);
                return (
                  <div 
                    key={it.id} 
                    className={`p-3.5 rounded-2xl border text-xs flex flex-col gap-1.5 transition-all ${
                      isPacked 
                        ? 'bg-slate-950 border-slate-750 shadow-inner' 
                        : 'bg-slate-950/40 border-slate-900/60 opacity-60'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-extrabold text-slate-100 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: it.color }} />
                        {it.name}
                      </span>
                      <span className="text-slate-400 font-mono text-[10px] shrink-0">
                        {it.weight} kg
                      </span>
                    </div>

                    <p className="text-slate-400 text-[10px] leading-relaxed">
                      {it.description}
                    </p>

                    {/* PACK / DROP ACTIONS */}
                    <div className="flex items-center justify-between border-t border-slate-900/80 pt-2 mt-1 gap-2">
                      <span className="text-[9px] font-mono font-bold uppercase shrink-0">
                        {it.isEssential ? (
                          <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">★ Essential Utility</span>
                        ) : (
                          <span className="text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">⚠ Non-Essential Clutter</span>
                        )}
                      </span>

                      {currentScene === 'inside' && gameStatus === 'playing' ? (
                        isPacked ? (
                          <button
                            id={`drop-${it.id}-button`}
                            onClick={() => handleDropItem(it.id)}
                            className="bg-red-500/15 border border-red-500/35 hover:bg-red-500 hover:text-white transition text-red-400 font-extrabold text-[10px] font-mono px-3 py-1 rounded"
                          >
                            [DROP ITEM]
                          </button>
                        ) : (
                          <button
                            id={`pack-${it.id}-button`}
                            onClick={() => tryPackItem(it.id)}
                            className="bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500 hover:text-white transition text-emerald-400 font-extrabold text-[10px] font-mono px-3 py-1 rounded"
                          >
                            [PACK ITEM]
                          </button>
                        )
                      ) : (
                        <span className="text-[10px] text-slate-500 italic shrink-0">
                          {isPacked ? '✓ packed in bag' : '∅ left on floor'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* 3. TOAST LIGHT AND NOTIFY SYSTEMS */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-6 right-6 px-5 py-3.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2.5 shadow-2.5xl z-50 text-xs font-mono font-bold text-white max-w-sm"
          >
            {toast.type === 'error' ? (
              <span className="text-rose-500 shrink-0">❌</span>
            ) : toast.type === 'success' ? (
              <span className="text-emerald-500 shrink-0">✓</span>
            ) : (
              <span className="text-blue-500 shrink-0">ℹ</span>
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. CLINICAL OUTCOME/GRADE SUMMARY POP-UP MODAL */}
      <AnimatePresence>
        {gameStatus !== 'welcome' && gameStatus !== 'playing' && (
          <OutcomeModal
            gameStatus={gameStatus}
            packedIds={packedIds}
            items={items}
            floodLevel={floodLevel}
            onRestart={handleRestart}
            onOpenManual={() => { setShowLearnMore(true); }}
          />
        )}
      </AnimatePresence>

      {/* 5. GOBAG INTRO HYDROLOGY MANUAL POP-UP MODAL */}
      <AnimatePresence>
        {showLearnMore && (
          <LearnMoreModal onClose={() => setShowLearnMore(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
