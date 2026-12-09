const USE_TEXTURES = true;

const SIM = { paused: false, speed: 1 };

const PINCH = { blockUntil: 0 };

const ZOOM_MIN = 0.4;  
const ZOOM_MAX = 6; 

let initialSystemState = null;

function getInitialSystemState() {
    if (!initialSystemState) {
        const sysEl = document.getElementById('system');
        if (sysEl) {
            initialSystemState = {
                scale: sysEl.object3D.scale.x,
                position: sysEl.object3D.position.clone()
            };
        }
    }
    return initialSystemState;
}

const BODIES = [
    {
        id: 'sun', name: 'Сонце', radius: 0.4, distance: 0, color: '#ffcc33', spin: 30,
        desc: 'Зоря в центрі Сонячної системи. Містить понад 99% маси всієї системи.',
        stats: [['Діаметр', '1 392 700 км'], ['Температура поверхні', '≈ 5 500 °C'], ['Вік', '≈ 4,6 млрд років']]
    },
    {
        id: 'mercury', name: 'Меркурій', radius: 0.06, distance: 0.8, period: 6, spin: 8, color: '#a8a29e',
        desc: 'Найменша й найближча до Сонця планета. Майже не має атмосфери.',
        stats: [['Діаметр', '4 879 км'], ['Доба', '59 земних діб'], ['Рік', '88 діб'], ['Супутники', '0'], ['Температура', '−170…+430 °C']]
    },
    {
        id: 'venus', name: 'Венера', radius: 0.1, distance: 1.1, period: 10, spin: -12, color: '#e8c58a',
        desc: 'Найгарячіша планета через густу атмосферу з вуглекислого газу. Обертається у зворотний бік.',
        stats: [['Діаметр', '12 104 км'], ['Доба', '243 земні доби'], ['Рік', '225 діб'], ['Супутники', '0'], ['Температура', '≈ 465 °C']]
    },
    {
        id: 'earth', name: 'Земля', radius: 0.11, distance: 1.45, period: 14, spin: 4, color: '#3b82f6', moon: true,
        desc: 'Наш дім і єдина відома планета з життям. Понад 70% поверхні вкрито водою.',
        stats: [['Діаметр', '12 742 км'], ['Доба', '24 години'], ['Рік', '365 діб'], ['Супутники', '1 (Місяць)'], ['Середня температура', '≈ 15 °C']]
    },
    {
        id: 'mars', name: 'Марс', radius: 0.08, distance: 1.8, period: 20, spin: 4.2, color: '#ef4444',
        desc: 'Червона планета. Має найвищий вулкан у Сонячній системі — Олімп (≈ 22 км).',
        stats: [['Діаметр', '6 779 км'], ['Доба', '24,6 години'], ['Рік', '687 діб'], ['Супутники', '2'], ['Середня температура', '≈ −65 °C']]
    },
    {
        id: 'jupiter', name: 'Юпітер', radius: 0.26, distance: 2.4, period: 34, spin: 2, color: '#d9a066',
        desc: 'Найбільша планета, газовий гігант. Велика Червона пляма — буря, що триває століттями.',
        stats: [['Діаметр', '139 820 км'], ['Доба', '≈ 10 годин'], ['Рік', '≈ 11,9 року'], ['Супутники', 'понад 90'], ['Температура хмар', '≈ −110 °C']]
    },
    {
        id: 'saturn', name: 'Сатурн', radius: 0.22, distance: 3.1, period: 48, spin: 2.2, color: '#e5c98a', rings: true,
        desc: 'Відомий своїми кільцями з льоду й каменю. Його середня густина менша за густину води.',
        stats: [['Діаметр', '116 460 км'], ['Доба', '≈ 10,7 години'], ['Рік', '≈ 29,5 року'], ['Супутники', 'понад 140'], ['Температура хмар', '≈ −140 °C']]
    },
    {
        id: 'uranus', name: 'Уран', radius: 0.15, distance: 3.7, period: 66, spin: -3, color: '#7dd3fc',
        desc: 'Крижаний гігант, що «лежить на боці»: вісь нахилена майже на 98°.',
        stats: [['Діаметр', '50 724 км'], ['Доба', '≈ 17 годин'], ['Рік', '≈ 84 роки'], ['Супутники', '28'], ['Температура', '≈ −195 °C']]
    },
    {
        id: 'neptune', name: 'Нептун', radius: 0.15, distance: 4.3, period: 85, spin: 3, color: '#4f6bed',
        desc: 'Найдальша планета. Там дмуть найсильніші вітри Сонячної системи — понад 2000 км/год.',
        stats: [['Діаметр', '49 244 км'], ['Доба', '≈ 16 годин'], ['Рік', '≈ 165 років'], ['Супутники', '16'], ['Температура', '≈ −200 °C']]
    }
];

// рух по орбіті
AFRAME.registerComponent('orbiter', {
    schema: { period: { default: 10 } },
    init: function () { this.angle = Math.random() * Math.PI * 2; },
    tick: function (time, dt) {
        if (!SIM.paused) {
            this.angle += (dt / 1000) * (Math.PI * 2 / this.data.period) * SIM.speed;
        }
        this.el.object3D.rotation.y = this.angle;
    }
});

// обертання навколо власної осі
AFRAME.registerComponent('spinner', {
    schema: { period: { default: 10 } },
    tick: function (time, dt) {
        if (SIM.paused) return;
        this.el.object3D.rotation.y += (dt / 1000) * (Math.PI * 2 / this.data.period) * SIM.speed;
    }
});

AFRAME.registerComponent('solar-system', {
    init: function () {
        const root = this.el;
        BODIES.forEach(body => root.appendChild(this.buildBody(body)));

        // світло від Сонця + слабке загальне
        const sunLight = document.createElement('a-light');
        sunLight.setAttribute('type', 'point');
        sunLight.setAttribute('intensity', 2.2);
        sunLight.setAttribute('distance', 0);
        sunLight.setAttribute('decay', 0);
        root.appendChild(sunLight);

        const amb = document.createElement('a-light');
        amb.setAttribute('type', 'ambient');
        amb.setAttribute('intensity', 0.35);
        root.appendChild(amb);
    },

    buildBody: function (b) {
        const isSun = b.id === 'sun';
        const container = document.createElement('a-entity');

        // лінія орбіти
        if (!isSun) {
            const orbit = document.createElement('a-ring');
            orbit.setAttribute('rotation', '-90 0 0');
            orbit.setAttribute('radius-inner', b.distance - 0.006);
            orbit.setAttribute('radius-outer', b.distance + 0.006);
            orbit.setAttribute('segments-theta', 96);
            orbit.setAttribute('material', 'color: #ffffff; opacity: 0.25; transparent: true; side: double; shader: flat');
            container.appendChild(orbit);
        }

        // Pivot, що рухається по орбіті
        const pivot = document.createElement('a-entity');
        if (!isSun) pivot.setAttribute('orbiter', 'period', b.period);
        container.appendChild(pivot);

        // позиція тіла відносно Сонця
        const holder = document.createElement('a-entity');
        holder.setAttribute('position', `${b.distance} 0 0`);
        pivot.appendChild(holder);

        const body = document.createElement('a-sphere');
        body.setAttribute('radius', b.radius);
        body.setAttribute('segments-width', 32);
        body.setAttribute('segments-height', 24);
        body.setAttribute('spinner', 'period', b.spin);

        let mat;
        if (isSun) {
            mat = 'shader: flat; color: ' + b.color;
        } else {
            mat = 'shader: standard; roughness: 0.9; metalness: 0; color: ' + b.color;
        }
        if (USE_TEXTURES) {
            mat = (isSun ? 'shader: flat; ' : 'shader: standard; roughness: 0.9; ') + `src: textures/${b.id}.jpg`;
        }
        body.setAttribute('material', mat);
        holder.appendChild(body);

        // сяйво навколо Сонця
        if (isSun) {
            const glow = document.createElement('a-sphere');
            glow.setAttribute('radius', b.radius * 1.25);
            glow.setAttribute('material', 'shader: flat; color: #ffaa00; opacity: 0.25; transparent: true');
            holder.appendChild(glow);
        }

        // кільця Сатурна
        if (b.rings) {
            const ring = document.createElement('a-ring');
            ring.setAttribute('radius-inner', b.radius * 1.35);
            ring.setAttribute('radius-outer', b.radius * 2.2);
            ring.setAttribute('segments-theta', 64);
            ring.setAttribute('rotation', '-65 0 0');
            ring.setAttribute('material', 'color: #cdb98a; opacity: 0.8; transparent: true; side: double; shader: flat');
            holder.appendChild(ring);
        }

        // місяць Землі
        if (b.moon) {
            const moonPivot = document.createElement('a-entity');
            moonPivot.setAttribute('orbiter', 'period', 3);
            const moon = document.createElement('a-sphere');
            moon.setAttribute('radius', 0.03);
            moon.setAttribute('position', `${b.radius * 2.2} 0 0`);
            moon.setAttribute('material', 'shader: standard; color: #cfcfcf; roughness: 1');
            moonPivot.appendChild(moon);
            holder.appendChild(moonPivot);
        }

        // невидима збільшена зона натискання
        const hit = document.createElement('a-sphere');
        hit.setAttribute('radius', Math.max(b.radius * 1.6, 0.14));
        hit.setAttribute('material', 'opacity: 0; transparent: true; depthWrite: false');
        hit.classList.add('clickable');
        hit.bodyInfo = { b: b, holder: holder };
        holder.appendChild(hit);

        return container;
    }
});

let selectedHolder = null;

function selectBody(b, holder) {
    if (selectedHolder) selectedHolder.setAttribute('scale', '1 1 1');
    selectedHolder = holder;
    holder.setAttribute('scale', '1.35 1.35 1.35');

    document.getElementById('p-name').textContent = b.name;
    document.getElementById('p-desc').textContent = b.desc;

    const list = document.getElementById('p-stats');
    list.innerHTML = '';
    b.stats.forEach(([k, v]) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${k}</span><span>${v}</span>`;
        list.appendChild(li);
    });

    document.getElementById('panel').classList.remove('hidden');
}

function closePanel() {
    if (selectedHolder) selectedHolder.setAttribute('scale', '1 1 1');
    selectedHolder = null;
    document.getElementById('panel').classList.add('hidden');
}

// вибір планети тапом
function setupTapPicking() {
    const sceneEl = document.querySelector('a-scene');
    const T = AFRAME.THREE;
    const raycaster = new T.Raycaster();
    const ndc = new T.Vector2();
    let down = null;

    window.addEventListener('pointerdown', e => {
        if (!e.isPrimary) return;
        if (e.target.closest && e.target.closest('#controls, #panel')) return;
        down = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointercancel', () => { down = null; });

    window.addEventListener('pointerup', e => {
        if (!e.isPrimary) return;
        if (performance.now() < PINCH.blockUntil) { down = null; return; }
        if (!down) return;

        const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
        down = null;
        if (moved > 12) return;

        if (e.target.closest && e.target.closest('#controls, #panel')) return;
        if (!sceneEl.camera || !sceneEl.canvas) return;

        const rect = sceneEl.canvas.getBoundingClientRect();
        ndc.set(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
        );

        const cam = sceneEl.camera;
        cam.updateMatrixWorld(true);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

        sceneEl.object3D.updateMatrixWorld(true);
        raycaster.setFromCamera(ndc, cam);

        const meshes = [];
        document.querySelectorAll('.clickable').forEach(el => {
            const mesh = el.getObject3D('mesh');
            if (mesh) {
                mesh.userData.owner = el;
                meshes.push(mesh);
            }
        });

        const hits = raycaster.intersectObjects(meshes, false);
        if (hits.length > 0) {
            const info = hits[0].object.userData.owner.bodyInfo;
            selectBody(info.b, info.holder);
        }
    });
}

// зум двома пальцями
function setupPinchZoom() {
    const sceneEl = document.querySelector('a-scene');
    const sysEl = document.getElementById('system');
    const T = AFRAME.THREE;

    const raycaster = new T.Raycaster();
    const ndc = new T.Vector2();
    const plane = new T.Plane();
    const camDir = new T.Vector3();
    const sysWorld = new T.Vector3();
    const hitWorld = new T.Vector3();
    const hitLocal = new T.Vector3();

    let lastDist = null;

    const fingerDist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    ['gesturestart', 'gesturechange', 'gestureend'].forEach(name =>
        document.addEventListener(name, e => e.preventDefault())
    );

    window.addEventListener('touchstart', e => {
        if (e.touches.length === 2) {
            PINCH.blockUntil = Infinity;
            if (e.target.closest && e.target.closest('#controls, #panel')) return;
            lastDist = fingerDist(e.touches);
            getInitialSystemState();
        }
    }, { passive: false });

    window.addEventListener('touchmove', e => {
        if (e.touches.length !== 2 || lastDist === null) return;
        e.preventDefault();

        const init = getInitialSystemState();
        if (!init) return;

        const t = e.touches;
        const d = fingerDist(t);
        if (d < 10) return;

        const sys = sysEl.object3D;
        const cur = sys.scale.x;
        const next = Math.min(init.scale * ZOOM_MAX, Math.max(init.scale * ZOOM_MIN, cur * (d / lastDist)));
        lastDist = d;
        const k = next / cur;
        if (Math.abs(k - 1) < 1e-4) return;

        const rect = sceneEl.canvas.getBoundingClientRect();
        const mx = (t[0].clientX + t[1].clientX) / 2;
        const my = (t[0].clientY + t[1].clientY) / 2;
        ndc.set(((mx - rect.left) / rect.width) * 2 - 1, -((my - rect.top) / rect.height) * 2 + 1);

        const cam = sceneEl.camera;
        cam.updateMatrixWorld(true);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        sceneEl.object3D.updateMatrixWorld(true);
        raycaster.setFromCamera(ndc, cam);

        cam.getWorldDirection(camDir);
        sys.getWorldPosition(sysWorld);
        plane.setFromNormalAndCoplanarPoint(camDir, sysWorld);
        if (!raycaster.ray.intersectPlane(plane, hitWorld)) return;

        hitLocal.copy(hitWorld);
        sys.parent.worldToLocal(hitLocal);
        sys.position.sub(hitLocal).multiplyScalar(k).add(hitLocal);
        sys.scale.setScalar(next);
    }, { passive: false });

    const endTouch = e => {
        if (e.touches.length < 2) lastDist = null;
        if (e.touches.length === 0) PINCH.blockUntil = performance.now() + 300;
    };
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
}

window.addEventListener('DOMContentLoaded', () => {
    setupTapPicking();
    setupPinchZoom();

    const hint = document.getElementById('hint');
    const marker = document.getElementById('marker');

    marker.addEventListener('markerFound', () => hint.classList.add('hidden'));
    marker.addEventListener('markerLost', () => hint.classList.remove('hidden'));

    document.getElementById('panel-close').addEventListener('click', closePanel);

    // колесо миші і кнопка скидання
    window.addEventListener('wheel', e => {
        if (e.target.closest && e.target.closest('#controls, #panel')) return;
        const sysEl = document.getElementById('system');
        const init = getInitialSystemState();
        if (!sysEl || !init) return;

        const cur = sysEl.object3D.scale.x;
        const next = Math.min(init.scale * ZOOM_MAX, Math.max(init.scale * ZOOM_MIN, cur * (e.deltaY < 0 ? 1.1 : 0.9)));
        sysEl.object3D.scale.setScalar(next);
    }, { passive: true });

    const resetBtn = document.getElementById('btn-zoom-reset');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const sysEl = document.getElementById('system');
            const init = getInitialSystemState();
            if (!sysEl || !init) return;

            sysEl.object3D.scale.setScalar(init.scale);
            sysEl.object3D.position.copy(init.position);
        });
    }

    const pauseBtn = document.getElementById('btn-pause');
    pauseBtn.addEventListener('click', () => {
        SIM.paused = !SIM.paused;
        pauseBtn.textContent = SIM.paused ? '▶ Далі' : '⏸ Пауза';
    });

    document.getElementById('speed').addEventListener('input', e => {
        SIM.speed = parseFloat(e.target.value);
    });
});