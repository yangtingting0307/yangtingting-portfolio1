# Yangtingting Portfolio · 3D 工作室

浏览相框、工作室月历、桌上的项目册和视觉方向草稿。点击桌面物件靠近查看，方向键翻页，Esc 返回。夜景与音乐在首次使用时加载。

工作室是网站首页，旧的 `/studio/` 链接会自动跳转。窄屏竖握时项目册一次展示一页，可切换左右页，横向轻扫可翻到相邻项目。横屏和平板使用双页布局，旋转设备会保留当前项目。

## 本地运行

使用 Node.js 22.12 或更新版本，在本目录执行 `npm ci`、`npm run dev`。`npm run build` 生成可放在子目录中的静态站点，`npm run preview` 可预览构建结果。

## 来源与素材署名

房间基于 [Andrew Woan 的开源 Three.js 项目](https://github.com/andrewwoan/john-and-patricias-romantic-comfort-website/tree/17bf2e2c988e0308d67e60eaaba55a7d1523fb10)。原始代码许可证见 [LICENSE.md](LICENSE.md)。原项目的素材来源如下。

- [Paper Up house from Paper Replika](https://paper-replika.com/index.php/disney/carls-flying-house-up-movie-papercraft)
- [Music - Married Life](https://www.youtube.com/watch?v=2rn-vMbFglI)
- [Door key model by artemtem](https://sketchfab.com/3d-models/door-keys-30afb0dd7d714f6bbbcd4acc891214da)
- [Butterfly wing from Adobe Stock](https://stock.adobe.com/search?k=butterfly+wings&asset_id=261021293)
- [Furniture models from Interior Models referral link](https://superhivemarket.com/products/interior-models?ref=603)
- [Texts from HealthyGamerGG](https://www.youtube.com/post/UgkxN57HIs-unoQuYG7o9NNm2a0RH0EJWpzg)
- [Gottmann's Book](https://www.amazon.com/Seven-Principles-Making-Marriage-Work/dp/0553447718/ref=tmm_pap_swatch_0)
- [Ruler image texture](https://www.schoolspecialty.com/school-smart-metal-edge-wood-ruler-12-inches-015348?srsltid=AfmBOorbvGorNnIZ0Jvux_IRCLMXdIiZYJUN3sUBvv84kSbVdUAO_yt2)
- [Cutting pad image texture](https://www.quiltersreview.com/self-healing-cutting-mat/)
- [Hiking calendar image one](https://www.outsideonline.com/adventure-travel/destinations/10-most-beautiful-hikes-world/)
- [Hiking calendar image two](https://57hours.com/best-of/best-hikes-in-europe/)
- [Flowmery Font](https://www.1001fonts.com/flowmery-font.html)
- [Ivy and leaves from Botaniq](https://polygoniq.com/3d/botaniq/)
- [Cardboard texture from SouthernShotty](https://superhivemarket.com/products/crafty-asset-pack)
- [Heart and Mitten SVG from SVGRepo](https://www.svgrepo.com/vectors/heart/2)
- [Robin Model](https://sketchfab.com/3d-models/high-per-realistic-europen-robin-49bf02ce59e04bfa858b56502b8a05a1)
- [Fireflies](https://threejs-journey.com/lessons/adding-details-to-the-scene)
- [Gobos](https://mschumacher.gumroad.com/l/DkHCV)
- [Images of Up Characters](https://www.stickpng.com/img/cartoons/up/carl-fredricksen)

## 编辑作品集内容

1. 在项目目录运行 npm run dev。
2. 打开 Vite 显示的本地网址，并在地址后加上 /editor.html。
3. 修改项目文字、排序，添加链接，上传图片、MP4/WebM 视频或 PDF 文档，然后点击“保存修改”。
4. 本地保存后运行 npm run build，再将生成的 dist 目录部署到网站托管平台。编辑器只在本机开发服务器中工作，不会作为公开后台部署。

上传文件保存在 public/uploads，项目内容保存在 src/Experience/World/projects.json。当前项目册的视觉底图使用六格素材图集，因此最多支持六个项目。
