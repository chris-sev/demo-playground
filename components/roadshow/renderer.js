import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
// One shared WebGL context. A tile only needs to redraw when its pose changes.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

function photoStudio() {
  const room = new T.Scene();
  room.background = new T.Color(0.36, 0.33, 0.37);
  for (const [x, y, z, w, h, brightness] of [
    [-5, 4, 4, 4, 6, 4],
    [5, 1, 2, 1.4, 6, 3],
    [1, 6, -2, 5, 3, 3.6],
    [-2, -2, 5, 5, 0.55, 1.95],
    [0, 1, -5, 7, 2, 0.09],
    [3, -4, -1, 4, 6, 0.08],
  ]) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color().setScalar(brightness) }),
    );
    plane.position.set(x, y, z);
    plane.lookAt(0, 0, 0);
    room.add(plane);
  }
  return room;
}

export function studio() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(480, 368, false);
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 1.19;
  const pmrem = new T.PMREMGenerator(renderer);
  const room = photoStudio();
  const environment = pmrem.fromScene(room, 0.025);
  room.children.forEach((o) => {
    o.geometry.dispose();
    o.material.dispose();
  });
  pmrem.dispose();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return {
    async load(path, zoom = 0.91) {
      const { scene: rig, animations, cameras } = await loader.loadAsync(path + ".glb");
      const scene = new T.Scene();
      scene.add(rig);
      const camera = cameras[0];
      scene.environment = environment.texture;
      const portrait = path.endsWith("/jessicai");
      const expressions = [];
      if (portrait)
        rig.traverse((mesh) => {
          if (!mesh.morphTargetDictionary) return;
          for (const [name, index] of Object.entries(mesh.morphTargetDictionary)) {
            expressions.push({ weights: mesh.morphTargetInfluences, index, name });
          }
        });
      scene.environmentIntensity = portrait ? 0.86 : 1.04;
      const key = new T.DirectionalLight(0xfff2eb, portrait ? 1.96 : 1.55);
      key.position.set(-3, 6, 4);
      const edge = new T.DirectionalLight(0xe3eaff, portrait ? 2.5 : 2.23);
      edge.position.set(3, 3, -4);
      scene.add(key, edge);
      const mixer = new T.AnimationMixer(rig);
      for (const clip of animations) {
        const action = mixer.clipAction(clip);
        action.setLoop(T.LoopOnce, 1);
        action.clampWhenFinished = true;
        action.play();
      }
      const duration = Math.max(...animations.map((a) => a.duration));
      const origin = camera.position.clone();
      const direction = camera.getWorldDirection(new T.Vector3());
      const aim = origin.clone().addScaledVector(direction, -origin.z / direction.z);
      const orbit = new T.Spherical().setFromVector3(origin.clone().sub(aim));
      const start = orbit.clone();
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      return {
        draw(ctx, t, x, y, blink = 0) {
          mixer.setTime(duration * Math.min(t, 0.9999));
          for (const { weights, index, name } of expressions) {
            weights[index] = name === "Blink" ? blink : t;
          }
          orbit.theta = start.theta - x * (portrait ? 0.18 : 0.38);
          orbit.phi = start.phi + y * (portrait ? 0.09 : 0.19);
          camera.position.setFromSpherical(orbit).add(aim);
          camera.lookAt(aim);
          renderer.render(scene, camera);
          ctx.drawImage(renderer.domElement, 0, 0);
        },
        dispose() {
          mixer.stopAllAction();
          scene.traverse((o) => {
            if (!o.isMesh) return;
            o.geometry.dispose();
            o.material.dispose();
          });
        },
      };
    },
    dispose() {
      environment.dispose();
      renderer.dispose();
    },
  };
}
