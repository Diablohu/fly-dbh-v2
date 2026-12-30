import getFilterVideo from "./get-filter-video";

/**
 * 获取 GROQ Filter: 文章条目
 *  - 自动过滤未达发布时间 `release` 的条目
 *  - 注意：需要在 Projection 中包含 `release` 字段，否则无法正确过滤
 */
function getFilterArticle(
    filterString: string,
    opt: { noBracket?: boolean } = {},
) {
    return getFilterVideo(filterString, { ...opt, type: "article" });
}

export default getFilterArticle;
