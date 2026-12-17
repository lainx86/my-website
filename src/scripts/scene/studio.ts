import { PerspectiveCamera, WebGPURenderer } from 'three/webgpu';

// The two rooms never share a frame. Keep one context and move its canvas
// into the visible aperture. Each room owns its own maps and meshes.
async function open() {
  const renderer = new WebGPURenderer({alpha:true, forceWebGL:!navigator.gpu});
  await renderer.init();
  const canvas = renderer.domElement;
  canvas.dataset.backend = 'isWebGPUBackend' in renderer.backend ? 'webgpu' : 'webgl2';
  const camera = new PerspectiveCamera(36, 1, 10, 16000);
  const owners = new Set<() => void>();
  renderer.onDeviceLost = () => {
    current = undefined;
    for (const stop of owners) stop();
  };
  return {renderer, camera, canvas, owners};
}

let current: ReturnType<typeof open> | undefined;

export async function studio(onLoss: () => void) {
  const pending = current ??= open();
  const room = await pending.catch(error => {
    if (current === pending) current = undefined;
    throw error;
  });
  room.owners.add(onLoss);
  function release() {
    if (!room.owners.delete(onLoss) || room.owners.size) return;
    if (current === pending) current = undefined;
    room.canvas.remove();
    void room.renderer.dispose();
  }
  return {...room, release};
}
