# Veyra visual and functional review

**Source**  
`C:\Users\MY PC\OneDrive\Videos\logistics.mp4` is a 720 × 1280 recording of a monitor. The brief calls for a light interpretation of its layout and motion. The source shows a dark truck hero, a compact scrolling header, image-led freight cards, an animated route map, a four-stage story and a suspended container.

**Implementation and evidence**  
[Local homepage](http://127.0.0.1:5180/) in the Codex in-app browser. Browser screenshots are in the session’s visual checks. The temporary comparison page and the video frames were removed from the project after review. No reference video is included in the build.

The comparison used a 1280 × 720 CSS pixel website viewport at 47% scale alongside the monitor region of 540 × 960 frame samples. The resulting comparison captures were 1165 × 410. Perspective, motion blur and camera cropping prevent exact pixel alignment. Independent full viewport checks covered phones at 320 × 568, 375 × 812 and 390 × 844, a landscape phone at 844 × 390, tablets at 768 × 1024 and 1024 × 768, and desktop at 1280 × 720 and 1440 × 900. Dimensions here are CSS pixels. Layout checks compared content width with the available width excluding browser scrollbars.

| Source time | What was checked | Result |
| --- | --- | --- |
| 0.74 s | Truck, centered headline, calls to action, top navigation and lower controls | The new hero leaves open sky behind the type. It uses three branded transport scenes and independent controls. |
| 1.6–3.2 s | Stacked containers, introductory text and horizontal service cards | The image and text split collapses on phones. Service cards scroll by touch or buttons. |
| 5.53 s | Left route list, map and moving route marker | A light map animates a selected connection. Routes illustrate endpoints and do not provide navigational directions. |
| 7.1 s | Four stages over a photographic background | The laptop check shows the second stage expanded with its own warehouse scene. |
| 8.55 s | Suspended load, cables and bold type | The live model renders in front of condensed type. Scroll changes height and angle. Compact screens place the type underneath. |

## Findings and corrections

- **P2, mobile hero.** The original wide image left excess sky and cut off the trailer on narrow screens. Dedicated portrait assets and revised framing show the full truck on the 390 px and 320 px checks.
- **P2, small-screen width.** A fixed body minimum exceeded the viewport when a scrollbar was present at 320 px. Removing that minimum resolved overflow. Browser measurements showed zero excess width on the homepage and tested inner pages.
- **P2, laptop process section.** At 720 px tall the first comparison showed a static panel and part of the next scene. Adjusted padding and a shorter breakpoint now keep the full step panel in view. Below 625 px and with reduced motion, the buttons control the steps without scroll pinning.
- **P2, service imagery.** The same panoramic hero crops repeated in three cards. Separate forest, ship deck and air cargo photos give each service a distinct focal point.

## Sitewide image review

Replaced 26 repeated placements with individually generated WebP photographs. The homepage keeps its live crane and fallback poster. About now shows the team and a fleet panorama. The service list, detail pages, process timeline and industry panels have their own scenes. The browser icon uses the Veyra mark.

The image test renders 15 routes and the error page, including inactive slides, accordion panels and mobile sources. It checks paths and file checksums against all 39 WebP files. A separate visual review checked for repeated scenes or crops. The three portrait hero alternatives stay paired with their desktop scenes.

The browser review covered 320 and 390 px phone layouts, a 768 px tablet layout and 1366 × 768 desktop. Selecting Manufacturing showed the assembly line on the homepage and steel coils on Industries. The homepage pickup, journey and delivery photo changes and the four separate process page photos were checked in the running preview.

## Design details

Inter Variable provides the display and interface weights, with Arial as fallback. Anton supplies the crane typography. The desktop headline fits one line and has a deliberate two-line phone layout. Rounded inset sections, aligned gutters, a compact floating header and blue-white gradients tie pages together. The orange accent echoes the container. The orange action background was deepened for white text. WebP photos are served locally. The 3D scene loads near the viewport and has a still fallback.

## Functional checks

- Changed and paused slides, opened mobile submenus, followed service links and checked the footer destinations.
- Changed the selected route to Kochi–Singapore and verified both cities and ocean freight in the quote form.
- Verified local quote and contact receipts using fictional details. Cleared the two test entries afterwards. No email was sent.
- Tested a valid sample tracking reference and an unknown one. Live shipment data is outside this preview.
- Verified a clean browser console on the final homepage load. Checked the light theme and core interactions in Chromium. Native Safari, Firefox and physical-device performance remain untested.

final result: passed
