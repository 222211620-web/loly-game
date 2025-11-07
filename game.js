// إعداد المشهد والكاميرا والرندر
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// إضاءة
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
scene.add(light);

// الأرض
const groundGeo = new THREE.PlaneGeometry(10, 1000);
const groundMat = new THREE.MeshPhongMaterial({ color: 0x303030 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// اللاعب (مجسم بسيط بدل الإنسان حالياً)
const bodyGeo = new THREE.BoxGeometry(0.5, 1, 0.3);
const bodyMat = new THREE.MeshPhongMaterial({ color: 0x00ffcc });
const player = new THREE.Mesh(bodyGeo, bodyMat);
player.position.set(0, 0.5, 5);
scene.add(player);

// متغيرات اللعبة
let lane = 0; // 0 = وسط، -1 = يسار، 1 = يمين
let targetX = 0;
let obstacles = [];
let speed = 0.2;
let isJumping = false;
let velocityY = 0;
let gravity = 0.01;
let score = 0;
let gameOver = false;

// الكاميرا خلف اللاعب
camera.position.set(0, 2, 8);
camera.lookAt(player.position);

// إنشاء العقبات
function spawnObstacle() {
  const boxGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
  const boxMat = new THREE.MeshPhongMaterial({ color: 0xff4444 });
  const box = new THREE.Mesh(boxGeo, boxMat);
  const lanes = [-2, 0, 2];
  const randomLane = lanes[Math.floor(Math.random() * lanes.length)];
  box.position.set(randomLane, 0.35, -50);
  scene.add(box);
  obstacles.push(box);
}

// تحكم اللاعب
const keys = {};
window.addEventListener("keydown", e => keys[e.code] = true);
window.addEventListener("keyup", e => keys[e.code] = false);

function updatePlayer() {
  // اليمين واليسار
  if (keys["ArrowLeft"] && lane > -1) {
    lane--;
    keys["ArrowLeft"] = false;
  }
  if (keys["ArrowRight"] && lane < 1) {
    lane++;
    keys["ArrowRight"] = false;
  }

  targetX = lane * 2;
  player.position.x += (targetX - player.position.x) * 0.2;

  // القفز
  if (keys["Space"] && !isJumping) {
    isJumping = true;
    velocityY = 0.22;
  }

  if (isJumping) {
    player.position.y += velocityY;
    velocityY -= gravity;
    if (player.position.y <= 0.5) {
      player.position.y = 0.5;
      isJumping = false;
    }
  }
}

// الرسوم المتكررة (اللعبة)
function animate() {
  if (gameOver) return;

  requestAnimationFrame(animate);
  updatePlayer();

  // تحريك العقبات
  obstacles.forEach((obs) => {
    obs.position.z += speed;
    if (obs.position.z > 8) {
      scene.remove(obs);
      obstacles = obstacles.filter(o => o !== obs);
      score++;
      document.getElementById("score").textContent = `Score: ${score}`;
    }

    // التصادم
    if (
      Math.abs(player.position.x - obs.position.x) < 0.5 &&
      Math.abs(player.position.z - obs.position.z) < 0.5 &&
      Math.abs(player.position.y - obs.position.y) < 0.5
    ) {
      gameOver = true;
      document.getElementById("score").textContent = `💀 Game Over! Final Score: ${score}`;
    }
  });

  // توليد عقبات جديدة
  if (Math.random() < 0.02) spawnObstacle();

  renderer.render(scene, camera);
}

// عرض النقاط
document.getElementById("score").textContent = "Score: 0";

// بدء اللعبة
animate();

// زيادة السرعة كل 5 ثوانٍ
setInterval(() => {
  if (!gameOver) speed += 0.01;
}, 5000);
