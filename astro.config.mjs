// @ts-check
import path from "node:path";
import {
    defineConfig,
    fontProviders,
    svgoOptimizer,
    // memoryCache,
} from "astro/config";
import react from "@astrojs/react";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";
import { normalizePath } from "vite";
import { visualizer } from "rollup-plugin-visualizer";
import { viteStaticCopy } from "vite-plugin-static-copy";
import { getViteStaticCopyDestBase } from "./config/vite-plugins/helpers";
import compileStandAloneLessFilesPlugin from "./config/vite-plugins/compile-stand-alone-less-files";

import "dotenv/config";

import { domain, hostnameNext } from "./vars.mjs";

// ============================================================================

const { FLYDBH_BUILD_MODE } = process.env;
const isDev = process.env.NODE_ENV === "development";
/** 模式：分析打包文件尺寸 */
const isAnalyze = FLYDBH_BUILD_MODE === "analyze";
/** 模式：next.fly-dbh.com */
const isNext = FLYDBH_BUILD_MODE === "next";
const site = isDev
    ? "http://localhost:8088"
    : isNext
      ? `https://${hostnameNext}`
      : `https://${domain}`;

// #region Astro Config
// https://astro.build/config
export default defineConfig({
    integrations: [
        react(),
        sitemap({
            filter: (page) =>
                new RegExp(
                    `^${site}($|/)((?!(${[
                        "admin",
                        "api",
                        "homepage",
                        "videos",
                        "watch",
                        "read",
                        "challenges",
                        "tours",
                        "live", // TODO: unlock
                        "tools", // TODO: unlock
                    ].join("|")})($|/)).)*$`,
                ).test(page),
            customSitemaps: [
                `${site}/sitemap-videos-articles.xml`,
                `${site}/sitemap-challenges.xml`,
            ],
        }),
    ],
    adapter: node({
        mode: "standalone",
    }),

    site,

    // #region 字体
    fonts: [
        {
            provider: fontProviders.local(),
            name: "Helvetica Compressed",
            cssVariable: "--font-helvetica-compressed",
            fallbacks: ["sans-serif"],
            options: {
                variants: [
                    {
                        src: ["./src/assets/fonts/Helvetica-Compressed.otf"],
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: "AirbusRTPI",
            cssVariable: "--font-airbus-rtpi",
            fallbacks: ["sans-serif"],
            options: {
                variants: [
                    {
                        src: ["./src/assets/fonts/AirbusRTPI.ttf"],
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: "FBW Display EIS A380 Slashed Zero",
            cssVariable: "--font-fbw-display-eis-a380-slashed-zero",
            fallbacks: ["sans-serif"],
            options: {
                variants: [
                    {
                        src: [
                            "./src/assets/fonts/FBW-Display-EIS-A380-SlashedZero.ttf",
                        ],
                    },
                ],
            },
        },
    ],

    // #region 多语言
    // i18n: {},

    // #region 客户端
    prefetch: {
        defaultStrategy: "tap",
    },

    // #region 服务器
    output: "server",
    server: ({ command }) => ({
        port: command === "dev" ? 8088 : 8080,
    }),
    trailingSlash: "never",
    security: {
        // checkOrigin: false,
        allowedDomains: [
            {
                hostname: domain,
            },
            {
                hostname: `**.${domain}`,
            },
            {
                hostname: "localhost",
            },
        ],
    },
    session: false,
    // cache: {
    //     provider: memoryCache(),
    // },
    // routeRules: {
    //     "/videos": { maxAge: 60 * 60, swr: 1 * 60 },
    //     "/videos/[...filters]": { maxAge: 60 * 60, swr: 1 * 60 },
    //     "/watch/[...slug]": { maxAge: 60 * 60, swr: 1 * 60 },
    //     "/challenges": { maxAge: 60 * 60, swr: 1 * 60 },
    //     "/challenges/catalog/[type]": { maxAge: 60 * 60, swr: 1 * 60 },
    //     "/challenges/[slug]": { maxAge: 60 * 60, swr: 1 * 60 },
    // },

    // #region 开发环境
    devToolbar: {
        enabled: false,
    },

    // #region Vite
    // Asotro 框架默认使用 Vite 进行打包
    vite: {
        // build: {
        //     outDir: "",
        // },
        // build: {
        //     ssr: true,
        //     ssrEmitAssets: true,
        // },
        resolve: {
            alias: {
                // TODO: Astro 8 第一个版本 bug：LESS 没有继承 tsconfig 的别名配置
                "@": normalizePath(path.resolve("./src")),
            },
        },
        plugins: [
            isAnalyze
                ? visualizer({
                      emitFile: true,
                      filename: "stats.html",
                      gzipSize: true,
                      brotliSize: true,
                  })
                : undefined,
            viteStaticCopy({
                targets: [
                    {
                        src: normalizePath(
                            path.resolve("node_modules/viewerjs/dist/**/*"),
                        ),
                        dest: getViteStaticCopyDestBase() + "libs/viewerjs",
                        rename: {
                            stripBase: 3,
                        },
                    },
                ],
            }),
            compileStandAloneLessFilesPlugin(),
        ],
    },

    // #region 试验选项
    experimental: {
        svgOptimizer: svgoOptimizer(),
    },
});
// #endregion Astro Config
