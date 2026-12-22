<p align="center">
  <img src="assets/banner.svg" width="100%" alt="Animated banner: a scan line crosses dark terrain and the outline of a real burn scar lights up behind it"/>
</p>

<p align="center">
  <a href="https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper"><img src="assets/badges/kaggle.svg" alt="Kaggle notebook, T4 x2"/></a>
  <a href="Wildfire-Scar-Mapper-Paper.pdf"><img src="assets/badges/paper_pdf.svg" alt="Paper PDF (two-column)"/></a>
  <a href="https://www.python.org/"><img src="assets/badges/python.svg" alt="Python"/></a>
  <a href="https://pytorch.org/"><img src="assets/badges/pytorch.svg" alt="PyTorch"/></a>
  <a href="LICENSE"><img src="assets/badges/license.svg" alt="MIT licence"/></a>
  <a href="https://orcid.org/0009-0003-5269-6900"><img src="assets/badges/orcid.svg" alt="ORCID 0009-0003-5269-6900"/></a>
</p>

**NASA and IBM trained Prithvi on years of satellite images. I tested how much that helps when you map wildfire scars. A plain U-Net that had
only seen everyday photos beat Prithvi 1.0 at every label budget.**

<p align="center">
  <a href="https://huggingface.co/spaces/azizulabedinazmi/wildfire-scar-mapper"><b>Try the app</b></a> ·
  <a href="https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper"><b>Run the notebook</b></a> ·
  <a href="Wildfire-Scar-Mapper-Paper.pdf"><b>Read the paper</b></a> ·
  <a href="https://huggingface.co/azizulabedinazmi/wildfire-scar-mapper"><b>Get the model</b></a>
</p>

<p align="center">
  <img src="figures/demo_scan.gif" width="440" alt="Animation: a satellite photo turns into an infrared view, then the burn scar is outlined and its area counted in hectares"/>
</p>

<p align="center"><sub>Three test scenes the model never trained on, picked because they map well. Typical and failed scenes are <a href="#where-it-fails">below</a>.</sub></p>

## What I found

<p align="center">
  <img src="assets/results.svg" width="100%" alt="Animated line chart: burn IoU against labelled scenes for the U-Net, pretrained Prithvi and Prithvi without pretraining"/>
</p>

| Labelled scenes | 52 | 131 | 262 | 524 |
|---|---|---|---|---|
| **U-Net** (ResNet-34, ImageNet) | **79.9** | **80.2** | **80.7** | **81.7** |
| Prithvi 1.0, pretrained | 73.6 | 76.0 | 75.7 | 78.1 |
| Prithvi 1.0, random weights | 70.4 | 72.3 | 74.4 | 76.4 |

Burn IoU (%) on 120 test scenes that share no ground with training, mean of three seeds. The burn index formula (NBR) scores 47.6. The
charts' axis starts at 66.

- **Satellite pretraining helps a little.** The same network gains 1.7 points with all labels (95% interval 0.3 to 3.5) and 3.2 with 52
  scenes. I had set 2 points at full data as worth having, so that hypothesis is not supported.
- **The U-Net wins anyway**, by 3.5 points with all labels and 6.3 with 52 scenes. It has a quarter of the parameters and trains in
  half the time.
- **It is the photos, not the design.** Trained from scratch, the same U-Net drops to 76.8 with all labels and 72.2 with 52 scenes, about
  level with Prithvi. Everyday photos were worth 5 to 8 points; satellite images were worth 2 to 3 at the same two budgets.
- **Prithvi was not held back by its settings.** A higher learning rate, a slower encoder and three times the training did not bring it to
  the U-Net's level (one seed each).
- **A bigger foundation model may do better.** The Prithvi 2.0 burn scar model that NASA and IBM released scores 84.9 here, 3.2 points above
  my U-Net, but the 95% interval (−0.2 to 7.4) just includes zero. It has a larger encoder and a different training recipe, so this is not a like-for-like test.
- **That released model scores 84.9, not the 87.5 on its model card.** IBM's own library gives 84.8 on the same files.

Five hypotheses and their pass rules were committed before training. Four failed. They are in the paper as they came out, and
[RESEARCH_PLAN.md](RESEARCH_PLAN.md) lists every change made after the start.

<p align="center">
  <img src="figures/fig_pretrain.png" width="460" alt="What pretraining adds: 7.7 and 4.8 points for the U-Net from photos, 3.2 and 1.7 points for Prithvi from satellite images"/>
</p>

## Watch three networks learn the same fire

<p align="center">
  <img src="figures/demo_learning.gif" width="90%" alt="Animation: burn maps of one validation scene during training for Prithvi from scratch, pretrained Prithvi and the U-Net"/>
</p>

This fire is an easy one: all three networks find it within 160 steps and end between 93 and 95 IoU. The gaps in the table come from harder
scenes.

## The app

<p align="center">
  <a href="https://huggingface.co/spaces/azizulabedinazmi/wildfire-scar-mapper"><img src="assets/app.png" width="85%" alt="The app: a slider between a satellite scene and the mapped burn scar, with the burned area in hectares"/></a>
</p>

Pick a scene or upload a six-band GeoTIFF. You get a before/after slider, the burned area in hectares, and a GeoTIFF and GeoJSON of the
scar that open in QGIS. **[The app](https://huggingface.co/spaces/azizulabedinazmi/wildfire-scar-mapper) runs inside your browser**, so your file never leaves your device. The first visit downloads the
model (49 MB); after that a scene takes a few seconds.

The notebook also writes a Python version. Download the `app/` folder from its
[output](https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper/output), then run `pip install -r requirements.txt` and `python app.py`
inside it. Both versions gave the same map, pixel for pixel, on the four example scenes.

## Where it fails

<p align="center">
  <img src="figures/fig_errors.png" width="80%" alt="Five test scenes from good to worst, with correct burn in orange, false alarms in pink and missed burn in blue"/>
</p>

Orange is correct, pink is a false alarm, blue is missed. Small scars are hard for every method: below 500 hectares the U-Net's IoU drops
to 47.6. All 804 scenes come from the contiguous US, 2018 to 2021, and every scene contains a fire. The models are untested anywhere
else. **This is a research project. Do not use it for emergency decisions.**

## Run it yourself

The whole study is **one notebook**, [`wildfire-scar-mapper.ipynb`](wildfire-scar-mapper.ipynb): data, checks, training, statistics, figures,
a Python app and every number in the paper. Only the browser app lives outside it.

1. Open it [on Kaggle](https://www.kaggle.com/code/azizulabedinazmi/wildfire-scar-mapper) and press **Copy & Edit**.
2. Choose **GPU T4 x2** and turn the internet on.
3. Run all cells. If the notebook's own earlier output is attached as an input, finished runs are reused. Detach it to train everything
   again, which takes about four and a half hours.

| Folder | What is in it |
|---|---|
| [`paper/`](paper) | LaTeX source of the paper and the [reference check](paper/references_check.md) |
| [`figures/`](figures), [`results/`](results) | figures, tables and scores of every run, written by the notebook |
| [`huggingface/`](huggingface) | the model page and the code of the browser app |

## Cite

```bibtex
@misc{azmi2026wildfirescar,
  author       = {Azmi, Azizul Abedin},
  title        = {How Much Does a Satellite Foundation Model Buy You? Label Budgets for Burn Scar Mapping},
  year         = {2026},
  howpublished = {\url{https://github.com/azizulabedinazmi/Wildfire-Scar-Mapper}},
  note         = {Preprint. Author ORCID: 0009-0003-5269-6900},
  orcid        = {0009-0003-5269-6900}
}
```

Please also cite the [HLS Burn Scars dataset](https://huggingface.co/datasets/ibm-nasa-geospatial/hls_burn_scars) (doi:10.57967/hf/0956) and
[Prithvi](https://arxiv.org/abs/2310.18660).

## Licence and thanks

Code and trained weights: MIT. HLS Burn Scars: CC BY 4.0, by IBM and NASA. The Prithvi weights keep their own licence. Thanks to the IBM
and NASA teams for releasing the data and models, and to Kaggle for the free GPUs.

How AI tools were used is stated in the paper.
