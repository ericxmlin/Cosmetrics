# Cosmetrics

Cosmetrics 的英文官网和中文文案编辑器。官网的正式域名为 [cosmetrics.io](https://cosmetrics.io/)。全站由静态文件组成，支持 GitHub Pages。字体、粒子图和图标都随网站一起部署。

## 管理员怎样修改文案

网站部署后可以直接打开 [文案编辑器](https://cosmetrics.io/admin/)。本地运行时，在开发服务器地址后加 `/admin/` 即可。官网导航中不展示管理入口。

1. 从左上角下拉菜单选择首屏、导航、产品介绍、互动演示或其他区域。修改表单文字，切换电脑和手机预览。窄屏下可在编辑和预览之间切换。
2. 草稿自动保存在当前浏览器的本地存储里。可单独还原一个字段，也可以点击「全部还原」。换设备前可下载 JSON 备份，稍后导入。清除浏览器存储会删除本机草稿。
3. 点击「准备发布」→「复制全部文案」→「在 GitHub 编辑 site.json」。确认仓库中没有他人刚提交的文案更新，在 GitHub 编辑框内全选、粘贴，然后检查差异。如有并行更新，请先合并新内容，避免覆盖他人的工作。
4. 有写入权限的维护者可用 **Commit changes** 提交，或按仓库规则创建 Pull Request。更改合入 `main` 后，等待 Pages 工作流完成，再刷新官网。

编辑器是公开的静态工具。任何人都可以在自己的浏览器里预览，只有通过 GitHub 的仓库权限和审批流程才能发布。编辑器不收集令牌，也不会把草稿同步到服务器。所有发布的内容会公开，请勿填写密钥或隐私信息。

### 直接编辑文件

所有页面文案集中在 [src/content/site.json](src/content/site.json)。一般只需修改双引号中的值，保留字段名称和层级。页面把输入当作纯文本渲染。构建时会检查必填内容、链接与类型。

| 字段 | 用途 |
| --- | --- |
| `site` | 品牌、SEO 标题和描述、GitHub 仓库地址与可选联系链接 |
| `navigation`、`hero` | 菜单、首屏标题、渐变文字、按钮和辅助提示 |
| `about`、`products`、`vision`、`footer` | 公司介绍、产品总览、愿景、页脚 |
| `whyNote`、`courseCanary` | 产品名、标题、描述和功能。产品名也会同步至轨道标注和演示 |
| `whyNoteDemo`、`courseDemo` | 示例标签、双语解析、日程、建议和反馈 |

`site.contactUrl` 留空时隐藏联系方式。有真实地址后可填写 `mailto:` 邮箱链接或 `https://` 地址。建议把导航和轨道标签写得简短，修改后查看两种屏幕预览。社交分享图是独立的静态文件 `public/cover.jpg`，更改品牌或标语时可替换为新的 1200 × 630 图片。

## 本地开发

推荐 Node.js 24 和 npm。克隆仓库后从项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端输出的地址。默认首页为 `http://localhost:5173/`，文案编辑器为 `http://localhost:5173/admin/`。如需更新依赖可以使用 `npm install` 并提交相应的锁文件。

- React、TypeScript、Vite、Tailwind CSS、Motion 和 Three.js 构建界面，Lucide 提供功能图标。样式集中在 `src/styles/`。
- 首屏由预渲染星尘、SVG 刻度和 WebGL 粒子层组成。较小屏幕和不支持 WebGL 的设备使用轻量版本。系统减少动态效果设置和首屏暂停按钮均可控制动画。
- 两个产品采用本地演示数据，无需 AI 密钥。WhyNote 从预设答案选择对应的中英文解析。CourseCanary 按已完成 75%、当前成绩 86%、期末占比 25% 计算所需分数。题目、公式、权重和样例日期位于 `src/components/Demos.tsx`，修改时保持演示文案与计算逻辑一致。
- 编辑器界面和字段中文名在 `admin/editor.tsx`，校验逻辑在 `src/content/validation.ts`。

## 构建和验证

```sh
npm run build
npm run preview
```

构建命令会先检查 TypeScript，输出到 `dist/`。测试命令会自行启动生产预览服务器并用 Chromium 检查导航、移动菜单、动画控制、产品演示和文案草稿隔离。首次测试前安装浏览器即可。

```sh
npx playwright install chromium
npm test
```

若已有 Chromium，在 Linux 上也可运行 `CHROMIUM_PATH=/usr/bin/chromium npm test`。如需在项目子路径下验证，在 Bash 中设置相同的构建和测试路径。

```sh
BASE_PATH=/Cosmetrics/ npm run build
BASE_PATH=/Cosmetrics/ npm test
BASE_PATH=/Cosmetrics/ npm run preview
```

子路径预览时打开 `/Cosmetrics/` 和 `/Cosmetrics/admin/`。之后重新运行 `npm run build` 即可恢复根路径版本。

## 发布到 GitHub Pages

1. 首次部署时，在 [仓库的 Pages 设置](https://github.com/ericxmlin/Cosmetrics/settings/pages) 中将 **Build and deployment → Source** 从 **Deploy from a branch** 切换到 **GitHub Actions**。Vite 项目需要先构建才能发布。保留自定义域名 `cosmetrics.io` 和 **Enforce HTTPS**。
2. 将代码合入 `main` 后，[工作流](.github/workflows/pages.yml) 会用 Node.js 24 安装锁定的依赖、构建项目，并通过官方 GitHub Pages Actions 仅上传 `dist/`。也可以在 Actions 中选择 `main` 手动运行该工作流。
3. 查看 Actions 的部署结果，检查主域名、www 重定向、两款演示及 `/admin/`。自定义域名由 Pages 设置管理，已有的 Porkbun DNS 和 TXT 验证记录无需更改。

工作流使用 GitHub Pages 返回的 `base_path`。独立域名使用根路径，未绑定域名时可以使用 `/Cosmetrics/`。仓库保留原有的 `CNAME`。更换正式域名时还应检查 `index.html` 里的 canonical 与 Open Graph URL。
