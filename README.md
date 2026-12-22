# lean-check

用本地程序核对文件、数据、自动化测试结果和视频日志。先看摘要，按行号或时间点回查明细。支持 Codex Skill 和独立命令行。

**[下载 ZIP · Download ZIP](https://github.com/fuche6443-lgtm/lean-check/archive/refs/heads/main.zip)** · [tar.gz](https://github.com/fuche6443-lgtm/lean-check/archive/refs/heads/main.tar.gz) · [使用说明](SKILL.md)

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
