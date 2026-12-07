# Borrowed Dawn visual system

The player experiences an illustrated maritime stage rather than a web page. The scene is the dominant region. A fixed, compact title strip, dialogue, illustrated inventory and quiet controls surround it.

The palette is tidal blue #142d3b, sea shadow #102430, pale mist #a9c1c1, weathered copper #b88953, lamp gold #f4ce86 and chalk #e4e8d8. Copper identifies usable mechanisms, glass borrows the sea's blue, and warm gold is reserved for the light and the ending. Georgia provides a readable storybook voice; the operating labels use the installed Segoe UI stack. No fonts are downloaded.

All scene material is painted by game/art.js using original paths, depth layers, a fixed seed and sparse surface marks. The tapering lighthouse, moon, handrails and dock establish the first scene's route. Gears, bellows and the workshop inscription communicate the memory puzzle. Repeating glass arcs and the large lens ring make the final room's purpose legible.

Actual buttons are placed on meaningful regions of each painting and have visible focus. Inventory objects are individually drawn at 80×80 and share the same stroke language as the scenes. Selected objects change the hotspot labels and retain high-contrast borders. Movement follows the player's action; reduced motion is respected. Audio is optional and the game starts silently.

Review: all three scenes and the ending were inspected in their real 1280×800 browser captures. A compact 800-pixel desktop was checked for overflow. First scene contains protagonist, three obvious hotspots, dialogue and two objects. The interface remains legible; the scene, rather than an introductory menu, opens the experience. No delegated design or review agents were used, as the user explicitly required this session to perform the work.

Static detector verdict: PASS, severity 0, no findings. It saw one external stylesheet, so CSS-specific results are a lower bound. Browser testing separately covered focus, interaction, layout and runtime errors.
