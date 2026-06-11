// 游戏配置
const CONFIG = {
    PLAYER_SPEED: 3,
    ENEMY_SPEED: 1.5,
    BULLET_SPEED: 6,
    PLAYER_FIRE_RATE: 300,
    ENEMY_FIRE_RATE: 1500,
    INITIAL_ENEMIES: 3,
    MAX_ENEMIES: 8
};

// 游戏状态
let gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    level: 1,
    lastFireTime: 0
};

// Canvas 设置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏对象
let player = null;
let enemies = [];
let bullets = [];
let walls = [];

// 方向常量
const DIRECTIONS = {
    UP: 0,
    RIGHT: 1,
    DOWN: 2,
    LEFT: 3
};

// 坦克类
class Tank {
    constructor(x, y, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.color = color;
        this.direction = DIRECTIONS.UP;
        this.isPlayer = isPlayer;
        this.speed = isPlayer ? CONFIG.PLAYER_SPEED : CONFIG.ENEMY_SPEED;
        this.lastFireTime = 0;
        this.lastDirectionChange = Date.now();
        this.targetDirection = this.direction;
    }

    draw() {
        ctx.save();

        // 坦克身体
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 坦克履带
        ctx.fillStyle = '#333';
        const trackWidth = 6;
        ctx.fillRect(this.x - trackWidth, this.y + 5, trackWidth, this.height - 10);
        ctx.fillRect(this.x + this.width, this.y + 5, trackWidth, this.height - 10);

        // 炮塔
        ctx.fillStyle = this.isPlayer ? '#00aa00' : '#aa0000';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, 12, 0, Math.PI * 2);
        ctx.fill();

        // 炮管
        ctx.fillStyle = '#555';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        const cannonLength = 20;
        const cannonWidth = 6;
        let cx = this.x + this.width/2;
        let cy = this.y + this.height/2;

        switch(this.direction) {
            case DIRECTIONS.UP:
                ctx.fillRect(cx - cannonWidth/2, cy - cannonLength, cannonWidth, cannonLength);
                break;
            case DIRECTIONS.DOWN:
                ctx.fillRect(cx - cannonWidth/2, cy, cannonWidth, cannonLength);
                break;
            case DIRECTIONS.LEFT:
                ctx.fillRect(cx - cannonLength, cy - cannonWidth/2, cannonLength, cannonWidth);
                break;
            case DIRECTIONS.RIGHT:
                ctx.fillRect(cx, cy - cannonWidth/2, cannonLength, cannonWidth);
                break;
        }

        ctx.restore();
    }

    move(dx, dy) {
        const newX = this.x + dx;
        const newY = this.y + dy;

        // 边界检查
        if (newX >= 0 && newX + this.width <= canvas.width &&
            newY >= 0 && newY + this.height <= canvas.height) {

            // 墙壁碰撞检查
            let canMove = true;
            for (let wall of walls) {
                if (this.checkCollisionWithRect(newX, newY, this.width, this.height, wall)) {
                    canMove = false;
                    break;
                }
            }

            if (canMove) {
                this.x = newX;
                this.y = newY;
                return true;
            }
        }
        return false;
    }

    setDirection(dir) {
        this.direction = dir;
    }

    fire() {
        const now = Date.now();
        const fireRate = this.isPlayer ? CONFIG.PLAYER_FIRE_RATE : CONFIG.ENEMY_FIRE_RATE;

        if (now - this.lastFireTime >= fireRate) {
            this.lastFireTime = now;

            const bx = this.x + this.width / 2 - 3;
            const by = this.y + this.height / 2 - 3;

            let vx = 0, vy = 0;
            switch(this.direction) {
                case DIRECTIONS.UP: vy = -CONFIG.BULLET_SPEED; break;
                case DIRECTIONS.DOWN: vy = CONFIG.BULLET_SPEED; break;
                case DIRECTIONS.LEFT: vx = -CONFIG.BULLET_SPEED; break;
                case DIRECTIONS.RIGHT: vx = CONFIG.BULLET_SPEED; break;
            }

            bullets.push(new Bullet(bx, by, vx, vy, this.isPlayer));
        }
    }

    checkCollisionWithRect(x, y, w, h, rect) {
        return x < rect.x + rect.width &&
               x + w > rect.x &&
               y < rect.y + rect.height &&
               y + h > rect.y;
    }

    checkCollision(other) {
        return this.x < other.x + other.width &&
               this.x + this.width > other.x &&
               this.y < other.y + other.height &&
               this.y + this.height > other.y;
    }
}

// 子弹类
class Bullet {
    constructor(x, y, vx, vy, isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 6;
        this.vx = vx;
        this.vy = vy;
        this.isPlayerBullet = isPlayerBullet;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.fillStyle = this.isPlayerBullet ? '#00ffff' : '#ff6b6b';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
        ctx.fill();

        // 发光效果
        ctx.shadowColor = this.isPlayerBullet ? '#00ffff' : '#ff6b6b';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    isOutOfBounds() {
        return this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height;
    }
}

// 生成墙壁
function generateWalls() {
    walls = [];
    const wallCount = 5 + gameState.level * 2;

    for (let i = 0; i < wallCount; i++) {
        let wall = {
            x: Math.random() * (canvas.width - 100) + 50,
            y: Math.random() * (canvas.height - 100) + 50,
            width: Math.random() * 60 + 40,
            height: Math.random() * 20 + 10
        };

        // 避免在玩家出生点附近生成
        if (wall.x < 150 && wall.y < 150) continue;
        walls.push(wall);
    }
}

// 生成敌人
function spawnEnemy() {
    if (enemies.length >= CONFIG.MAX_ENEMIES) return;

    let x, y;
    let attempts = 0;

    do {
        x = Math.random() * (canvas.width - 60) + 10;
        y = Math.random() * (canvas.height - 60) + 10;
        attempts++;
    } while (attempts < 50 && (
        (Math.abs(x - player.x) < 150 && Math.abs(y - player.y) < 150) ||
        walls.some(w => x < w.x + w.width && x + 40 > w.x && y < w.y + w.height && y + 40 > w.y)
    ));

    enemies.push(new Tank(x, y, '#ff4444', false));
}

// 敌人AI
function updateEnemyAI(enemy) {
    const now = Date.now();

    // 每2秒改变一次方向
    if (now - enemy.lastDirectionChange > 2000) {
        enemy.lastDirectionChange = now;
        enemy.targetDirection = Math.floor(Math.random() * 4);
    }

    // 朝向玩家移动
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;

    if (Math.abs(dx) > Math.abs(dy)) {
        enemy.setDirection(dx > 0 ? DIRECTIONS.RIGHT : DIRECTIONS.LEFT);
    } else {
        enemy.setDirection(dy > 0 ? DIRECTIONS.DOWN : DIRECTIONS.UP);
    }

    // 移动
    let ex = 0, ey = 0;
    switch(enemy.direction) {
        case DIRECTIONS.UP: ey = -enemy.speed; break;
        case DIRECTIONS.DOWN: ey = enemy.speed; break;
        case DIRECTIONS.LEFT: ex = -enemy.speed; break;
        case DIRECTIONS.RIGHT: ex = enemy.speed; break;
    }

    if (!enemy.move(ex, ey)) {
        enemy.lastDirectionChange = 0; // 改变方向
    }

    // 射击
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 300) {
        enemy.fire();
    }
}

// 绘制墙壁
function drawWalls() {
    ctx.fillStyle = '#666';
    for (let wall of walls) {
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
    }
}

// 更新UI
function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = gameState.level;

    let heartsHTML = '';
    for (let i = 0; i < gameState.lives; i++) {
        heartsHTML += '❤️';
    }
    document.getElementById('lives').innerHTML = heartsHTML || '💔';
}

// 游戏循环
function gameLoop() {
    if (!gameState.isRunning || gameState.isPaused) return;

    // 清空画布
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // 绘制墙壁
    drawWalls();

    // 更新和绘制子弹
    bullets = bullets.filter(bullet => {
        bullet.update();
        bullet.draw();

        if (bullet.isOutOfBounds()) return false;

        // 检查墙壁碰撞
        for (let wall of walls) {
            if (bullet.x < wall.x + wall.width &&
                bullet.x + bullet.width > wall.x &&
                bullet.y < wall.y + wall.height &&
                bullet.y + bullet.height > wall.y) {
                return false;
            }
        }

        // 检查子弹碰撞
        if (bullet.isPlayerBullet) {
            // 玩家子弹打敌人
            for (let i = enemies.length - 1; i >= 0; i--) {
                if (enemies[i].checkCollision({x: bullet.x, y: bullet.y, width: bullet.width, height: bullet.height})) {
                    enemies.splice(i, 1);
                    gameState.score += 100;
                    updateUI();
                    return false;
                }
            }
        } else {
            // 敌人子弹打玩家
            if (player.checkCollision({x: bullet.x, y: bullet.y, width: bullet.width, height: bullet.height})) {
                gameState.lives--;
                updateUI();
                if (gameState.lives <= 0) {
                    gameOver();
                }
                return false;
            }
        }

        return true;
    });

    // 更新敌人AI
    enemies.forEach(enemy => {
        updateEnemyAI(enemy);
        enemy.draw();
    });

    // 检查敌人之间的碰撞
    for (let i = 0; i < enemies.length; i++) {
        for (let j = i + 1; j < enemies.length; j++) {
            if (enemies[i].checkCollision(enemies[j])) {
                // 简单的分离逻辑
                enemies[i].x -= enemies[i].speed;
                enemies[j].x += enemies[j].speed;
            }
        }
    }

    // 绘制玩家
    player.draw();

    // 检查关卡完成
    if (enemies.length === 0) {
        nextLevel();
    }

    // 随机生成敌人
    if (Math.random() < 0.005 + gameState.level * 0.002) {
        spawnEnemy();
    }

    requestAnimationFrame(gameLoop);
}

// 下一关
function nextLevel() {
    gameState.level++;
    updateUI();
    generateWalls();

    const newEnemies = CONFIG.INITIAL_ENEMIES + gameState.level;
    for (let i = 0; i < Math.min(newEnemies, CONFIG.MAX_ENEMIES); i++) {
        setTimeout(() => spawnEnemy(), i * 500);
    }
}

// 游戏结束
function gameOver() {
    gameState.isRunning = false;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// 初始化游戏
function initGame() {
    gameState = {
        isRunning: true,
        isPaused: false,
        score: 0,
        lives: 3,
        level: 1,
        lastFireTime: 0
    };

    player = new Tank(50, 50, '#44ff44', true);
    enemies = [];
    bullets = [];
    walls = [];

    generateWalls();

    for (let i = 0; i < CONFIG.INITIAL_ENEMIES; i++) {
        spawnEnemy();
    }

    updateUI();
    gameLoop();
}

// 键盘控制
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'Space' && gameState.isRunning && !gameState.isPaused) {
        player.fire();
        e.preventDefault();
    }

    if (e.code === 'KeyR') {
        restartGame();
    }

    if (e.code === 'KeyP') {
        togglePause();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// 持续移动
function handleMovement() {
    if (!gameState.isRunning || gameState.isPaused) return;

    let dx = 0, dy = 0;
    let dir = player.direction;

    if (keys['ArrowUp'] || keys['KeyW']) {
        dy = -CONFIG.PLAYER_SPEED;
        dir = DIRECTIONS.UP;
    } else if (keys['ArrowDown'] || keys['KeyS']) {
        dy = CONFIG.PLAYER_SPEED;
        dir = DIRECTIONS.DOWN;
    } else if (keys['ArrowLeft'] || keys['KeyA']) {
        dx = -CONFIG.PLAYER_SPEED;
        dir = DIRECTIONS.LEFT;
    } else if (keys['ArrowRight'] || keys['KeyD']) {
        dx = CONFIG.PLAYER_SPEED;
        dir = DIRECTIONS.RIGHT;
    }

    if (dx !== 0 || dy !== 0) {
        player.setDirection(dir);
        player.move(dx, dy);
    }

    requestAnimationFrame(handleMovement);
}

handleMovement();

// 暂停游戏
function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    if (!gameState.isPaused) {
        gameLoop();
    }
}

// 重新开始
function restartGame() {
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('startScreen').classList.add('hidden');
    initGame();
}

// 开始按钮
document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('startScreen').classList.add('hidden');
    initGame();
});

// 重新开始按钮
document.getElementById('restartBtn').addEventListener('click', restartGame);

// 初始化显示
updateUI();
