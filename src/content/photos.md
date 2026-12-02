---
# Photos and videos of the site, and their captions.
#
#   src/assets/hero/     shown in the homepage hero slideshow and on the /gallery page
#   src/assets/gallery/  shown on the /gallery page only
#
# The gallery shows both folders together in filename order (prefix with 01-, 02-, ...).
# Research topic pages show the photos listed under `photos:` in research.md.
# Videos: short (under ~20 s), silent .mp4 files, ideally under ~5 MB. Convert GIFs to .mp4.
#   A video plays to its end in the slideshow. To choose its still frame, add an image
#   with the same name (clip.mp4 + clip.jpg); otherwise its first frame is used.

# Captions are optional: key them by the file's name, whichever folder it's in.
# Files without a caption show none. Translations are in photos.<language>.md.
captions:
  00-vessel-sunset.mp4: "48-hour field campaign"
  01-48hrs-field-campaign.jpg: "48-hour field campaign"
  02-water-sampling.jpg: "SML sampling cruise"
  03-water-sampling.jpg: "SML sampling cruise"
  04-phytoplankton.png: "A North Pacific plankton patch"
  06-jellyfish.jpg: "Jellyfish swarm · Photo: H. Nativ"
  07-jellyfish-trajectories.mp4: "Jellyfish trajectories tracked in drone video · Malul et al. 2024, Video S2 (CC BY 4.0)"
  Figure2N.png: "Summer and winter chlorophyll (satellite) and modeled vorticity in the Eastern Mediterranean · Fadida et al. 2026"

# Optional: a page the caption links to, e.g. the paper a figure comes from
# (a page on this site, like /publications/<file name without .md>, or a full https:// link).
links:
  04-phytoplankton.png: "/publications/2017-dispersion-dilution-enhances-phytoplankton"
  07-jellyfish-trajectories.mp4: "/publications/2024-directional-swimming-patterns-in-jellyfish-aggregations"
  Figure2N.png: "/publications/2026-coastal-to-offshore-submesoscale-horizontal-stirring-enhances-wintertime-phytoplankton-blooms"

# Optional: which part of the photo to keep when it's cropped to fit the screen
# (useful for portrait photos). "center 30%" keeps the area 30% from the top;
# images not listed are centered.
focus:
  02-water-sampling.jpg: "center 30%"
---
