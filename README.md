# 🎮 坦克大战 (Tank Battle)

一个使用 HTML5 Canvas、CSS 和 JavaScript 制作的经典坦克大战游戏。

![Tank Battle](https://img.shields.io/badge/version-1.0.0-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## 🎯 游戏特色

- **经典坦克对战** - 控制绿色坦克，消灭所有红色敌方坦克
- **多关卡系统** - 随着关卡提升，敌人数量和难度逐渐增加
- **障碍物系统** - 随机生成的墙壁作为掩护
- **智能敌人AI** - 敌人会追踪玩家并自动射击
- **平滑控制** - 支持键盘方向键和 WASD 控制

## 🕹️ 游戏操作

| 按键 | 功能 |
|------|------|
| `↑ ↓ ← →` 或 `W A S D` | 移动坦克 |
| `空格键` | 射击 |
| `P` | 暂停/继续 |
| `R` | 重新开始 |

## 🎨 游戏界面

- **分数** - 每消灭一个敌人获得 100 分
- **生命值** - 3 条命，被击中会减少
- **关卡** - 消灭所有敌人后进入下一关

## 🚀 快速开始

1. 克隆或下载此仓库
2. 用浏览器打开 `index.html` 文件
3. 点击"开始游戏"按钮
4. 享受游戏！

## 🛠️ 技术栈

- **HTML5** - 页面结构
- **CSS3** - 样式和动画效果
- **JavaScript (ES6+)** - 游戏逻辑
- **Canvas API** - 图形渲染

## 📁 文件结构

```
tank-battle/
├── index.html    # 主页面
├── style.css     # 样式文件
├── game.js       # 游戏逻辑
└── README.md     # 说明文档
```

## 🎯 游戏规则

1. **目标** - 消灭所有敌方坦克
2. **生命** - 你有 3 条生命
3. **升级** - 每关敌人数量会增加
4. **失败** - 生命归零时游戏结束
5. **障碍物** - 利用墙壁躲避敌人子弹

## 🔧 自定义配置

在 `game.js` 中修改 `CONFIG` 对象可以调整游戏参数：

```javascript
const CONFIG = {
    PLAYER_SPEED: 3,        // 玩家速度
    ENEMY_SPEED: 1.5,        // 敌人速度
    BULLET_SPEED: 6,        // 子弹速度
    PLAYER_FIRE_RATE: 300,   // 玩家射击间隔(ms)
    ENEMY_FIRE_RATE: 1500,   // 敌人射击间隔(ms)
    INITIAL_ENEMIES: 3,      // 初始敌人数量
    MAX_ENEMIES: 8          // 最大敌人数量
};
```

## 📝 License

MIT License - 自由使用和修改

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 🎮 在线体验

直接在浏览器中打开 `index.html` 即可开始游戏，无需任何服务器或构建工具。

---

**Made with ❤️ using HTML5 Canvas**
