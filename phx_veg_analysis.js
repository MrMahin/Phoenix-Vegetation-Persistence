// Phoenix Vegetation Persistence and Seasonal Greenness Analysis
// Study period: 2016-2025
//
// AOI:
// City of Phoenix municipal boundary.

var phoenix = ee.FeatureCollection(
  'projects/gis-494-598-512109/assets/Phoenix_cityLimit'
);

function maskS2clouds(image) {
  var qa = image.select('QA60');
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;

  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
      .and(qa.bitwiseAnd(cirrusBitMask).eq(0));

  return image.updateMask(mask).divide(10000);
}

function getOctoberNDVI(year) {

  var start = ee.Date.fromYMD(year, 10, 1);
  var end = ee.Date.fromYMD(year, 11, 1);

  var image = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
      .filterBounds(phoenix)
      .filterDate(start, end)
      .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
      .map(maskS2clouds)
      .median()
      .clip(phoenix);

  var ndvi = image.normalizedDifference(['B8', 'B4'])
      .rename('NDVI');

  return ndvi;
}

var ndvi2016 = getOctoberNDVI(2016);
var ndvi2019 = getOctoberNDVI(2019);
var ndvi2022 = getOctoberNDVI(2022);
var ndvi2025 = getOctoberNDVI(2025);

var ndviVis = {
  min: 0,
  max: 0.6,
  palette: ['white', 'yellow', 'lightgreen', 'green', 'darkgreen']
};

Map.centerObject(phoenix, 10);

Map.addLayer(ndvi2016, ndviVis, 'October NDVI 2016', false);
Map.addLayer(ndvi2019, ndviVis, 'October NDVI 2019', false);
Map.addLayer(ndvi2022, ndviVis, 'October NDVI 2022', false);
Map.addLayer(ndvi2025, ndviVis, 'October NDVI 2025', false);

/*Export.image.toDrive({
  image: ndvi2016,
  description: 'Phoenix_NDVI_October_2016',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: ndvi2019,
  description: 'Phoenix_NDVI_October_2019',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: ndvi2022,
  description: 'Phoenix_NDVI_October_2022',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: ndvi2025,
  description: 'Phoenix_NDVI_October_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});
*/

function addIndices(image) {
  var ndvi = image.normalizedDifference(['B8', 'B4'])
      .rename('NDVI');

  var ndmi = image.normalizedDifference(['B8', 'B11'])
      .rename('NDMI');

  return image.addBands(ndvi).addBands(ndmi);
}

function getMonthComposite(month) {

  var images = [];

  for (var year = 2016; year <= 2025; year++) {

    var start = ee.Date.fromYMD(year, month, 1);
    var end = start.advance(1, 'month');

    var monthly = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
        .filterBounds(phoenix)
        .filterDate(start, end)
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
        .map(maskS2clouds)
        .median();

    images.push(monthly);
  }

  var composite = ee.ImageCollection.fromImages(images)
      .median()
      .clip(phoenix);

  var ndvi = composite.normalizedDifference(['B8', 'B4'])
      .rename('NDVI');

  var ndmi = composite.normalizedDifference(['B8', 'B11'])
      .rename('NDMI');

  return composite
      .addBands(ndvi)
      .addBands(ndmi);
}

var march = getMonthComposite(3);
var june = getMonthComposite(6);
var august = getMonthComposite(8);
var october = getMonthComposite(10);

var ndmiVis = {
  min: -0.4,
  max: 0.4,
  palette: [
    '8c510a',
    'd8b365',
    'f6e8c3',
    'c7eae5',
    '5ab4ac',
    '01665e'
  ]
};

Map.addLayer(
  march.select('NDVI'),
  ndviVis,
  'March NDVI 2016-2025',
  false
);

Map.addLayer(
  june.select('NDVI'),
  ndviVis,
  'June NDVI 2016-2025',
  false
);

Map.addLayer(
  august.select('NDVI'),
  ndviVis,
  'August NDVI 2016-2025',
  false
);

Map.addLayer(
  october.select('NDVI'),
  ndviVis,
  'October NDVI 2016-2025',
  true
);

Map.addLayer(
  march.select('NDMI'),
  ndmiVis,
  'March NDMI 2016-2025',
  false
);

Map.addLayer(
  june.select('NDMI'),
  ndmiVis,
  'June NDMI 2016-2025',
  false
);

Map.addLayer(
  august.select('NDMI'),
  ndmiVis,
  'August NDMI 2016-2025',
  false
);

Map.addLayer(
  october.select('NDMI'),
  ndmiVis,
  'October NDMI 2016-2025',
  false
);

var ndviThreshold = 0.20;

var marchGreen = march.select('NDVI').gt(ndviThreshold);
var juneGreen = june.select('NDVI').gt(ndviThreshold);
var augustGreen = august.select('NDVI').gt(ndviThreshold);
var octoberGreen = october.select('NDVI').gt(ndviThreshold);

var greenFrequency = marchGreen
    .add(juneGreen)
    .add(augustGreen)
    .add(octoberGreen)
    .rename('Green_Frequency');

var persistence = greenFrequency
    .expression(
      '(g == 0) ? 0 : (g <= 2) ? 1 : 2',
      {
        'g': greenFrequency
      }
    )
    .rename('Vegetation_Persistence')
    .clip(phoenix);

var persistenceVis = {
  min: 0,
  max: 2,
  palette: [
    'd9d9d9',
    'fdae61',
    '1a9850'
  ]
};

Map.addLayer(
  persistence,
  persistenceVis,
  'Vegetation Persistence 2016-2025',
  false
);

Export.image.toDrive({
  image: persistence,
  description: 'Phoenix_Vegetation_Persistence_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

var ndviChange = ndvi2025
    .subtract(ndvi2016)
    .rename('NDVI_Change');

var changeThreshold = 0.10;

var changeClass = ee.Image(0)
    .where(ndviChange.lt(-changeThreshold), -1)
    .where(ndviChange.gt(changeThreshold), 1)
    .clip(phoenix)
    .rename('NDVI_Change_Class');

var changeVis = {
  min: -1,
  max: 1,
  palette: [
    'd73027',
    'f7f7f7',
    '1a9850'
  ]
};

Map.addLayer(
  changeClass,
  changeVis,
  'October NDVI Change 2016-2025',
  true
);

var ndviChange = ndvi2025
    .subtract(ndvi2016)
    .rename('NDVI_Change');

var changeThreshold = 0.10;

var changeClass = ee.Image(0)
    .where(ndviChange.lt(-changeThreshold), -1)
    .where(ndviChange.gt(changeThreshold), 1)
    .clip(phoenix)
    .rename('NDVI_Change_Class');

var changeVis = {
  min: -1,
  max: 1,
  palette: [
    'd73027',
    'f7f7f7',
    '1a9850'
  ]
};

Map.addLayer(
  changeClass,
  changeVis,
  'October NDVI Change 2016-2025',
  true
);

Export.image.toDrive({
  image: changeClass,
  description: 'Phoenix_NDVI_Change_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: march.select('NDVI'),
  description: 'Phoenix_NDVI_March_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: june.select('NDVI'),
  description: 'Phoenix_NDVI_June_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: august.select('NDVI'),
  description: 'Phoenix_NDVI_August_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: october.select('NDVI'),
  description: 'Phoenix_NDVI_October_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 10,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: march.select('NDMI'),
  description: 'Phoenix_NDMI_March_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 20,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: june.select('NDMI'),
  description: 'Phoenix_NDMI_June_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 20,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: august.select('NDMI'),
  description: 'Phoenix_NDMI_August_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 20,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

Export.image.toDrive({
  image: october.select('NDMI'),
  description: 'Phoenix_NDMI_October_2016_2025',
  folder: 'Remote_Sensing_Project',
  scale: 20,
  region: phoenix.geometry(),
  maxPixels: 1e13
});

var monthlyRecords = [];

for (var year = 2016; year <= 2025; year++) {

  for (var month = 1; month <= 12; month++) {

    var start = ee.Date.fromYMD(year, month, 1);
    var end = start.advance(1, 'month');

    var monthlyImage = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
        .filterBounds(phoenix)
        .filterDate(start, end)
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
        .map(maskS2clouds)
        .median();

    var ndvi = monthlyImage
        .normalizedDifference(['B8', 'B4'])
        .rename('NDVI');

    var ndmi = monthlyImage
        .normalizedDifference(['B8', 'B11'])
        .rename('NDMI');

    var indices = ndvi.addBands(ndmi);

    var stats = indices.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: phoenix.geometry(),
      scale: 100,
      maxPixels: 1e9,
      bestEffort: true,
      tileScale: 4
    });

    monthlyRecords.push(
      ee.Feature(null, {
        year: year,
        month: month,
        NDVI: stats.get('NDVI'),
        NDMI: stats.get('NDMI')
      })
    );
  }
}

var monthlyData = ee.FeatureCollection(monthlyRecords);

var climatology = ee.FeatureCollection(
  ee.List.sequence(1, 12).map(function(month) {

    var monthData = monthlyData
        .filter(ee.Filter.eq('month', month));

    return ee.Feature(null, {
      month: month,
      NDVI: monthData.aggregate_mean('NDVI'),
      NDMI: monthData.aggregate_mean('NDMI')
    });
  })
);

var chart = ui.Chart.feature.byFeature(
    climatology,
    'month',
    ['NDVI', 'NDMI']
  )
  .setChartType('LineChart')
  .setOptions({
    title: 'Monthly NDVI and NDMI Patterns in Phoenix (2016-2025)',

    hAxis: {
      title: 'Month',
      ticks: [
        {v: 1, f: 'Jan'},
        {v: 2, f: 'Feb'},
        {v: 3, f: 'Mar'},
        {v: 4, f: 'Apr'},
        {v: 5, f: 'May'},
        {v: 6, f: 'Jun'},
        {v: 7, f: 'Jul'},
        {v: 8, f: 'Aug'},
        {v: 9, f: 'Sep'},
        {v: 10, f: 'Oct'},
        {v: 11, f: 'Nov'},
        {v: 12, f: 'Dec'}
      ]
    },

    vAxis: {
      title: 'Mean Index Value'
    },

    lineWidth: 3,
    pointSize: 5,

    legend: {
      position: 'bottom'
    }
  });

print(chart);
print('Monthly climatology:', climatology);
