# 𓂀 Egyptian Hieroglyph Recognition
### Automatic segmentation and classification of Egyptian hieroglyphs from stone stelae — no manual annotation required.

> **Replication + Improvement** of the research paper:
> *"Recognition of Egyptian hieroglyphic texts through focused generic segmentation and cross-validation voting"*
> — Fuentes-Ferrer et al., Applied Soft Computing Journal, 2025

---

## 🏆 Results

| Metric | Score |
|---|---|
| **Test Accuracy** | **95.82%** |
| Balanced Accuracy | 89.89% |
| Macro Precision | 91.16% |
| Macro Recall | 89.89% |
| Macro F1 Score | 89.76% |

### Comparison with State of the Art

| Model | Accuracy | Classes | Manual Labels? |
|---|---|---|---|
| HOG + SDM (Franken 2013) | 85.5% | 161 | ✅ Yes |
| R-CNN + Siamese (Sobhy 2023) | 88.5% | 172 | ✅ Yes |
| Detectron2 + Glyphnet (Barucci 2021) | 93.4% | 40 | ✅ Yes |
| IGSM + CVV-SV — Paper (2025) | 94.0% | 164 | ❌ No |
| **IGSM + CVV-SV — Ours** | **95.82%** | **164** | **❌ No** |

> Our implementation **surpasses the original paper** by ~2% while running entirely on free-tier Google Colab hardware.

---

## 📌 Problem Statement

Ancient Egyptian hieroglyphs appear on thousands of stone stelae in museums around the world. Reading them requires years of expert Egyptology training. This project automates the entire process:

- **Input:** A photo of a stone stela
- **Output:** A list of Gardiner codes (e.g. G17, D21, N35) identifying each hieroglyph

The core challenges are:
- Uneven lighting and shadows on physical stone surfaces
- 164 visually similar hieroglyph classes
- Highly imbalanced dataset — some classes have few images, others have many
- No human annotation — the system must find hieroglyphs on its own

---

## 🏗️ Pipeline Architecture

```
Stela Image
│
├──► MBRS (Canny Edge Detection)  ──┐
│                                    ├──► Cropped Hieroglyph Images
└──► IGSM (SAM Point Prompting)  ──┘
                │
                ▼
        CVV Classification
        (3× ConvNeXt-tiny)
                │
        Soft / Hard Voting
                │
        Gardiner Codes
        e.g. ["G17", "D21", "N35"]
```

### Two Segmentation Methods

**MBRS — Method Based on Region Segmentation**
- Applies Gaussian blur → Canny edge detection → contour finding
- Extracts bounding boxes around each detected region
- Fast and effective on clean, well-lit stelae

**IGSM — Integrated Generic Segmentation Model**
- Applies Adaptive Thresholding → finds connected regions → samples random point prompts
- Feeds points into SAM (Segment Anything Model — ViT-B)
- Applies Non-Maximum Suppression (IoU = 0.5) to remove duplicates
- More robust on damaged or unevenly lit stone surfaces

### CVV — Cross-Validation Voting

- Training data is split into 3 folds using KFold
- 3 independent ConvNeXt-tiny models are trained, each on a different fold combination
- At inference, all 3 models vote:
  - **Soft Voting:** average probabilities → pick highest (used for final results)
  - **Hard Voting:** each model votes for its top class → majority wins

---

## ⚙️ Key Hyperparameters

| Parameter | Value |
|---|---|
| Model | ConvNeXt-tiny (pretrained ImageNet) |
| Classes | 164 |
| Batch Size | 32 |
| Max Epochs | 15 |
| Early Stopping Patience | 5 |
| Optimizer | AdamW (lr = 1e-4) |
| Scheduler | CosineAnnealingLR |
| Mixed Precision | ✅ AMP enabled |
| CVV Slots | 3 |
| Image Size | 224 × 224 |
| Platform | Google Colab (Free T4 GPU) |

---

## 🔧 Our Improvements Over the Paper

The original paper had four issues we identified and fixed:

### 1. Thin Hieroglyph Detection (MBRS)
**Problem:** Strict width/height checks were filtering out thin hieroglyphs like Z1 (single stroke) and N35 (water ripple).
**Fix:** Replaced strict dimension checks with an area-based filter — a symbol just needs sufficient total area, regardless of its aspect ratio.

### 2. Uneven Lighting on Physical Stelae (IGSM)
**Problem:** Global Otsu binarization merged entire images into one region under uneven lighting, starving SAM of useful point prompts.
**Fix:** Replaced global Otsu with Adaptive Thresholding, which calculates a local threshold for each small region of the image independently, making prompt generation robust to real-world lighting conditions.

### 3. Non-Stratified Train-Test Split
**Problem:** Without stratification, some rare classes could have zero samples in the test set, artificially inflating accuracy.
**Fix:** Added `stratify=labels` to the split, ensuring every class is proportionally represented in both training and test sets.

### 4. Deprecated AMP API
**Problem:** GradScaler was using an older deprecated PyTorch API syntax.
**Fix:** Updated to the current `torch.cuda.amp.GradScaler()` and `torch.autocast()` API.

---

## 📦 Dependencies

- PyTorch ≥ 2.0
- torchvision ≥ 0.15
- OpenCV
- Pillow
- scikit-learn
- matplotlib
- seaborn
- segment-anything (Meta AI)
- numpy

---

## 📄 Reference Paper

```
Fuentes-Ferrer, R., Duque-Domingo, J., & Herrera, P. J. (2025).
Recognition of Egyptian hieroglyphic texts through focused generic
segmentation and cross-validation voting.
Applied Soft Computing Journal, 171, 112793.
https://doi.org/10.1016/j.asoc.2025.112793
```

---

## 🙏 Acknowledgements

- Dataset and paper by Fuentes-Ferrer, Duque-Domingo, and Herrera — UNED & University of Valladolid, Spain
- SAM (Segment Anything Model) by Meta AI Research
- ConvNeXt architecture by Meta AI Research

---

*Built as part of an AI course project. Replication and improvement of a 2025 state-of-the-art research paper on constrained free-tier hardware.*
