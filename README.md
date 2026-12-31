# 全明星大乱斗

离线运行的浏览器 1V1 格斗游戏，支持街机对战、本地双人和练习模式。使用原生 JavaScript 开发，构建只需 Node.js。

[开发进度](./开发进度.md)　查看已交付功能、发布验证、当前限制和后续工作。

[玩法说明 · 连击、破招与破防](./玩法说明.md)　含草薙京练习路线、十二人破防招式和 COUNTER / BREAK 提示说明。

## 运行和发布

仓库已包含运行所需的图片和字体。安装 Git 和 Node.js 后执行以下命令，构建完成后双击 `dist/All-Star-Brawl/index.html` 或 `dist/duel-share.html` 即可运行。

```sh
git clone https://github.com/BillionTechno/All-Star-Brawl.git
cd All-Star-Brawl
node build.cjs
```

- `node build.cjs` 只需要 Node.js，生成 `dist/All-Star-Brawl/index.html` 及其本地依赖，并生成独立的 `dist/duel-share.html`。
- `python release.py` 使用 Node.js 和 Python 3 标准库，生成上述文件、两个 ZIP 和兼容旧入口的 `duel.html`。两个命令都可追加一个目标目录参数。

两个版本都不需要启动服务。构建产物会包含本地素材，分享前请确认素材允许再分发。

## 许可

原创源码采用 [MIT 许可证](./LICENSE)。第三方角色、图片和字体不在该许可范围内。相关署名和许可见[素材说明](./assets/credits.txt)，复用时请核实各项素材的授权范围。

## 参与开发

欢迎通过 Issue 反馈问题，请附上浏览器版本、操作步骤、预期和实际结果。提交改动时，先 Fork 仓库，在自己的分支上修改源码，再发起 Pull Request。请说明改动和验证结果，涉及对战逻辑时注明角色、模式和按键顺序。请勿提交构建产物或未经授权的素材。

## 项目结构

- `shell.html` 为页面模板。`build.cjs` 读取 `catalog.json`，组装两个版本并从招式数据生成轻量出招表。模块按构建列表顺序通过经典脚本共享游戏状态，以便本地文件直接运行。
- `src/core` 管理资源、比赛状态、主循环和物理步进。`src/battle` 管理攻击判定、招式编译、飞行道具和投技。`src/animation` 绘制角色、场景及特效。菜单、界面、输入、电脑对手和声音分列在 ui、input、ai、audio。
- `characters/作品/角色` 内的 character.json 保存属性、预览参数和投技名，combos.json 保存四条连段，第一条还包含普通攻击参数。moves.json 保存伤害、位移相关招式参数及特性。animations.json 保存帧坐标、时间、根位移及每段攻击的命中区间。sprites 里的图集按编号排列，每页虚拟高度为 1024。preview.png 与 preview.json 只包含待机和确认动作。
- `stages/场景` 包含 stage.json、preview.png 和 layers。瀑布另含逐帧序列。替换图集或分层图时同步更新对应预览。索引与部分角色特性、场景特效有关，保留既有 ID 顺序。新增角色仍需配置其特有机制，并在超过当前十二人时扩展选人布局。
- `assets` 包含内嵌字体和署名。中文字库是当前文字的子集，新增文案如有缺字应更新字体。

## 加载时机

启动只载入标题背景、首张缩略图和加载演出所需的三个小预览。主菜单轮换时补充下一组预览。选人时准备其余预览。确认对手后并行载入双方动作、精灵图、地图缩略图和当前地图。相同角色只加载一次。切换场景时先显示缩略图，待分层素材就绪后切换动态预览。对战开始前保证双方和地图均已就绪。回到选人时释放战斗资源引用，保留预览和菜单背景。浏览器自行决定缓存回收时间。

单文件保留全部素材的编码文本，按需解析动作、解码图片。文件夹版才会按需读取独立文件。请勿只复制文件夹版的入口。

## 回归验证

浏览器测试需要 Playwright（可用 `npm install --no-save --package-lock=false playwright` 安装）、Chrome 和 Edge。先完成构建，再执行第一条命令。第二条仅在持有重构前的 HTML 时使用，按实际路径替换首个参数。

```
node tests/offline.cjs dist/duel-share.html dist/All-Star-Brawl/index.html
node tests/parity.cjs ../work/before-modules.html dist/duel-share.html dist/All-Star-Brawl/index.html
```

offline 在 Chrome 与 Edge 断网检查菜单、输入、资源请求及回收。parity 在 Chrome 使用固定软件画布和相同时间序列，核对截图与战斗状态。


