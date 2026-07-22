import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function createGradientTexture(colors, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  const gradient = context.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.5, colors[1]);
  gradient.addColorStop(1, colors[2]);

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function createLights(scene) {
  const ambient = new THREE.AmbientLight(0x7f9bff, 0.65);
  scene.add(ambient);

  const directional = new THREE.DirectionalLight(0xffffff, 1.55);
  directional.position.set(4, 7, 3);
  directional.castShadow = true;
  scene.add(directional);

  const point = new THREE.PointLight(0xff5eb3, 18, 22, 2.2);
  point.position.set(-4, 2.8, 3.1);
  scene.add(point);
}

export function createEnvironment(scene) {
  const floorGeometry = new THREE.CircleGeometry(8, 64);
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: createGradientTexture(['#030614', '#091838', '#34114d']),
    roughness: 0.9,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.15;
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 10),
    new THREE.MeshBasicMaterial({ color: 0x050810, side: THREE.DoubleSide })
  );
  backWall.position.set(0, 2, -5.2);
  scene.add(backWall);
}

export function createCardMesh(cardData, position = new THREE.Vector3()) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.userData.cardId = cardData.id;

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    map: createGradientTexture(['#101a37', '#6b2bff', '#2dc5ff']),
    color: new THREE.Color('#1f2d4f'),
    emissive: new THREE.Color('#05070f'),
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.32), bodyMaterial);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const faceMaterial = new THREE.MeshStandardMaterial({
    map: createGradientTexture([cardData.color, cardData.tint, '#ffffff']),
    emissive: new THREE.Color(cardData.emissive),
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.22,
  });

  const shapeGeometry = getGeometry(cardData.shape);
  const shape = new THREE.Mesh(shapeGeometry.geometry, faceMaterial);
  shape.scale.setScalar(shapeGeometry.scale);
  shape.position.set(0, 0.05, 0.22);
  shape.castShadow = true;
  group.add(shape);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.06, 12, 36),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#1f3bf2',
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.28,
    })
  );
  rim.position.set(0, -0.42, 0.17);
  rim.rotation.x = Math.PI / 2;
  group.add(rim);

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
  );
  label.position.set(0, -0.76, 0.18);
  group.add(label);

  return group;
}

function getGeometry(shapeName) {
  switch (shapeName) {
    case 'cube':
      return { geometry: new THREE.BoxGeometry(0.48, 0.48, 0.48), scale: 1.1 };
    case 'sphere':
      return { geometry: new THREE.SphereGeometry(0.34, 24, 24), scale: 1.0 };
    case 'torus':
      return { geometry: new THREE.TorusGeometry(0.3, 0.12, 16, 40), scale: 1.0 };
    case 'cone':
      return { geometry: new THREE.ConeGeometry(0.33, 0.7, 24), scale: 1.0 };
    case 'octahedron':
      return { geometry: new THREE.OctahedronGeometry(0.38), scale: 1.0 };
    default:
      return { geometry: new THREE.CylinderGeometry(0.28, 0.28, 0.52, 24), scale: 1.0 };
  }
}
