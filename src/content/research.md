---
intro: "We integrate in-situ data with remote-sensing observations from satellites, airplanes and drones to characterize variability patterns and motions over multiple spatial and temporal scales, providing observational insights into various aspects of marine research."

# Research areas, in display order. `id` picks the card's icon and colors
# (plankton, jellyfish, circulation, data, sml, inland), names the area's page
# (/research/<id>/) and links each area to its translation in research.<language>.md.
#
# Each area's page also uses these optional fields:
#   overview: the page's opening text; separate paragraphs with a blank line.
#   photos:   file names from src/assets/hero/ or src/assets/gallery/, shown as a strip.
#   videos:   YouTube links, played on the page after the photos. A caption is optional:
#               videos:
#                 - "https://youtu.be/VIDEO_ID"
#                 - url: "https://www.youtube.com/watch?v=VIDEO_ID"
#                   caption: "What the video shows"
# Papers and team members appear on an area's page when their file lists the
# area's id in `research_topics:`.
areas:
  - id: plankton
    title: "Plankton dynamics, biogeography and spatial patterning"
    overview: |
      Phytoplankton drift in water that is constantly stirred, stretched and mixed by currents, eddies and fronts. We study how this motion shapes where plankton grow, how blooms begin and end, and why plankton are spread in patches rather than evenly.

      Much of this work takes a Lagrangian view: following water parcels in satellite data to separate physical transport from biological change. With it we have shown how eddies and transport barriers mould chlorophyll patterns, how the dispersion of nutrient-rich patches can enhance blooms in nutrient-poor waters, and how submesoscale stirring intensifies winter blooms in the Eastern Mediterranean. Recent work uses high-resolution measurements across ocean basins, together with models, to ask what controls plankton patchiness, and finds that it differs from the patchiness of physical properties.
    photos: ["04-phytoplankton.png"]
    topics:
      - "Global patterns of plankton patchiness"
      - "Lagrangian study of phytoplankton patch dynamics"
      - "Physical and biological controls on plankton organization"
      - "Numerical modelling of plankton interactions"
  - id: jellyfish
    title: "Dynamics of jellyfish swarms"
    overview: |
      Jellyfish swarms affect marine and coastal environments worldwide and are of wide scientific, economic and public interest. Yet predicting where they go is limited by how little is known about how jellyfish move, and they are often treated as passive drifters.

      Following jellyfish in drone videos, we found that individuals in aggregations swim in distinct directions, away from the coast and against the surface waves, and we study how this swimming shapes their movement and distribution. To follow outbreaks over the years, we also use digital footprints, the sightings people share online, along with citizen science and expert field monitoring, to track jellyfish along Israel's Mediterranean coast.
    photos: ["06-jellyfish.jpg"]
    topics:
      - "Characterization of swimming patterns"
      - "Impact of swimming on movement"
      - "Spatiotemporal distribution patterns"
  - id: circulation
    title: "Circulation, biogeochemistry, and ecology of the Eastern Mediterranean Sea (EMS)"
    overview: |
      The Eastern Mediterranean Sea is one of the most nutrient-poor seas in the world and one of the fastest-warming ocean regions. A sharp gradient separates its relatively productive coastal waters from the depleted open sea, and the exchange between the two shapes where nutrients and biomass end up.

      We study this exchange and the processes behind it: coastal eddies and filaments that carry coastal water offshore, submesoscale stirring that strengthens winter blooms, and the seasonal and year-to-year changes in nutrients, phytoplankton and microbial communities. The work combines satellite observations with gliders, HF radar, research cruises and monthly time-series measurements off the Israeli coast, and extends to applied questions such as the impact of the 2021 oil spill on marine biodiversity.
    photos: ["Figure2N.png"]
    topics:
      - "Connectivity between coastal and pelagic waters"
      - "Ecological impact of submesoscale horizontal stirring"
      - "Quantification of variability patterns across space (meters to hundreds of km) and time (days to decades)"
  - id: data
    title: "Data-driven ocean research"
    overview: |
      Ocean science produces ever more data, from satellites, ships, autonomous platforms and models, spread across many sources and formats. Bringing these datasets together is still largely manual and slow, which limits what can be learned from them.

      We work on automating the integration of ocean data, on mapping the ocean data ecosystem of people, organizations and infrastructures, and on the careful use of machine learning in ocean remote sensing, including its pitfalls when training data are limited. We also develop tools for finding patterns in large, multidisciplinary datasets, such as a benchmark and pipeline for classifying underwater videos at scale.
    topics:
      - "Automatization of the ocean data integration process"
      - "Identification of emerging patterns in multidisciplinary oceanic datasets"
  - id: sml
    title: "The sea surface microlayer (SML): from dynamics to variability patterns"
    photos: ["01-48hrs-field-campaign.jpg", "03-water-sampling.jpg", "00-vessel-sunset.jpg"]
    overview: |
      The sea surface microlayer is the thin uppermost layer of the ocean, at its boundary with the atmosphere. We study how ocean circulation affects its physical and chemical properties, and how these vary across space and time.

      Measuring the sea surface calls for new tools, so we also develop optical and remote sensing methods: active optical interferometry that measures the thickness of oil slicks in real time, and a low-cost method that retrieves the spectrum of surface waves from drone video.
    topics:
      - "Impact of ocean circulation on SML physicochemical properties"
      - "Development and implementation of remote sensing approaches"
      - "Quantification of spatiotemporal variability patterns"
  - id: inland
    title: "Ecology dynamics of inland water bodies"
    overview: |
      Israel's lakes and reservoirs, with Lake Kinneret the largest among them, are key freshwater resources. We study the ecology and dynamics of these water bodies, and how their ecosystems respond to changing weather conditions.

      The work draws on long-term data on the Lake Kinneret ecosystem, and develops satellite remote sensing of water quality in reservoirs.
    topics:
      - "Data-driven research of Lake Kinneret ecosystem"
      - "Ecosystem sensitivity to changes in weather condition"
      - "Satellite remote sensing of reservoir water quality"
---
