require([
  "esri/Map",
  "esri/views/SceneView",
  "esri/layers/PointCloudLayer",
  "esri/smartMapping/renderers/color",
  "esri/smartMapping/renderers/type",
  "esri/widgets/Legend",
  "esri/widgets/Home",
  "esri/widgets/ElevationProfile"
], (
  Map,
  SceneView,
  PointCloudLayer,
  colorRendererCreator,
  typeRendererCreator,
  Legend,
  Home,
  ScaleBar,
  ElevationProfile
) => {
  // Create Point Cloud Layer
  const pcLayer = new PointCloudLayer({
    url:
      "https://tiles.arcgis.com/tiles/XTtANUDT8Va4DLwI/arcgis/rest/services/pointcloud_auckland/SceneServer"
  });

  // Create Map and View
  const map = new Map({
    basemap: "satellite",
    ground: "world-elevation"
  });

  const view = new SceneView({
    container: "viewDiv",
    map: map,
    camera: {
      heading: 259,
      tilt: 81,
      position: {
        x: 19458384.86509758,
        y: -4417531.725628213,
        z: 339.97542041167617,
        spatialReference: {
          wkid: 102100
        }
      }
    },
    popup: {
      defaultPopupTemplateEnabled: true // activate popup with defaut template
    }
  });

  view.ui.add("paneDiv", "bottom-right");
  view.ui.add(
    new Legend({
      view: view
    }),
    "bottom-left"
  );

  //Create home button and add to top left
  const homeBtn = new Home({
    view: view
  });

  view.ui.add(homeBtn, "top-left");

  // stores generated renderers to avoid making service calls for the same renderer multiple times
  const renderersByField = {
    RGB: null,
    CLASS_CODE: null,
    ELEVATION: null,
    INTENSITY: null
  };

  //Generates renderers based on the input field names: RGB, CLASS_CODE, ELEVATION, and INTENSITY
  function getRenderer(fieldName) {
    // If the renderer is already generated, then return it
    if (renderersByField[fieldName]) {
      return Promise.resolve(renderersByField[fieldName]);
    }

    // Store the generated renderer in a predefined object in case it is requested in the future and return the renderer
    function responseCallback(response) {
      renderersByField[fieldName] = response.renderer;
      return response.renderer;
    }

    if (fieldName === "RGB") {
      return colorRendererCreator
        .createPCTrueColorRenderer({
          layer: pcLayer
        })
        .then(responseCallback);
    }
    if (fieldName === "CLASS_CODE") {
      return typeRendererCreator
        .createPCClassRenderer({
          layer: pcLayer,
          field: fieldName
        })
        .then(responseCallback);
    }
    if (fieldName === "ELEVATION" || fieldName === "INTENSITY") {
      return colorRendererCreator
        .createPCContinuousRenderer({
          layer: pcLayer,
          field: fieldName
        })
        .then(responseCallback);
    }
  }

  // Display point cloud layer using different renderers

  view.when(() => {
    // Generate RGB renderer when view is ready and assign the renderer to the point cloud layer
    getRenderer("RGB")
      .then((renderer) => {
        pcLayer.renderer = renderer;
        map.add(pcLayer);
      })
      .catch(console.error);

    const radios = document.getElementsByName("renderer");
    // Handle change events on radio buttons to switch to the correct renderer
    for (let i = 0; i < radios.length; i++) {
      radios[i].addEventListener("change", (event) => {
        const fieldName = event.target.value;
        getRenderer(fieldName)
          .then((renderer) => {
            pcLayer.renderer = renderer;
          })
          .catch(console.error);
      });
    }
  });

  // create the elevation profile widget
  const elevationProfile = new ElevationProfile({
    view: view,
    // configure widget with desired profile lines
    profiles: [
      {
        // first profile line samples the ground elevation
        type: "ground",
        color: "#f1c232",
        title: "Ground Elevation"
      }
    ]
  });

  // add the widget to the view
  view.ui.add(elevationProfile, "top-right");
});