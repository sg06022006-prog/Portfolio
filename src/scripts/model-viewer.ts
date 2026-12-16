import type { Mesh, Material, Object3D, PerspectiveCamera, WebGLRenderTarget } from 'three';
import { interiorView } from './interior-view';

// Three.js loads only after the viewer's button is clicked.
export function setupModelViewers() {
  document.querySelectorAll<HTMLElement>('.model-viewer').forEach(setupViewer);
}

function setupViewer(viewer: HTMLElement) {
  const viewport = viewer.querySelector<HTMLElement>('.viewport')!;
  const status = viewer.querySelector<HTMLElement>('.status')!;
  const buttons = viewer.querySelectorAll<HTMLButtonElement>('.toolbar button');
  const objectButtons = Array.from(viewer.querySelectorAll<HTMLButtonElement>('[data-object]'));
  const objectControls = viewer.querySelector<HTMLElement>('.object-controls');
  const sceneControls = viewer.querySelector<HTMLElement>('.scene-controls')!;
  const meshNote = viewer.querySelector<HTMLElement>('.mesh-note');
  const labels = JSON.parse(viewer.dataset.labels!);
  const poster = viewport.innerHTML;
  let dispose: (() => void) | undefined;
  let selectObject: ((index: number) => void) | undefined;
  let request = 0;

  function showPoster() {
    request++;
    dispose?.();
    dispose = undefined;
    selectObject = undefined;
    viewport.innerHTML = poster;
    buttons.forEach((button) => {
      button.disabled = true;
      if (button.dataset.mode) button.setAttribute('aria-pressed', String(button.dataset.mode === 'materials'));
    });
    objectButtons.forEach((button, index) => {
      button.disabled = false;
      button.setAttribute('aria-pressed', String(index === 0));
    });
    showControls(false);
    status.textContent = labels.idle;
    bindLoadButton();
  }

  function bindLoadButton() {
    viewport.querySelector<HTMLButtonElement>('.load-button')!.onclick = () => { void load(0); };
  }

  function showControls(singleObject: boolean) {
    if (objectControls) {
      objectControls.hidden = !singleObject;
      sceneControls.hidden = singleObject;
    }
    if (meshNote) meshNote.hidden = !singleObject;
  }

  objectButtons.forEach((button, index) => {
    button.onclick = () => {
      if (selectObject) selectObject(index);
      else void load(index);
    };
  });

  async function load(initialObject: number) {
    const currentRequest = ++request;
    const loadButton = viewport.querySelector<HTMLButtonElement>('.load-button')!;
    const progressContainer = viewport.querySelector<HTMLElement>('.download-progress')!;
    const progress = progressContainer.querySelector('progress')!;
    loadButton.disabled = true;
    objectButtons.forEach((button, index) => {
      button.disabled = true;
      button.setAttribute('aria-pressed', String(index === initialObject));
    });
    loadButton.textContent = labels.loading;
    progressContainer.hidden = false;
    status.textContent = labels.loading;
    try {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const insideRoom = viewer.dataset.lighting === 'scene';
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      if (currentRequest !== request) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = insideRoom ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = Number(viewer.dataset.exposure);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#151c17');
      const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enabled = !insideRoom;
      const render = () => renderer.render(scene, camera);
      controls.addEventListener('change', render);
      const soft = viewer.dataset.lighting === 'soft';
      const night = viewer.dataset.lighting === 'night';
      let environment: WebGLRenderTarget | undefined;
      if (!insideRoom) {
        const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
        const generator = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        environment = generator.fromScene(room);
        scene.environment = environment.texture;
        scene.environmentIntensity = night ? 0.2 : soft ? 0.55 : 1;
        room.dispose(); generator.dispose();
        const fill = new THREE.HemisphereLight(night ? '#a8bbec' : '#ffffff', '#455343', night ? 0.45 : soft ? 0.8 : 1.5);
        const key = new THREE.DirectionalLight(night ? '#a8c7ff' : '#ffffff', night ? 0.4 : soft ? 1 : 2);
        key.position.set(5, 8, 4);
        scene.add(fill, key);
        if (night) {
          const windowLight = new THREE.PointLight('#a8c7ff', 12, 25, 2);
          windowLight.position.set(0.9, 3.6, -3.5); scene.add(windowLight);
          const deskLight = new THREE.PointLight('#ffe0bb', 6, 12, 2);
          deskLight.position.set(-1.9, 2.6, -2.7); scene.add(deskLight);
        }
      }
      let insideControls: ReturnType<typeof interiorView> | undefined;
      const neutral = new THREE.MeshStandardMaterial({ color: '#a8b0a5', roughness: 0.9, side: THREE.DoubleSide });
      const edges = new THREE.Group(); edges.visible = false; scene.add(edges);
      const resize = () => {
        const width = Math.max(viewport.clientWidth, 1);
        const height = Math.max(viewport.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height; camera.updateProjectionMatrix(); render();
      };
      const observer = new ResizeObserver(resize);
      const originalMaterials = new Set<Material>();
      const cleanup = () => {
        observer.disconnect(); controls.dispose(); insideControls?.dispose();
        const materials = new Set<Material>();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
            object.geometry.dispose();
            const list = Array.isArray(object.material) ? object.material : [object.material];
            list.forEach((material) => materials.add(material));
          }
        });
        materials.add(neutral);
        originalMaterials.forEach((material) => materials.add(material));
        const textures = new Set<import('three').Texture>();
        materials.forEach((material) => {
          Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value); });
          material.dispose();
        });
        textures.forEach((texture) => texture.dispose());
        environment?.dispose(); renderer.dispose();
      };
      dispose = cleanup;

      status.textContent = labels.downloading;
      const gltf = await new GLTFLoader().loadAsync(viewer.dataset.model!, (event) => {
        if (currentRequest !== request) return;
        // The build knows the decoded file size; HTTP compression changes Content-Length.
        const total = Number(viewer.dataset.modelBytes) || event.total;
        if (total <= 0) {
          progress.removeAttribute('value');
          loadButton.textContent = labels.downloading;
          return;
        }
        const percent = Math.min(100, Math.floor(event.loaded / total * 100));
        progress.value = percent;
        loadButton.textContent = `${labels.downloading} ${percent}%`;
        // Downloading is finished, but textures still need decoding before display.
        if (event.loaded >= total) {
          loadButton.textContent = labels.preparing;
          status.textContent = labels.preparing;
        }
      });
      const model = gltf.scene;
      scene.add(model);
      if (currentRequest !== request) { cleanup(); return; }
      let sourceCamera: PerspectiveCamera | undefined;
      if (insideRoom) {
        sourceCamera = gltf.cameras.find((item): item is PerspectiveCamera => item instanceof THREE.PerspectiveCamera);
        if (!sourceCamera) throw new Error('Interior camera missing');
        sourceCamera.getWorldPosition(camera.position);
        sourceCamera.getWorldQuaternion(camera.quaternion);
        camera.fov = sourceCamera.fov;
        camera.near = 0.03;
        camera.far = sourceCamera.far;
        insideControls = interiorView(camera, renderer.domElement, render, () => !controls.enabled);

        const { RectAreaLightUniformsLib } = await import('three/addons/lights/RectAreaLightUniformsLib.js');
        if (currentRequest !== request) return;
        RectAreaLightUniformsLib.init();
        const areaLights: AreaLight[] = JSON.parse(model.getObjectByName('Workshop_web_lights')?.userData.areaLights ?? '[]');
        for (const data of areaLights) {
          const light = new THREE.RectAreaLight(new THREE.Color(...data.color), 1, data.width, data.height);
          light.name = data.name;
          light.position.set(...data.position);
          light.quaternion.set(...data.rotation);
          light.power = data.power;
          scene.add(light);
        }
      }
      const meshes: { mesh: Mesh; material: Material | Material[] }[] = [];
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        // Render helpers must stay hidden, including in cached exports.
        if (night && ['Cube.006', 'Cube.015', 'Cube.027', 'Cube.028', 'Plane.011', 'Plane.013'].includes(object.name)) {
          object.visible = false;
          return;
        }
        const list = Array.isArray(object.material) ? object.material : [object.material];
        list.forEach((material) => originalMaterials.add(material));
        if (night) list.forEach((material) => {
          if (material instanceof THREE.MeshPhysicalMaterial) material.sheen = 0;
          if (material instanceof THREE.MeshStandardMaterial) {
            material.roughness = Math.max(material.roughness, 0.75);
            material.normalScale.setScalar(0.2);
            // Blender's Bump chain needs a matte fallback in glTF.
            if (['paint', 'Material.002'].includes(material.name)) {
              material.normalMap = null;
              material.roughnessMap = null;
              material.metalnessMap = null;
              material.metalness = 0;
              material.roughness = 1;
              material.envMapIntensity = 0.1;
            }
            if (object.name === 'Plane.005') {
              // The rug is less than a millimetre above the floor in Blender.
              material.polygonOffset = true;
              material.polygonOffsetFactor = -1;
              material.polygonOffsetUnits = -2;
            }
          }
        });
        meshes.push({ mesh: object, material: object.material });
      });
      // Match the original glTF node names, including spaces and punctuation.
      const nodesByName = new Map<string, Object3D>();
      model.traverse((object) => {
        const index = gltf.parser.associations.get(object)?.nodes;
        const name = index === undefined ? undefined : gltf.parser.json.nodes[index].name;
        if (name) nodesByName.set(name, object);
      });
      const groups = objectButtons.map((button) => {
        const names: string[] = JSON.parse(button.dataset.object!);
        const members = new Set<Object3D>();
        for (const name of names) {
          nodesByName.get(name)?.traverse((object) => members.add(object));
        }
        return members;
      });
      const center = new THREE.Vector3();
      let radius = 1;
      const viewDirection: [number, number, number] = JSON.parse(viewer.dataset.viewDirection!);
      const direction = new THREE.Vector3(...viewDirection).normalize();
      function reset() {
        if (!controls.enabled && sourceCamera) {
          sourceCamera.getWorldPosition(camera.position);
          camera.near = 0.03;
          camera.far = sourceCamera.far;
          insideControls?.reset();
          return;
        }
        camera.fov = 45;
        const angle = THREE.MathUtils.degToRad(camera.fov / 2);
        const distance = radius / Math.sin(Math.min(angle, Math.atan(Math.tan(angle) * camera.aspect))) * 1.1;
        camera.near = radius / 100; camera.far = distance * 6;
        camera.position.copy(center).addScaledVector(direction, distance);
        controls.target.copy(center); controls.minDistance = radius * 0.05; controls.maxDistance = distance * 4;
        camera.updateProjectionMatrix(); controls.update(); render();
      }
      function zoom(direction: number) {
        if (!controls.enabled) { insideControls?.zoom(direction); return; }
        const offset = camera.position.clone().sub(controls.target);
        const distance = THREE.MathUtils.clamp(offset.length() * direction, controls.minDistance, controls.maxDistance);
        camera.position.copy(controls.target).add(offset.setLength(distance)); controls.update(); render();
      }
      let topologyLoaded = false;
      let topologyLoading = false;
      const modes = viewer.querySelectorAll<HTMLButtonElement>('[data-mode]');
      const meshMode = viewer.querySelector<HTMLButtonElement>('[data-mode="mesh"]');
      let activeObject = 0;
      selectObject = (index) => {
        const members = groups[index];
        const singleObject = index !== 0;
        const bounds = new THREE.Box3();
        if (singleObject && !meshes.some(({ mesh }) => members?.has(mesh))) return;
        meshes.forEach(({ mesh }) => {
          mesh.visible = !singleObject || members.has(mesh);
          if (mesh.visible) bounds.expandByObject(mesh);
        });
        activeObject = index;
        bounds.getCenter(center);
        radius = Math.max(bounds.getBoundingSphere(new THREE.Sphere()).radius, 0.01);
        controls.enabled = singleObject || !insideRoom;
        if (singleObject && edges.visible) {
          edges.visible = false;
          modes.forEach((mode) => mode.setAttribute('aria-pressed', String(mode.dataset.mode === 'solid')));
        }
        if (meshMode) meshMode.disabled = singleObject || topologyLoading;
        objectButtons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
        showControls(singleObject);
        status.textContent = singleObject ? labels.objectLoaded : labels.ready;
        reset();
      };
      modes.forEach((button) => {
        button.onclick = async () => {
          try {
            if (button.dataset.mode === 'mesh' && !topologyLoaded) {
              topologyLoading = true;
              button.disabled = true;
              const response = await fetch(viewer.dataset.topology!);
              if (!response.ok) throw new Error('Original edges unavailable');
              const coordinates: number[] = await response.json();
              if (currentRequest !== request) return;
              const geometry = new THREE.BufferGeometry();
              geometry.setAttribute('position', new THREE.Float32BufferAttribute(coordinates, 3));
              const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: insideRoom ? '#879485' : '#172019', depthTest: insideRoom }));
              lines.renderOrder = 1; edges.add(lines); topologyLoaded = true;
            }
            if (button.dataset.mode === 'mesh' && activeObject !== 0) return;
            meshes.forEach(({ mesh, material }) => { mesh.material = button.dataset.mode === 'materials' ? material : neutral; });
            edges.visible = button.dataset.mode === 'mesh';
            modes.forEach((mode) => mode.setAttribute('aria-pressed', String(mode === button)));
            render();
          } catch {
            if (currentRequest === request) status.textContent = labels.error;
          } finally {
            if (button === meshMode) {
              topologyLoading = false;
              button.disabled = currentRequest !== request || activeObject !== 0;
            }
          }
        };
      });
      viewer.querySelector<HTMLButtonElement>('.reset')!.onclick = reset;
      viewer.querySelector<HTMLButtonElement>('[data-zoom="in"]')!.onclick = () => zoom(0.85);
      viewer.querySelector<HTMLButtonElement>('[data-zoom="out"]')!.onclick = () => zoom(1.18);
      viewer.querySelector<HTMLButtonElement>('.close-viewer')!.onclick = showPoster;
      renderer.domElement.tabIndex = 0;
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', labels.keyboard);
      renderer.domElement.addEventListener('keydown', (event) => {
        if (event.key === 'Home') reset();
        else if (['+', '=', '-'].includes(event.key)) zoom(event.key === '-' ? 1.18 : 0.85);
        else if (event.key.startsWith('Arrow')) {
          const yaw = event.key === 'ArrowLeft' ? 0.1 : event.key === 'ArrowRight' ? -0.1 : 0;
          const pitch = event.key === 'ArrowUp' ? 0.1 : event.key === 'ArrowDown' ? -0.1 : 0;
          if (controls.enabled) {
            const offset = camera.position.clone().sub(controls.target);
            const sphere = new THREE.Spherical().setFromVector3(offset);
            sphere.theta -= yaw;
            sphere.phi -= pitch;
            sphere.makeSafe(); camera.position.copy(controls.target).add(offset.setFromSpherical(sphere)); controls.update(); render();
          } else {
            insideControls?.look(yaw, pitch);
          }
        } else return;
        event.preventDefault();
      });
      renderer.domElement.addEventListener('webglcontextlost', () => { status.textContent = labels.interrupted; });
      viewport.replaceChildren(renderer.domElement);
      resize(); observer.observe(viewport);
      buttons.forEach((button) => { button.disabled = false; });
      objectButtons.forEach((button, index) => {
        button.disabled = index !== 0 && !meshes.some(({ mesh }) => groups[index].has(mesh));
      });
      selectObject(objectButtons[initialObject]?.disabled ? 0 : initialObject);
      // No animation loop: draw only after user interaction or resizing.
    } catch (error) {
      console.error(error);
      if (currentRequest === request) { showPoster(); status.textContent = labels.error; }
    }
  }
  bindLoadButton();
  window.addEventListener('pagehide', showPoster);
}

interface AreaLight {
  name: string;
  position: [number, number, number];
  rotation: [number, number, number, number];
  color: [number, number, number];
  power: number;
  width: number;
  height: number;
}
