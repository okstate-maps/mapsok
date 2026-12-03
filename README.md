# MapsOK
A way to explore the collection from Oklahoma State University Library's McCasland Foundation Maps and Spatial Data

## How
Lives entirely on Github Pages. Uses a [FlatGeoBuf](https://flatgeobuf.org/) dataset that contains map bounding boxes and identifiers for ContentDM. Moving the map queries the FG dataset and returns a list of maps most similar in bounding box shape to the view box.