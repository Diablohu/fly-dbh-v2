import admin from "./admin";
import homePage from "./home-page";
import rssFeed from "./rss-feed";
import sitemap from "./sitemap";
import search from "./search";
import videoArticleListPage from "./video-article-list-page";
import watchPage from "./watch-page";
import readPage from "./read-page";
import challenge from "./challenge";

export const server = {
    admin,

    search,
    challenge,

    homePage,
    videoArticleListPage,
    watchPage,
    readPage,

    sitemap,
    rssFeed,
};
