# Data Service
The purpose of this service is allow the app to load songs from the CSV file in the Assets/ folder, independently of it's metadata.

## Responsibilities:
- Load the songs data from the CSV.

## Loading Data:
The CSV data should only require the youtubeId column.

All the other columns can be customized to furfill the dev's needs. 
(I.E. A CSV can contain song name and artist, but also it's album, but it's not mandatory)

The service must bring the CSV files independently of any of those columns exist of the cell is filled.

## YoutubeID:
It can be either the Youtube Video's ID or the whole URL.
