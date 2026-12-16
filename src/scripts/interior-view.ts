import type { PerspectiveCamera } from 'three';

export function interiorView(camera: PerspectiveCamera, canvas: HTMLCanvasElement, render: () => void, isActive: () => boolean) {
  camera.rotation.reorder('YXZ');
  const startRotation = camera.rotation.clone();
  const startFov = camera.fov;
  const pointers = new Map<number, { x: number; y: number }>();
  const events = new AbortController();
  const options = { signal: events.signal };

  function look(yaw: number, pitch: number) {
    camera.rotation.y += yaw;
    camera.rotation.x = Math.max(-1.55, Math.min(1.55, camera.rotation.x + pitch));
    render();
  }

  function zoom(scale: number) {
    camera.fov = Math.max(25, Math.min(95, camera.fov * scale));
    camera.updateProjectionMatrix();
    render();
  }

  function pinchDistance() {
    const [first, second] = pointers.values();
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!isActive() || event.button !== 0 || pointers.size >= 2) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
  }, options);

  canvas.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!isActive() || !previous) return;
    const before = pointers.size === 2 ? pinchDistance() : 0;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      look((event.clientX - previous.x) * 0.004, (event.clientY - previous.y) * 0.004);
    } else if (before > 0) {
      zoom(before / Math.max(pinchDistance(), 1));
    }
  }, options);

  canvas.addEventListener('lostpointercapture', (event) => { pointers.delete(event.pointerId); }, options);
  canvas.addEventListener('wheel', (event) => {
    if (!isActive()) return;
    event.preventDefault();
    zoom(event.deltaY > 0 ? 1.08 : 0.92);
  }, { ...options, passive: false });

  return {
    look, zoom,
    reset() {
      camera.rotation.copy(startRotation);
      camera.fov = startFov;
      camera.updateProjectionMatrix();
      render();
    },
    dispose() { events.abort(); },
  };
}
