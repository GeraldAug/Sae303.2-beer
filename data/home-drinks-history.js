// Defra Family Food: shares of alcohol volume bought for home consumption (%).
const homeDrinksHistory = [
  {"period": "1992", "beerLager": 56.5959, "beer": 21.9271, "lager": 34.6688, "wine": 24.7127, "cider": 8.9083, "spirits": 5.0863, "other": 4.6969},
  {"period": "1993", "beerLager": 55.3078, "beer": 20.8822, "lager": 34.4256, "wine": 27.013, "cider": 8.2487, "spirits": 5.3672, "other": 4.0633},
  {"period": "1994", "beerLager": 56.2502, "beer": 22.1035, "lager": 34.1467, "wine": 26.0283, "cider": 9.3335, "spirits": 4.4696, "other": 3.9184},
  {"period": "1995", "beerLager": 53.9238, "beer": 20.9541, "lager": 32.9697, "wine": 25.8498, "cider": 12.2224, "spirits": 4.6837, "other": 3.3203},
  {"period": "1996", "beerLager": 53.5905, "beer": 20.8796, "lager": 32.711, "wine": 25.6934, "cider": 12.5068, "spirits": 4.6253, "other": 3.584},
  {"period": "1997", "beerLager": 55.9062, "beer": 21.2657, "lager": 34.6405, "wine": 27.449, "cider": 8.9174, "spirits": 4.0899, "other": 3.6375},
  {"period": "1998", "beerLager": 52.7748, "beer": 17.9959, "lager": 34.7788, "wine": 30.6616, "cider": 9.416, "spirits": 4.0257, "other": 3.122},
  {"period": "1999", "beerLager": 51.3869, "beer": 17.6225, "lager": 33.7645, "wine": 30.805, "cider": 9.3448, "spirits": 4.6556, "other": 3.8077},
  {"period": "2000", "beerLager": 53.5057, "beer": 17.1396, "lager": 36.3661, "wine": 29.8286, "cider": 7.9927, "spirits": 4.459, "other": 4.214},
  {"period": "2001/02", "beerLager": 52.558, "beer": 14.7336, "lager": 37.8244, "wine": 30.1521, "cider": 7.5021, "spirits": 4.7315, "other": 5.0562},
  {"period": "2002/03", "beerLager": 52.3806, "beer": 15.4132, "lager": 36.9674, "wine": 30.3622, "cider": 6.8435, "spirits": 4.5768, "other": 5.8369},
  {"period": "2003/04", "beerLager": 52.5188, "beer": 13.2265, "lager": 39.2923, "wine": 29.9283, "cider": 8.109, "spirits": 4.4344, "other": 5.0095},
  {"period": "2004/05", "beerLager": 51.8168, "beer": 12.5802, "lager": 39.2366, "wine": 32.6846, "cider": 7.1481, "spirits": 4.2985, "other": 4.0519},
  {"period": "2005/06", "beerLager": 50.9363, "beer": 11.548, "lager": 39.3883, "wine": 33.6386, "cider": 7.0424, "spirits": 4.3179, "other": 4.0648},
  {"period": "2006", "beerLager": 51.7204, "beer": 12.9796, "lager": 38.7409, "wine": 32.2178, "cider": 7.7615, "spirits": 4.5172, "other": 3.7831},
  {"period": "2007", "beerLager": 49.7497, "beer": 12.9434, "lager": 36.8063, "wine": 32.5435, "cider": 9.7105, "spirits": 4.6336, "other": 3.3626},
  {"period": "2008", "beerLager": 49.5002, "beer": 12.1247, "lager": 37.3755, "wine": 32.8649, "cider": 9.7145, "spirits": 4.3828, "other": 3.5377},
  {"period": "2009", "beerLager": 49.8461, "beer": 14.3876, "lager": 35.4585, "wine": 31.6562, "cider": 10.9501, "spirits": 4.4308, "other": 3.1168},
  {"period": "2010", "beerLager": 49.5924, "beer": 13.5858, "lager": 36.0065, "wine": 32.0252, "cider": 10.4008, "spirits": 4.496, "other": 3.4857},
  {"period": "2011", "beerLager": 46.5518, "beer": 12.126, "lager": 34.4258, "wine": 33.7087, "cider": 11.8962, "spirits": 4.2689, "other": 3.5744},
  {"period": "2012", "beerLager": 46.4744, "beer": 12.25, "lager": 34.2244, "wine": 33.8956, "cider": 11.3985, "spirits": 4.7847, "other": 3.4469},
  {"period": "2013", "beerLager": 47.5599, "beer": 10.934, "lager": 36.6259, "wine": 32.6511, "cider": 12.5711, "spirits": 4.3883, "other": 2.8297},
  {"period": "2014", "beerLager": 47.7761, "beer": 10.9228, "lager": 36.8534, "wine": 32.201, "cider": 11.5705, "spirits": 4.8527, "other": 3.5996},
  {"period": "2015", "beerLager": 47.252, "beer": 11.8528, "lager": 35.3993, "wine": 33.3312, "cider": 11.5376, "spirits": 4.5214, "other": 3.3578},
  {"period": "2015/16", "beerLager": 48.3861, "beer": 12.2841, "lager": 36.1019, "wine": 32.8836, "cider": 10.7134, "spirits": 4.6036, "other": 3.4133},
  {"period": "2016/17", "beerLager": 51.1025, "beer": 13.8791, "lager": 37.2234, "wine": 32.1471, "cider": 9.148, "spirits": 4.6651, "other": 2.9373},
  {"period": "2017/18", "beerLager": 46.1018, "beer": 11.4204, "lager": 34.6813, "wine": 35.2911, "cider": 10.1443, "spirits": 5.1134, "other": 3.3494},
  {"period": "2018/19", "beerLager": 47.0349, "beer": 12.4894, "lager": 34.5455, "wine": 33.5635, "cider": 11.8827, "spirits": 5.0174, "other": 2.5015},
  {"period": "2019/20", "beerLager": 49.3133, "beer": 13.3909, "lager": 35.9224, "wine": 32.2529, "cider": 10.1611, "spirits": 5.3171, "other": 2.9556},
  {"period": "2020/21", "beerLager": 52.4678, "beer": 17.4285, "lager": 35.0393, "wine": 30.6145, "cider": 9.3463, "spirits": 4.5984, "other": 2.973},
  {"period": "2021/22", "beerLager": 51.2051, "beer": 15.8793, "lager": 35.3258, "wine": 29.8207, "cider": 9.867, "spirits": 5.6483, "other": 3.4589},
  {"period": "2022/23", "beerLager": 47.0624, "beer": 17.1996, "lager": 29.8628, "wine": 32.5425, "cider": 11.5443, "spirits": 5.1805, "other": 3.6704},
  {"period": "2023/24", "beerLager": 49.1966, "beer": 15.182, "lager": 34.0146, "wine": 31.3195, "cider": 11.5323, "spirits": 5.0494, "other": 2.9022},
  {"period": "2024/25", "beerLager": 47.0251, "beer": 14.9181, "lager": 32.1069, "wine": 35.5025, "cider": 7.9203, "spirits": 5.7062, "other": 3.846}
];

// Defra Family Food: milliliters per person per week.
const basketVolumes = {
  "2024/25": {
    "beer": 82.2109701304988,
    "lager": 176.935038992668,
    "cider": 43.6470719196842,
    "wine": 195.647242175132,
    "spirits": 31.4456118669444,
    "other": 21.19434381
  },
  "1992": {
    "beer": 115.465759903707,
    "lager": 182.562255502218,
    "cider": 46.9099479345764,
    "wine": 130.134220542354,
    "spirits": 26.7838754084712,
    "other": 24.73335422
  }
};
