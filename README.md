# lean-check

用本地程序核对文件、数据、自动化测试结果和视频日志。先看摘要，按行号或时间点回查明细。支持 Codex Skill 和独立命令行。

**[下载 ZIP · Download ZIP](https://github.com/fuche6443-lgtm/lean-check/archive/refs/heads/main.zip)** · [tar.gz](https://github.com/fuche6443-lgtm/lean-check/archive/refs/heads/main.tar.gz) · [使用说明](SKILL.md)

## 让 AI 自动安装

点击下方代码块右上角的复制按钮，把整段发给能在你电脑上运行命令的 AI，例如 Codex。

```text
请在我当前使用的电脑上自动下载、安装并验证 lean-check Skill。
GitHub 仓库 https://github.com/fuche6443-lgtm/lean-check

1. 识别我的操作系统（Windows、macOS 或 Linux），检查本机操作权限。
   如果无法操作本机，请说明限制，不要把云端安装算作本机安装。
2. 从上述仓库下载并解压到临时目录，阅读 README.md 和 SKILL.md，
   检查安装脚本和运行依赖。
3. 检查 Node.js 18 或更高版本。缺少时优先从官方渠道安装用户级 LTS。
   仅在我需要视频检测时安装 FFmpeg。
4. 先检查已有安装的版本和完整性。相同版本直接验证，
   版本不同或文件不完整时先问我，不要覆盖。
   全新安装时，在解压后含 install.cjs 的目录运行 node install.cjs。
5. 核对安装文件，在安装目录运行 node test.cjs，确认输出 PASS。
   再用临时样例实际调用 check.cjs，检查正常和异常结果，
   并确认 Codex 能识别 lean-check。
6. 遇到问题请主动排查、修复并复测。需要管理员权限、登录或付费时先问我。
7. 请直接执行，最后简短报告安装位置、测试结果、未验证事项和使用示例。
   未经实际验证，不要声称安装成功。
```

## 安装 | Install

Windows、macOS、Linux 使用同一份源码。安装 [Node.js](https://nodejs.org/)（18+，建议当前 LTS），解压下载包，在含有 `install.cjs` 的文件夹内打开终端，运行

```sh
node install.cjs
```

安装器将三个运行文件复制到[用户技能目录](https://learn.chatgpt.com/docs/build-skills)下的 `lean-check`，校验副本并执行离线自测。看到 `PASS` 和 `Installed` 后，在 Codex 新会话中输入「用 $lean-check 检查这批文件」。若找不到技能，请重启 Codex。无需 npm install 或管理员权限。

| 系统 | 默认安装位置 |
| --- | --- |
| Windows | `%USERPROFILE%\.agents\skills\lean-check` |
| macOS / Linux | `~/.agents/skills/lean-check` |

项目内安装可在解压目录运行 `node install.cjs --dest "/path/to/project/.agents/skills"`，将引号中的路径替换为实际技能目录。安装器拒绝覆盖已有目录。更新时先将旧版移到技能目录外备份，再安装新版。卸载时移走安装器输出的 lean-check 目录即可。

## 不安装也能试用 | Standalone

在解压目录执行 `node test.cjs`。仅视频扫描需要兼容 `-fps_mode` 的 [FFmpeg](https://ffmpeg.org/download.html)，可加入 PATH 或用 FFMPEG 环境变量指定可执行文件。明细可能含本地路径，分享前请检查。

Download and extract the archive. With Node.js 18+ installed, run `node install.cjs` from the extracted folder. It checks the copied files, runs offline tests, and refuses to overwrite existing installations. Start a new Codex session and invoke `$lean-check`. For CLI use, run `node test.cjs` directly. Only video scanning needs FFmpeg.

手机、平板及其他能访问 GitHub 的设备可下载同一份压缩包。运行脚本需要 Node.js 和本地文件权限。仅能下载文件的移动端可将压缩包转到电脑安装。
