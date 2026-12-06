# Mapping Vegetation Persistence and Seasonal Greenness in Phoenix, Arizona

This project uses **Sentinel-2 MSI imagery from 2016–2025** to examine seasonal vegetation dynamics across Phoenix, Arizona. The analysis focuses on distinguishing areas that remain persistently green from those exhibiting seasonal or transient greenness in an arid urban environment.

The project was developed as part of a graduate-level remote sensing and imagery analysis course at **Arizona State University**.

## Research Question

**Where in Phoenix is vegetation persistently green versus seasonally or transiently green from 2016–2025, and how do NDVI and NDMI patterns distinguish maintained vegetation from rain-driven greening?**

## Study Area

The study covers the **City of Phoenix, Arizona**, located within the Sonoran Desert. Phoenix provides a useful setting for studying vegetation persistence because managed urban vegetation exists alongside naturally sparse and rainfall-responsive desert vegetation.

## Data

The primary dataset is **Sentinel-2 MSI Level-2A Surface Reflectance imagery** accessed through Google Earth Engine.

- Study period: **2016–2025**
- NDVI spatial resolution: **10 m**
- NDMI spatial resolution: **20 m**
- Temporal resolution: approximately **5 days**
- Area of interest: **City of Phoenix municipal boundary**

## Methods

### 1. Sentinel-2 Preprocessing

Sentinel-2 imagery was filtered to the Phoenix study area and study period. Images with high cloud cover were filtered, and cloud and cirrus pixels were masked before analysis.

### 2. NDVI and NDMI

**Normalized Difference Vegetation Index (NDVI)** was calculated using the red and near-infrared bands to characterize vegetation greenness.

**Normalized Difference Moisture Index (NDMI)** was calculated using the near-infrared and shortwave-infrared bands to characterize vegetation moisture conditions.

### 3. Seasonal Analysis

Four representative months were selected to capture contrasting seasonal conditions:

- **March:** spring conditions
- **June:** hot and dry pre-monsoon conditions
- **August:** monsoon-season conditions
- **October:** post-monsoon/fall conditions

Median NDVI and NDMI composites were generated for each month using imagery from 2016–2025. A monthly climatology was also calculated to summarize typical NDVI and NDMI patterns throughout the year.

### 4. Vegetation Persistence

An operational threshold of **NDVI > 0.20** was used to identify vegetation.

Persistence was classified across the four representative seasonal composites:

- **0 of 4 months:** Persistently low greenness
- **1–2 of 4 months:** Seasonal/transient greenness
- **3–4 of 4 months:** Persistent greenness

### 5. NDVI Change Detection

October NDVI was compared between **2016 and 2025** to examine changes in vegetation greenness while controlling for seasonal differences.

- **ΔNDVI < −0.10:** Decrease
- **−0.10 ≤ ΔNDVI ≤ +0.10:** Relatively stable
- **ΔNDVI > +0.10:** Increase

## Key Findings

- NDVI and NDMI showed clear **seasonal variation**, declining into summer and increasing again from late summer through fall and winter.
- Persistent greenness was concentrated more strongly within developed portions of Phoenix, while seasonal greenness was more common toward desert and peripheral areas.
- Most areas showed relatively stable October NDVI between