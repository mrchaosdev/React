# CHAOS UI — Frontend Template / Component & Effects Library Blueprint

> Mục tiêu: xây dựng một **template FE cá nhân** theo kiểu ReactBits / Aceternity / Magic UI nhưng phục vụ workflow riêng.  
> Mỗi hiệu ứng là **một component độc lập**, có live preview, props rõ ràng, source dễ copy, có thể ghép lại thành section và template hoàn chỉnh.  
> Không cần backend. Deploy trực tiếp lên **Vercel**.

---

# 1. Mục tiêu dự án

Chaos UI không chỉ là một landing page.

Nó nên đồng thời là:

- Kho component cá nhân.
- Kho effect/animation cá nhân.
- Kho background.
- Kho text animation.
- Kho interaction.
- Kho section.
- Kho template.
- Playground thử effect.
- Starter kit cho các project FE mới.
- Portfolio thể hiện năng lực Frontend.
- Nơi lưu các component đã chỉnh sửa từ nhiều nguồn tham khảo.
- Nơi chuẩn hóa style riêng để không phải làm lại từ đầu ở mỗi project.

Triết lý chính:

```text
1 effect = 1 component
1 component = 1 responsibility
effect nhỏ -> compose thành component
component -> compose thành section
section -> compose thành template
template -> compose thành website
```

Ví dụ:

```text
Magnetic
+
GlowBorder
+
HoverScale
        ↓
AnimatedButton
        ↓
HeroCTA
        ↓
Web3Hero
        ↓
Web3LaunchTemplate
```

---

# 2. Phạm vi

## Có

- React SPA.
- Vite.
- TypeScript.
- Tailwind CSS.
- Motion.
- GSAP cho animation phức tạp.
- Three.js / React Three Fiber cho 3D/WebGL.
- CSS animation.
- SVG animation.
- Canvas effects.
- Component gallery.
- Live preview.
- Copy source.
- Search/filter component.
- Theme.
- Responsive.
- Dark/light.
- Templates.
- Deploy Vercel.

## Không cần ở giai đoạn đầu

- Backend.
- Database.
- Authentication.
- CMS.
- API server.
- SSR.
- Server Actions.
- Docker.
- Kubernetes.
- Redis.
- PostgreSQL.

---

# 3. Stack đề xuất

## Core

| Công nghệ | Vai trò | Mức độ |
|---|---|---|
| React | UI | Bắt buộc |
| Vite | Dev server + build | Bắt buộc |
| TypeScript | Type safety | Bắt buộc |
| Tailwind CSS | Styling | Bắt buộc |
| React Router | Routing SPA | Nên dùng |
| Vercel | Hosting | Bắt buộc theo mục tiêu |

## Animation

| Công nghệ | Dùng cho | Mức độ |
|---|---|---|
| CSS | hover, transition, gradient, keyframe đơn giản | Ưu tiên |
| Motion | component motion, gesture, enter/exit, layout, scroll | Chính |
| GSAP | timeline, complex scroll, pin, scrub | Tùy effect |
| ScrollTrigger | scroll animation phức tạp | Tùy effect |
| Lenis | smooth scrolling | Tùy chọn |
| Three.js | WebGL / 3D | Chỉ effect cần |
| React Three Fiber | Three.js trong React | Chỉ effect cần |
| Drei | helpers cho R3F | Chỉ effect cần |
| Canvas API | particle/cursor custom | Tùy effect |
| SVG | line animation, morph, mask | Nên tận dụng |

## UI Foundation

| Công nghệ | Vai trò |
|---|---|
| shadcn/ui | base UI + registry pattern |
| Radix UI | accessible primitives |
| Lucide React | icon mặc định |
| clsx | class condition |
| tailwind-merge | merge Tailwind class |
| class-variance-authority | variants |

## Utility

| Package | Mục đích |
|---|---|
| react-router-dom | router |
| motion | animation chính |
| gsap | animation nâng cao |
| lucide-react | icons |
| clsx | classnames |
| tailwind-merge | class merging |
| class-variance-authority | variants |
| react-syntax-highlighter / Shiki | code highlight |
| zustand | chỉ khi playground state lớn |
| react-use-measure | đo layout |
| usehooks-ts | hooks tham khảo |
| sonner | toast |
| vaul | drawer nếu cần |

---

# 4. Stack tối giản ban đầu

Không nên cài mọi thứ ngay.

Khởi đầu:

```bash
npm create vite@latest chaos-ui -- --template react-ts
cd chaos-ui
npm install
npm install react-router-dom motion lucide-react clsx tailwind-merge class-variance-authority
```

Sau đó thêm khi thật sự cần:

```bash
npm install gsap
```

3D:

```bash
npm install three @react-three/fiber @react-three/drei
```

Smooth scroll:

```bash
npm install lenis
```

---

# 5. Nguyên tắc dependency

Không được để một effect đơn giản kéo theo cả đống dependency.

Ưu tiên:

```text
CSS
↓
Motion
↓
GSAP
↓
Canvas
↓
Three.js
```

Ví dụ:

- Hover opacity -> CSS.
- Fade Up -> Motion.
- Scroll storytelling -> GSAP.
- Cursor particles -> Canvas.
- Interactive globe -> Three.js.

Không dùng Three.js chỉ để làm gradient.

---

# 6. Kiến trúc tổng thể

```text
chaos-ui/
│
├── public/
│   ├── images/
│   ├── videos/
│   ├── textures/
│   ├── models/
│   ├── fonts/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   │
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ComponentsPage.tsx
│   │   ├── EffectsPage.tsx
│   │   ├── BackgroundsPage.tsx
│   │   ├── TextEffectsPage.tsx
│   │   ├── SectionsPage.tsx
│   │   ├── TemplatesPage.tsx
│   │   ├── PlaygroundPage.tsx
│   │   └── ComponentDetailPage.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── text/
│   │   ├── effects/
│   │   ├── backgrounds/
│   │   ├── cursor/
│   │   ├── scroll/
│   │   ├── cards/
│   │   ├── navigation/
│   │   ├── media/
│   │   ├── loaders/
│   │   ├── buttons/
│   │   ├── forms/
│   │   ├── 3d/
│   │   └── experimental/
│   │
│   ├── sections/
│   │   ├── hero/
│   │   ├── features/
│   │   ├── bento/
│   │   ├── stats/
│   │   ├── logos/
│   │   ├── showcase/
│   │   ├── testimonials/
│   │   ├── roadmap/
│   │   ├── pricing/
│   │   ├── faq/
│   │   ├── cta/
│   │   ├── footer/
│   │   └── navbar/
│   │
│   ├── templates/
│   │   ├── web3-launch/
│   │   ├── ai-saas/
│   │   ├── developer-portfolio/
│   │   ├── agency/
│   │   ├── product/
│   │   ├── corporate/
│   │   ├── security/
│   │   └── experimental/
│   │
│   ├── registry/
│   │   ├── components.ts
│   │   ├── sections.ts
│   │   ├── templates.ts
│   │   ├── categories.ts
│   │   └── tags.ts
│   │
│   ├── demos/
│   │   ├── text/
│   │   ├── effects/
│   │   ├── backgrounds/
│   │   ├── sections/
│   │   └── templates/
│   │
│   ├── config/
│   │   ├── site.ts
│   │   ├── theme.ts
│   │   ├── navigation.ts
│   │   └── effects.ts
│   │
│   ├── hooks/
│   │   ├── useMediaQuery.ts
│   │   ├── useMousePosition.ts
│   │   ├── useReducedMotion.ts
│   │   ├── useScrollProgress.ts
│   │   └── useElementSize.ts
│   │
│   ├── lib/
│   │   ├── cn.ts
│   │   ├── animation.ts
│   │   ├── registry.ts
│   │   ├── colors.ts
│   │   └── performance.ts
│   │
│   ├── styles/
│   │   ├── globals.css
│   │   ├── tokens.css
│   │   ├── animations.css
│   │   └── utilities.css
│   │
│   ├── types/
│   │   ├── component.ts
│   │   ├── registry.ts
│   │   └── theme.ts
│   │
│   └── main.tsx
│
├── registry.json
├── components.json
├── vercel.json
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

---

# 7. Quy tắc quan trọng nhất: mỗi effect là một component riêng

Không làm:

```text
Effects.tsx
  - glow
  - magnetic
  - spotlight
  - tilt
  - border beam
  - ripple
  - cursor
```

Nên làm:

```text
effects/
├── glow-border/
│   ├── GlowBorder.tsx
│   ├── GlowBorder.demo.tsx
│   ├── GlowBorder.meta.ts
│   ├── GlowBorder.types.ts
│   └── index.ts
│
├── spotlight/
│   ├── Spotlight.tsx
│   ├── Spotlight.demo.tsx
│   ├── Spotlight.meta.ts
│   └── index.ts
│
├── magnetic/
│   ├── Magnetic.tsx
│   ├── Magnetic.demo.tsx
│   ├── Magnetic.meta.ts
│   └── index.ts
│
└── ripple/
    ├── Ripple.tsx
    ├── Ripple.demo.tsx
    ├── Ripple.meta.ts
    └── index.ts
```

---

# 8. Mẫu cấu trúc một component

Ví dụ:

```text
src/components/effects/glow-border/
├── GlowBorder.tsx
├── GlowBorder.demo.tsx
├── GlowBorder.meta.ts
├── GlowBorder.types.ts
├── glow-border.css
└── index.ts
```

## GlowBorder.tsx

Chỉ chứa logic production.

## GlowBorder.demo.tsx

Chỉ chứa demo.

## GlowBorder.meta.ts

Metadata cho gallery.

Ví dụ:

```ts
export const glowBorderMeta = {
  id: "glow-border",
  name: "Glow Border",
  category: "effects",
  tags: ["glow", "border", "hover"],
  difficulty: "easy",
  engine: "css",
  status: "stable",
};
```

## index.ts

```ts
export { GlowBorder } from "./GlowBorder";
export { glowBorderMeta } from "./GlowBorder.meta";
```

---

# 9. Component metadata chuẩn

```ts
export type ComponentMeta = {
  id: string;
  name: string;
  description: string;

  category:
    | "text"
    | "effects"
    | "background"
    | "cursor"
    | "scroll"
    | "card"
    | "navigation"
    | "button"
    | "media"
    | "loader"
    | "3d"
    | "experimental";

  tags: string[];

  engine:
    | "css"
    | "motion"
    | "gsap"
    | "svg"
    | "canvas"
    | "three"
    | "mixed";

  difficulty: "easy" | "medium" | "hard";

  status:
    | "draft"
    | "experimental"
    | "stable"
    | "deprecated";

  mobile: boolean;
  reducedMotion: boolean;
  dependencies: string[];
  inspiredBy?: string[];
};
```

---

# 10. Registry

Mọi component nên được đăng ký vào registry.

```ts
export const componentRegistry = [
  {
    id: "split-text",
    name: "Split Text",
    category: "text",
    loader: () =>
      import("@/components/text/split-text/SplitText"),
  },

  {
    id: "aurora",
    name: "Aurora",
    category: "background",
    loader: () =>
      import("@/components/backgrounds/aurora/Aurora"),
  },
];
```

Lợi ích:

- Search.
- Filter.
- Auto generate route.
- Auto generate menu.
- Auto generate component page.
- Lazy load.
- Count component.
- Tag.
- Sort.
- Featured.
- Favorites về sau.

---

# 11. Routing đề xuất

```text
/
├── /components
│   ├── /text
│   ├── /effects
│   ├── /backgrounds
│   ├── /cursor
│   ├── /scroll
│   ├── /cards
│   ├── /navigation
│   ├── /buttons
│   ├── /media
│   ├── /loaders
│   ├── /3d
│   └── /experimental
│
├── /components/:slug
├── /sections
├── /sections/:slug
├── /templates
├── /templates/:slug
├── /playground
└── /lab
```

---

# 12. Trang detail của component

Mỗi component nên có:

```text
Component Name

Description

[ LIVE PREVIEW ]

Controls
---------------------------------
Speed          [------o----]
Intensity      [---o-------]
Color          [#7c3aed]
Blur           [-----o-----]
Direction      [vertical v]

[ Reset ]

Variants
---------------------------------
Default
Soft
Strong
Dark
Light

Installation
---------------------------------

Usage
---------------------------------

Code
---------------------------------
[TSX] [CSS]

Dependencies
---------------------------------

Performance
---------------------------------

Accessibility
---------------------------------

Inspired by
---------------------------------
```

---

# 13. Source viewer

Vite hỗ trợ raw import.

Ví dụ:

```ts
import source from "./GlowBorder.tsx?raw";
```

Sau đó:

```tsx
<CodeBlock code={source} language="tsx" />
```

Nhờ vậy source hiển thị trên site luôn lấy đúng file production.

Không phải copy code sang file JSON thủ công.

---

# 14. Component gallery

Card:

```text
┌────────────────────────────────┐
│                                │
│        LIVE PREVIEW            │
│                                │
├────────────────────────────────┤
│ Glow Border                    │
│ CSS · Stable                   │
│ glow / card / border           │
└────────────────────────────────┘
```

Hover:

- preview animation.
- show engine.
- show performance level.
- show mobile support.
- open component page.

---

# 15. Search & filter

Filter nên có:

```text
Category
- All
- Text
- Background
- Scroll
- Cursor
- Card
- 3D

Engine
- CSS
- Motion
- GSAP
- Canvas
- Three

Status
- Stable
- Experimental

Difficulty
- Easy
- Medium
- Hard

Device
- Desktop
- Mobile
```

---

# 16. Theme system

Không hardcode màu trực tiếp trong hàng trăm component.

Ví dụ CSS variables:

```css
:root {
  --background: #050505;
  --foreground: #f8f8f8;

  --primary: #8b5cf6;
  --secondary: #06b6d4;
  --accent: #f43f5e;

  --surface: #111111;
  --surface-2: #181818;

  --border: rgba(255, 255, 255, 0.12);

  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 24px;

  --section-space: 120px;
}
```

---

# 17. Theme preset

```text
Dark Minimal
Web3
Cyber
Terminal
AI SaaS
Light Clean
Glass
Neon
Corporate
Retro
Monochrome
Editorial
Gaming
Luxury
Experimental
```

---

# 18. Animation tokens

```ts
export const animation = {
  duration: {
    fast: 0.15,
    normal: 0.3,
    slow: 0.6,
    hero: 1,
  },

  spring: {
    soft: {
      stiffness: 120,
      damping: 20,
    },

    snappy: {
      stiffness: 300,
      damping: 25,
    },
  },
};
```

Đừng để mỗi component tự nghĩ duration khác nhau.

---

# 19. Component primitives nên có trước

Đây là tầng thấp nhất.

```text
Container
Section
Stack
Grid
Cluster
Surface
GlassSurface
Glow
GlowBorder
Mask
Gradient
Noise
Overlay
Spotlight
Magnetic
Tilt
Reveal
Parallax
InView
Marquee
Portal
AspectRatio
```

---

# 20. Danh sách TEXT EFFECT COMPONENTS

Mỗi dòng dưới đây nên là một component độc lập.

## Reveal

- FadeText
- FadeUpText
- FadeDownText
- SlideText
- BlurText
- BlurReveal
- MaskRevealText
- ClipRevealText
- LineReveal
- WordReveal
- CharacterReveal
- StaggerText
- ScrollRevealText

## Split

- SplitText
- SplitWords
- SplitLines
- SplitChars
- SplitFlipText
- SplitFlapText
- SplitWaveText

## Typing

- TypewriterText
- TerminalTyping
- CursorTyping
- LoopTyping
- MultiPhraseTyping
- DeleteTyping

## Scramble / Decode

- ScrambleText
- DecodeText
- HackerText
- MatrixText
- RandomCharacterText
- GlitchDecode
- CipherText

## Morph

- MorphText
- WordMorph
- BlurMorph
- FlipWord
- RotatingWords
- ReplaceText
- TextLoop
- SlidingWords

## Gradient / Shine

- GradientText
- AnimatedGradientText
- ShimmerText
- ShineText
- GlowText
- NeonText
- MetallicText
- ChromeText
- RainbowText
- AuroraText

## 3D / Perspective

- Text3D
- TiltText
- PerspectiveText
- ExtrudeText
- DepthText
- Rotate3DText
- FloatingText
- ParallaxText

## Cursor reactive

- MouseFollowText
- MagneticText
- VariableProximityText
- TextRepel
- TextAttract
- DistortionText
- WaveHoverText

## Scroll based

- ScrollVelocityText
- ScrollScaleText
- ScrollOpacityText
- ScrollBlurText
- ScrollColorText
- ScrollStickyText
- ScrollHorizontalText
- ScrollRotateText

## Experimental

- ASCIIText
- PixelText
- LiquidText
- NoiseText
- CRTText
- VHSGlitchText
- OutlineFillText
- StrokeDrawText
- TextParticles
- DissolveText
- FireText
- PlasmaText
- ElasticText
- GooeyText

---

# 21. BACKGROUND COMPONENTS

## Gradient

- StaticGradient
- AnimatedGradient
- GradientMesh
- MovingGradient
- ConicGradient
- RadialGradient
- AuroraGradient
- GradientBlobs
- GradientWaves
- GradientNoise

## Grid

- GridBackground
- DotGrid
- AnimatedGrid
- PerspectiveGrid
- CyberGrid
- MovingGrid
- InfiniteGrid
- GridScan
- GridBeam
- GridGlow
- IsometricGrid

## Particles

- Particles
- FloatingParticles
- ConnectedParticles
- StarParticles
- DustParticles
- SnowParticles
- FireflyParticles
- PixelParticles
- MouseRepelParticles
- MouseAttractParticles
- ParticleTrail
- ParticleNetwork

## Lines

- FlowingLines
- WaveLines
- BeamLines
- LaserLines
- LightRays
- AnimatedBeams
- ThreadLines
- MagneticLines
- ScanLines
- DataStreamLines

## Noise

- NoiseBackground
- FilmGrain
- AnimatedNoise
- DitherBackground
- HalftoneBackground
- CRTNoise
- VHSNoise
- PaperTexture
- GrainGradient

## Blob

- BlobBackground
- LiquidBlob
- MorphingBlob
- GradientBlob
- GooeyBlob
- FloatingBlob
- MouseReactiveBlob
- WebGLBlob

## Light

- SpotlightBackground
- CursorSpotlight
- RadialGlow
- MovingGlow
- LightBeam
- LightPillar
- LightTunnel
- VolumetricLight
- NeonGlowBackground

## Space

- Starfield
- Galaxy
- Nebula
- Hyperspace
- WarpSpeed
- OrbitBackground
- BlackHole
- CosmicDust

## WebGL / Shader

- ShaderGradient
- PlasmaShader
- LiquidShader
- NoiseShader
- RippleShader
- DistortionShader
- ChromaticShader
- IridescentShader
- HologramShader
- SilkShader
- MetalShader
- GlassShader
- PixelShader
- DitherShader
- ReactionDiffusionShader

---

# 22. CURSOR COMPONENTS

- CustomCursor
- DotCursor
- RingCursor
- MagneticCursor
- BlobCursor
- GlowCursor
- SpotlightCursor
- TrailCursor
- TextCursor
- ImageCursor
- CharacterCursor
- SparkCursor
- StarCursor
- ParticleCursor
- SmokeCursor
- LiquidCursor
- PixelCursor
- CrosshairCursor
- TargetCursor
- GooeyCursor
- SpringCursor
- RainbowCursor
- SnowCursor
- FireflyCursor
- MeshCursor
- SwarmCursor
- DistortionCursor
- MagnifierCursor

---

# 23. HOVER EFFECT COMPONENTS

- HoverScale
- HoverLift
- HoverTilt
- HoverRotate
- HoverGlow
- HoverBorderGlow
- HoverSpotlight
- HoverGradient
- HoverShine
- HoverGlare
- HoverRipple
- HoverMagnetic
- HoverDistortion
- HoverReveal
- HoverImageZoom
- HoverImagePan
- HoverImageMask
- HoverTextSwap
- HoverTextSlide
- HoverIconMove
- HoverUnderline
- HoverBackgroundFill
- HoverBorderDraw
- HoverPixelate
- HoverBlur
- HoverGlass
- Hover3D
- HoverParallax

---

# 24. CARD COMPONENTS

- BasicCard
- GlassCard
- FrostedCard
- GlowCard
- SpotlightCard
- TiltCard
- MagneticCard
- BorderBeamCard
- GradientBorderCard
- ShineCard
- GlareCard
- HolographicCard
- NeonCard
- PixelCard
- FlipCard
- ExpandCard
- MorphCard
- StackCard
- SwipeCard
- DragCard
- ParallaxCard
- 3DCard
- PerspectiveCard
- ProductCard
- ProfileCard
- ProjectCard
- FeatureCard
- StatCard
- TestimonialCard
- PricingCard
- TerminalCard
- CodeCard
- ImageRevealCard
- VideoCard

---

# 25. BUTTON COMPONENTS

- PrimaryButton
- GhostButton
- OutlineButton
- GradientButton
- GlowButton
- NeonButton
- MagneticButton
- RippleButton
- ShineButton
- ShimmerButton
- BorderBeamButton
- SpotlightButton
- GooeyButton
- MorphButton
- ElasticButton
- SpringButton
- HoldButton
- ProgressButton
- SwipeFillButton
- TextSlideButton
- IconSlideButton
- ArrowButton
- PixelButton
- TerminalButton
- GlassButton
- LiquidButton
- 3DButton

---

# 26. NAVIGATION COMPONENTS

- Navbar
- FloatingNavbar
- GlassNavbar
- StickyNavbar
- HideOnScrollNavbar
- MorphNavbar
- DockNavbar
- PillNavbar
- MegaMenu
- DropdownNav
- GooeyNav
- MagneticNav
- CursorNav
- Sidebar
- AnimatedSidebar
- CollapsibleSidebar
- MobileDrawer
- FullscreenMenu
- StaggeredMenu
- CircularMenu
- RadialMenu
- CommandMenu
- Breadcrumb
- AnimatedTabs
- ImageTabs
- ScrollSpyNav
- SectionIndicator
- PageProgressNav

---

# 27. SCROLL COMPONENTS

- ScrollProgress
- ScrollReveal
- ScrollFade
- ScrollBlur
- ScrollScale
- ScrollRotate
- ScrollParallax
- ScrollVelocity
- ScrollSkew
- ScrollColorChange
- ScrollBackgroundChange
- ScrollTextReveal
- ScrollImageReveal
- ScrollMaskReveal
- ScrollHorizontal
- ScrollStack
- ScrollCards
- ScrollPin
- StickySection
- StickyStory
- ScrollTimeline
- ScrollSnapSection
- InfiniteScrollVisual
- MarqueeOnScroll
- DirectionAwareScroll
- ScrollCounter
- ScrollNumber
- ScrollSVGPath
- ScrollLineDraw
- Scroll3DScene

---

# 28. IMAGE / MEDIA COMPONENTS

- ImageReveal
- ImageMaskReveal
- ImageClipReveal
- ImageCurtain
- ImageZoom
- ImageParallax
- ImageTilt
- ImageDistortion
- ImageRipple
- ImagePixelate
- ImageDither
- ImageTrail
- ImageMouseTrail
- ImageCompare
- ImageMagnifier
- ImageSpotlight
- ImageCarousel
- DepthCarousel
- InfiniteCarousel
- CoverflowCarousel
- StackedCarousel
- CircularGallery
- MasonryGallery
- DomeGallery
- HorizontalGallery
- VideoMask
- VideoReveal
- HeroVideo
- VideoScrub
- ScrollVideo
- DeviceMockup

---

# 29. LOADER COMPONENTS

- Spinner
- DotLoader
- PulseLoader
- WaveLoader
- RingLoader
- OrbitLoader
- GridLoader
- PixelLoader
- TerminalLoader
- ProgressLoader
- CircularProgress
- LogoLoader
- TextLoader
- Skeleton
- ShimmerSkeleton
- BlurLoader
- MorphLoader
- LiquidLoader
- GooeyLoader
- ParticleLoader
- 3DLoader

---

# 30. DECORATIVE COMPONENTS

- Badge
- AnimatedBadge
- StatusDot
- GradientDivider
- GlowDivider
- BeamDivider
- AnimatedUnderline
- CornerDecoration
- GridDecoration
- FloatingShape
- FloatingIcon
- Sparkles
- Meteors
- OrbitingIcons
- AnimatedStars
- NoiseOverlay
- ScanlineOverlay
- Vignette
- ProgressiveBlur
- GradientBlur
- LightLeak

---

# 31. DATA / DISPLAY EFFECTS

Dù không tập trung dashboard, vẫn có thể có:

- CountUp
- RollingNumber
- SlotNumber
- AnimatedCounter
- Odometer
- NumberTicker
- ProgressRing
- AnimatedProgressBar
- CircularMeter
- Gauge
- AnimatedChartWrapper
- Sparkline
- ActivityPulse
- StatusWave

---

# 32. 3D COMPONENTS

Chỉ load khi cần.

- ModelViewer
- FloatingModel
- AutoRotateModel
- InteractiveModel
- GlassSphere
- DistortedSphere
- Blob3D
- TorusKnot
- ParticleSphere
- Globe
- InteractiveGlobe
- OrbitScene
- Product3D
- Device3D
- Text3DScene
- Card3DScene
- Tunnel3D
- InfiniteRoom
- ShaderPlane
- ReflectiveFloor
- HologramModel
- ScrollControlledScene
- MouseControlledScene

---

# 33. SECTION LIBRARY

Component riêng chưa đủ. Cần section để build site nhanh.

## Hero

- HeroMinimal
- HeroCentered
- HeroSplit
- HeroGradient
- HeroAurora
- HeroGrid
- HeroParticles
- HeroSpotlight
- HeroVideo
- Hero3D
- HeroWeb3
- HeroAI
- HeroSaaS
- HeroPortfolio
- HeroCorporate
- HeroSecurity
- HeroTerminal
- HeroExperimental

## Feature

- FeatureGrid
- FeatureBento
- FeatureCards
- FeatureAlternating
- FeatureSticky
- FeatureTimeline
- FeatureScrollStory
- FeatureTabs
- FeatureShowcase
- FeatureVideo

## Social proof

- LogoCloud
- InfiniteLogoCloud
- TestimonialsGrid
- TestimonialsCarousel
- TestimonialsMarquee
- ReviewsWall
- StatsSection
- MetricsSection

## Product

- ProductShowcase
- AppScreenshot
- BrowserMockup
- DeviceMockup
- IntegrationMap
- AnimatedBeamIntegrations
- WorkflowSection

## Content

- AboutSection
- MissionSection
- TimelineSection
- RoadmapSection
- TeamSection
- BlogPreview
- GallerySection
- FAQSection

## Conversion

- PricingSection
- CTASection
- NewsletterSection
- DownloadSection
- WaitlistSection
- ContactSection

## Ending

- FooterMinimal
- FooterMega
- FooterGradient
- FooterAnimated
- FooterWeb3
- FooterTerminal

---

# 34. Template Library

## Web3 Launch

```text
Navbar
Hero Web3
Token/Project stats
Feature Bento
Ecosystem
Roadmap
Partners
Community CTA
Footer
```

## AI SaaS

```text
Navbar
Hero AI
Logo Cloud
Product Demo
Features
Workflow
Integrations
Testimonials
Pricing
FAQ
CTA
Footer
```

## Developer Portfolio

```text
Intro
About
Skills
Projects
Experience
GitHub/Work
Contact
Footer
```

## Agency

```text
Hero
Clients
Services
Selected Work
Process
Testimonials
Team
CTA
Footer
```

## Product Landing

```text
Hero
Product visual
Features
Use cases
Comparison
Reviews
Pricing
FAQ
CTA
```

## Security

```text
Hero
Trust badges
Capabilities
Security architecture
Stats
Integrations
Compliance
CTA
```

## Corporate

```text
Header
Hero
Company intro
Services
Numbers
Projects
News
Contact
Footer
```

---

# 35. Playground

Playground cực quan trọng.

```text
┌──────────────────────────────┬──────────────────┐
│                              │ Controls         │
│                              │                  │
│       LIVE COMPONENT         │ Speed            │
│                              │ Intensity        │
│                              │ Blur             │
│                              │ Color            │
│                              │ Radius           │
│                              │                  │
├──────────────────────────────┴──────────────────┤
│ Generated Props                                  │
│                                                  │
│ <Aurora speed={1.2} intensity={0.7} />          │
│                                                  │
│ [Copy]                                           │
└─────────────────────────────────────────────────┘
```

Có thể thêm:

- background color picker.
- device preview.
- light/dark.
- FPS display.
- reduced motion toggle.
- reset.
- randomize.
- copy props.
- copy code.

---

# 36. LAB

Các effect thử nghiệm không production-ready đưa vào `/lab`.

Ví dụ:

- WebGL shader.
- Experimental cursor.
- Heavy particle.
- Fluid simulation.
- Audio reactive.
- Camera reactive.
- Physics.
- WebGPU.
- Generative art.

Trạng thái:

```text
stable
experimental
lab
deprecated
```

---

# 37. Naming convention

## Folder

```text
kebab-case
```

Ví dụ:

```text
glow-border
split-text
mouse-trail
animated-grid
```

## React component

```text
PascalCase
```

Ví dụ:

```text
GlowBorder
SplitText
MouseTrail
AnimatedGrid
```

---

# 38. Props convention

Mỗi effect nên cố gắng dùng một pattern tương tự:

```ts
type EffectProps = {
  className?: string;

  speed?: number;
  intensity?: number;
  opacity?: number;

  color?: string;
  secondaryColor?: string;

  disabled?: boolean;
  pauseOnHover?: boolean;

  children?: React.ReactNode;
};
```

Không nên mỗi component dùng cách gọi khác nhau cho cùng một khái niệm:

```text
speed
velocity
animationSpeed
rate
durationSpeed
```

Chọn một convention.

---

# 39. Controlled performance level

Metadata:

```ts
performance: "light" | "medium" | "heavy";
```

Ví dụ:

```text
CSS glow        light
Motion tilt     light
GSAP timeline   medium
Canvas particle medium
Three globe     heavy
Fluid shader    heavy
```

Gallery có thể hiển thị biểu tượng.

---

# 40. Lazy loading

Không import toàn bộ effect vào bundle đầu.

Sai:

```ts
import Aurora from "...";
import Globe from "...";
import Particle from "...";
import Fluid from "...";
```

Nên:

```ts
const Aurora = lazy(() => import("./Aurora"));
```

Đặc biệt với:

- Three.js.
- GSAP effect nặng.
- Canvas.
- shader.
- video.
- models.

---

# 41. Reduced motion

Phải support:

```css
@media (prefers-reduced-motion: reduce) {
  /* disable hoặc giảm animation */
}
```

Hoặc Motion:

```ts
const shouldReduceMotion = useReducedMotion();
```

Effect không được ép animation mạnh với user đã bật reduced-motion.

---

# 42. Mobile strategy

Không phải effect desktop nào cũng chạy trên mobile.

Metadata:

```ts
mobile: true
```

hoặc:

```ts
mobileMode: "full" | "reduced" | "disabled";
```

Ví dụ:

```text
Aurora          full
CursorTrail     disabled
HeavyParticles  reduced
3D Globe        reduced
HoverTilt       disabled/touch fallback
```

---

# 43. CSS isolation

Effect nào có CSS phức tạp nên có file riêng.

```text
GlowBorder.tsx
glow-border.css
```

Không đổ tất cả animation vào `globals.css`.

`globals.css` chỉ nên chứa:

- reset.
- typography.
- CSS variables.
- base background.
- utilities chung.

---

# 44. Reuse effect primitive

Ví dụ `Spotlight` không nên chỉ tồn tại trong `SpotlightCard`.

Tạo:

```tsx
<Spotlight>
  <Card />
</Spotlight>
```

Có thể reuse:

```tsx
<Spotlight>
  <Button />
</Spotlight>
```

```tsx
<Spotlight>
  <Hero />
</Spotlight>
```

---

# 45. Composition

Ví dụ card:

```tsx
<Tilt>
  <Spotlight>
    <GlowBorder>
      <Card />
    </GlowBorder>
  </Spotlight>
</Tilt>
```

Đây là lý do nên tách effect nhỏ.

---

# 46. Không copy nguyên style của nguồn tham khảo

Workflow tốt:

```text
Reference
↓
Hiểu kỹ thuật
↓
Viết lại / chỉnh logic
↓
Chuẩn hóa props
↓
Đổi visual
↓
Đưa vào Chaos UI
```

Mục tiêu cuối cùng là:

```text
Chaos UI style
```

không phải:

```text
ReactBits clone
```

---

# 47. License

Trước khi copy source từ bất kỳ library nào:

- Kiểm tra license.
- Kiểm tra commercial use.
- Kiểm tra redistribution.
- Kiểm tra attribution.
- Kiểm tra có được bán template chứa source hay không.
- Lưu URL nguồn vào metadata nếu component có nguồn cảm hứng trực tiếp.

Ví dụ:

```ts
inspiredBy: [
  "https://reactbits.dev/...",
];
```

---

# 48. Vercel deployment

Vite + React có thể deploy trực tiếp lên Vercel.

Build:

```bash
npm run build
```

Output mặc định:

```text
dist/
```

---

# 49. SPA routing trên Vercel

Nếu dùng React Router với route như:

```text
/components/aurora
/templates/web3
```

nên có `vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Để refresh trực tiếp route không bị 404.

---

# 50. Git workflow

```text
main
│
├── feat/text-effects
├── feat/background-aurora
├── feat/card-tilt
└── feat/template-web3
```

Mỗi effect commit riêng.

Ví dụ:

```text
feat(text): add SplitText
feat(background): add Aurora
feat(card): add SpotlightCard
fix(cursor): reduce mobile CPU usage
perf(particles): cap device pixel ratio
```

---

# 51. Roadmap giai đoạn 1

Mục tiêu: có bộ usable trước.

## Core

- Container
- Section
- Button
- Card
- Badge
- Navbar
- Footer

## Text

- SplitText
- BlurText
- GradientText
- TypewriterText
- ScrambleText
- ScrollRevealText

## Effects

- GlowBorder
- Spotlight
- Magnetic
- Tilt
- Shine
- Ripple
- ProgressiveBlur

## Background

- Aurora
- Grid
- DotGrid
- Particles
- Noise
- SpotlightBackground

## Scroll

- FadeUp
- ScrollReveal
- Parallax
- ScrollProgress
- StickySection

Khoảng 25–30 component.

---

# 52. Roadmap giai đoạn 2

- Search.
- Filter.
- component detail page.
- source viewer.
- copy code.
- props playground.
- section gallery.
- theme presets.

Khoảng 50–70 component.

---

# 53. Roadmap giai đoạn 3

- GSAP.
- smooth scroll.
- advanced cursor.
- advanced gallery.
- templates.
- Web3 template.
- AI SaaS template.
- Portfolio template.

Khoảng 80–120 component.

---

# 54. Roadmap giai đoạn 4

- Three.js.
- R3F.
- shaders.
- 3D.
- experimental lab.
- registry CLI / shadcn registry.

---

# 55. Có thể làm shadcn-compatible registry

Không bắt buộc lúc đầu.

Sau này có thể dùng:

```bash
npx shadcn@latest add @chaos-ui/aurora
```

hoặc URL:

```bash
npx shadcn@latest add https://chaos-ui.vercel.app/r/aurora.json
```

shadcn hiện hỗ trợ custom registry và registry có thể được host bằng Vite/static JSON.

---

# 56. registry.json idea

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "chaos-ui",
  "homepage": "https://chaos-ui.vercel.app",
  "items": [
    {
      "name": "aurora",
      "type": "registry:component",
      "title": "Aurora",
      "description": "Animated aurora background.",
      "dependencies": ["motion"],
      "files": [
        {
          "path": "src/components/backgrounds/aurora/Aurora.tsx",
          "type": "registry:component"
        }
      ]
    }
  ]
}
```

---

# 57. Design direction đề xuất cho chính Chaos UI

Trang gallery nên tương đối sạch.

Không nên cho 20 hiệu ứng chạy cùng lúc.

Style:

```text
Dark neutral background
+
white typography
+
1 accent color
+
thin border
+
large preview areas
+
motion vừa đủ
```

Component preview mới là nơi effect tỏa sáng.

---

# 58. Home page đề xuất

```text
CHAOS UI

Creative components,
motion and experiments
for modern interfaces.

[Explore Components]
[View Templates]

--------------------------------

Featured
[ Aurora ]
[ Split Text ]
[ Spotlight Card ]
[ Cursor Trail ]

--------------------------------

Categories

Text
Background
Interaction
Scroll
3D
Sections
Templates

--------------------------------

Latest Experiments

--------------------------------

Templates

Web3
AI SaaS
Portfolio

--------------------------------

GitHub
```

---

# 59. Navigation đề xuất

```text
Logo

Components
Effects
Backgrounds
Sections
Templates
Playground
Lab

Search

GitHub
Theme
```

---

# 60. Component quality checklist

Mỗi component trước khi chuyển `stable`:

- [ ] Có TypeScript.
- [ ] Có `className`.
- [ ] Không hardcode kích thước vô lý.
- [ ] Responsive.
- [ ] Không lỗi mobile.
- [ ] Có reduced-motion.
- [ ] Có clean-up event listener.
- [ ] Có clean-up RAF.
- [ ] Có clean-up GSAP context.
- [ ] Không memory leak.
- [ ] Không tạo requestAnimationFrame thừa.
- [ ] Không animate layout property khi có thể animate transform.
- [ ] Không chạy effect khi component out of view nếu effect nặng.
- [ ] Có demo.
- [ ] Có metadata.
- [ ] Có dependencies.
- [ ] Có source reference.
- [ ] Có performance label.
- [ ] Props hợp lý.
- [ ] Không phụ thuộc app-specific data.

---

# 61. Performance checklist

## Ưu tiên animate

```text
transform
opacity
filter (có kiểm soát)
```

Hạn chế animation liên tục:

```text
width
height
top
left
box-shadow cực lớn
filter blur cực nặng
```

## Canvas / WebGL

- Pause khi tab hidden.
- Pause khi out of viewport.
- Cap DPR.
- Giảm particle trên mobile.
- Cleanup scene.
- Dispose geometry.
- Dispose material.
- Dispose texture.
- Cancel RAF.

---

# 62. Bundle strategy

Không để homepage load:

```text
Three.js
GSAP
all shaders
all templates
all demo source
```

Dùng:

- dynamic import.
- lazy.
- route splitting.
- component-level splitting.

---

# 63. Asset strategy

```text
public/
├── textures/
├── images/
├── videos/
└── models/
```

Không embed video 20 MB vào bundle JS.

Model:

```text
.glb
.gltf
```

Texture nên optimize:

```text
webp
avif
ktx2 nếu 3D cần
```

---

# 64. Accessibility

Hiệu ứng đẹp nhưng không được phá UX.

Luôn kiểm tra:

- contrast.
- keyboard.
- focus.
- reduced motion.
- aria.
- semantic HTML.
- touch target.
- scroll trap.
- cursor effect không che content.

---

# 65. Component inspiration categories

Khi thấy effect hay trên site khác, classify trước:

```text
Text
Background
Cursor
Hover
Scroll
Card
Navigation
Media
Transition
Loader
Decorative
3D
Experimental
```

Sau đó mới đưa vào backlog.

---

# 66. Backlog format

```md
## Aurora

Status: todo
Category: background
Engine: WebGL / CSS / Motion
Reference:
- ...
Idea:
- ...
Props:
- speed
- intensity
- colors
Mobile:
- reduced
```

---

# 67. Link tham khảo — Animated React UI

## React Bits

https://reactbits.dev/

Rất sát với mục tiêu Chaos UI.

Tham khảo:

- text animation.
- background.
- cursor.
- card.
- gallery.
- effect organization.
- live preview.
- props.
- component index.

Index:

https://reactbits.dev/get-started/index

Tools:

https://reactbits.dev/tools

GitHub:

https://github.com/DavidHDev/react-bits

---

## Aceternity UI

https://ui.aceternity.com/

Dùng để nghiên cứu:

- hero.
- spotlight.
- beams.
- grid.
- 3D card.
- parallax.
- animated background.
- motion-heavy landing page.

---

## Magic UI

https://magicui.design/

Components:

https://magicui.design/docs/components

Dùng để nghiên cứu:

- clean motion.
- bento.
- animated beam.
- marquee.
- particles.
- border beam.
- text effect.
- landing page blocks.

---

## Motion Primitives

https://motion-primitives.com/

Pro examples:

https://pro.motion-primitives.com/

Templates:

https://pro.motion-primitives.com/templates

Điểm nên học nhất:

- primitive architecture.
- compose effect.
- motion API.
- cách giữ component nhỏ.

---

## 21st.dev

https://21st.dev/

Kho community React component cực lớn.

Dùng để:

- săn idea.
- compare cách implement.
- tìm card.
- hero.
- background.
- cursor.
- form.
- dashboard.
- visual effects.

---

## UI Layouts

https://www.ui-layouts.com/

Components:

https://www.ui-layouts.com/components

Có nhiều:

- animation.
- scroll.
- R3F.
- cursor.
- image effects.
- cards.
- galleries.
- code viewer.
- hero blocks.

Cursor collection:

https://cursify.ui-layouts.com/

---

## Animata

https://animata.design/

Animated React components / interactions để tham khảo.

---

## Cult UI

https://www.cult-ui.com/

Creative components và interaction.

---

## Origin UI

https://originui.com/

Nhiều component production-oriented, forms và interaction.

---

## Animate UI

https://animate-ui.com/

Animation-first component patterns trên hệ shadcn.

---

## Hover.dev

https://hover.dev/

Rất tốt để tham khảo:

- hover interactions.
- cards.
- navigation.
- text effects.
- CTA.
- landing components.

---

## Kokonut UI

https://kokonutui.com/

Tham khảo component visual / shadcn ecosystem.

---

## Spectrum UI

https://ui.spectrumhq.in/

Animated React components + shadcn style.

---

# 68. Link tham khảo — Core UI / primitives

## shadcn/ui

https://ui.shadcn.com/

Components:

https://ui.shadcn.com/docs/components

Registry:

https://ui.shadcn.com/docs/registry

Custom registry:

https://ui.shadcn.com/docs/registry/getting-started

Rất đáng nghiên cứu để sau này Chaos UI có:

```bash
npx shadcn add @chaos-ui/component
```

---

## Radix UI

https://www.radix-ui.com/

Primitives:

https://www.radix-ui.com/primitives

Dùng cho:

- dialog.
- popover.
- dropdown.
- tooltip.
- accordion.
- tabs.
- accessibility.

---

## Base UI

https://base-ui.com/

Headless components, đáng tham khảo architecture.

---

## Headless UI

https://headlessui.com/

---

## React Aria

https://react-spectrum.adobe.com/react-aria/

Rất tốt để nghiên cứu accessibility.

---

## Ark UI

https://ark-ui.com/

Headless component patterns.

---

## HeroUI

https://www.heroui.com/

---

## Mantine

https://mantine.dev/

---

## Chakra UI

https://chakra-ui.com/

---

## MUI

https://mui.com/

---

## Flowbite React

https://flowbite-react.com/

---

## daisyUI

https://daisyui.com/

---

## Tailwind Plus

https://tailwindcss.com/plus

Dùng để tham khảo layout production.

---

# 69. Link tham khảo — Animation engine

## Motion

https://motion.dev/

React docs:

https://motion.dev/docs/react

Scroll:

https://motion.dev/docs/react-scroll-animations

Layout animation:

https://motion.dev/docs/react-layout-animations

Đây nên là animation engine chính.

---

## GSAP

https://gsap.com/

Docs:

https://gsap.com/docs/v3/

ScrollTrigger:

https://gsap.com/docs/v3/Plugins/ScrollTrigger/

Dùng khi:

- pin section.
- scrub.
- timeline.
- storytelling.
- horizontal scroll.
- complex sequences.

---

## Lenis

https://lenis.darkroom.engineering/

Smooth scroll.

Chỉ thêm khi thực sự cần.

---

## React Use Gesture

https://use-gesture.netlify.app/

Dùng để nghiên cứu:

- drag.
- pinch.
- wheel.
- gesture.

---

## Auto Animate

https://auto-animate.formkit.com/

Animation layout đơn giản.

---

# 70. Link tham khảo — Three.js / WebGL / shaders

## Three.js

https://threejs.org/

Examples:

https://threejs.org/examples/

Docs:

https://threejs.org/docs/

---

## React Three Fiber

https://r3f.docs.pmnd.rs/

---

## Drei

https://github.com/pmndrs/drei

Helper components cho R3F.

---

## pmndrs

https://pmnd.rs/

Nhiều project React graphics đáng tham khảo.

---

## Theatre.js

https://www.theatrejs.com/

Animation sequence / 3D animation tooling.

---

## Spline

https://spline.design/

3D scene inspiration / embed / asset.

---

## Shader Gradient

https://www.shadergradient.co/

Gradient shader inspiration.

---

## Shadertoy

https://www.shadertoy.com/

Kho shader cực lớn.

Không copy shader bừa; kiểm tra license.

---

## GLSL Sandbox

http://glslsandbox.com/

Shader experiments.

---

## The Book of Shaders

https://thebookofshaders.com/

Nguồn học shader cực tốt.

---

## WebGL Fundamentals

https://webglfundamentals.org/

---

# 71. Link tham khảo — CSS effect / easing / animation

## Easings

https://easings.net/

---

## Cubic Bezier

https://cubic-bezier.com/

---

## Keyframes

https://keyframes.app/

---

## Animista

https://animista.net/

CSS animation generator.

---

## CSS Gradient

https://cssgradient.io/

---

## Gradient Style

https://gradient.style/

---

## Hero Patterns

https://heropatterns.com/

---

## Pattern Monster

https://pattern.monster/

---

## CSS Loaders

https://css-loaders.com/

Loader inspiration.

---

## Loading.io

https://loading.io/

---

# 72. Link tham khảo — Web design inspiration

## Recent / Godly

https://godly.design/

Website gallery:

https://godly.design/sites/

Dùng để săn:

- hero.
- typography.
- motion.
- creative developer portfolio.
- landing.
- studio.
- SaaS.

---

## Awwwards

https://www.awwwards.com/

Rất tốt cho:

- animation.
- creative dev.
- WebGL.
- agency.
- experimental web.

---

## Lapa Ninja

https://www.lapa.ninja/

Kho landing page lớn.

Dùng để nghiên cứu:

- section order.
- hero.
- CTA.
- typography.
- SaaS.
- portfolio.
- Web3.
- product page.

---

## Land-book

https://land-book.com/

---

## One Page Love

https://onepagelove.com/

---

## SiteInspire

https://www.siteinspire.com/

---

## Minimal Gallery

https://minimal.gallery/

---

## SaaSFrame

https://www.saasframe.io/

Rất tốt cho SaaS sections.

---

## Mobbin

https://mobbin.com/

Nghiên cứu product UI / patterns.

---

## Refero

https://refero.design/

UI reference library.

---

## Page Flows

https://pageflows.com/

Product flow / interaction reference.

---

## Collect UI

https://collectui.com/

---

## Curated Design

https://www.curated.design/

---

## Nicely Done

https://nicelydone.club/

---

## Dark Design

https://www.dark.design/

Dark website inspiration.

---

# 73. Link tham khảo — Section-specific inspiration

## Footer Design

https://www.footer.design/

---

## Navbar Gallery

https://www.navbar.gallery/

---

## Landings

https://landings.dev/

---

## SaaS landing inspiration

https://www.saasframe.io/

---

# 74. Link tham khảo — Template marketplace

Không nhất thiết mua. Dùng để xem cấu trúc.

## Vercel Templates

https://vercel.com/templates

Vite React starter:

https://vercel.com/templates/template/vite-react

---

## Framer Marketplace

https://www.framer.com/marketplace/

---

## Webflow Templates

https://webflow.com/templates

---

## Tailwind Plus Templates

https://tailwindcss.com/plus/templates

---

## ThemeForest

https://themeforest.net/

Dùng chủ yếu để xem:

- page structure.
- niche.
- component composition.

Không lấy source nếu license không cho.

---

# 75. Link tham khảo — Typography

## Google Fonts

https://fonts.google.com/

---

## Fontshare

https://www.fontshare.com/

---

## Typewolf

https://www.typewolf.com/

---

## Type Scale

https://typescale.com/

---

## Fonts In Use

https://fontsinuse.com/

---

# 76. Link tham khảo — Icons

## Lucide

https://lucide.dev/

Ưu tiên mặc định cho Chaos UI.

---

## Iconify

https://iconify.design/

---

## Phosphor Icons

https://phosphoricons.com/

---

## Heroicons

https://heroicons.com/

---

## Radix Icons

https://www.radix-ui.com/icons

---

## Simple Icons

https://simpleicons.org/

Brand icons.

---

# 77. Link tham khảo — Color

## Realtime Colors

https://www.realtimecolors.com/

---

## Coolors

https://coolors.co/

---

## Color Hunt

https://colorhunt.co/

---

## Happy Hues

https://www.happyhues.co/

---

# 78. Link tham khảo — SVG

## SVG Repo

https://www.svgrepo.com/

---

## SVGOMG

https://jakearchibald.github.io/svgomg/

Optimize SVG.

---

## Haikei

https://haikei.app/

Generate blob/waves/background SVG.

---

## Get Waves

https://getwaves.io/

---

# 79. Link tham khảo — assets / textures

## Transparent Textures

https://www.transparenttextures.com/

---

## ambientCG

https://ambientcg.com/

Textures cho 3D.

---

## Poly Haven

https://polyhaven.com/

HDRI / textures / models.

---

# 80. Link tham khảo — performance

## PageSpeed Insights

https://pagespeed.web.dev/

---

## WebPageTest

https://www.webpagetest.org/

---

## Chrome Lighthouse

https://developer.chrome.com/docs/lighthouse/

---

## web.dev performance

https://web.dev/performance/

---

# 81. Link tham khảo — Vite / React / Vercel

## Vite

https://vite.dev/

Guide:

https://vite.dev/guide/

---

## React

https://react.dev/

---

## React Router

https://reactrouter.com/

---

## Tailwind CSS

https://tailwindcss.com/

Docs:

https://tailwindcss.com/docs

---

## Vercel

https://vercel.com/

Docs:

https://vercel.com/docs

Templates:

https://vercel.com/templates

---

# 82. Những nguồn nên ưu tiên nhất

Nếu không muốn mở quá nhiều trang, ưu tiên 12 nguồn này:

```text
1. React Bits
   https://reactbits.dev/

2. Aceternity UI
   https://ui.aceternity.com/

3. Magic UI
   https://magicui.design/

4. Motion Primitives
   https://motion-primitives.com/

5. 21st.dev
   https://21st.dev/

6. UI Layouts
   https://www.ui-layouts.com/

7. shadcn/ui
   https://ui.shadcn.com/

8. Motion
   https://motion.dev/

9. GSAP
   https://gsap.com/

10. Three.js Examples
    https://threejs.org/examples/

11. Godly
    https://godly.design/

12. Lapa Ninja
    https://www.lapa.ninja/
```

---

# 83. Workflow khi thêm một effect mới

Ví dụ thấy một effect hay.

## Bước 1

Lưu reference.

```text
https://...
```

## Bước 2

Phân loại.

```text
Category: background
Engine: motion
Performance: medium
```

## Bước 3

Tạo folder.

```text
src/components/backgrounds/new-effect/
```

## Bước 4

Tạo production component.

```text
NewEffect.tsx
```

## Bước 5

Chuẩn hóa props.

## Bước 6

Tạo demo.

```text
NewEffect.demo.tsx
```

## Bước 7

Tạo metadata.

```text
NewEffect.meta.ts
```

## Bước 8

Đăng ký registry.

## Bước 9

Test:

- desktop.
- mobile.
- resize.
- scroll.
- dark/light.
- reduced motion.
- performance.

## Bước 10

Đánh dấu:

```text
experimental
```

Sau khi ổn:

```text
stable
```

---

# 84. Definition of Done cho một effect

Một effect chỉ được xem là hoàn thành khi:

```text
[✓] Component độc lập
[✓] TypeScript
[✓] Props
[✓] Responsive
[✓] Demo
[✓] Metadata
[✓] Registry
[✓] Source viewer
[✓] Reference URL
[✓] Reduced motion
[✓] Cleanup
[✓] Performance test
[✓] Mobile test
```

---

# 85. Mục tiêu dài hạn

Chaos UI cuối cùng có thể trở thành:

```text
CHAOS UI
│
├── 100+ Effects
├── 50+ Components
├── 50+ Sections
├── 10+ Templates
├── Playground
├── Shader Lab
├── 3D Lab
├── Custom Registry
└── Personal Starter
```

Sau này tạo project mới:

```bash
npm create vite@latest project-x -- --template react-ts
```

và copy/install đúng những thứ cần:

```text
Navbar
HeroWeb3
Aurora
SplitText
GlowCard
Roadmap
CTA
Footer
```

Không phải viết lại toàn bộ UI.

---

# 86. Nguyên tắc cuối cùng

```text
Không chạy theo số lượng component.
```

Ưu tiên:

```text
đẹp
+
reusable
+
nhẹ
+
dễ sửa
+
props rõ
+
mobile tốt
+
không phụ thuộc project
```

30 component tốt đáng giá hơn 300 component copy nguyên từ nhiều library khác nhau.

Mục tiêu không phải xây thư viện lớn nhất.

Mục tiêu là xây:

> **bộ FE component/effect mà bản thân muốn dùng lại trong mọi project.**

---

# 87. Suggested initial milestone

Phiên bản `v0.1`:

```text
Core                 8
Text Effects        10
Backgrounds         10
Hover/Interaction   10
Cards                8
Scroll               8
Navigation           4
Sections            10
Templates            2
--------------------------------
Tổng                ~70 items
```

Sau đó mới mở rộng sang:

```text
Canvas
Three.js
Shaders
Advanced GSAP
Experimental
```

---

# 88. Nguồn đã kiểm tra khi lập blueprint này

Các nguồn chính được dùng để đối chiếu kiến trúc và hướng triển khai:

- React Bits: https://reactbits.dev/
- React Bits index: https://reactbits.dev/get-started/index
- Magic UI: https://magicui.design/
- Magic UI components: https://magicui.design/docs/components
- UI Layouts: https://www.ui-layouts.com/components
- Motion for React: https://motion.dev/docs/react
- Motion scroll animation: https://motion.dev/docs/react-scroll-animations
- Vite: https://vite.dev/guide/
- shadcn registry: https://ui.shadcn.com/docs/registry
- shadcn custom registry: https://ui.shadcn.com/docs/registry/getting-started
- Vercel Vite React template: https://vercel.com/templates/template/vite-react
- Godly design gallery: https://godly.design/sites/
- Lapa Ninja: https://www.lapa.ninja/
- Name that UI : https://namethatui.com/
---

_Last update: 2026-08-21_
