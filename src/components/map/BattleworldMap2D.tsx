import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { REGIONS, useBattleworldStore } from '../../store/useBattleworldStore';
import { MAP_OVAL, REGION_MAP_PINS } from '../../data/mapPositions';
import { soundEngine } from '../../utils/soundEngine';

const IMG_W = 3847;
const IMG_H = 1851;

// Oval bounds in pixel space
const OVAL_CX = (MAP_OVAL.cxPct / 100) * IMG_W;
const OVAL_CY = (MAP_OVAL.cyPct / 100) * IMG_H;
const OVAL_RX = (MAP_OVAL.rxPct / 100) * IMG_W;
const OVAL_RY = (MAP_OVAL.ryPct / 100) * IMG_H;

// ViewBox tightly framing the Battleworld oval map
const VB_PAD = 40;
const VB_X = OVAL_CX - OVAL_RX - VB_PAD;
const VB_Y = OVAL_CY - OVAL_RY - VB_PAD;
const VB_W = OVAL_RX * 2 + VB_PAD * 2;
const VB_H = OVAL_RY * 2 + VB_PAD * 2;

const PATROL_ROUTES: [string, string][] = [
  ['doomstadt', 'manhattan'],
  ['doomstadt', 'utopolis'],
  ['doomstadt', 'higher-avalon'],
  ['the-shield', 'arcadia'],
  ['doomstadt', 'greenland'],
  ['technopolis', 'yinsen-city'],
];

export function BattleworldMap2D() {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedRegionId = useBattleworldStore((s) => s.selectedRegionId);
  const hoveredRegionId = useBattleworldStore((s) => s.hoveredRegionId);
  const cameraTargetId = useBattleworldStore((s) => s.cameraTargetRegionId);
  const isSpinningRandom = useBattleworldStore((s) => s.isSpinningRandom);
  const selectRegion = useBattleworldStore((s) => s.selectRegion);
  const setHoveredRegion = useBattleworldStore((s) => s.setHoveredRegion);
  const clearCameraTarget = useBattleworldStore((s) => s.clearCameraTarget);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0, moved: false });

  // Clamp zoom nicely
  const clampZoom = (z: number) => Math.max(0.85, Math.min(4.2, z));

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Fly smoothly to a target domain when selected/searched/quizzed
  useEffect(() => {
    if (!cameraTargetId) return;
    const pin = REGION_MAP_PINS[cameraTargetId];
    const container = containerRef.current;
    if (!pin || !container) {
      clearCameraTarget();
      return;
    }

    const rect = container.getBoundingClientRect();
    // Normalized offset of the pin from the center of the framed ViewBox
    const pinPxX = (pin.pos[0] / 100) * IMG_W;
    const pinPxY = (pin.pos[1] / 100) * IMG_H;

    const normX = (pinPxX - (VB_X + VB_W / 2)) / VB_W;
    const normY = (pinPxY - (VB_Y + VB_H / 2)) / VB_H;

    // Fit scale of the ViewBox inside container
    const fitScale = Math.min(rect.width / VB_W, rect.height / VB_H);
    const renderedW = VB_W * fitScale;
    const renderedH = VB_H * fitScale;

    const targetZoom = 2.05;
    // Offset slightly left on desktop so the slide-in panel doesn't cover the domain
    const panelOffset = rect.width >= 768 ? -rect.width * 0.12 : 0;

    setZoom(targetZoom);
    setPan({
      x: -normX * renderedW * targetZoom + panelOffset,
      y: -normY * renderedH * targetZoom,
    });

    clearCameraTarget();
  }, [cameraTargetId, clearCameraTarget]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setZoom((z) => clampZoom(z * factor));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) {
      dragStartRef.current.moved = true;
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const hoveredRegion = REGIONS.find((r) => r.id === hoveredRegionId);
  const hoveredPin = hoveredRegionId ? REGION_MAP_PINS[hoveredRegionId] : null;

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative w-full h-full overflow-hidden bg-[#06070b] select-none touch-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Subtle Cosmic Starfield Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-65"
        style={{
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 20%, #d4af37, transparent), radial-gradient(1.5px 1.5px at 45% 75%, #93c5fd, transparent), radial-gradient(1px 1px at 85% 65%, #fff, transparent), radial-gradient(circle at 50% 50%, rgba(46,139,87,0.16), transparent 65%)',
          backgroundSize: '320px 320px, 420px 420px, 380px 380px, 290px 290px, 100% 100%',
        }}
      />

      {/* Pan + Zoom Map Stage */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform ease-out"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) ${
            isSpinningRandom ? 'rotate(6deg)' : ''
          }`,
          transitionDuration: dragging ? '0ms' : '450ms',
        }}
      >
        <svg
          viewBox={`${VB_X} ${VB_Y} ${VB_W} ${VB_H}`}
          className="w-full h-full max-w-[96vw] max-h-[86vh] drop-shadow-[0_0_45px_rgba(46,139,87,0.28)]"
        >
          <defs>
            <clipPath id="battleworld-oval-clip">
              <ellipse cx={OVAL_CX} cy={OVAL_CY} rx={OVAL_RX} ry={OVAL_RY} />
            </clipPath>
            <filter id="doom-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Clipped Battleworld Map Image from the Web */}
          <g clipPath="url(#battleworld-oval-clip)">
            <image
              href="/maps/battleworld-map.webp"
              x={0}
              y={0}
              width={IMG_W}
              height={IMG_H}
              preserveAspectRatio="none"
            />
          </g>

          {/* Golden Cartographic Border Ring around Battleworld */}
          <ellipse
            cx={OVAL_CX}
            cy={OVAL_CY}
            rx={OVAL_RX}
            ry={OVAL_RY}
            fill="none"
            stroke="#D4AF37"
            strokeWidth={7}
            opacity={0.85}
          />
          <ellipse
            cx={OVAL_CX}
            cy={OVAL_CY}
            rx={OVAL_RX + 14}
            ry={OVAL_RY + 14}
            fill="none"
            stroke="#2E8B57"
            strokeWidth={3}
            strokeDasharray="16 10"
            opacity={0.55}
          />

          {/* Thor Corps Patrol Routes */}
          <g pointerEvents="none" opacity={0.7}>
            {PATROL_ROUTES.map(([fromId, toId], idx) => {
              const p1 = REGION_MAP_PINS[fromId]?.pos;
              const p2 = REGION_MAP_PINS[toId]?.pos;
              if (!p1 || !p2) return null;
              const x1 = (p1[0] / 100) * IMG_W;
              const y1 = (p1[1] / 100) * IMG_H;
              const x2 = (p2[0] / 100) * IMG_W;
              const y2 = (p2[1] / 100) * IMG_H;
              return (
                <g key={`${fromId}-${toId}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#38bdf8"
                    strokeWidth={2}
                    strokeDasharray="6 10"
                    opacity={0.45}
                  />
                  <motion.circle
                    r={6}
                    fill="#60a5fa"
                    filter="url(#doom-glow)"
                    animate={{
                      cx: [x1, x2, x1],
                      cy: [y1, y2, y1],
                    }}
                    transition={{
                      duration: 6 + idx * 1.1,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                </g>
              );
            })}
          </g>

          {/* Interactive Domain Hotspots */}
          {REGIONS.map((region) => {
            const pin = REGION_MAP_PINS[region.id];
            if (!pin) return null;

            const isSelected = selectedRegionId === region.id;
            const isHovered = hoveredRegionId === region.id;
            const points = [pin.pos, ...(pin.extraPos || [])];
            const hitR = pin.hitRadius ?? 56;

            return (
              <g key={region.id}>
                {points.map(([xp, yp], idx) => {
                  const cx = (xp / 100) * IMG_W;
                  const cy = (yp / 100) * IMG_H;
                  const isPrimary = idx === 0;

                  return (
                    <g
                      key={`${region.id}-${idx}`}
                      className="cursor-pointer"
                      onPointerEnter={() => setHoveredRegion(region.id)}
                      onPointerLeave={() => {
                        if (useBattleworldStore.getState().hoveredRegionId === region.id) {
                          setHoveredRegion(null);
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragStartRef.current.moved) return;
                        soundEngine.playThunder();
                        selectRegion(region.id, true);
                      }}
                    >
                      {/* Invisible generous click/hover hit target */}
                      <circle cx={cx} cy={cy} r={hitR} fill="transparent" />

                      {/* Highlight halo on hover or selection */}
                      {(isSelected || isHovered) && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={hitR * 0.72}
                          fill={region.color}
                          fillOpacity={isSelected ? 0.34 : 0.24}
                          stroke={isSelected ? '#D4AF37' : '#FFFFFF'}
                          strokeWidth={isSelected ? 5 : 3.5}
                          filter="url(#doom-glow)"
                        />
                      )}

                      {/* Crisp Domain Pin */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 16 : isHovered ? 14 : isPrimary ? 10 : 7}
                        fill={region.color}
                        stroke={isSelected ? '#D4AF37' : '#06070b'}
                        strokeWidth={isSelected ? 4 : 3}
                      />

                      {/* Castle Doom Crown Ring */}
                      {region.id === 'doomstadt' && isPrimary && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={22}
                          fill="none"
                          stroke="#2E8B57"
                          strokeWidth={4}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Hovered Domain Tooltip inside SVG */}
          {hoveredRegion && hoveredPin && (
            <g
              pointerEvents="none"
              transform={`translate(${(hoveredPin.pos[0] / 100) * IMG_W}, ${
                (hoveredPin.pos[1] / 100) * IMG_H - 36
              })`}
            >
              <rect
                x={-175}
                y={-58}
                width={350}
                height={52}
                rx={10}
                fill="#06070b"
                fillOpacity={0.94}
                stroke="#D4AF37"
                strokeWidth={3}
              />
              <text
                x={0}
                y={-34}
                textAnchor="middle"
                fill="#D4AF37"
                fontSize={22}
                fontWeight="bold"
                fontFamily="Bangers, cursive"
                letterSpacing="1.5"
              >
                {hoveredRegion.name}
              </text>
              <text
                x={0}
                y={-14}
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize={13}
                fontFamily="Inter, sans-serif"
              >
                Baron: {hoveredRegion.ruler}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* 2D Map Zoom & Reset Controls */}
      <div className="fixed bottom-12 left-4 z-20 flex flex-col gap-1.5">
        <button
          onClick={() => {
            soundEngine.playClick();
            setZoom((z) => clampZoom(z * 1.25));
          }}
          aria-label="Zoom in"
          title="Zoom In"
          className="comic-btn p-2 rounded-lg bg-[#0b0e17]/95 hover:bg-[#2E8B57] text-white cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            soundEngine.playClick();
            setZoom((z) => clampZoom(z * 0.8));
          }}
          aria-label="Zoom out"
          title="Zoom Out"
          className="comic-btn p-2 rounded-lg bg-[#0b0e17]/95 hover:bg-[#2E8B57] text-white cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            soundEngine.playClick();
            resetView();
          }}
          aria-label="Reset map view"
          title="Reset View"
          className="comic-btn p-2 rounded-lg bg-[#0b0e17]/95 hover:bg-[#D4AF37] hover:text-black text-slate-200 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Map Scale Indicator */}
      <div className="fixed bottom-12 right-4 z-10 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/75 border border-[#D4AF37]/40 text-[10px] font-mono-tech text-slate-300 pointer-events-none">
        <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span>ZOOM {Math.round(zoom * 100)}%</span>
      </div>
    </div>
  );
}
