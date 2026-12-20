---
title: Wildfire Scar Mapper
emoji: 🔥
colorFrom: red
colorTo: yellow
sdk: static
app_file: index.html
license: mit
short_description: Outline a burn scar from space and measure it
models: [azizulabedinazmi/wildfire-scar-mapper]
datasets: [ibm-nasa-geospatial/hls_burn_scars]
custom_headers:
  cross-origin-embedder-policy: require-corp
  cross-origin-opener-policy: same-origin
  cross-origin-resource-policy: cross-origin
thumbnail: https://huggingface.co/spaces/azizulabedinazmi/wildfire-scar-mapper/resolve/main/social_card.png
---

# Wildfire Scar Mapper

![A satellite photo turns into an infrared view, then the burn scar is outlined](demo_scan.gif)

Pick a scene or upload a six-band GeoTIFF (blue, green, red, narrow near infrared, SWIR 1, SWIR 2). The app outlines the burned ground,
measures it in hectares and gives you a GeoTIFF and a GeoJSON.

Everything runs in your browser with [ONNX Runtime Web](https://onnxruntime.ai), so your file never leaves your device. The first visit
downloads the model (49 MB). On the test scenes the map is the same, pixel for pixel, as the one from the notebook's own app.

The example scenes are test scenes the model never trained on. They were picked because they map well, so expect worse results on small or
old scars. The model saw only fires in the contiguous US, 2018 to 2021. Do not use it for emergency decisions.

[Model](https://huggingface.co/azizulabedinazmi/wildfire-scar-mapper) · [Paper and code](https://github.com/azizulabedinazmi/Wildfire-Scar-Mapper) ·
[Kaggle notebook](https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper)
