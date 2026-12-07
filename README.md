# Auckland Lidar Viewer

An interactive 3D web map that displays a lidar point cloud of Auckland, New Zealand, from a public ArcGIS REST service (a demonstration scene layer published by Eagle Technology). The app includes a control panel for switching between four point cloud symbolizations and an elevation profile tool for drawing a line across the scene and charting elevation along it.

**Live map:** [https://laurenfrick.github.io/AucklandLidarViewer/](https://laurenfrick.github.io/AucklandLidarViewer/)

- **Author:** Lauren Frick
- **Context:** Final project for GEOG 863: Web Application Development for the Geospatial Professional coursework for the Penn State Geospatial Programming and Web Map Development Graduate Certificate


[Screenshot of the Auckland Lidar Viewer](images/screenshot.png)


## Project goals

1. Display a point cloud scene layer from a public ArcGIS REST service in a 3D `SceneView`.
2. Build a custom control that lets the user switch the point cloud between different symbolizations.
3. Add an elevation profile tool so the user can draw a line in the scene and read elevation values along it in a 2D chart.

## Features

- **3D scene** with a satellite basemap and `world-elevation` terrain, opening on a low, tilted camera view over Auckland
- **Symbology switcher** (radio-button panel, bottom-right) that changes how the point cloud is rendered:

  | Option | Field | Renderer type | Result |
  |---|---|---|---|
  | Imagery color (labelled "Original point cloud scan color" in the app) | RGB | Point Cloud RGB Renderer | True color from the RGB values attached to each point, which come from 2012 aerial imagery |
  | LAS classification | `CLASS_CODE` | Point Cloud Unique Values Renderer | One color per LAS class (for example ground, vegetation, building) |
  | Elevation | `ELEVATION` | Point Cloud Stretch Renderer | Continuous color ramp by elevation |
  | Intensity | `INTENSITY` | Point Cloud Stretch Renderer | Continuous color ramp by laser return intensity |

- **Elevation profile** (top-right): draw a line in the scene to chart elevation along it, with labelled elevation values on the chart
- **Legend** (bottom-left) that updates with the active renderer
- **Home button** (top-left) to return to the starting camera position
- **Default popups** when clicking a point

## Data source

- **Service:** Auckland point cloud scene service (ArcGIS Scene Layer, `SceneServer`): [`https://tiles.arcgis.com/tiles/XTtANUDT8Va4DLwI/arcgis/rest/services/pointcloud_auckland/SceneServer`](https://tiles.arcgis.com/tiles/XTtANUDT8Va4DLwI/arcgis/rest/services/pointcloud_auckland/SceneServer)
- **Item page (description, metadata, and terms of use):** [ArcGIS item page](https://www.arcgis.com/home/item.html?id=b76edddef54d4295a38b0cfc75ed332c#overview)
- **Published by:** Eagle Technology (ArcGIS Online organization), as a demonstration dataset for visualizing lidar in ArcGIS
- **Underlying lidar data:** Captured for Auckland Council by NZ Aerial Mapping and Aerial Surveying Limited (ASL) between July 17 and November 23, 2013. Classification and product generation were done by Genesys International. Data management and distribution outside Auckland Council is handled by Land Information New Zealand (LINZ). The scene layer covers urban Auckland.
- **Color values:** The point RGB values were added from Auckland aerial imagery (2012), not recorded by the lidar scan. The item page cites "Auckland imagery 2012" without a link. It is most likely the LINZ Data Service layer [Auckland 0.075m Urban Aerial Photos (2012)](https://data.linz.govt.nz/layer/51867-auckland-0075m-urban-aerial-photos-2012/): orthorectified RGB imagery of selected urban areas, captured for Auckland Council by NZ Aerial Mapping Ltd at 7.5 cm resolution and licensed CC BY 4.0.
- **Attributes used:** point color (RGB), `CLASS_CODE`, `ELEVATION`, and `INTENSITY`
- **Acknowledgements (from the item page):** Eagle Technology; contains data sourced from the [LINZ Data Service](https://data.linz.govt.nz/), licensed for reuse under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); OpenTopography.
- The service is hosted by a third party. Its availability and content are controlled by the publisher.

## Technologies

- [ArcGIS Maps SDK for JavaScript](https://developers.arcgis.com/javascript/latest/) 4.34, loaded from the Esri CDN with the AMD `require()` loader
- Modules used: `Map`, `SceneView`, `PointCloudLayer`, the smart mapping renderer creators (`esri/smartMapping/renderers/color` and `esri/smartMapping/renderers/type`), `Legend`, `Home`, and `ElevationProfile`
- HTML, CSS, and JavaScript only, with no build step

## How it works

1. **Layer.** A `PointCloudLayer` is created from the scene service URL. It is added to the map only after its first renderer is ready, so the scene opens with the point cloud already symbolized.
2. **Map and view.** A `Map` with the `satellite` basemap and `world-elevation` ground is displayed in a `SceneView`. The camera is set by position (Web Mercator x, y, and elevation in meters), heading, and tilt. Default popups are enabled.
3. **Renderer generation.** A `getRenderer(fieldName)` function uses the smart mapping creators to build a renderer for the selected field from the layer's own statistics and metadata:
   - `createPCTrueColorRenderer` for RGB
   - `createPCClassRenderer` for `CLASS_CODE`
   - `createPCContinuousRenderer` for `ELEVATION` and `INTENSITY`
4. **Renderer caching.** Each generated renderer is stored in an object keyed by field name, so switching back to a previously used symbology reuses the renderer instead of making another service request.
5. **Symbology switcher.** Each radio button in the panel listens for a `change` event, calls `getRenderer()` with the button's value, and assigns the result to the layer's `renderer` property.
6. **Elevation profile.** An `ElevationProfile` widget is configured with a single `ground` profile (shown as "Ground Elevation" in gold). The user draws a line in the scene and the widget plots elevation along it.
7. **Interface.** `Legend`, `Home`, the symbology panel, and the elevation profile are placed in the view's corners with `view.ui.add()`. The panel and profile widget are sized in `style.css`.

## Notes on the elevation profile

The profile type used is `ground`, which samples the scene's ground elevation (here, the `world-elevation` surface), not the elevations of the individual lidar points. Where buildings or vegetation rise above the terrain, the lidar points will sit above the profile line.

**Future improvement:** sample the lidar itself as the elevation source, so the profile reflects the surfaces captured in the point cloud (buildings, tree canopy, and bare ground) instead of the terrain model. Options to investigate include the widget's other profile types (for example `view`) and a custom elevation source derived from the point cloud. Each option needs to be checked for support with point cloud layers.

## Repository structure

```
index.html    Page, SDK references, view container, and symbology panel
style.css     Full-window styling and panel styles
main.js       Scene, layer, renderer, and widget code
README.md     This file
```

## Running locally

Serve the folder over HTTP rather than opening the file directly:

```
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## Known issues and planned updates

- **SDK version.** The project is pinned to version 4.34, the last 4.x release. Esri has deprecated AMD `require()` and widgets as of version 5.0 and has said `require()` will be removed in 6.0. A planned update is to migrate to version 6 of the SDK, which will involve:
  - replacing `require()` with `$arcgis.import()` and the single CDN module script,
  - replacing the `Legend`, `Home`, and `ElevationProfile` widgets with their map components, and
  - testing the scene, renderer creators, and point cloud layer against the breaking changes listed in the [release notes](https://developers.arcgis.com/javascript/latest/release-notes/).
- **Basemap.** `satellite` is a legacy basemap ID. It does not require an API key, but Esri's current basemap styles do.
- **Data dependency.** The app depends on the Eagle Technology demonstration service remaining available.
- **Performance.** Point cloud rendering is GPU-intensive. Performance depends on the device and browser.

## Acknowledgements

This app is based on the [Intro to PointCloudLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-pointcloud-portal/) sample in the ArcGIS Maps SDK for JavaScript documentation by Esri. The starting point was the sample's scene setup: a `PointCloudLayer` in a `SceneView` with the satellite basemap, world elevation ground, a configured camera, and default popups. The data in this project is the Auckland scene layer described under [Data source](#data-source). The additions in this project are:

- the symbology switcher panel, which swaps the point cloud between RGB, classification, elevation, and intensity renderers, and
- the elevation profile widget, which charts ground elevation along a line drawn in the scene.

## References

- [PointCloudLayer](https://developers.arcgis.com/javascript/latest/api-reference/esri-layers-PointCloudLayer.html)
- [SceneView](https://developers.arcgis.com/javascript/latest/api-reference/esri-views-SceneView.html)
- [Smart mapping color renderers](https://developers.arcgis.com/javascript/latest/api-reference/esri-smartMapping-renderers-color.html)
- [Smart mapping type renderers](https://developers.arcgis.com/javascript/latest/api-reference/esri-smartMapping-renderers-type.html)
- [ElevationProfile widget](https://developers.arcgis.com/javascript/latest/api-reference/esri-widgets-ElevationProfile.html)
- [Programming patterns guide](https://developers.arcgis.com/javascript/latest/programming-patterns/)
