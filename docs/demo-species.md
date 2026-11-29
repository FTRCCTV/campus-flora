# 演示物种：识别 → 预置株形

现场演示最怕两件事：识别出错、建模转圈。这份清单把两件事都钉死：

- 7 张演示照片对应的物种**全部已在校园图鉴里**（`dist/profile.js` 的 `floraSpecies`），
  识别确认后直接显示「已应用校园图鉴株形」，**不会调用 `/api/model`、不依赖网络和 API key**。
- 株形参数按真实形态调过（形态、瓣数、叶形、叶序、花色），渲染出来与照片同科属、可辨认。

照片已随仓库提供：[docs/demo-photos/](demo-photos/)（7 张，约 3 MB）。现场演示前把它们下载到手机相册，用「选择照片」上传即可；也可以直接用自己拍的校园照片，规则见文末。

## 一张表看完全部

| 演示照片 | Pl@ntNet 返回的学名 | 图鉴条目 | 株形（form） | 关键参数 | 外观 |
|---|---|---|---|---|---|
| 雏菊 | *Bellis perennis* | `bellis perennis` 雏菊 | 草花 | 16 瓣头状花序、匙形基生叶、米白花瓣+金黄花心 | 低矮小丛，白瓣黄心 |
| 银杏 | *Ginkgo biloba* | `ginkgo biloba` 银杏 | 乔木 | 扇形叶、直立树冠、银杏绿 | 直立小乔木，扇形叶 |
| 玉兰 | *Magnolia denudata* | `yulania denudata` 玉兰（别名） | 乔木 | 9 瓣杯状花、白色、花量 3、叶宽 1.15 | 先花后叶的白花树 |
| 蒲公英 | *Taraxacum officinale* | `taraxacum mongolicum` 蒲公英（别名） | 草花 | 24 瓣舌状头状花序、黄色、羽状裂叶、基生 | 贴地莲座 + 黄花葶 |
| 二月兰 | *Orychophragmus violaceus* | `orychophragmus violaceus` 诸葛菜 | 草花 | 4 瓣十字形花、紫堇色、总状花序、叶缘有齿 | 成片紫花，十字花冠 |
| 鸡爪槭 | *Acer palmatum* | `acer palmatum` 鸡爪槭 | 乔木 | 掌状裂叶、开展树冠、铜色叶、翅果 | 掌状叶小乔木 |
| 月季 | *Rosa chinensis* | `rosa chinensis` 月季花 | 灌木 | 重瓣 15 瓣、玫红、羽状复叶 5 小叶 | 花坛灌木，重瓣花 |

## 学名归一化（识别结果不同也能落到同一株形）

Pl@ntNet 对同一物种可能给出不同学名，图鉴里用 `floraAliases` 做了归并：

| 识别可能返回 | 落到图鉴 |
|---|---|
| `Magnolia denudata` | `yulania denudata`（玉兰） |
| `Taraxacum officinale` / `Taraxacum campylodes` / `Taraxacum vulgare` | `taraxacum mongolicum`（蒲公英，且只算一个物种） |

## 演示顺序建议（最稳 → 备选）

1. **雏菊** —— 花朵特写，识别最稳，必用。
2. **银杏** —— 叶形独一无二，必用。
3. **蒲公英** —— 头状花序经典，必用。
4. **玉兰** —— 春天校园感强，可用。
5. **鸡爪槭** —— 演示乔木株形与配色。
6. **二月兰** —— 成片效果好，但单花识别依赖花部清晰度，作备选。
7. **月季** —— 花坛常见，作替换。

## 照片来源与署名

| 照片 | 作者 | 许可 | 来源 |
|---|---|---|---|
| 雏菊 | Flocci Nivis | CC BY-SA 4.0 | [File:20200328Bellis perennis 01.jpg](https://commons.wikimedia.org/wiki/File:20200328Bellis_perennis_01.jpg) |
| 银杏 | Franz van Duns | CC BY-SA 4.0 | [File:DSG7056-1 Yellow Ginkgo biloba leaves](https://commons.wikimedia.org/wiki/File:DSG7056-1_Yellow_Ginkgo_biloba_leaves_-_vivid_translucent_illumination_by_autumn_sunlight.jpg) |
| 玉兰 | Harlock81 | CC BY 4.0 | [File:Magnolia denudata - Orto botanico di Pisa](https://commons.wikimedia.org/wiki/File:Magnolia_denudata_-_Orto_botanico_di_Pisa_-_fiore_-_feb_2025_(01).jpg) |
| 蒲公英 | Yercaud-elango | CC BY-SA 4.0 | [File:Taraxacum officinale-flower-yercaud-salem-India.JPG](https://commons.wikimedia.org/wiki/File:Taraxacum_officinale-flower-yercaud-salem-India.JPG) |
| 二月兰 | Lennon | CC BY-SA 3.0 | [File:Flower - panoramio (13).jpg](https://commons.wikimedia.org/wiki/File:Flower_-_panoramio_(13).jpg) |
| 鸡爪槭 | Krzysztof Golik | CC BY-SA 4.0 | [File:Acer palmatum subsp. amoenum (2).jpg](https://commons.wikimedia.org/wiki/File:Acer_palmatum_subsp._amoenum_in_Hackfalls_Arboretum_(2).jpg) |
| 月季 | Earth605 | CC BY-SA 4.0 | [File:Rosa chinensis in Madrid.jpg](https://commons.wikimedia.org/wiki/File:Rosa_chinensis_in_Madrid.jpg) |

公开展示（PPT、视频、推文）时保留署名与许可；裁切/调色等修改需按 CC BY-SA 相同许可分享。

## 换成自己拍的照片

- 一张图只拍一个物种，花或叶占画面 1/3 以上、对焦清晰；
- 优先拍花部（识别准确率更高），避免逆光与多人入镜；
- 若识别结果不在上表，选「从图鉴挑选」兜底，演示流程不受影响。
