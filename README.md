# 全明星大乱斗

浏览器 1V1 格斗游戏，支持离线街机对战、本地双人、练习模式和 WebRTC 好友直连。使用原生 JavaScript 开发，构建只需 Node.js。

[开发进度](./开发进度.md)　查看已交付功能、发布验证、当前限制和后续工作。

[玩法说明 · 连击、破招与破防](./玩法说明.md)　含草薙京练习路线、十九人破防招式和 COUNTER / BREAK 提示说明。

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

## 音量与战斗音效

在「游戏设置」中用上下键选择背景音乐、提示音、人物语音或打击音效，左右键调节音量，J 切换开关。对战顶部的人声和打击滑杆可直接调到静音。浏览器会在本机保存设置。

10 名拳皇角色使用各自的语音。所有角色共用挥空、命中、格挡、投技和必杀终结音效。部分招式按听感配音。每个角色的短音频合并在一份 Ogg 文件中，`assets/combat/cues.json` 按角色目录和动作记录起点与时长，单位为秒。构建时会内嵌这些文件，对战加载时解码所选角色与通用音效。

## 好友联机

双方使用同一新版文件，分别用 Chrome 或 Edge 打开游戏，进入「好友联机」。新版邀请以 AS2O- 开头，应答以 AS2A- 开头，旧版 ASB1- 信息请重新生成。

1. 房主点击「创建邀请」，复制完整信息私发给好友，保持页面打开。
2. 好友点击「加入对战」，粘贴邀请，点击「生成应答」，复制完整应答发回房主。
3. 房主粘贴应答，点击「连接好友」。双方在选人画面用 WASD 或鼠标选择角色，按 J 或点击确认。双方确认后，房主用 A/D 切换场景，按 J 开战，也可按 K 返回选人。

双方都用 WASD 和 J/K/L/U/I/O/T，房主控制 1P，好友控制 2P。Esc 暂停或继续，结算后按 J 重新选人。返回主菜单会断开连接。

仅创建或接受邀请时会尝试使用公共 STUN 服务获取网络地址。邀请与应答可能包含 IP 地址，请只发给可信好友。无需自建服务器，未配置 TURN 中继，部分网络无法直连，可切换网络后重新生成邀请。房主统一推进战斗，好友端操作受往返延迟影响。

## 许可

原创源码采用 [MIT 许可证](./LICENSE)。第三方角色、图片、音频和字体不在该许可范围内。相关署名和许可见[素材说明](./assets/credits.txt)，复用时请核实各项素材的授权范围。

## 参与开发

欢迎通过 Issue 反馈问题，请附上浏览器版本、操作步骤、预期和实际结果。提交改动时，先 Fork 仓库，在自己的分支上修改源码，再发起 Pull Request。请说明改动和验证结果，涉及对战逻辑时注明角色、模式和按键顺序。请勿提交构建产物或未经授权的素材。

## 项目结构

- `shell.html` 为页面模板。`build.cjs` 读取 `catalog.json`，组装两个版本并从招式数据生成轻量出招表。模块按构建列表顺序通过经典脚本共享游戏状态，以便本地文件直接运行。
- `src/core` 管理资源、比赛状态、主循环和物理步进。`src/battle` 管理攻击判定、招式编译、飞行道具和投技。`src/animation` 绘制角色、场景及特效。菜单、界面、输入、电脑对手和声音分列在 ui、input、ai、audio。
- `characters/作品/角色` 内的 character.json 保存属性、预览参数和投技名，combos.json 保存四条连段，第一条还包含普通攻击参数。moves.json 保存伤害、位移相关招式参数及特性。animations.json 保存帧坐标、时间、根位移及每段攻击的命中区间。sprites 里的图集按编号排列，每页虚拟高度为 1024。preview.png 与 preview.json 只包含待机和确认动作。
- `stages/场景` 包含 stage.json、preview.png 和 layers。瀑布另含逐帧序列。替换图集或分层图时同步更新对应预览。索引与部分角色特性、场景特效有关，保留既有 ID 顺序。新增角色仍需配置其特有机制。选人区为 4 × 4，含随机位。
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



## 私人联机

运行 `python release.py dist`，把 `dist/duel-share.html` 单独发给好友。双方用新版 Chrome 或 Edge 直接打开同一版本文件，选择好友联机。广州地址已填好，双方粘贴相同的私人口令，房主创建房间，好友在五分钟内输入六位房间号。口令不会打包，关闭页面后需重新输入。手动 WebRTC 直连不经过中继。

管理员在腾讯云终端运行 `cat ~/all-star-brawl/game.key` 查看口令，仅私下交给对方。请勿将口令截图或提交到仓库。泄露时在服务器游戏目录执行 `(umask 077; openssl rand -hex 16 > game.key.new && mv game.key.new game.key) && sudo systemctl restart all-star-brawl`。每次轮换后双方重新输入即可。加密仅覆盖私人中继的游戏消息，连接元数据和 WebSocket 握手仍可见。不要在陌生网页里填口令。

中继每 30 秒累计除回环外的网卡发送字节，包含内网和其他应用。保留今天及之前 31 个 UTC 日期，初次运行包含当前开机以来的发送量。达到 100 或 150 GB 时日志和联机页面提示，达到 180 GB 时断开并停止监听。估算回落后自动恢复。计数文件丢失、损坏或读写失败时也暂停。使用 `cat ~/all-star-brawl/traffic.json` 查看 total 字节和 level，或用 `sudo journalctl -u all-star-brawl -n 20 --no-pager` 排查。服务运行中不代表端口开放。不要删除记录来恢复联机。

这里只停游戏服务，其他网络通信仍可能产生费用。网卡统计与腾讯云出账有差异，重启前最后一段流量可能漏记。以腾讯云控制台为准。

维护时用 `python deploy/bundle_relay.py` 生成 `dist/private-relay.sh`，仅供管理员升级已安装 ws 的 Ubuntu 中继。运行 `node tests/quota.cjs` 和 `node tests/private.cjs` 测试。双浏览器中继测试需设置 RELAY 和 GAME_PASS，使用临时本地测试口令。普通游戏版本更新无需更新服务器。

## 可选网页发布（私人联机不启用）

两位玩家打开同一网址后选择「好友联机」。房主创建房间，另一方在 5 分钟内输入六位房间号。HTTP 测试页面默认连接当前主机的 8787 端口，HTTPS 页面通过同域名 WSS 连接。反向代理配置见 `deploy/nginx.conf`，启用时要保证站点进程仅能读取游戏静态文件，并能访问相应父目录。公开前请核实备案、证书和素材授权。

- 在配置过的发布电脑上运行 `python release.py`，打包成功后自动通过 SSH 发布文件夹版。看到 `Published` 和校验值才算成功。玩家在一局结束后刷新页面，双方保持相同版本。
- `node build.cjs`、VS Code 保存时构建及 `python release.py dist` 只构建本地文件。更新 `relay.cjs` 仍需单独部署。
- 本机的 `.env.publish` 仅存放目标 IPv4，移走该文件即可停用自动上传。发布密钥和经控制台核实的主机公钥分别保存在用户目录下的 `.ssh/brawl_publish` 和 `.ssh/brawl_hosts`，不要随游戏分发。
- 服务器使用 Ubuntu 的 Python 3.11+，将 `deploy/receive.py` 放在 `~/all-star-brawl/`，发布公钥只允许执行 `restrict,command="/usr/bin/python3 -I /home/ubuntu/all-star-brawl/receive.py"`。服务器校验 ZIP 并切换 `web/current`，保留上一个版本。发布期间不要同时执行第二次发布。
- 设置环境变量 `GAME_URL` 为测试页地址，运行 `node tests/online.cjs` 验证 Chrome 与 Edge 双端对战。可另设 `RELAY` 指定测试用中继地址。
