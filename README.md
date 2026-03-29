# Three.js 贪吃蛇 Demo（Vite + TypeScript）

## 简介

用 **Three.js** 的正交相机与 **BoxGeometry** 立方体表示蛇节与食物，在浏览器里跑 3D 场景（俯视效果类似 2D 蛇）。与 **Phaser** 版规则相同，便于对比「2D Canvas」与「WebGL 场景图」两种写法。

## 本机如何运行

需要 **Node.js 18+**。在本目录执行：

```bash
npm install
npm run dev
```

浏览器打开终端提示的地址即可。操作：**方向键** 与 **WASD**；Game Over 后 **空格** 重开。

构建：

```bash
npm run build
```

产物在 `dist/`，可静态托管。

## 概念说明

`OrthographicCamera` 将网格映射到世界坐标，`gridToWorld` 把整数格点换到以画面中心为原点的平面。每帧用 `syncMeshes` 清空 `Group` 子节点并重建网格（Demo 写法；正式项目可改为复用 InstancedMesh）。

## 注意事项

共享的 `MeshBasicMaterial` 不会在每帧 `dispose`，只释放几何体。若你改成每节独有材质，记得配对 `dispose`。

## 完整讲解（中文）

Three.js 的路径是「场景 + 相机 + 渲染循环」。贪吃蛇逻辑仍是数组与定时步进，只是把「画矩形」换成「摆方块网格」。与 Phaser 的 Graphics 相比，Three 更适合以后加光照、相机运动或 3D 障碍；本 Demo 刻意保持最小，只让你感受同一玩法在不同渲染后端上的差异。
