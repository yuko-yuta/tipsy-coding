// ゲーム要素の取得
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");

// ゲーム状態
let gameRunning = false;
let score = 0;
let lives = 3;

// キー入力状態
const keys = {
  ArrowLeft: false,
  ArrowRight: false,
};

// アイテム関連
const items = [];
const itemTypes = {
  ADD_BALL: "add_ball",
  MULTIPLY_BALL: "multiply_ball",
  WIDE_PADDLE: "wide_paddle",
  NARROW_PADDLE: "narrow_paddle",
  SPEED_UP: "speed_up",
  SPEED_DOWN: "speed_down",
  PADDLE_SPEED_UP: "paddle_speed_up",
  PADDLE_SPEED_DOWN: "paddle_speed_down",
};

// アイテムの設定
const itemConfig = {
  width: 20,
  height: 20,
  speed: 2,
  dropChance: 0.3, // 30%の確率でアイテムがドロップ
};

// ボールの速度増加設定
const ballSpeedConfig = {
  bounceIncrease: 1.01, // 反射時に1%速度増加
  maxSpeedMultiplier: 3.0, // 最大速度倍率（元の速度の3倍まで）
};

// ゲームオブジェクト
const ball = {
  x: canvas.width / 2,
  y: canvas.height - 30,
  radius: 10,
  dx: 4,
  dy: -4,
  color: "#ff6b6b",
  originalSpeed: 4, // 元の速度を保存
};

// 複数のボールを管理
const balls = [ball];

const paddle = {
  x: canvas.width / 2 - 50,
  y: canvas.height - 20,
  width: 100,
  height: 10,
  dx: 0,
  speed: 8,
  color: "#74b9ff",
  originalWidth: 100, // 元の幅を保存
  originalSpeed: 8, // 元の速度を保存
};

// ブロック設定
const brickRowCount = 5;
const brickColumnCount = 8;
const brickWidth = 80;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetTop = 60;
const brickOffsetLeft = 80;

// ブロック配列の初期化
const bricks = [];
for (let c = 0; c < brickColumnCount; c++) {
  bricks[c] = [];
  for (let r = 0; r < brickRowCount; r++) {
    bricks[c][r] = { x: 0, y: 0, status: 1, color: getRandomColor() };
  }
}

// ランダムカラー生成
function getRandomColor() {
  const colors = [
    "#ff6b6b",
    "#74b9ff",
    "#55a3ff",
    "#a29bfe",
    "#fd79a8",
    "#fdcb6e",
    "#00b894",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// アイテム生成
function createItem(x, y) {
  if (Math.random() > itemConfig.dropChance) return; // 確率でアイテムを生成しない

  const itemTypesArray = Object.values(itemTypes);
  const randomType =
    itemTypesArray[Math.floor(Math.random() * itemTypesArray.length)];

  const item = {
    x: x,
    y: y,
    width: itemConfig.width,
    height: itemConfig.height,
    type: randomType,
    speed: itemConfig.speed,
    color: getItemColor(randomType),
  };

  items.push(item);
}

// アイテムの色を取得
function getItemColor(type) {
  switch (type) {
    case itemTypes.ADD_BALL:
      return "#ff6b6b"; // 赤
    case itemTypes.MULTIPLY_BALL:
      return "#fdcb6e"; // 黄色
    case itemTypes.WIDE_PADDLE:
      return "#00b894"; // 緑
    case itemTypes.NARROW_PADDLE:
      return "#fd79a8"; // ピンク
    case itemTypes.SPEED_UP:
      return "#e17055"; // オレンジ
    case itemTypes.SPEED_DOWN:
      return "#6c5ce7"; // 紫
    case itemTypes.PADDLE_SPEED_UP:
      return "#00cec9"; // ティール
    case itemTypes.PADDLE_SPEED_DOWN:
      return "#a29bfe"; // ラベンダー
    default:
      return "#74b9ff";
  }
}

// アイテム効果を適用
function applyItemEffect(item) {
  switch (item.type) {
    case itemTypes.ADD_BALL:
      addBall();
      break;
    case itemTypes.MULTIPLY_BALL:
      multiplyBalls();
      break;
    case itemTypes.WIDE_PADDLE:
      widenPaddle();
      break;
    case itemTypes.NARROW_PADDLE:
      narrowPaddle();
      break;
    case itemTypes.SPEED_UP:
      speedUpBalls();
      break;
    case itemTypes.SPEED_DOWN:
      speedDownBalls();
      break;
    case itemTypes.PADDLE_SPEED_UP:
      speedUpPaddle();
      break;
    case itemTypes.PADDLE_SPEED_DOWN:
      speedDownPaddle();
      break;
  }
}

// ボールを追加
function addBall() {
  const newBall = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    radius: 10,
    dx: 4 * (Math.random() > 0.5 ? 1 : -1),
    dy: -4,
    color: "#ff6b6b",
    originalSpeed: 4, // 元の速度を保存
  };
  balls.push(newBall);
}

// ボールを複製
function multiplyBalls() {
  const currentBalls = [...balls];
  currentBalls.forEach((ball) => {
    const newBall = {
      x: ball.x,
      y: ball.y,
      radius: ball.radius,
      dx: ball.dx * 1.2,
      dy: ball.dy * 1.2,
      color: ball.color,
      originalSpeed: ball.originalSpeed, // 元の速度を継承
    };
    balls.push(newBall);
  });
}

// パドルを広げる
function widenPaddle() {
  paddle.width = Math.min(paddle.width * 1.5, paddle.originalWidth * 2);
}

// パドルを狭める
function narrowPaddle() {
  paddle.width = Math.max(paddle.width * 0.7, paddle.originalWidth * 0.5);
}

// ボールの速度を上げる
function speedUpBalls() {
  balls.forEach((ball) => {
    ball.dx *= 1.3;
    ball.dy *= 1.3;
  });
}

// ボールの速度を下げる
function speedDownBalls() {
  balls.forEach((ball) => {
    ball.dx *= 0.7;
    ball.dy *= 0.7;
  });
}

// ボールの速度を増加させる（反射時用）
function increaseBallSpeed(ball) {
  const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
  const maxSpeed = ball.originalSpeed * ballSpeedConfig.maxSpeedMultiplier;

  if (currentSpeed < maxSpeed) {
    ball.dx *= ballSpeedConfig.bounceIncrease;
    ball.dy *= ballSpeedConfig.bounceIncrease;
  }
}

// パドルの速度を上げる
function speedUpPaddle() {
  paddle.speed = Math.min(paddle.speed * 1.5, paddle.originalSpeed * 3);
}

// パドルの速度を下げる
function speedDownPaddle() {
  paddle.speed = Math.max(paddle.speed * 0.6, paddle.originalSpeed * 0.3);
}

// マウス移動イベント
canvas.addEventListener("mousemove", (e) => {
  if (gameRunning) {
    const relativeX = e.clientX - canvas.offsetLeft;
    if (relativeX > 0 && relativeX < canvas.width) {
      paddle.x = relativeX - paddle.width / 2;
    }
  }
});

// キーボードイベント
document.addEventListener("keydown", (e) => {
  if (keys.hasOwnProperty(e.key)) {
    keys[e.key] = true;
  }
});

document.addEventListener("keyup", (e) => {
  if (keys.hasOwnProperty(e.key)) {
    keys[e.key] = false;
  }
});

// ボタンイベント
startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);

// ゲーム開始
function startGame() {
  if (!gameRunning) {
    gameRunning = true;
    startButton.textContent = "一時停止";
    gameLoop();
  } else {
    gameRunning = false;
    startButton.textContent = "ゲーム開始";
  }
}

// ゲームリセット
function resetGame() {
  gameRunning = false;
  score = 0;
  lives = 3;
  resetBall();
  resetBricks();
  resetItems();
  updateDisplay();
  startButton.textContent = "ゲーム開始";
  draw();
}

// ボールリセット
function resetBall() {
  balls.length = 0; // 全てのボールを削除
  const newBall = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    radius: 10,
    dx: 4,
    dy: -4,
    color: "#ff6b6b",
    originalSpeed: 4, // 元の速度を保存
  };
  balls.push(newBall);
}

// アイテムリセット
function resetItems() {
  items.length = 0; // 全てのアイテムを削除
  paddle.width = paddle.originalWidth; // パドルの幅を元に戻す
  paddle.speed = paddle.originalSpeed; // パドルの速度を元に戻す
}

// ブロックリセット
function resetBricks() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      bricks[c][r].status = 1;
      bricks[c][r].color = getRandomColor();
    }
  }
}

// 表示更新
function updateDisplay() {
  scoreElement.textContent = score;
  livesElement.textContent = lives;
}

// 衝突検出
function collisionDetection() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      const b = bricks[c][r];
      if (b.status === 1) {
        // 全てのボールとの衝突をチェック
        for (let i = 0; i < balls.length; i++) {
          const ball = balls[i];
          if (
            ball.x > b.x &&
            ball.x < b.x + brickWidth &&
            ball.y > b.y &&
            ball.y < b.y + brickHeight
          ) {
            ball.dy = -ball.dy;
            increaseBallSpeed(ball); // ブロック反射時に速度増加
            b.status = 0;
            score += 10;
            updateDisplay();

            // アイテムを生成
            createItem(b.x + brickWidth / 2, b.y + brickHeight);

            // 全てのブロックが壊されたかチェック
            if (score === brickRowCount * brickColumnCount * 10) {
              alert("おめでとうございます！クリアしました！");
              resetGame();
            }
            break; // このブロックは既に壊されたので次のボールをチェックしない
          }
        }
      }
    }
  }
}

// ボール描画
function drawBalls() {
  balls.forEach((ball) => {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.fill();
    ctx.closePath();
  });
}

// アイテム描画
function drawItems() {
  items.forEach((item) => {
    ctx.beginPath();
    ctx.rect(item.x, item.y, item.width, item.height);
    ctx.fillStyle = item.color;
    ctx.fill();
    ctx.closePath();

    // アイテムの種類を表示
    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    let symbol = "";
    switch (item.type) {
      case itemTypes.ADD_BALL:
        symbol = "+";
        break;
      case itemTypes.MULTIPLY_BALL:
        symbol = "×";
        break;
      case itemTypes.WIDE_PADDLE:
        symbol = "W";
        break;
      case itemTypes.NARROW_PADDLE:
        symbol = "N";
        break;
      case itemTypes.SPEED_UP:
        symbol = "↑";
        break;
      case itemTypes.SPEED_DOWN:
        symbol = "↓";
        break;
      case itemTypes.PADDLE_SPEED_UP:
        symbol = "P↑";
        break;
      case itemTypes.PADDLE_SPEED_DOWN:
        symbol = "P↓";
        break;
    }
    ctx.fillText(symbol, item.x + item.width / 2, item.y + item.height / 2 + 4);
  });
}

// パドル描画
function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddle.x, paddle.y, paddle.width, paddle.height);
  ctx.fillStyle = paddle.color;
  ctx.fill();
  ctx.closePath();
}

// ブロック描画
function drawBricks() {
  for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
      if (bricks[c][r].status === 1) {
        const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
        const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
        bricks[c][r].x = brickX;
        bricks[c][r].y = brickY;

        ctx.beginPath();
        ctx.rect(brickX, brickY, brickWidth, brickHeight);
        ctx.fillStyle = bricks[c][r].color;
        ctx.fill();
        ctx.closePath();
      }
    }
  }
}

// メイン描画関数
function draw() {
  // キャンバスクリア
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBricks();
  drawBalls();
  drawItems();
  drawPaddle();
  collisionDetection();

  // キーボード入力によるパドル移動
  if (gameRunning) {
    if (keys.ArrowLeft) {
      paddle.x -= paddle.speed;
    }
    if (keys.ArrowRight) {
      paddle.x += paddle.speed;
    }

    // パドルが画面外に出ないように制限
    if (paddle.x < 0) {
      paddle.x = 0;
    }
    if (paddle.x + paddle.width > canvas.width) {
      paddle.x = canvas.width - paddle.width;
    }
  }

  // アイテムの移動と衝突検出
  if (gameRunning) {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      item.y += item.speed;

      // パドルとの衝突
      if (
        item.y + item.height > paddle.y &&
        item.x < paddle.x + paddle.width &&
        item.x + item.width > paddle.x
      ) {
        applyItemEffect(item);
        items.splice(i, 1); // アイテムを削除
        continue;
      }

      // 画面外に出たアイテムを削除
      if (item.y > canvas.height) {
        items.splice(i, 1);
      }
    }
  }

  // ボールの移動
  if (gameRunning) {
    for (let i = balls.length - 1; i >= 0; i--) {
      const ball = balls[i];
      ball.x += ball.dx;
      ball.y += ball.dy;

      // 壁との衝突
      if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
        increaseBallSpeed(ball); // 左右の壁反射時に速度増加
      }
      if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
        increaseBallSpeed(ball); // 上の壁反射時に速度増加
      }

      // パドルとの衝突
      if (
        ball.y + ball.radius > paddle.y &&
        ball.x > paddle.x &&
        ball.x < paddle.x + paddle.width
      ) {
        ball.dy = -ball.dy;
        // パドルの位置に応じてボールの角度を調整
        const hitPos = (ball.x - paddle.x) / paddle.width;
        ball.dx = 8 * (hitPos - 0.5);
        increaseBallSpeed(ball); // パドル反射時に速度増加
      }

      // ボールが下に落ちた場合
      if (ball.y + ball.radius > canvas.height) {
        balls.splice(i, 1); // ボールを削除

        // 全てのボールがなくなった場合
        if (balls.length === 0) {
          lives--;
          updateDisplay();
          if (lives === 0) {
            alert("ゲームオーバー！");
            resetGame();
          } else {
            resetBall();
          }
        }
      }
    }
  }
}

// ゲームループ
function gameLoop() {
  if (gameRunning) {
    draw();
    requestAnimationFrame(gameLoop);
  }
}

// 初期描画
draw();
