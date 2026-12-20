# Research plan

Written on 2026-12-20, before any model was trained. Changes after that date are listed at the end, with the reason.

## Question

How much does a geospatial foundation model buy you for burn scar mapping, and does the answer depend on how many
labelled scenes you have?

## Data and protocols

HLS Burn Scars: 804 scenes, 512 x 512 px, six bands, contiguous US, 2018-2021 (CC BY 4.0).

| Protocol | Train / val / test | Use |
|---|---|---|
| A, ground-disjoint | 524 / 160 / 120 | main experiment; split files published with Prithvi-EO-2.0-300M-BurnScars |
| B, official | 540 / 264 / none | one comparison with the published 0.73; never mixed with A |

Known before training: in B, 89 of 264 validation chips overlap a training chip on the ground (29 by more than half),
but only 0.7% of validation burned pixels are labelled burned in a training chip. A has no ground overlap.

## Models

1. **NBR threshold**: one number, chosen on the training scenes.
2. **U-Net**: ResNet-34 encoder, ImageNet weights, six input channels.
3. **Prithvi, random weights**: ViT-B/16 of Prithvi-EO-1.0-100M, with the decoder of model 4.
4. **Prithvi, pretrained**: the same network starting from the published weights.

Reference only: the released Prithvi-EO-2.0-300M-BurnScars checkpoint, not trained here.

## Training

- Budgets: 10%, 25%, 50%, 100% of the training scenes, nested, three seeds (a seed sets the subset and the training noise).
- Same number of optimiser steps, batch size, crop, augmentation and loss for every trained model.
- Learning rate per model from a three-value grid on validation, 100% budget, seed 0. The test set is not used for this.
- The checkpoint with the best validation IoU is the one tested. All budgets use the full validation set for this, so
  small-budget scores are optimistic about total labelling cost. This goes in the limitations.

## Metric

IoU of the burn class, pooled over all valid pixels of the split (label -1 ignored). Gate: the released 2.0 checkpoint
must score 87.5 +/- 0.5 on the protocol A test set with this code before any other number is trusted.

Intervals: paired bootstrap over test map tiles (10,000 resamples), seeds averaged inside each resample.

## Hypotheses

| | Statement | Supported if |
|---|---|---|
| H1 | Pretraining helps the same network at full data | pretrained minus random at 100% is at least 2 points and its 95% interval excludes 0 |
| H2 | Pretraining helps more when labels are scarce | that gain is larger at 10% than at 100%, and the 95% interval of the difference excludes 0 |
| H3 | Pretrained Prithvi beats the U-Net at full data | difference at 100% at least 2 points, interval excludes 0 |
| H4 | Pretrained Prithvi beats the U-Net at 10% | difference at 10% at least 2 points, interval excludes 0 |
| H5 | Learned models beat the burn index | every trained model at 10% beats the NBR threshold, interval excludes 0 |

A hypothesis that fails its rule is reported as not supported.

## Outputs

One notebook holds all the code and writes the app, figures, result tables and paper macros.

## Changes after the start

1. **2026-12-20, before any training: the metric gate.** The released Prithvi-EO-2.0-300M-BurnScars checkpoint does not
   reach the 87.52 on its model card. This project's code gives 84.9 on the published test split. TerraTorch 1.2.17,
   the library the checkpoint was made with, gives 84.8 on the same files (validation: 82.3 in both, card: 84.28). The
   original gate therefore fails, for a reason outside this code. New gate: agree with TerraTorch within 0.5 points. It
   passes. The card's number is quoted only as published, and 84.9 is the reference in every comparison.
2. **Same check: position embeddings.** Recomputing the sine-cosine grid at 512 px, as the model file on Hugging Face does,
   gives 69.1. Stretching the 14 x 14 grid, as TerraTorch does, gives 84.9. The trained models here use 224 px windows, so
   no resizing is needed.
3. **Same day, before the full run: overlap count corrected.** On the 30 m pixel grid, 83 of 264 official validation chips
   share ground with a training chip, not 89. The first count used longitude/latitude boxes, which are slightly larger
   than the tilted chips. The other two figures (29 by more than half, 0.7% of burned pixels) do not change.
4. **2026-12-20, after the full run: exploratory checks added.** All five hypotheses were already decided (H1 to H4 not
   supported, H5 supported) and their runs are kept unchanged. Two questions came from the results. Was Prithvi held back
   by the recipe, since its best learning rate was the highest one tried? Does the U-Net win through its design or through
   ImageNet pretraining? Twelve more runs: six recipe changes with one seed each, and the U-Net without pretraining at
   10% and 100% with three seeds. They are reported as exploratory, whatever they show, and change no verdict.
