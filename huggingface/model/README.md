---
license: mit
library_name: pytorch
pipeline_tag: image-segmentation
tags: [remote-sensing, wildfire, burn-scars, semantic-segmentation, unet, sentinel-2, hls]
datasets: [ibm-nasa-geospatial/hls_burn_scars]
metrics: [mean_iou]
---

# Wildfire Scar Mapper

![A satellite photo turns into an infrared view, then the burn scar is outlined](demo_scan.gif)

A U-Net (ResNet-34, ImageNet start) that outlines burned ground in six-band Harmonized Landsat and Sentinel-2 scenes. It comes from a study of
how much a satellite foundation model helps on this task. The U-Net beat the fine-tuned Prithvi 1.0 at every label budget, so it is the
model the [app](https://huggingface.co/spaces/azizulabedinazmi/wildfire-scar-mapper) uses.

[Paper and repository](https://github.com/azizulabedinazmi/Wildfire-Scar-Mapper) · [Kaggle notebook](https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper)

## Scores

Burn IoU (%) on 120 test scenes that share no ground with training, mean of three seeds and 95% interval over map tiles.

| Model, 524 labelled scenes | Burn IoU |
|---|---|
| **U-Net (this recipe)** | **81.7** [73.5, 86.9] |
| Prithvi 1.0, pretrained | 78.1 [69.9, 83.8] |
| Prithvi 1.0, random weights | 76.4 [67.6, 82.4] |
| Burn index (NBR) | 47.6 [38.6, 58.5] |
| For reference: the released [Prithvi 2.0 burn scar model](https://huggingface.co/ibm-nasa-geospatial/Prithvi-EO-2.0-300M-BurnScars) | 84.9 [78.0, 89.3] |

`model.pt` is the seed with the best validation score. If you need the highest score, use the Prithvi 2.0 model. This one is 49 MB and
maps a scene on a CPU in about a second.

![Burn IoU against the number of labelled scenes](fig_budget.png)

## Use

```python
import torch, segmentation_models_pytorch as smp
from huggingface_hub import hf_hub_download

model = smp.Unet("resnet34", encoder_weights=None, in_channels=6, classes=2)
state = torch.load(hf_hub_download("azizulabedinazmi/wildfire-scar-mapper", "model.pt"), weights_only=True)
model.load_state_dict({k: v.float() if v.is_floating_point() else v for k, v in state.items()})
model.eval()

mean = torch.tensor([0.033350, 0.057012, 0.058897, 0.232325, 0.197285, 0.119449]).view(1, 6, 1, 1)
std = torch.tensor([0.022691, 0.026808, 0.040041, 0.077917, 0.087087, 0.072420]).view(1, 6, 1, 1)
x = torch.rand(1, 6, 224, 224)          # reflectance 0 to 1: blue, green, red, narrow NIR, SWIR 1, SWIR 2
with torch.inference_mode():
    burned = model((x - mean) / std).softmax(1)[:, 1]
```

The scores above average overlapping 224 pixel windows (stride 144). The app code does the same.

## Limits

![Test scenes from good to worst](fig_errors.png)

- Trained and tested only on fires in the contiguous US, 2018 to 2021. Every scene contains a fire, so the false alarm rate on scenes
  without one is unknown.
- Small scars are hard: 47.6 IoU below 500 hectares.
- The labels are fire perimeters, so unburned islands can be labelled burned.
- A research model. Do not use it for emergency decisions.

## Credits

By Azizul Abedin Azmi ([ORCID 0009-0003-5269-6900](https://orcid.org/0009-0003-5269-6900)). Data:
[HLS Burn Scars](https://huggingface.co/datasets/ibm-nasa-geospatial/hls_burn_scars), IBM and NASA, CC BY 4.0.

```bibtex
@misc{azmi2026wildfirescar,
  author       = {Azmi, Azizul Abedin},
  title        = {How Much Does a Satellite Foundation Model Buy You? Label Budgets for Burn Scar Mapping},
  year         = {2026},
  howpublished = {\url{https://github.com/azizulabedinazmi/Wildfire-Scar-Mapper}},
  note         = {Preprint. Author ORCID: 0009-0003-5269-6900}
}
```
