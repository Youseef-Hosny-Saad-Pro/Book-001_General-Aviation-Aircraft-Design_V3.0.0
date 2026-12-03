/**
 * Educational overlays drawn in the aircraft body frame (+X aft, +Y starboard,
 * +Z up). All magnitudes are read from the one solver output.
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { solveDetailed } from '../core/AerodynamicsEngine.ts';
import { useSimulation, type ComponentFocus } from '../core/SimulationState.ts';
import { fmt, fmtInt } from '../systems/chapterTypes.ts';

function arrowQuaternion(dir: THREE.Vector3): THREE.Quaternion {
  return new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );
}


/**
 * A billboard label drawn onto a canvas texture. It intentionally avoids DOM
 * overlays so chapter transitions never mount or unmount React roots inside the
 * WebGL scene.
 */
export function SceneLabel({
  position,
  text,
  value,
  color = '#6fd3c3',
  scale = 1,
}: {
  position: [number, number, number];
  text: string;
  value?: string;
  color?: string;
  scale?: number;
}) {
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void document.fonts?.ready.then(() => {
      if (alive) setFontsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    const dpr = 2;
    const w = 640;
    const h = value ? 196 : 132;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = 18;
    const r = 22;
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.arcTo(w - pad, pad, w - pad, h - pad, r);
    ctx.arcTo(w - pad, h - pad, pad, h - pad, r);
    ctx.arcTo(pad, h - pad, pad, pad, r);
    ctx.arcTo(pad, pad, w - pad, pad, r);
    ctx.closePath();
    ctx.fillStyle = 'rgba(4, 9, 14, 0.96)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 54px Tajawal, Cairo, sans-serif';
    ctx.fillText(text, w / 2, value ? 78 : h / 2 + 2);
    if (value) {
      ctx.fillStyle = color;
      ctx.font = '700 42px "IBM Plex Mono", monospace';
      ctx.fillText(value, w / 2, 140);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, value, color, fontsReady]);

  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  const height = (value ? 196 : 132) / 640;
  return (
    <sprite position={position} scale={[scale, scale * height, 1]} renderOrder={20}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
    </sprite>
  );
}

export function VectorArrow({
  start,
  direction,
  length,
  color,
  label,
  value,
  opacity = 1,
  labelScale = 1.12,
  labelOffset = 0.24,
  labelPosition,
}: {
  start: [number, number, number];
  direction: [number, number, number];
  length: number;
  color: string;
  label: string;
  value?: string;
  opacity?: number;
  labelScale?: number;
  labelOffset?: number;
  labelPosition?: [number, number, number];
}) {
  const dir = useMemo(
    () => new THREE.Vector3(...direction).normalize(),
    [direction],
  );
  const quat = useMemo(() => arrowQuaternion(dir), [dir]);
  const shaft = Math.max(0.2, length - 0.24);

  return (
    <group position={start}>
      <group quaternion={quat}>
        <mesh position={[0, shaft / 2, 0]} renderOrder={9}>
          <cylinderGeometry args={[0.035, 0.035, shaft, 10]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={opacity}
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, shaft + 0.12, 0]} renderOrder={9}>
          <coneGeometry args={[0.12, 0.24, 14]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={opacity}
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      </group>
      <SceneLabel
        position={
          labelPosition ?? [
            dir.x * (length + labelOffset),
            dir.y * (length + labelOffset),
            dir.z * (length + labelOffset),
          ]
        }
        text={label}
        value={value}
        color={color}
        scale={labelScale}
      />
    </group>
  );
}

export function ForceVectorOverlay() {
  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const output = useSimulation((s) => s.output);

  const q = 0.5 * output.atmosphere.rho * flight.airspeed_ms ** 2;
  const thrustN = output.p_avail_w / Math.max(flight.airspeed_ms, 1);
  const maxF = Math.max(output.lift_n, output.weights.weight_n, thrustN, output.drag_n, 1);
  const scale = (f: number) => 0.7 + 2.5 * Math.min(1, f / maxF);

  const wing = output.wing;
  const wingAnchor: [number, number, number] = [
    config.x_le_root_m + 0.35 * wing.c_r,
    0,
    0.18,
  ];

  return (
    <group>
      <VectorArrow
        start={wingAnchor}
        direction={[0, 0, 1]}
        length={scale(output.lift_n)}
        color="#5b8cf5"
        label="الرفع (Lift) L"
        value={`${fmtInt(output.lift_n)} N`}
      />
      <VectorArrow
        start={[config.x_cg_m, 0, -0.15]}
        direction={[0, 0, -1]}
        length={scale(output.weights.weight_n)}
        color="#e05a92"
        label="الوزن (Weight) W"
        value={`${fmtInt(output.weights.weight_n)} N`}
      />
      <VectorArrow
        start={[0.15, 0, 0.15]}
        direction={[-1, 0, 0]}
        length={scale(thrustN)}
        color="#3fc98b"
        label="الدفع (Thrust) T"
        value={`${fmtInt(thrustN)} N`}
        labelScale={1.0}
        labelPosition={[-0.62, 0, 0.62]}
      />
      <VectorArrow
        start={[config.x_le_root_m + 0.2, 0, -0.35]}
        direction={[1, 0, 0]}
        length={scale(output.drag_n)}
        color="#f0a83f"
        label="الكبح (Drag) D"
        value={`${fmtInt(output.drag_n)} N`}
      />
    </group>
  );
}

export function AxesOverlay() {
  return (
    <group position={[5.3, 0, 1.02]}>
      <VectorArrow
        start={[0, 0, 0]}
        direction={[1, 0, 0]}
        length={0.78}
        color="#f0a83f"
        label="X_b"
        labelScale={0.56}
        labelOffset={0.42}
      />
      <VectorArrow
        start={[0, 0, 0]}
        direction={[0, 1, 0]}
        length={0.78}
        color="#3fc98b"
        label="Y_b"
        labelScale={0.56}
        labelOffset={0.42}
      />
      <VectorArrow
        start={[0, 0, 0]}
        direction={[0, 0, 1]}
        length={0.78}
        color="#5b8cf5"
        label="Z_b"
        labelScale={0.56}
        labelOffset={0.42}
      />
    </group>
  );
}

const FOCUS_LABEL: Record<Exclude<ComponentFocus, 'none'>, string> = {
  wing: 'الجناح الرئيسي (Main Wing)',
  fuselage: 'جسم الطائرة (Fuselage)',
  hTail: 'الذيل الأفقي (Horizontal Tail)',
  vTail: 'الذيل الرأسي (Vertical Tail)',
  gear: 'العجلات (Landing Gear)',
  prop: 'المروحة (Propeller)',
};

export function FocusMarker() {
  const config = useSimulation((s) => s.config);
  const focus = useSimulation((s) => s.scene.focus);
  if (focus === 'none') return null;

  const wing = {
    x: config.x_le_root_m + 0.3 * ((2 * config.area_m2) / (config.span_m * (1 + config.taper_ratio))),
    y: config.span_m * 0.22,
    z: 0.18,
  };
  const anchors: Record<Exclude<ComponentFocus, 'none'>, [number, number, number]> = {
    wing: [wing.x, wing.y, wing.z],
    fuselage: [config.fuselage_length_m * 0.42, 0, -0.15],
    hTail: [config.fuselage_length_m - 0.5, 0, -0.6],
    vTail: [config.fuselage_length_m - 0.55, 0, 0.75],
    gear: [config.x_le_root_m + 0.7, 0.9, -1.55],
    prop: [0.2, 0, 0.15],
  };
  const p = anchors[focus];

  return (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[0.09, 18, 18]} />
        <meshBasicMaterial color="#6fd3c3" depthTest={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.26, 32]} />
        <meshBasicMaterial color="#6fd3c3" transparent opacity={0.85} side={THREE.DoubleSide} depthTest={false} />
      </mesh>
      <SceneLabel position={[0, 0.42, 0]} text={FOCUS_LABEL[focus]} color="#6fd3c3" scale={0.72} />
    </group>
  );
}

/** Colored VLM panel mesh + collocation points, straight from the solver mesh. */
export function VlmPanelOverlay() {
  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const vlm = useSimulation((s) => s.vlm);

  const { geometry, points, count } = useMemo(() => {
    const { diagnostics } = solveDetailed(config, flight, vlm.span, vlm.chord);
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const pts: number[] = [];
    const gammas = diagnostics.panels.map((p) => Math.abs(p.circulation));
    const gmax = Math.max(...gammas, 1e-9);
    const c = new THREE.Color();

    diagnostics.panels.forEach((p, i) => {
      if (p.surfaceId !== 0) return;
      const base = pos.length / 3;
      // offset slightly outward from panel centroid to avoid z-fighting
      const cx = (p.lax + p.tax + p.lbx + p.tbx) / 4;
      const cy = (p.lay + p.tay + p.lby + p.tby) / 4;
      const cz = (p.laz + p.taz + p.lbz + p.tbz) / 4;
      const k = 1.006;
      const ox = (v: number) => cx + (v - cx) * k;
      const oy = (v: number) => cy + (v - cy) * k;
      const oz = (v: number) => cz + (v - cz) * k;
      pos.push(
        ox(p.lax), oy(p.lay), oz(p.laz),
        ox(p.lbx), oy(p.lby), oz(p.lbz),
        ox(p.tbx), oy(p.tby), oz(p.tbz),
        ox(p.tax), oy(p.tay), oz(p.taz),
      );
      const t = Math.pow(Math.abs(p.circulation) / gmax, 0.65);
      c.set('#153a56').lerp(new THREE.Color('#6fd3c3'), t);
      // hot tip for the highest-loaded panels
      if (t > 0.82) c.lerp(new THREE.Color('#f0a83f'), (t - 0.82) / 0.18);
      for (let v = 0; v < 4; v++) col.push(c.r, c.g, c.b);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      pts.push(p.cx, p.cy, p.cz + 0.012);
      void i;
    });

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();

    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));

    return { geometry: g, points: pg, count: diagnostics.wingPanelCount };
  }, [config, flight, vlm.span, vlm.chord]);

  return (
    <group>
      <mesh geometry={geometry} renderOrder={5}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={0.62}
          side={THREE.DoubleSide}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
      <mesh geometry={geometry} renderOrder={6}>
        <meshBasicMaterial
          color="#d7f5ef"
          wireframe
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <points geometry={points}>
        <pointsMaterial color="#ffffff" size={0.028} sizeAttenuation transparent opacity={0.85} />
      </points>
      <SceneLabel
        position={[config.x_le_root_m + 1.2, -config.span_m * 0.42, 0.7]}
        text={`${fmt(count, 0)} لوحًا (Panels) · حل VLM حي`}
        color="#6fd3c3"
        scale={0.86}
      />
    </group>
  );
}
