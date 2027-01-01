import { expect, test } from "vitest";
import isRouteActive from "./is-route-active";

[
    [["/", "/"], true],
    [["/", "/admin"], false],
    [["/videos", "/videos"], true],
    [["/videos", "/admin"], false],
    [["/videos", "/"], false],
    [["/videos", "/videos/tag-world"], true],
    [["/videos", "/videos/tag-world", [/^\/(watch|read)\//]], true],
    [["/videos", "/watch/SLUG", [/^\/(watch|read)\//]], true],
    [["/videos", "/watch", [/^\/(watch|read)\//]], false],
    [["/videos", "/read/SLUG", [/^\/(watch|read)\//]], true],
    [["/videos", "/read", [/^\/(watch|read)\//]], false],
].forEach(([input, output]) => {
    test(`isRouteActive(${input}) => ${output}`, () => {
        expect(isRouteActive(...input)).toBe(output);
    });
});

// /^\/watch\//
