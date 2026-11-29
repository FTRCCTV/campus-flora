# 演示物种：识别 → 预置株形

现场演示最怕两件事：识别出错、建模转圈。这一批照片专门按"**花型独特、Pl@ntNet 容易给高置信度**"挑选，
并且对应的 6 个物种**全部已在校园图鉴里**（`dist/profile.js` 的 `floraSpecies`）——识别确认后直接显示
「已应用校园图鉴株形」，**不会调用 `/api/model`、不依赖网络和 API key**。

照片已随仓库提供：[docs/demo-photos/](demo-photos/)（6 张，约 3.2 MB）。

## 一张表看完全部

| 演示照片 | Pl@ntNet 返回的学名 | 图鉴条目 | 株形 | 关键参数 | 外观 |
|---|---|---|---|---|---|
| 向日葵 | *Helianthus annuus* | `helianthus annuus` 向日葵 | 草花 | 20 瓣头状花序、黄色舌状花、棕色花盘、心形叶 | 大花盘 + 黄瓣 |
| 郁金香 | *Tulipa gesneriana* | `tulipa gesneriana` 郁金香 | 草花 | 6 瓣杯状花、红色、条形叶、5 株成片 | 杯形单花 |
| 鸢尾 | *Iris tectorum* | `iris tectorum` 鸢尾 | 草花 | 6 瓣鸢尾形花、紫堇色、剑形叶 | 蝶形紫花 |
| 木槿 | *Hibiscus syriacus* | `hibiscus syriacus` 木槿 | 灌木 | 5 瓣漏斗形花、玫红、深红花心、卵形叶 | 灌木大花 |
| 萱草 | *Hemerocallis fulva* | `hemerocallis fulva` 萱草 | 草花 | 6 瓣漏斗形花、橙色、金黄花心、条形基生叶 | 橙花长叶 |
| 紫薇 | *Lagerstroemia indica* | `lagerstroemia indica` 紫薇 | 灌木 | 6 瓣杯状花、玫紫、圆锥花序、皱缩花瓣 | 夏季开花灌木 |

## 为什么这 6 种识别率高

- **花型/花色高度特征化**：头状花序、杯状、鸢尾形、漏斗形，各自都是 Pl@ntNet 训练数据里样本极多的形态；
- **单株主体、背景干净**：每张只有一朵（或一簇）花占据画面中心，没有同类干扰、没有人入镜；
- **花期季节覆盖**：春（郁金香、鸢尾）、夏（向日葵、萱草、紫薇）、夏秋（木槿），答辩无论几月都能讲。

## 演示顺序建议

1. **向日葵**（最稳，花盘特征独一无二，必用）
2. **郁金香**（杯形单花，第二稳）
3. **鸢尾**（鸢尾形花，讲解"花被片 6 枚、外轮有鸡冠状附属物"）
4. **萱草**（漏斗形花，讲"单花只开一天"）
5. **木槿**（灌木株形，演示"乔木/灌木"差异）
6. **紫薇**（圆锥花序，演示"花量"与"皱缩花瓣"）

> 这些是**演示素材**，不要求季节吻合；如果评委问起"现在是 11 月怎么有向日葵"，说明是演示用图片即可。

## 照片来源与署名

| 照片 | 作者 | 许可 | 来源 |
|---|---|---|---|
| 向日葵 | Chris English | CC BY-SA 3.0 | [File:2014, Salt River, Annual Sunflower, Helianthus Annuus - panoramio.jpg](https://commons.wikimedia.org/wiki/File:2014,_Salt_River,_Annual_Sunflower,_Helianthus_Annuus_-_panoramio.jpg) |
| 郁金香 | Stephan van Helden | CC BY-SA 4.0 | [File:Garten-Tulpe am Kurpark in Bad Kissingen 2022.jpg](https://commons.wikimedia.org/wiki/File:Garten-Tulpe_am_Kurpark_in_Bad_Kissingen_2022.jpg) |
| 鸢尾 | Sun Jiao (Interaccoonale) | CC BY 4.0 | [File:Iris tectorum-IMG 20180417 183732.jpg](https://commons.wikimedia.org/wiki/File:Iris_tectorum-IMG_20180417_183732.jpg) |
| 木槿 | Famartin | CC BY-SA 4.0 | [File:Rose-of-Sharon flower along Indale Court](https://commons.wikimedia.org/wiki/File:2021-08-17_09_02_04_Rose-of-Sharon_flower_along_Indale_Court_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg) |
| 萱草 | Famartin | CC BY-SA 4.0 | [File:Orange Day Lily along Old Dairy Road](https://commons.wikimedia.org/wiki/File:2021-06-08_14_30_29_Orange_Day_Lily_along_Old_Dairy_Road_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg) |
| 紫薇 | Otorikun | CC BY-SA 3.0 | [File:Flower of lagerstroemia indica.jpg](https://commons.wikimedia.org/wiki/File:Flower_of_lagerstroemia_indica.jpg) |

公开展示（PPT、视频、推文）时保留署名与许可；裁切/调色等修改需按 CC BY-SA 相同许可分享。

## 换成自己拍的照片

- 一张图只拍一个物种，花或叶占画面 1/3 以上、对焦清晰；
- 优先拍花部（识别准确率更高），避免逆光与多人入镜；
- 若识别结果不在上表，选「从图鉴挑选」兜底，演示流程不受影响。
