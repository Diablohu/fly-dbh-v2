import { expect, test } from "vitest";
import { transformMarkdownBody } from "./sanity-helpers";
import { markdownTypeEmbededVideo, urlPrefixSanityImageCdn } from "@/global";

// ============================================================================

// 该测试包含图片 URL 转换和内嵌视频块的转换
test("transformMarkdownBody()", async () => {
    expect(
        await transformMarkdownBody(`
![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/4ba5d36fb7f55b77a2a3e54422a529eeae18314e-2560x1440.jpg?auto=format)

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/cee2f78675082a01402abf97771d0e222f855d19-2560x1440.jpg?auto=format)

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/297ecdf96f03fd837c5a9c3885a11ff5e40e9f6e-2560x1440.jpg?auto=format)

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/c4c269aa226450484c9cac74132340f152d569ac-2560x1440.jpg?auto=format)

此次新版本也有完整的无人机和固定翼两套飞行模式，还有一个简单的自动驾驶功能。播放光环主题曲的播放器也有保留。

相关的操作方式说明，可见大波胡我先前为2020原版制作的相关视频：

![VIDEO](cf1cde28-2e05-45f6-8cca-1f2f889816d4)

不过！本次2024版鹈鹕号是收费的！——好消息是，为庆祝《光环》系列25周年，即日起适用于MSFS2024平台的鹈鹕号限免一周，玩家可进入游戏内市场免费获取，下周开始会恢复原价 $9.99 美元。

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/128d1a26d245818e48bf33e9a7c3eab0663b4c82-2560x1440.jpg?auto=format)

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/4d2141056e16b0a916ee90d2496287c252c222e6-2560x1440.jpg?auto=format)

![](https://cdn.sanity.io/images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/80258a90ca46df3293faa9b7dea3be19ccf4b061-2560x1440.jpg?auto=format)
`),
    ).toBe(`
![](${urlPrefixSanityImageCdn}/4ba5d36fb7f55b77a2a3e54422a529eeae18314e-2560x1440.jpg?auto=format)

![](${urlPrefixSanityImageCdn}/cee2f78675082a01402abf97771d0e222f855d19-2560x1440.jpg?auto=format)

![](${urlPrefixSanityImageCdn}/297ecdf96f03fd837c5a9c3885a11ff5e40e9f6e-2560x1440.jpg?auto=format)

![](${urlPrefixSanityImageCdn}/c4c269aa226450484c9cac74132340f152d569ac-2560x1440.jpg?auto=format)

此次新版本也有完整的无人机和固定翼两套飞行模式，还有一个简单的自动驾驶功能。播放光环主题曲的播放器也有保留。

相关的操作方式说明，可见大波胡我先前为2020原版制作的相关视频：

![${markdownTypeEmbededVideo}](%7B%22_id%22:%22cf1cde28-2e05-45f6-8cca-1f2f889816d4%22,%22cover%22:%22${urlPrefixSanityImageCdn}/e95ecb8b52bdc6062edfedba14ca14204d4a4ccf-1422x800.png%22,%22duration%22:null,%22slug%22:null,%22title%22:%22%E5%85%89%E7%8E%AF%20%C3%97%20%E6%A8%A1%E9%A3%9E:%20%E5%AE%9E%E9%A3%9E%E9%B9%88%E9%B9%95%E5%8F%B7%20%7C%20%E5%BE%AE%E8%BD%AF%E6%A8%A1%E6%8B%9F%E9%A3%9E%E8%A1%8C%E5%AE%98%E6%96%B9DLC%22%7D)

不过！本次2024版鹈鹕号是收费的！——好消息是，为庆祝《光环》系列25周年，即日起适用于MSFS2024平台的鹈鹕号限免一周，玩家可进入游戏内市场免费获取，下周开始会恢复原价 $9.99 美元。

![](${urlPrefixSanityImageCdn}/128d1a26d245818e48bf33e9a7c3eab0663b4c82-2560x1440.jpg?auto=format)

![](${urlPrefixSanityImageCdn}/4d2141056e16b0a916ee90d2496287c252c222e6-2560x1440.jpg?auto=format)

![](${urlPrefixSanityImageCdn}/80258a90ca46df3293faa9b7dea3be19ccf4b061-2560x1440.jpg?auto=format)
`);
});
