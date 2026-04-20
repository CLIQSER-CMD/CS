import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// ---- Scene Setup ----
const scene = new THREE.Scene();

// Canvas & container sizes
const canvas = document.querySelector('#webgl');
const container = document.querySelector('.product-viewer');

// Camera
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(2, 2, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true, // transparent background for our css gradient
    antialias: true
});
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Interactive Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;      // Auto rotates beautifully
controls.autoRotateSpeed = 2.0;

// Lighting setup for a premium aesthetic
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// Adding thematic rim lighting
const blueLight = new THREE.PointLight(0x3b82f6, 10, 20);
blueLight.position.set(-3, 3, -3);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x8b5cf6, 10, 20);
purpleLight.position.set(3, -3, 3);
scene.add(purpleLight);

// ---- Load OBJ Model ----
const objLoader = new OBJLoader();

// Glossy material for the computer model since it might not have textures provided
const premiumMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.15,
    metalness: 0.6,
});

objLoader.load(
    'model (2).obj',
    (object) => {
        // Centering the object using Bounding Box
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        
        object.position.x += (object.position.x - center.x);
        object.position.y += (object.position.y - center.y);
        object.position.z += (object.position.z - center.z);
        
        // Auto-scale to fit decently in the camera view (target max dimension ~ 3.5 units)
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 3.5 / maxDim;
        object.scale.set(scale, scale, scale);

        // Apply premium material to all sub-meshes
        object.traverse((child) => {
            if (child.isMesh) {
                child.material = premiumMaterial;
            }
        });

        scene.add(object);

        // Transition Loading Screen out
        const loadingScreen = document.getElementById('loading');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    },
    (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% loaded');
    },
    (error) => {
        console.error('An error happened viewing the 3D model: ', error);
        const loadingScreen = document.getElementById('loading');
        if (loadingScreen) {
            loadingScreen.innerHTML = '<p>Error loading 3D Model</p>';
        }
    }
);

// ---- Handling Window Resize ----
window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Update camera
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // Update renderer
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ---- Animation Range ----
const tick = () => {
    controls.update(); // Dampening & auto rotate
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

// Start Loop
tick();
