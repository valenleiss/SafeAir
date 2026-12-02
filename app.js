// =========================================================
// CONFIGURACIÓN DE WHATSAPP (Completar con tu número)
// Formato Argentina: 549 + código de área sin 0 + número sin 15
// =========================================================
const WHATSAPP_NUMERO = '5491165033974';

// --- Configuración del Producto Safe Air ---
const PRODUCT = {
  id: 'safe-air-v1',
  name: 'Dispositivo Detector CO Safe Air (Kit Completo)',
  price: 46000
};

let cartQuantity = 0;

// --- Referencias del DOM (Tienda y Carrito) ---
const productQtyInput = document.getElementById('productQty');
const decQtyBtn = document.getElementById('decQty');
const incQtyBtn = document.getElementById('incQty');
const addToCartBtn = document.getElementById('addToCartBtn');
const buyNowBtn = document.getElementById('buyNowBtn');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartModal = document.getElementById('cartModal');
const cartCountSpan = document.getElementById('cartCount');
const cartBody = document.getElementById('cartBody');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutTotalBtn = document.getElementById('checkoutTotalBtn');
const orderConfirmation = document.getElementById('orderConfirmation');
const orderSummaryText = document.getElementById('orderSummaryText');
const resetOrderBtn = document.getElementById('resetOrderBtn');

// --- Control de Cantidad en Portada ---
decQtyBtn.addEventListener('click', () => {
  const current = parseInt(productQtyInput.value, 10);
  if (current > 1) productQtyInput.value = current - 1;
});

incQtyBtn.addEventListener('click', () => {
  const current = parseInt(productQtyInput.value, 10);
  if (current < 50) productQtyInput.value = current + 1;
});

// --- Lógica del Carrito ---
function formatARS(amount) {
  return amount.toLocaleString('es-AR');
}

function updateCartUI() {
  cartCountSpan.textContent = cartQuantity;

  if (cartQuantity === 0) {
    cartBody.innerHTML = `<p style="color:#64748b; text-align:center; padding:20px 0;">Tu carrito está vacío. Agregá unidades de Safe Air para continuar.</p>`;
    checkoutForm.classList.add('hidden');
    return;
  }

  const total = cartQuantity * PRODUCT.price;
  checkoutTotalBtn.textContent = formatARS(total);
  checkoutForm.classList.remove('hidden');

  cartBody.innerHTML = `
    <div class="cart-item">
      <div>
        <strong>${PRODUCT.name}</strong><br>
        <small style="color:#64748b;">$${formatARS(PRODUCT.price)} c/u × ${cartQuantity} unid.</small>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <strong>$${formatARS(total)}</strong>
        <button onclick="removeCartItem()" style="background:#fee2e2; color:#dc2626; border:none; padding:4px 8px; border-radius:6px; cursor:pointer;">Eliminar</button>
      </div>
    </div>
  `;
}

window.removeCartItem = function () {
  cartQuantity = 0;
  updateCartUI();
};

addToCartBtn.addEventListener('click', () => {
  const qty = parseInt(productQtyInput.value, 10);
  cartQuantity += qty;
  updateCartUI();
  cartModal.classList.remove('hidden');
  orderConfirmation.classList.add('hidden');
});

buyNowBtn.addEventListener('click', () => {
  const qty = parseInt(productQtyInput.value, 10);
  if (cartQuantity === 0) cartQuantity = qty;
  updateCartUI();
  cartModal.classList.remove('hidden');
  orderConfirmation.classList.add('hidden');
});

openCartBtn.addEventListener('click', () => {
  updateCartUI();
  cartModal.classList.remove('hidden');
});

closeCartBtn.addEventListener('click', () => {
  cartModal.classList.add('hidden');
});

// --- Generar Enlace de WhatsApp con el Pedido ---
function abrirWhatsAppConPedido(datosPedido) {
  const textoMensaje =
    `¡Hola equipo de *Safe Air*! 👋 Quiero confirmar el siguiente pedido:\n\n` +
    `🆔 *Orden:* #${datosPedido.orderId}\n` +
    `📦 *Producto:* ${PRODUCT.name}\n` +
    `🔢 *Cantidad:* ${datosPedido.quantity} unidad(es)\n` +
    `💰 *Total:* $${formatARS(datosPedido.total)} ARS\n\n` +
    `👤 *Nombre:* ${datosPedido.name}\n` +
    `📧 *Email:* ${datosPedido.email}\n` +
    `📍 *Dirección:* ${datosPedido.address}\n` +
    `💳 *Medio de pago:* ${datosPedido.payment}`;

  const urlWhatsApp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(textoMensaje)}`;
  window.open(urlWhatsApp, '_blank');
  return urlWhatsApp;
}

checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const datosPedido = {
    orderId: 'SA-' + Math.floor(100000 + Math.random() * 900000),
    name: document.getElementById('custName').value.trim(),
    email: document.getElementById('custEmail').value.trim(),
    address: document.getElementById('custAddress').value.trim(),
    payment: document.getElementById('paymentMethod').value,
    quantity: cartQuantity,
    total: cartQuantity * PRODUCT.price
  };

  const linkDirecto = abrirWhatsAppConPedido(datosPedido);

  orderSummaryText.innerHTML = `
    Orden <strong>#${datosPedido.orderId}</strong> generada para <strong>${datosPedido.name}</strong>.<br>
    Cantidad: <strong>${datosPedido.quantity} unidad(es)</strong> — Total: <strong>$${formatARS(datosPedido.total)} ARS</strong>.<br><br>
    <a href="${linkDirecto}" target="_blank" style="display:inline-block; background:#25D366; color:#ffffff; padding:10px 18px; border-radius:8px; text-decoration:none; font-weight:bold; margin-bottom:10px;">
      📲 Abrir WhatsApp y Enviar Pedido
    </a><br>
    <small style="color:#64748b;">Si no se abrió automáticamente, tocá el botón verde de arriba.</small>
  `;

  cartQuantity = 0;
  cartCountSpan.textContent = '0';
  cartBody.innerHTML = '';
  checkoutForm.classList.add('hidden');
  orderConfirmation.classList.remove('hidden');
  checkoutForm.reset();
});

resetOrderBtn.addEventListener('click', () => {
  orderConfirmation.classList.add('hidden');
  cartModal.classList.add('hidden');
});

// =========================================================
// MODELO 3D INTERACTIVO DEL DISPOSITIVO SAFE AIR (Three.js)
// =========================================================
let ledMaterial3D = null;
let isCritical3D = false;

function init3DViewer() {
  const container = document.getElementById('canvas3dContainer');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(4.8, 3.8, 5.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // Controles de rotación y zoom con mouse/touch
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.5;
  controls.maxDistance = 12;

  // Iluminación
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight1.position.set(5, 8, 6);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xdbeafe, 0.4);
  dirLight2.position.set(-5, -3, -5);
  scene.add(dirLight2);

  // Grupo principal del dispositivo (Escala proporcional a 9.5 x 9.5 x 7.0 cm)
  const deviceGroup = new THREE.Group();
  scene.add(deviceGroup);

  const redPLA = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.45,
    metalness: 0.05
  });

  const W = 2.85; // 95 mm
  const H = 2.0;  // 67 mm base
  const D = 2.85; // 95 mm
  const T = 0.12; // 3 mm grosor pared

  // 1. Piso de la carcasa
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), redPLA);
  floorMesh.position.y = -H / 2 + T / 2;
  deviceGroup.add(floorMesh);

  // 2. Paredes trasera, izquierda y derecha
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), redPLA);
  backWall.position.z = -D / 2 + T / 2;
  deviceGroup.add(backWall);

  // Puerto Micro-USB trasero
  const usbCut = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.2, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  usbCut.position.set(-0.5, -0.55, -D / 2 + 0.04);
  deviceGroup.add(usbCut);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), redPLA);
  leftWall.position.x = -W / 2 + T / 2;
  deviceGroup.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), redPLA);
  rightWall.position.x = W / 2 - T / 2;
  deviceGroup.add(rightWall);

  // 3. Pared frontal + rejillas de ventilación cuadradas
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), redPLA);
  frontWall.position.z = D / 2 - T / 2;
  deviceGroup.add(frontWall);

  const ventMat = new THREE.MeshStandardMaterial({ color: 0x450a0a });
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      // Rejilla izquierda
      const holeL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.14), ventMat);
      holeL.position.set(-1.12 + col * 0.2, 0.42 - row * 0.28, D / 2 - T / 2);
      deviceGroup.add(holeL);

      // Rejilla derecha
      const holeR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.14), ventMat);
      holeR.position.set(0.52 + col * 0.2, 0.42 - row * 0.28, D / 2 - T / 2);
      deviceGroup.add(holeR);
    }
  }

  // 4. Sensor MQ-7 sobresaliendo en el centro frontal
  const mqRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.25, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  mqRing.rotation.x = Math.PI / 2;
  mqRing.position.set(0, 0.05, D / 2 + 0.03);
  deviceGroup.add(mqRing);

  const mqMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.34, 32),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
  );
  mqMesh.rotation.x = Math.PI / 2;
  mqMesh.position.set(0, 0.05, D / 2 + 0.08);
  deviceGroup.add(mqMesh);

  // 5. LED Indicador frontal inferior
  ledMaterial3D = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6
  });
  const ledDome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), ledMaterial3D);
  ledDome.position.set(0, -0.58, D / 2 + 0.04);
  deviceGroup.add(ledDome);

  // 6. Componentes Electrónicos Internos (visibles al quitar la tapa)
  // Placa perforada marrón
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.06, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
  );
  pcb.position.set(0, -H / 2 + T + 0.05, 0);
  deviceGroup.add(pcb);

  // Microcontrolador ESP8266 NodeMCU
  const espBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.12, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  espBoard.position.set(0.45, -H / 2 + T + 0.16, -0.2);
  deviceGroup.add(espBoard);

  const espChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 })
  );
  espChip.position.set(0.45, -H / 2 + T + 0.25, -0.1);
  deviceGroup.add(espChip);

  // Sensor DHT11 (azul)
  const dht11 = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.55, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  dht11.position.set(-0.65, -H / 2 + T + 0.35, 0.45);
  deviceGroup.add(dht11);

  // Buzzer Piezoeléctrico negro
  const buzzer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0x111827 })
  );
  buzzer.position.set(-0.45, -H / 2 + T + 0.22, -0.45);
  deviceGroup.add(buzzer);

  // 7. Tapa superior (con botón para abrir/cerrar)
  const lidMaterial = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.4,
    transparent: true,
    opacity: 1
  });
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, T, D + 0.02), lidMaterial);
  lidMesh.position.y = H / 2 + T / 2;
  deviceGroup.add(lidMesh);

  let lidOpen = false;
  const toggleLidBtn = document.getElementById('toggleLidBtn');
  const resetCamBtn = document.getElementById('resetCamBtn');

  toggleLidBtn.addEventListener('click', () => {
    lidOpen = !lidOpen;
    toggleLidBtn.textContent = lidOpen ? '📦 Cerrar Tapa' : '👁️ Ver Interior (Quitar Tapa)';
  });

  resetCamBtn.addEventListener('click', () => {
    camera.position.set(4.8, 3.8, 5.4);
    controls.target.set(0, 0, 0);
  });

  // Ajuste responsivo si cambia el tamaño de ventana
  window.addEventListener('resize', () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  // Bucle de animación 3D
  function animate() {
    requestAnimationFrame(animate);

    // Animación suave al abrir/cerrar la tapa
    const targetY = lidOpen ? H / 2 + 1.4 : H / 2 + T / 2;
    const targetOpacity = lidOpen ? 0.15 : 1;
    lidMesh.position.y += (targetY - lidMesh.position.y) * 0.12;
    lidMaterial.opacity += (targetOpacity - lidMaterial.opacity) * 0.12;

    // Parpadeo del LED 3D cuando hay alerta de CO
    if (ledMaterial3D) {
      if (isCritical3D) {
        const blink = Math.sin(Date.now() * 0.025) > 0;
        ledMaterial3D.color.setHex(blink ? 0xef4444 : 0x7f1d1d);
        ledMaterial3D.emissive.setHex(blink ? 0xff0000 : 0x000000);
        ledMaterial3D.emissiveIntensity = blink ? 1.8 : 0.1;
      } else {
        ledMaterial3D.color.setHex(0xfbbf24);
        ledMaterial3D.emissive.setHex(0xf59e0b);
        ledMaterial3D.emissiveIntensity = 0.6;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

init3DViewer();

// =========================================================
// SIMULADOR IoT EN TIEMPO REAL
// =========================================================
const UMBRAL_PELIGRO = 2500;
const gasSlider = document.getElementById('gasSlider');
const sliderLabel = document.getElementById('sliderLabel');
const gasReadingEl = document.getElementById('gasReading');
const gasStatusEl = document.getElementById('gasStatus');
const tempReadingEl = document.getElementById('tempReading');
const humReadingEl = document.getElementById('humReading');
const serialConsole = document.getElementById('serialConsole');
const criticalBanner = document.getElementById('criticalBanner');
const bannerGasVal = document.getElementById('bannerGasVal');
const presetSafeBtn = document.getElementById('presetSafeBtn');
const presetDangerBtn = document.getElementById('presetDangerBtn');
const toggleSoundBtn = document.getElementById('toggleSoundBtn');

let soundEnabled = false;
let audioCtx = null;

function beepBuzzer() {
  if (!soundEnabled) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(2000, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.15);
}

toggleSoundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  toggleSoundBtn.textContent = soundEnabled ? '🔊 Sonido Buzzer Activo' : '🔇 Activar Sonido Buzzer';
});

presetSafeBtn.addEventListener('click', () => {
  gasSlider.value = 450;
  sliderLabel.textContent = '450';
  evaluateTelemetry();
});

presetDangerBtn.addEventListener('click', () => {
  gasSlider.value = 3100;
  sliderLabel.textContent = '3100';
  evaluateTelemetry();
});

gasSlider.addEventListener('input', () => {
  sliderLabel.textContent = gasSlider.value;
  evaluateTelemetry();
});

function appendSerialLine(text, isDanger = false) {
  const line = document.createElement('div');
  if (isDanger) line.className = 'log-danger';
  line.textContent = text;
  serialConsole.appendChild(line);
  if (serialConsole.children.length > 35) {
    serialConsole.removeChild(serialConsole.firstChild);
  }
  serialConsole.scrollTop = serialConsole.scrollHeight;
}

function evaluateTelemetry() {
  const baseGas = parseInt(gasSlider.value, 10);
  const jitter = Math.floor(Math.random() * 21) - 10;
  const promedioGas = Math.max(0, Math.min(4095, baseGas + jitter));
  const temp = (21.2 + Math.random() * 0.8).toFixed(1);
  const hum = Math.floor(47 + Math.random() * 4);

  gasReadingEl.innerHTML = `${promedioGas} <small>ADC</small>`;
  tempReadingEl.innerHTML = `${temp} <small>°C</small>`;
  humReadingEl.innerHTML = `${hum} <small>%</small>`;

  isCritical3D = promedioGas >= UMBRAL_PELIGRO;

  if (isCritical3D) {
    gasReadingEl.className = 'metric-val danger-text';
    gasStatusEl.className = 'status-tag danger';
    gasStatusEl.textContent = '¡ALERTA CRÍTICA CO!';
    criticalBanner.classList.remove('hidden');
    bannerGasVal.textContent = promedioGas;
    beepBuzzer();
    appendSerialLine(`[ALERTA] Gas (Filtrado): ${promedioGas} | Temp: ${temp} °C | Humedad: ${hum} %`, true);
  } else {
    gasReadingEl.className = 'metric-val safe-text';
    gasStatusEl.className = 'status-tag safe';
    gasStatusEl.textContent = 'ESTADO NORMAL';
    criticalBanner.classList.add('hidden');
    appendSerialLine(`Gas (Filtrado): ${promedioGas} | Temp: ${temp} °C | Humedad: ${hum} %`, false);
  }
}

appendSerialLine('Inicializando sistema Safe Air (ESP8266 / MQ-7 / DHT11)...');
appendSerialLine('Autotest Buzzer 200ms OK. Monitoreo activo.');
setInterval(evaluateTelemetry, 1200);