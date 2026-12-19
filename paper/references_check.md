# References check

Checked on 2026-12-20 through the arXiv API, Crossref, DataCite or the official page. "Text read" means the cited claim was
found in the paper itself.

| key | title | authors | year | source | verified | cited for |
|---|---|---|---|---|---|---|
| jakubik2023prithvi | Foundation Models for Generalist Geospatial Artificial Intelligence | Jakubik, Roy, Phillips, Fraccaro, ... | 2023 | arXiv:2310.18660 | yes (arXiv API; text read: Table 3, Fig. 10) | Prithvi 1.0; IoU 73.62 pretrained, 72.26 not pretrained, 71.01 U-Net (DeepLabV3); data-efficiency curve for the pretrained model only |
| szwarcman2024prithvi2 | Prithvi-EO-2.0 | Szwarcman, Roy, Fraccaro, Gislason, ... | 2024 | arXiv:2412.02732 | yes (arXiv API) | Prithvi 2.0 |
| marsocci2024pangaea | PANGAEA | Marsocci, Jia, Le Bellier, Kerekes, ... | 2024 | arXiv:2412.04204 | yes (arXiv API; text read: Tables 5, 7, A1, Sec. 4) | label budgets on HLS Burn Scars; mIoU U-Net 84.51 / 79.46, Prithvi 83.62 / 77.73 at 100% / 10%; frozen encoders |
| hlsburnscars2023 | hls_burn_scars | IBM NASA Geospatial | 2023 | doi:10.57967/hf/0956 | yes (DataCite, dataset card) | dataset |
| prithviburnscar2023 | Prithvi-100M-burn-scar | IBM NASA Geospatial | 2023 | doi:10.57967/hf/0953 | yes (DataCite, model card) | published IoU 0.73 |
| prithvi2burnscars | Prithvi-EO-2.0-300M-BurnScars | IBM NASA Geospatial | - | Hugging Face page | yes (model card, weights, split files) | reference checkpoint, card value 87.52, splits |
| gomes2025terratorch | TerraTorch | Gomes, Blumenstiel, Almeida, ... | 2025 | arXiv:2503.20563 | yes (arXiv API) | library used for the cross-check |
| saif2026labelerrors | Benchmarking Geospatial Foundation Models under Calibrated Label Errors | Saif, Rahman, Majumder, Rahman, Alam | 2026 | arXiv:2611.30215 | yes (arXiv API; abstract read) | multispectral foundation models and ImageNet ResNet-50 equivalent on about half of the datasets |
| knezevic2026embeddings | Annual Earth-observation embeddings encode wildfire disturbance ... | Knezevic, Atzberger, Feng, Pellegrini, Keshav, Coomes | 2026 | arXiv:2609.25731 | yes (arXiv API; abstract read) | embeddings match paired pre- and post-fire imagery and beat post-fire imagery alone |
| claverie2018hls | The Harmonized Landsat and Sentinel-2 surface reflectance data set | Claverie et al. (8) | 2018 | doi:10.1016/j.rse.2018.09.002 | yes (Crossref) | HLS imagery |
| eidenshink2007mtbs | A Project for Monitoring Trends in Burn Severity | Eidenshink et al. (6) | 2007 | doi:10.4996/fireecology.0301003 | yes (Crossref) | burn perimeters |
| garcia1991burns | Mapping burns and natural reforestation using Thematic Mapper data | Garcia, Caselles | 1991 | doi:10.1080/10106049109354290 | yes (Crossref) | early near-infrared / shortwave-infrared ratio for burns |
| miller2007rdnbr | Quantifying burn severity ... relative version of the delta Normalized Burn Ratio | Miller, Thode | 2007 | doi:10.1016/j.rse.2006.12.006 | yes (Crossref) | NBR and dNBR |
| chuvieco2019burned | Historical background and current developments for mapping burned area ... | Chuvieco et al. (13) | 2019 | doi:10.1016/j.rse.2019.02.013 | yes (Crossref) | burned area mapping review |
| roberts2017blockcv | Cross-validation strategies for data with temporal, spatial, ... structure | Roberts et al. (14) | 2017 | doi:10.1111/ecog.02881 | yes (Crossref) | spatial blocking |
| ploton2020spatial | Spatial validation reveals poor predictive performance ... | Ploton et al. (13) | 2020 | doi:10.1038/s41467-020-18321-y | yes (Crossref) | spatial validation |
| kapoor2023leakage | Leakage and the reproducibility crisis in machine-learning-based science | Kapoor, Narayanan | 2023 | doi:10.1016/j.patter.2023.100804 | yes (Crossref) | leakage |
| ronneberger2015unet | U-Net | Ronneberger, Fischer, Brox | 2015 | arXiv:1505.04597 | yes (arXiv API) | baseline, decoder |
| he2015resnet | Deep Residual Learning for Image Recognition | He, Zhang, Ren, Sun | 2015 | arXiv:1512.03385 | yes (arXiv API) | U-Net encoder |
| deng2009imagenet | ImageNet | Deng et al. (6) | 2009 | doi:10.1109/CVPR.2009.5206848 | yes (Crossref) | U-Net pretraining |
| dosovitskiy2020vit | An Image is Worth 16x16 Words | Dosovitskiy et al. (12) | 2020 | arXiv:2010.11929 | yes (arXiv API) | encoder |
| he2021mae | Masked Autoencoders Are Scalable Vision Learners | He et al. (6) | 2021 | arXiv:2111.06377 | yes (arXiv API) | Prithvi pretraining |
| milletari2016vnet | V-Net | Milletari, Navab, Ahmadi | 2016 | arXiv:1606.04797 | yes (arXiv API) | Dice loss |
| loshchilov2017adamw | Decoupled Weight Decay Regularization | Loshchilov, Hutter | 2017 | arXiv:1711.05101 | yes (arXiv API) | optimiser |
| paszke2019pytorch | PyTorch | Paszke et al. (21) | 2019 | arXiv:1912.01703 | yes (arXiv API) | software |
| iakubovskii2019smp | Segmentation Models PyTorch | Iakubovskii | 2019 | GitHub page | yes (README citation) | software |
