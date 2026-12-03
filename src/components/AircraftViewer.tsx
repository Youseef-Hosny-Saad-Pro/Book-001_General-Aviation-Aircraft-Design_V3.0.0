import { Suspense, useEffect, useState } from 'react';
import { AircraftStage } from '../scene/AircraftScene.tsx';
import { useSimulation, type CameraPreset, type ComponentFocus } from '../core/SimulationState.ts';
import { fmt, fmtInt } from '../systems/chapterTypes.ts';

const VIEWS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'perspective', label: 'منظور (Perspective)' },
  { id: 'front', label: 'أمامي (Front)' },
  { id: 'side', label: 'جانبي (Side)' },
  { id: 'top', label: 'علوي (Top)' },
  { id: 'rear', label: 'خلفي (Rear)' },
];

const COMPONENTS: Array<{ id: ComponentFocus; label: string }> = [
  { id: 'wing', label: 'الجناح (Wing)' },
  { id: 'fuselage', label: 'الجسم (Fuselage)' },
  { id: 'hTail', label: 'الذيل الأفقي (H-Tail)' },
  { id: 'vTail', label: 'الذيل الرأسي (V-Tail)' },
  { id: 'gear', label: 'العجلات (Landing Gear)' },
  { id: 'prop', label: 'المروحة (Propeller)' },
];

const OVERLAY_LABELS: Array<{
  key: 'forceVectors' | 'liftRibbon' | 'cgNp' | 'vlmPanels' | 'axes';
  label: string;
}> = [
  { key: 'forceVectors', label: 'القوى (Forces)' },
  { key: 'liftRibbon', label: 'شريط الرفع (Lift Ribbon)' },
  { key: 'cgNp', label: 'مركز الثقل/الضغط (CG / NP)' },
  { key: 'vlmPanels', label: 'ألواح VLM (Panels)' },
  { key: 'axes', label: 'المحاور (Axes)' },
];

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function AircraftViewer({
  expanded = false,
  onToggleExpand,
  onCloseExpand,
}: {
  expanded?: boolean;
  onToggleExpand?: () => void;
  onCloseExpand?: () => void;
}) {
  const output = useSimulation((s) => s.output);
  const flight = useSimulation((s) => s.flight);
  const overlays = useSimulation((s) => s.scene.overlays);
  const setScene = useSimulation((s) => s.setScene);
  const setCameraPreset = useSimulation((s) => s.setCameraPreset);
  const focus = useSimulation((s) => s.scene.focus);
  const cameraPreset = useSimulation((s) => s.scene.cameraPreset);
  const [webgl] = useState(supportsWebGL);
  const [showComponents, setShowComponents] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseExpand?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [expanded, onCloseExpand]);

  const stall = output.is_stalled;
  const unstable = output.is_unstable;

  return (
    <div
      className={`stage${expanded ? ' stage-expanded' : ' stage-compact'}`}
      role={expanded ? 'dialog' : undefined}
      aria-modal={expanded ? true : undefined}
      aria-label={expanded ? 'الحظيرة ثلاثية الأبعاد — نافذة مستقلة (Standalone 3D Hangar Window)' : undefined}
    >
      {expanded && (
        <div className="stage-window-bar" onDoubleClick={onCloseExpand}>
          <div className="stage-window-title">
            <span className="stage-dot" />
            <b>الحظيرة ثلاثية الأبعاد · نافذة مستقلة (3D Hangar — Standalone Window)</b>
            <span>Cessna 172S · PlaneMod Pro · VLM</span>
          </div>
          <div className="stage-window-actions">
            <span className="stage-window-hint">دبل كليك أو Esc للعودة</span>
            <button
              type="button"
              className="stage-close-btn"
              onClick={onCloseExpand}
              aria-label="إغلاق النافذة المستقلة"
            >
              ✕ تصغير
            </button>
          </div>
        </div>
      )}

      <div
        className="stage-frame"
        onDoubleClick={() => onToggleExpand?.()}
        title={expanded ? 'انقر مرتين للعودة للحجم المصغّر' : 'انقر مرتين لفتح الحظيرة في نافذة مستقلة'}
      >
        <div className="stage-canvas">
          {webgl ? (
            <Suspense fallback={<div className="stage-fallback">جارٍ تجهيز الحظيرة والمحرك الهندسي…</div>}>
              <AircraftStage />
            </Suspense>
          ) : (
            <div className="stage-fallback">
              <b>المتصفح لا يوفّر WebGL.</b>
              <span>المعادلات والمختبرات تعمل، لكن العرض ثلاثي الأبعاد معطّل على هذا الجهاز.</span>
            </div>
          )}
        </div>

        <div className="stage-top">
          <div className="stage-title">
            <span className="stage-dot" />
            <div>
              <b>Cessna 172S · محرك PlaneMod Pro</b>
              <span>حظيرة تصميم حيّة (Live Hangar) · حل VLM في الزمن الحقيقي</span>
            </div>
          </div>
          {!expanded && onToggleExpand && (
            <button
              type="button"
              className="stage-expand-btn"
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
              onDoubleClick={(e) => e.stopPropagation()}
              title="فتح في نافذة مستقلة (Open Standalone Window)"
              aria-label="فتح الحظيرة في نافذة مستقلة"
            >
              ⛶ نافذة مستقلة
            </button>
          )}
        </div>

        <div className="stage-status">
          <span className={`status-pill ${stall ? 'bad' : 'ok'}`}>
            {stall ? 'منطقة انهيار (Stalled)' : 'سريان متصل (Attached Flow)'}
          </span>
          <span className={`status-pill ${unstable ? 'bad' : 'ok'}`}>
            {unstable ? 'استقرار سالب (Unstable)' : 'استقرار موجب (Stable)'}
          </span>
          {expanded && (
            <>
              <span className="status-pill neutral">ρ {fmt(output.atmosphere.rho, 3)} kg/m³</span>
              <span className="status-pill neutral">q {fmt(output.q_pa / 1000, 2)} kPa</span>
            </>
          )}
        </div>

        <div className="stage-kpis">
          <div className="kpi">
            <span>C_L</span>
            <b>{fmt(output.cl, 3)}</b>
          </div>
          <div className="kpi">
            <span>C_D</span>
            <b>{fmt(output.cd_total, 4)}</b>
          </div>
          <div className="kpi">
            <span>L/D</span>
            <b>{fmt(output.ld_ratio, 2)}</b>
          </div>
          <div className={`kpi ${stall ? 'kpi-danger' : ''}`}>
            <span>α</span>
            <b>{fmt(flight.alpha_deg, 1)}°</b>
          </div>
        </div>
      </div>

      <div className="stage-toolbar">
        <div className="tool-group" aria-label="زوايا الكاميرا">
          {VIEWS.map((v) => (
            <button
              type="button"
              key={v.id}
              onClick={() => setCameraPreset(v.id)}
              className={cameraPreset === v.id ? 'active' : ''}
            >
              {expanded ? v.label : v.label.split(' ')[0]}
            </button>
          ))}
          <button type="button" onClick={() => setCameraPreset('perspective')} title="إعادة ضبط الكاميرا (Reset Camera)">
            ↺
          </button>
        </div>
        <div className="tool-group toggles" aria-label="طبقات العرض">
          {OVERLAY_LABELS.map((o) => (
            <button
              type="button"
              key={o.key}
              className={overlays[o.key] ? 'active' : ''}
              onClick={() => setScene({ overlays: { [o.key]: !overlays[o.key] } })}
            >
              {expanded ? o.label : o.label.split(' (')[0]}
            </button>
          ))}
          <button type="button" className={showComponents ? 'active' : ''} onClick={() => setShowComponents((s) => !s)}>
            {expanded ? 'الأجزاء (Parts)' : 'الأجزاء'}
          </button>
        </div>
      </div>

      {showComponents && (
        <div className="component-chips">
          {COMPONENTS.map((c) => (
            <button
              type="button"
              key={c.id}
              className={focus === c.id ? 'active' : ''}
              onClick={() => setScene({ focus: focus === c.id ? 'none' : c.id })}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="stage-foot">
        <span>
          {expanded
            ? 'اسحب للدوران · عجلة للتقريب · دبل كليك أو Esc للتصغير'
            : 'دبل كليك على الحظيرة لفتحها في نافذة مستقلة (Double-click to expand)'}
        </span>
        <span className="mono" dir="ltr">
          W {fmtInt(output.weights.weight_n)} N · L {fmtInt(output.lift_n)} N · D {fmtInt(output.drag_n)} N
        </span>
      </div>
    </div>
  );
}
