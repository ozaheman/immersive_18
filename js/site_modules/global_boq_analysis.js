import { BOQAutomatchLatent } from '../boq_automatch_latent.js';

export const GlobalBoqAnalysisModule = {
    _three: { scene: null, camera: null, renderer: null, controls: null, frameId: null, pool: { points: null, lines: [] } },

    render: async (container) => {
        container.innerHTML = `
            <div style="height: 100%; display: flex; flex-direction: column;">
                <div class="tab-controls" style="padding: 20px; background: #fff; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin:0; color: #0f172a;">Global Neural Latent Space</h3>
                        <p style="margin: 5px 0 0 0; color: #64748b; font-size: 0.9em;">Cross-project AI memory visualization. Blue: BOQ, Green: UniFormat, Purple: Schedule.</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button id="refresh-global-neural" class="secondary-button">🔄 Resync Brain</button>
                        <button id="latent-export-global" class="secondary-button">💾 Export Brain</button>
                    </div>
                </div>
                <div id="global-neural-viz" style="flex: 1; background: #0b0f19; position: relative; overflow: hidden; min-height: 500px;">
                    <div id="global-viz-overlay" style="position: absolute; top: 20px; left: 20px; z-index: 10; pointer-events: none; color: #38bdf8; font-family: monospace; font-size: 12px; background: rgba(0,0,0,0.4); padding: 10px; border-radius: 4px; border: 1px solid rgba(56, 189, 248, 0.3);">
                        SYSTEM STATUS: ACTIVE<br>
                        NEURAL NODES: <span id="node-count">0</span><br>
                        SYNAPTIC LINKS: <span id="link-count">0</span><br>
                        MEMORY USAGE: OPTIMIZED
                    </div>
                    <div id="global-viz-loading" style="position: absolute; inset:0; display:flex; align-items:center; justify-content:center; background: rgba(11,15,25,0.9); color:#fff; z-index:20;">
                        <div style="text-align:center;">
                            <div class="spinner" style="margin: 0 auto 15px;"></div>
                            Parsing Global Latent Memory...
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('refresh-global-neural').onclick = () => GlobalBoqAnalysisModule._init3D();
        document.getElementById('latent-export-global').onclick = () => BOQAutomatchLatent.exportBrain();

        setTimeout(() => GlobalBoqAnalysisModule._init3D(), 100);
    },

    _init3D: () => {
        const container = document.getElementById('global-neural-viz');
        if (!container || !window.THREE) return;

        // Cleanup
        if (GlobalBoqAnalysisModule._three.frameId) cancelAnimationFrame(GlobalBoqAnalysisModule._three.frameId);
        if (GlobalBoqAnalysisModule._three.renderer) {
            GlobalBoqAnalysisModule._three.renderer.dispose();
            const oldCanvas = container.querySelector('canvas');
            if (oldCanvas) oldCanvas.remove();
        }

        const width = container.clientWidth;
        const height = container.clientHeight;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0b0f19);
        scene.fog = new THREE.FogExp2(0x0b0f19, 0.001);

        const camera = new THREE.PerspectiveCamera(60, width / height, 1, 5000);
        camera.position.set(0, 200, 800);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.3;

        GlobalBoqAnalysisModule._three = { scene, camera, renderer, controls, pool: { points: null, lines: [] } };

        GlobalBoqAnalysisModule._buildNeuralCloud();

        function animate() {
            GlobalBoqAnalysisModule._three.frameId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        }
        animate();

        const loading = document.getElementById('global-viz-loading');
        if (loading) loading.style.display = 'none';
    },

    _buildNeuralCloud: () => {
        const { scene } = GlobalBoqAnalysisModule._three;
        const mem = BOQAutomatchLatent.globalMemory;
        
        const nodes = new Map();
        const links = [];

        // Aggregate data
        Object.entries(mem.boqToUni || {}).forEach(([tokens, data]) => {
            const code = typeof data === 'string' ? data : data.code;
            if (!nodes.has(tokens)) nodes.set(tokens, { id: tokens, type: 'boq' });
            if (!nodes.has(code)) nodes.set(code, { id: code, type: 'uni' });
            links.push({ from: tokens, to: code, type: 'boq-uni' });
        });

        Object.entries(mem.boqToSch || {}).forEach(([tokens, schList]) => {
            if (!nodes.has(tokens)) nodes.set(tokens, { id: tokens, type: 'boq' });
            schList.forEach(sch => {
                if (!nodes.has(sch)) nodes.set(sch, { id: sch, type: 'sch' });
                links.push({ from: tokens, to: sch, type: 'boq-sch' });
            });
        });

        // Position nodes in a large sphere
        const nodeArray = Array.from(nodes.values());
        const radius = 500;
        nodeArray.forEach((n, i) => {
            const phi = Math.acos(-1 + (2 * i) / nodeArray.length);
            const theta = Math.sqrt(nodeArray.length * Math.PI) * phi;
            n.pos = new THREE.Vector3(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
            );
        });

        // 1. Draw Nodes (Single Points Geometry for Optimization)
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(nodeArray.length * 3);
        const colors = new Float32Array(nodeArray.length * 3);
        const color = new THREE.Color();

        nodeArray.forEach((n, i) => {
            positions[i * 3] = n.pos.x;
            positions[i * 3 + 1] = n.pos.y;
            positions[i * 3 + 2] = n.pos.z;

            if (n.type === 'boq') color.set(0x38bdf8);
            else if (n.type === 'uni') color.set(0x10b981);
            else color.set(0x8b5cf6);

            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        });

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 10,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        // 2. Draw Links (Single LineSegments for optimization)
        const lineGeometry = new THREE.BufferGeometry();
        const linePositions = new Float32Array(links.length * 6);
        const lineColors = new Float32Array(links.length * 6);
        const lineColor = new THREE.Color();

        links.forEach((l, i) => {
            const n1 = nodes.get(l.from);
            const n2 = nodes.get(l.to);
            if (n1 && n2) {
                linePositions[i * 6] = n1.pos.x;
                linePositions[i * 6 + 1] = n1.pos.y;
                linePositions[i * 6 + 2] = n1.pos.z;
                linePositions[i * 6 + 3] = n2.pos.x;
                linePositions[i * 6 + 4] = n2.pos.y;
                linePositions[i * 6 + 5] = n2.pos.z;

                if (l.type === 'boq-uni') lineColor.set(0x0ea5e9);
                else lineColor.set(0x8b5cf6);

                lineColors[i * 6] = lineColor.r;
                lineColors[i * 6 + 1] = lineColor.g;
                lineColors[i * 6 + 2] = lineColor.b;
                lineColors[i * 6 + 3] = lineColor.r;
                lineColors[i * 6 + 4] = lineColor.g;
                lineColors[i * 6 + 5] = lineColor.b;
            }
        });

        lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

        const lineMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.1 });
        const lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial);
        scene.add(lineSegments);

        // Update stats
        document.getElementById('node-count').textContent = nodeArray.length;
        document.getElementById('link-count').textContent = links.length;
    },

    dispose: () => {
        const { scene, renderer, frameId } = GlobalBoqAnalysisModule._three;
        if (frameId) cancelAnimationFrame(frameId);
        if (scene) {
            scene.traverse(obj => {
                if (obj.geometry) obj.geometry.dispose();
                if (obj.material) {
                    if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                    else obj.material.dispose();
                }
            });
        }
        if (renderer) renderer.dispose();
    }
};

window.GlobalBoqAnalysisModule = GlobalBoqAnalysisModule;
