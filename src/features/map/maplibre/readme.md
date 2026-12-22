# MapLibre map

Every map in the app is `MapLibreEntityMap`, except when the "new map" checkbox on Explore → Map
is unticked, which brings back the old SVG map. The Explore page's map is named `main`; every other
map (details pages, the territory drawer, the intro page) is named `details`. Logs say which one.

## Debugging the map

### Turn on Verbose logs

Every map log starts with `[map]`. The summaries of what was left off the map use `console.debug`,
which Chrome hides by default: in DevTools → Console, open the levels menu and tick **Verbose**,
then filter by `[map]`.

### What each message means

| Level | Message                                                         | Meaning                                                                                                                                          |
| ----- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| error | `[map] <name> could not create the map`                         | MapLibre couldn't start, usually because WebGL2 is unavailable. The map shows its fallback message.                                              |
| error | `[map] <name> map error`                                        | MapLibre reported an error but the map still works, for example a layer or source that failed.                                                   |
| error | `[map] <name> WebGL context lost`                               | The browser took the GPU context away. MapLibre asks for it back; the map waits 3 seconds.                                                       |
| error | `[map] <name> WebGL context was not restored`                   | The 3 seconds passed without the context coming back. The map shows its fallback message.                                                        |
| error | `[map] <name> could not restore WebGL`                          | MapLibre gave up on a lost context (a `GPUInitializationError`). The map shows its fallback message.                                             |
| warn  | `[map] <name> could not read the country shapes`                | The countries GeoJSON didn't load, so the "no country shape" summary below can't be worked out.                                                  |
| warn  | `[map] could not read the colour <value>`                       | A CSS colour token didn't parse and would have been drawn transparent. Logged once per value.                                                    |
| debug | `[map] <name> locale with no territory (<count>): <ids>`        | Locales in the results that have no territory to draw. Shows the first 5 IDs.                                                                    |
| debug | `[map] <name> territory with no country shape (<count>): <ids>` | Territories in the results with no shape in `countries.geojson`. Regions such as Africa [002] are never drawn as shapes, so they aren't counted. |

The debug lines are written again only when their IDs change. Entities with no coordinates aren't
logged: the list under the map already names them.

### `window.__langNavMap`

In development builds (`npm run dev`), the last map that loaded is on `window.__langNavMap`.
Production builds don't have it. When a page has several maps, it is the one that loaded last. Some
calls that help:

```js
__langNavMap.getStyle().layers.map((layer) => layer.id); // what is drawn, in order
__langNavMap.queryRenderedFeatures(); // the features under the current view
__langNavMap.getCenter(); // the camera
__langNavMap.getZoom();
```

### Collision boxes

Country names and other labels hide when they would overlap. To see why a label is missing, draw the
boxes MapLibre uses to decide:

```js
__langNavMap.showCollisionBoxes = true;
```

### Reproduce a view from a URL

What the map shows comes from the URL: the objects (`objectType`, `searchString`, filters), `limit`,
`colorBy`, `scaleBy` and the selected entity (`entID`). The camera isn't in the URL: it refits to
the results on load, so the same URL at the same window size gives the same view.

Three settings are stored in `localStorage` instead, so ask for them along with the URL: the
`mapSettings` key holds `showBorders` and `showCountryNames` (each `true` or `false`) and
`projection` (`"flat"`, `"robinson"` or `"globe"`), for example
`{"showBorders":true,"projection":"flat","showCountryNames":true}`. Colours
follow the theme (`page-brightness`), so check light and dark.

To try a reported view, open the URL in a fresh profile, set `mapSettings` in DevTools →
Application → Local Storage, and reload. A bug found this way can usually be written as a failing
unit test against the pure functions in this folder (`getDrawableEntities`, `getEntityPosition`,
`getDroppedEntities` and the `style/`, `view/` and `labels/` helpers).
