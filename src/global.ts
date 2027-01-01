import {
    type ValidVideoSourceType,
    type ValidContentListAutoLoadMoreType,
    type VideoArticleListPageTypesType,
    type ChallengeDifficultyType,
    type ChallengeListSortType,
    type AircraftCategoryType,
    type AircraftTypes,
} from "@/types";

import { domain } from "../vars.mjs";

export { domain };
export const urlBase = `https://${domain}`;

export const themeColorLight = "#ffffff";
export const themeColorDark = "#0f0f0f";

export const title = "FLY-DBH.com";
export const slogan = "赛博飞行员";

export const isUnderConstruction = false;

export const urlPrefixSanityImageCdn = import.meta.env.DEV
    ? typeof process === "object" &&
      process?.env?.FLYDBH_ASSETS_SERVER === "local"
        ? "http://127.0.0.1:8081/images"
        : `/sanity-images`
    : "https://assets.fly-dbh.com/images";
// export const urlPrefixSanityImageCdn = `https://assets.fly-dbh.com/images`;
// export const urlPrefixSanityImageCdn = `http://127.0.0.1:8081/images`;

/** 隶属于某个主分类（`tag_type` === 'category'）的标签（tag） */
export const level2Tags: { [key: string]: string[] } = {
    // news: [
    //     "featured", // 专题报道
    //     "preview", // 前瞻
    // ],
    tutorial: [
        "flightsim-basics", // 模拟入门
        "tutorial-aircraft", // 机型操作
        "tutorial-avionics", // 通用航电
        "game-guide", // 攻略技巧
        "aviation-knowledge", // 航空知识
    ],
};
export const allLevel2Tags = Object.values(level2Tags).flat();
export const level2TagsMap = Object.entries(level2Tags).reduce<{
    [key: string]: string;
}>((map, [level1, tags]) => {
    tags.forEach((level2) => {
        map[level2] = level1;
    });
    return map;
}, {});

export const htmlAttributeImageViewer = "data-image-viewer";

export const defaultVideoSource: ValidVideoSourceType = "bilibili";
export const defaultContentListAutoLoadMore: ValidContentListAutoLoadMoreType =
    "1";
export const extraAviationKnowledgeTitle = "相关航空知识";
export const commonAircraftNameSuffix = ["ceo", "neo", "max", "ng"];

// ============================================================================
//
// #region 路由
//
// ============================================================================

export const routeBase = {
    home: "/",
    videoList: "/videos",
    watch: "/watch",
    read: "/read",
    live: "/live",
    challenges: "/challenges",
    tours: "/tours",
    donate: "/donate",
    search: "/search",
    partners: "/partners",
};

/** 生成路由: 视频列表页 */
export function getVideoListPageLink(
    type?: VideoArticleListPageTypesType,
    slug?: string,
    extra?: {
        type: VideoArticleListPageTypesType;
        slug: string;
    }[],
) {
    if (!type) return routeBase.videoList;
    if (!slug) return routeBase.videoList;
    const getTypeString = (type: VideoArticleListPageTypesType) =>
        type === "aircraftFamily"
            ? "aircraftfamily"
            : type === "aircraftOnboardDevice"
              ? "aircraftonboarddevice"
              : type === "platformUpdate"
                ? "platformupdate"
                : type;
    return (
        routeBase.videoList +
        `/${getTypeString(type)}-${slug}` +
        (Array.isArray(extra)
            ? extra
                  .map(({ type, slug }) => `/${getTypeString(type)}-${slug}`)
                  .join("")
            : "")
    );
}
/** 生成路由: 视频观看页 */
export function getVideoPageLink(slug: string) {
    return `${routeBase.watch}/${slug}`;
}
/** 生成路由: 文章阅读页 */
export function getArticlePageLink(slug: string) {
    return `${routeBase.read}/${slug}`;
}
/** 生成路由: 挑战列表页 */
export function getChallengeCatalogPageLink(
    /**
     * 飞机 Category
     * - 不传入则生成“最新收录”列表
     */
    aircraftCategory?: "filter" | "wip" | AircraftTypes,
    sort?: ChallengeListSortType,
) {
    return (
        routeBase.challenges +
        (aircraftCategory === "filter"
            ? "/filter"
            : aircraftCategory
              ? `/catalog/${aircraftCategory}`
              : "") +
        (sort ? `/sort-${sort}` : "")
    );
}
/** 生成路由: 挑战详情页 */
export const getChallengePageLink = (idOrSlug?: string) => {
    if (!idOrSlug) return routeBase.challenges;
    return (
        routeBase.challenges + "/" + idOrSlug
        // + "/" +
        // challenge.replace(new RegExp(`^${aerodrome}-`), "")
    );
};
/** 生成路由: 合作伙伴页 */
export const getPartnerPageLink = (name: string) => {
    if (!name) return routeBase.partners;
    return routeBase.partners + "/" + name;
};

export const navLinks = [
    {
        key: "home",
        route: routeBase.home,
        name: "首页",
        icon: "",
    },
    {
        key: "videos",
        route: getVideoListPageLink(),
        name: "视频&文章",
        icon: "",
        extraChecks: [/^\/(watch|read)\//],
    },
    import.meta.env.DEV
        ? {
              key: "live",
              route: routeBase.live,
              name: "直播",
              icon: "",
              extraChecks: [/^\/vod\//],
          }
        : null,
    {
        key: "challenges",
        route: routeBase.challenges,
        name: "挑战",
        icon: "",
    },
    // import.meta.env.DEV
    //     ? {
    //           key: "activities",
    //           route: "/activities",
    //           name: "活动",
    //           icon: "",
    //       }
    //     : null,
    import.meta.env.DEV
        ? {
              key: "tours",
              route: routeBase.tours,
              name: "云旅游",
              icon: "",
          }
        : null,
    // import.meta.env.DEV
    //     ? {
    //           key: "donate",
    //           route: routeBase.donate,
    //           name: "资助",
    //           icon: "",
    //       }
    //     : null,
    {
        key: "vhf123.45",
        route: getPartnerPageLink("vhf123.45"),
        name: "模拟机",
        icon: "",
    },
].filter((v) => !!v) as {
    key:
        | "home"
        | "videos"
        | "live"
        | "activities"
        | "challenges"
        | "donate"
        | "vhf123.45";
    route: string;
    name: string;
    icon: string;
    extraChecks?: RegExp[];
}[];

// ============================================================================
//
// #region 缓存
//
// ============================================================================

/**
 * 缓存持续这段时间后失效
 *  - 对应 [`Cache-Control` Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control) 的 `max-age`
 */
export const defaultCacheMaxAge = import.meta.env.DEV
    ? 5_000 // 5 seconds
    : 5 * 60_000; // 5 minutes
/**
 * 尝试调用缓存内容时，如果已经过 `max-age` 存活时间，且又在该追加的时间范围内：
 *  1. 直接返回缓存结果
 *  2. 后台获取新的数据，刷新缓存，重新计时
 *  - 对应 [`Cache-Control` Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control) 的 `stale-while-revalidate`
 */
export const defaultCacheStaleWhileRevalidate = 60 * 60_000; // 1 hour

// #endregion
// ============================================================================
//
// #region CSS/LESS
//
// ============================================================================

export const cssWidthBreakpoints = {
    xs: 440,
    sm: 576,
    md: 780,
    lg: 1030,
    xl: 1300,
};

// #endregion
// ============================================================================
//
// #region 着陆挑战
//
// ============================================================================

export const challengeDifficultyString: Record<
    ChallengeDifficultyType,
    string
> = {
    1: "小有挑战",
    3: "相当挑战",
    5: "极限挑战",
    7: "R.I.P.",
};

export const aircraftCategoryTypeString: Record<AircraftCategoryType, string> =
    {
        a: "轻小型飞机 & 短距起降",
        b: "支线客机 & 高档私人机",
        c: "干线客机 & 商务喷气机",
        d: "重型喷气机",
    };

export const aircraftTypeString: Record<AircraftTypes, string> = {
    bush: "野地＆短距起降",
    "luxury-private": "高档私人飞机",
    "small-commercial": "小型客机/货机",
    "medium-commercial": "中型客机/货机",
    "business-jets": "商务喷气机",
    "large-narrow-body": "窄体喷气机",
    "large-wide-body": "宽体喷气机",
};

export const aircraftTypeStringShort: Record<AircraftTypes, string> = {
    bush: "短距起降",
    "luxury-private": "高档私人",
    "small-commercial": "小型客货",
    "medium-commercial": "中型客货",
    "business-jets": "商务喷气",
    "large-narrow-body": "窄体喷气",
    "large-wide-body": "宽体喷气",
};

// #endregion
// ============================================================================
//
// #region Markdown
//
// ============================================================================

export const markdownTypeEmbededVideo = "___VIDEO_EMBEDED___";
export const markdownTypeEmbededVideoBlock = "___VIDEO_EMBEDED_BLOCK___";

// #endregion
