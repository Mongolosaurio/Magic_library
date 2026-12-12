# Pixel art craft notes

General advice, not rules. `../SKILL.md` says what comes first in this project.

## Patterns

### Pixel Cluster Control (No Anti-Aliasing)

**Description:** Embrace hard edges - pixel art's defining characteristic

**When:** Creating any pixel art sprite or asset

**Example:**

    THE FUNDAMENTAL RULE: NO AUTOMATIC ANTI-ALIASING

    Pixel art intentionally uses "jaggies" - stair-stepped lines.
    These are features, not bugs.

    WRONG - Machine anti-aliasing:
    The sprite looks blurry, edges are mushy

    RIGHT - Clean pixel edges:
    - Every pixel is 100% opaque or 100% transparent
    - No semi-transparent edge pixels
    - Lines step cleanly without interpolation

    CONTROLLED ANTI-ALIASING (Manual, selective):
    When you DO want to smooth a curve:
    - Add 1-2 intermediate color pixels manually
    - Only on internal color transitions, NOT to background
    - The "blur" color is a mix of the two adjacent colors

    Proportional AA Rule:
    - Longer line segments get longer AA transitions
    - 2-pixel line: 0 AA pixels
    - 4-pixel line: 1 AA pixel
    - 8-pixel line: 2 AA pixels

    NEVER anti-alias to transparent/background:
    - Creates halos on different backgrounds
    - Looks "pasted on" rather than integrated

### Hue Shifting in Limited Palettes

**Description:** Shift hue toward cool in shadows, warm in highlights

**When:** Creating color ramps for sprites

**Example:**

    HUE SHIFTING - The secret to vibrant limited palettes

    BAD: Straight ramp (same hue, just lighter/darker)
    - Muddy, dull, lifeless
    - Shadows look like dirty versions of the color

    GOOD: Hue-shifted ramp
    - Shadows shift toward blue/purple (cooler)
    - Highlights shift toward yellow/orange (warmer)
    - Each step is 10-20 degrees of hue shift

    EXAMPLE - Skin tone ramp (5 colors):

    Color 1 (shadow):    H:20  S:60  L:20  (reddish-brown)
    Color 2 (dark):      H:25  S:55  L:35  (warmer brown)
    Color 3 (mid):       H:30  S:50  L:50  (base skin)
    Color 4 (light):     H:35  S:45  L:70  (peachy)
    Color 5 (highlight): H:45  S:30  L:85  (yellowish)

    Notice: Hue goes 20 -> 45 (25 degree total shift)
            Saturation peaks in midtones
            Very light colors desaturate to avoid "eye-burning"

    BUILDING A FULL PALETTE:

    1. Create your first ramp (5 colors)
    2. Shift entire ramp by 45 degrees for next color family
    3. 8 ramps x 5 colors = 40 color master palette
    4. Add 2-3 grays as "neutral connectors"

    Grays are versatile - they can work with any color ramp
    for smoke, metal, shadows, or transitions

### Dithering Patterns

**Description:** Create gradients and textures with limited colors

**When:** Need smooth transitions or textured surfaces

**Example:**

    DITHERING - Simulating more colors than you have

    ORDERED DITHERING (Bayer matrix):
    Best for: Real-time rendering, consistent patterns
    Pattern is predictable, looks "retro"

    50% Checkerboard:
    ░█░█
    █░█░
    ░█░█
    █░█░

    25% Pattern:
    █░░░
    ░░░░
    ░░█░
    ░░░░

    FLOYD-STEINBERG (Error diffusion):
    Best for: Pre-rendered images, organic look
    Error spreads to neighbors, less patterned

    WHEN TO USE DITHERING:

    YES - Use dithering:
    - Large gradient areas (sky, water)
    - Texture suggestion (sand, fabric)
    - Smooth shading on large surfaces
    - Atmospheric effects

    NO - Avoid dithering:
    - Small sprites (noise overwhelms detail)
    - Character faces (needs clarity)
    - UI elements (needs crispness)
    - When you have enough colors already

    COMMON MISTAKE:
    Using too many dither patterns in one piece
    makes everything look noisy and unclear.

    RULE: One dithering style per piece.
    Pick ordered OR error-diffusion, not both.

### Subpixel Animation

**Description:** Create movement illusion without moving pixels

**When:** Animating subtle movements, idle animations, or small sprites

**Example:**

    SUBPIXEL ANIMATION - Movement through color, not position

    The Problem:
    Moving a 16x16 sprite 1 pixel is a HUGE movement (6.25%).
    Smaller movements feel jerky or impossible.

    The Solution:
    Don't move the sprite - move its COLORS.

    HOW IT WORKS:

    Frame 1: Arm at position A
    ░░██░░
    ░█░░█░
    ░█░░█░

    Frame 2: Arm "between" positions (color shift)
    ░░▓█░░  <- Notice: outline got lighter (▓ instead of █)
    ░█░░█░
    ░█░░█░

    Frame 3: Arm at position B
    ░░░██░
    ░░█░░█
    ░░█░░█

    The outline pixels shift from dark->light->dark as the arm
    "pushes into" and "recedes from" them.

    METAL SLUG TECHNIQUE:
    Their animations look smooth because:
    1. Huge color counts (lots of shading steps)
    2. High frame rate (many small changes)
    3. Colors shift before positions change

    KEY INSIGHT from Pedro Medeiros (saint11):
    "Look at sprites and see how little the silhouettes move.
    It's the colors of existing pixels that change the most."

    APPLICATIONS:
    - Idle breathing animation
    - Hair/cloth flowing
    - Eye blinking
    - Hand gestures
    - Anything smaller than 1 pixel of movement

    Fill sprite with solid color - most of the motion disappears.
    The motion was in the SHADING, not the shape.

### Selective Outlining (Selout)

**Description:** Shade outlines based on light source for depth

**When:** Making sprites feel 3D and integrated

**Example:**

    SELECTIVE OUTLINING (SELOUT)

    APPROACH A - Full black outline:
    Every edge is pure black
    Looks bold, cartoon-like, very readable
    Example: Shovel Knight

    APPROACH B - No outline:
    No special edge treatment
    Softer, more painted look
    Example: Hyper Light Drifter

    APPROACH C - Selective outline (selout):
    Outline color varies based on light direction
    Most professional, adds depth

    HOW TO DO SELOUT:

    1. Start with a full black outline
    2. Identify light source (usually top-left)
    3. Lit edges: Replace black with MEDIUM shade
    4. Shadow edges: Keep dark (black or near-black)
    5. Very lit edges: Can even use LIGHT shade

    EXAMPLE (light from top-left):

    Before (black outline):
    ███████
    █░░░░░█
    █░░░░░█
    █░░░░░█
    ███████

    After (selout):
    ▒▓█████  <- Top and left: lighter outline
    ▒░░░░░█
    ▒░░░░░█
    ▓░░░░░█
    ███████  <- Bottom and right: dark outline

    INTERNAL LINES:
    Apply same principle to internal detail lines
    Lines facing light = lighter color
    Lines in shadow = darker color

    WHY IT WORKS:
    The outline becomes part of the shading system
    rather than a separate "cage" around the sprite.
    Creates natural depth without 3D rendering.

### Animation Frame Economy

**Description:** Achieve maximum impact with minimum frames

**When:** Planning sprite animations

**Example:**

    ANIMATION FRAME ECONOMY

    CONTRARIAN TRUTH:
    More frames often makes animation WORSE.
    Professional pixel art uses surprisingly few frames.

    === STANDARD FRAME COUNTS ===

    Idle: 2-4 frames
    - Subtle breathing/movement
    - 200-400ms per frame
    - Can loop or ping-pong

    Walk: 4-6 frames
    - Contact, Passing, Contact, Passing
    - 100-150ms per frame
    - 4 frames is often enough

    Run: 4-6 frames
    - Faster version of walk
    - 60-100ms per frame
    - May skip some walk in-betweens

    Jump: 3-4 frames
    - Anticipation, Rise, Fall, Land
    - Can loop rise/fall frames
    - Land often has recovery frame

    Attack: 3-5 frames
    - Windup (anticipation)
    - Strike (fastest, 1-2 frames)
    - Impact/Hold
    - Recovery

    Death: 3-6 frames
    - Recoil, Collapse, Rest
    - Often non-looping

    === WHY FEWER IS BETTER ===

    1. SNAPPINESS
       More frames = more time to complete action
       Fast actions need few frames or they feel slow

    2. CLARITY
       Each frame is visible longer
       Details have time to register

    3. WORKLOAD
       Half the frames = half the work
       Can polish remaining frames more

    4. CLASSIC FEEL
       Retro games had frame limits
       Fewer frames evokes that era

    === THE 4-FRAME WALK CYCLE ===

    Frame 1: Right foot forward (contact)
    Frame 2: Passing (weight shifting)
    Frame 3: Left foot forward (contact, mirror of 1)
    Frame 4: Passing (mirror of 2)

    That's it. This is all you need.
    6-8 frames adds smoothness but isn't required.

    === ANTICIPATION IS KING ===

    Every good action has:
    1. ANTICIPATION (tells player what's coming)
    2. ACTION (the thing itself)
    3. FOLLOW-THROUGH (the recovery)

    A 3-frame attack with good anticipation FEELS better
    than a 6-frame attack with none.

## Common mistakes

### Pillow Shading

**Description:** Shading by darkening all edges uniformly

**Why Bad:** Creates flat, puffy look with no perceived depth or light direction

**Instead:**

    Choose a consistent light source (usually top-left).
    Light-facing surfaces = highlights
    Away-facing surfaces = shadows
    Never shade edges uniformly.

### Banding

**Description:** Parallel bands of color following the same path

**Why Bad:** Creates unintentional lines and patterns that distract

**Instead:**

    Break up parallel color bands.
    Vary the length of color runs.
    Use dithering at transitions if needed.
    Sharp transitions are better than parallel bands.

### Too Many Colors

**Description:** Adding colors for every slight variation

**Why Bad:** Destroys cohesion, makes palette management impossible

**Instead:**

    Set hard palette limits BEFORE starting.
    8-16 colors per character max.
    If adding a color, ask "can existing color work?"
    Reuse colors across multiple elements.

### Mixed Pixel Scales

**Description:** Combining 1x and 2x pixels in same art

**Why Bad:** Instantly destroys visual cohesion, looks like asset flip

**Instead:**

    Pick ONE pixel scale for entire project.
    All art must be at same pixel density.
    Never upscale half your assets.

### Automatic Anti-Aliasing

**Description:** Using software smoothing on pixel art

**Why Bad:** Defeats the purpose of pixel art, creates blurry mess

**Instead:**

    Disable all anti-aliasing in export.
    Use nearest-neighbor scaling only.
    Manual AA only where specifically needed.

### Outline to Background AA

**Description:** Anti-aliasing sprite edges against a specific background

**Why Bad:** Creates ugly halos on different backgrounds

**Instead:**

    Keep sprite edges hard (no AA to transparent).
    Or use alpha-only AA (semi-transparent, not color-mixed).
    Sprites should work on ANY background.

### Frame Count Obsession

**Description:** Adding more frames hoping it improves animation

**Why Bad:** Often makes animation mushy and slow

**Instead:**

    Focus on key poses, not in-betweens.
    4 great frames beats 12 mediocre ones.
    Remove frames if animation feels slow.

### Thin Protrusions

**Description:** Making arms, legs, appendages only 1 pixel wide

**Why Bad:** Impossible to shade, looks flat and flimsy

**Instead:**

    Minimum 2 pixels wide for any appendage.
    3+ pixels allows proper shading.
    Thickness gives dimension.

### Insufficient Contrast

**Description:** Shades too similar to distinguish

**Why Bad:** Details disappear, shading becomes invisible

**Instead:**

    Make shades instantly distinguishable.
    At least 20% lightness difference between steps.
    Test at 1x zoom - if you can't see it, neither can players.

### Doubles in Lines

**Description:** Pixels that touch diagonally creating jagged lines

**Why Bad:** Creates dirty, unprofessional-looking linework

**Instead:**

    Use "singles" - pixels in single-file diagonal.
    Clean curves use minimal pixels.
    Every pixel should serve the line's direction.
