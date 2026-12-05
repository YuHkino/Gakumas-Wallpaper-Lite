# Gakumas-Wallpaper轻量版

面向浏览器和 Wallpaper Engine 的《学园偶像大师》主题播放器。Lite 是持续维护的版本，源自 [Gakumas-Wallpaper 原版](https://github.com/YuHkino/Gakumas-Wallpaper)，基于 Lance Miraflor（OriginalCube）的 [Bocchi-Wallpaper](https://github.com/OriginalCube/Bocchi-Wallpaper) 开发。

[在线体验](https://yuhkino.github.io/Gakumas-Wallpaper-Lite/) · [v0.2.2 源码](https://github.com/YuHkino/Gakumas-Wallpaper-Lite/tree/v0.2.2) · [更新记录](./CHANGELOG.md)

## 曲库和功能

- 曲库收录 14 位偶像的 79 首官方个人曲，提供 MP3 音频、WebP 封面、同步歌词和每首歌的主题配色。
- 歌单支持按偶像筛选，另有两套自定义歌单。可拖动播放进度条，也可点击歌词跳转。歌单和偶像筛选菜单均提供可点按的上下按钮。
- 右上角设置可切换时钟、频谱、封面、播放器、歌单和歌词。Wallpaper Engine 提供系统音频数据，壁纸在封面上沿绘制 64 根频谱条，从左到右显示低频到高频。

## 安装、运行和构建

使用 Node.js 22 和 pnpm 8.15.9。仓库包含完整曲库素材。音频位于 `public/assets/songs/`，文件路径见 `src/components/SongData.json` 的 `audioPath`。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm run test --watchAll=false --runInBand
pnpm build
```

开发服务器默认在 `http://localhost:3000/`。生产文件在 `build/`。浏览器若拦截自动播放，点击播放即可。

## 添加角色和歌曲

在 `src/components/IdolData.json` 的数组中追加角色。为角色使用唯一且稳定的 ID。

```json
{ "id": "new-idol", "name": "新角色名" }
```

把有权使用的音频和方形封面分别放入 `public/assets/songs/` 和 `public/assets/covers/`。在 `src/components/SongData.json` 的数组中追加歌曲，例如：

```json
{
  "id": "new-idol-stage-01",
  "name": "新的舞台",
  "nameOriginal": "新しいステージ",
  "nameRomanized": "Atarashii Stage",
  "idolId": "new-idol",
  "idolName": "新角色名",
  "audioPath": "assets/songs/stage-01.mp3",
  "coverPath": "assets/covers/stage-art.webp",
  "backgroundColor": "#33203D",
  "lineColor": "#E9A9FA"
}
```

- `id` 用于自定义歌单存储。调整歌曲顺序、标题或素材路径时，保留原 ID。
- `idolId` 对应角色配置的 ID。`idolName` 可省略，此时使用角色配置中的名称。
- `name` 是默认标题，可直接填写中文或日文。`nameOriginal` 和 `nameRomanized` 可选，Wallpaper Engine 可在设置中选择显示方式。字体使用系统中日韩字体回退，Windows 可使用微软雅黑、游ゴシック或 Meiryo。
- `audioPath` 和 `coverPath` 都相对于 `public/`，从 `assets/` 开始，并与实际文件名的大小写一致。名称、封面和音频文件可以各自独立，同一素材也可以复用。Lite 曲库使用 320 kbps MP3 和最长边不超过 1440 像素的 WebP 封面。
- `backgroundColor` 控制背景，`lineColor` 控制选中项、进度条和频谱。可使用十六进制或 `rgba(...)` 颜色。Wallpaper Engine 的颜色覆盖设置优先。
- 如需使用歌词面板，可在歌曲中填入可选的 `lyrics.original` 或 `lyrics.romanized` LRC 文本字符串，用 `\n` 表示换行。

优先选用清晰的方形封面，导入 Lite 时压缩为 WebP。替换封面文件路径时同步更新该歌曲的 `coverPath`。

给新封面配色时，逐张参考插画主体、整体氛围和壁纸预览，选定背景色和强调色后填入曲库。背景亮度以封面、歌词和播放控件都容易辨认为准。

收到音频和歌词后，按曲名、演唱者与歌曲时长核对配对，查找对应发行版本的高清封面，逐张选配色并写入本地曲库。重新构建后检查播放、同步歌词和封面引用。

保留至少一首可播放的歌曲。修改完数据或素材后重新构建。歌单里的「全部偶像」下拉框可筛选默认歌单和两套自定义歌单。切换筛选时当前曲目继续播放，上一首、下一首和自动续播使用筛选后的队列。自定义歌单、音量和界面显示设置保存在当前浏览器或壁纸的本地存储。首次运行时两套自定义歌单为空。

## 部署到 GitHub Pages

GitHub Pages 与本地版使用同一套构建，提供完整曲库播放、进度调节、同步歌词、封面和自定义歌单。线上页面无需安装 Wallpaper Engine 即可使用。

1. 将当前源码放入自己的 GitHub 仓库。如需公开发布，请使用当前文件创建干净的仓库历史，并检查所含媒体的授权。
2. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。
3. 将代码推送到 `main`。`.github/workflows/deploy.yml` 会安装依赖、构建并发布 `build/`。
4. 在 Actions 部署完成后访问 Pages 提供的网址，项目站点通常为 `https://<用户名>.github.io/<仓库名>/`。

构建输出使用相对路径，适用于项目站点子路径。若手动部署，请上传 `build/` 下的全部内容。

## 导入 Wallpaper Engine

1. 在 Windows 上将完整的 `build/` 目录复制到固定位置，保留 `index.html`、`project.json`、`static/` 和 `assets/` 的相对位置。
2. 在 Wallpaper Engine 中选择「打开壁纸 → 打开离线壁纸」，选择 `build/index.html`。需要作为可编辑项目管理时，可在编辑器中以该 HTML 为入口创建 Web 壁纸，并把同目录的构建文件一起放入项目目录。
3. 更新已有的创意工坊项目时，保留该项目的 `project.json` 和预览文件，尤其是 `project.json` 中的创意工坊 ID。用新构建更新 `index.html`、`static/`、`assets/` 和其余构建文件。重新加载壁纸，确认播放正常后，在编辑器里更新原有创意工坊条目。

## 素材和许可证

添加歌曲时请准备有相应使用权限的音乐、歌词和专辑封面。公开部署或发布到创意工坊前，请分别确认其分发权限。

代码沿用 MIT 许可证，保留原作者 Lance Miraflor（OriginalCube）的版权声明。鸣谢 Joehu、Fruity Trump、Angelcr 和 MRKM。 [原项目](https://github.com/OriginalCube/Bocchi-Wallpaper) · [MIT 许可证](./LICENSE)

## Copyright & Disclaimer / 版权声明与免责声明

点击右上角齿轮，再点击显示选项底部的 ⓘ「关于此壁纸」，即可打开版权与鸣谢面板。面板提供简体中文、英语、日语和韩语，完整四语声明可查阅 [DISCLAIMER.md](./DISCLAIMER.md)。

### English

Gakumas-Wallpaper is an unofficial, non-commercial fan project inspired by Gakuen Idolmaster (学園アイドルマスター).

This project is not affiliated with, endorsed by, sponsored by, or officially associated with Bandai Namco Entertainment Inc. or any other relevant rights holders.

All third-party music, lyrics, artwork, illustrations, character designs, album covers, logos, trademarks, and other copyrighted materials belong to their respective rights holders.

The MIT License applies only to the software and source code that the project contributors are entitled to license. It does not grant permission to reproduce, redistribute, or otherwise use third-party copyrighted materials.

Users are responsible for ensuring that their use and distribution of third-party materials comply with applicable laws and relevant licensing terms.

This project is based on Bocchi-Wallpaper by OriginalCube:

https://github.com/OriginalCube/Bocchi-Wallpaper

The original copyright and license notices are retained.

If you are a rights holder and have concerns regarding any content associated with this project, please contact the repository maintainer through an appropriate contact channel. Relevant concerns will be reviewed and appropriate action will be taken.

### 简体中文

Gakumas-Wallpaper 是一个以《学园偶像大师》（学園アイドルマスター）为主题的非官方、非商业性质同人项目。

本项目与万代南梦宫娱乐及其他相关权利人不存在官方关联、授权背书或赞助关系。

项目涉及的第三方音乐、歌词、美术作品、插画、角色设计、专辑封面、标志、商标及其他受版权保护的素材，其相关权利均归各自权利人所有。

MIT 许可证仅适用于项目贡献者有权授权的软件及源代码，不代表获得第三方版权素材的复制、使用或再分发授权。

用户应确保其使用及分发第三方素材的行为符合适用法律及相关授权条款。

本项目基于 OriginalCube 的 Bocchi-Wallpaper 进行二次开发，并保留原项目版权声明及开源许可证。

如相关权利人对本项目涉及的内容存在版权异议，请通过适当的联系方式联系项目维护者。维护者将核查相关情况，并采取适当的处理措施。
