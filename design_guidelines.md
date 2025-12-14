# Design Guidelines - 개별 영상 구매 강의 플랫폼

## Design Approach

**Hybrid Reference-Based Strategy**: Drawing inspiration from YouTube's familiar video interface patterns, Udemy's course structure, combined with Notion's warm accessibility and Linear's modern typography. The design balances professional polish with approachable warmth through fabric textures and rounded elements.

**Core Design Principles**:
1. **Welcoming Accessibility**: Reduce visual friction for both creators and learners
2. **Content Harmony**: Gracefully accommodate varying quality of user-generated thumbnails/videos
3. **Warm Modernism**: Clean interfaces softened by fabric textures and rounded corners
4. **Trust Through Clarity**: Transparent token economy and clear video-by-video value

---

## Typography System

**Primary Font**: Inter (Google Fonts) - clean, readable, modern
**Accent Font**: Outfit (Google Fonts) - friendly, rounded for headings

**Hierarchy**:
- Hero Headlines: Outfit, 48-64px (text-5xl to text-6xl), font-bold
- Section Headings: Outfit, 32-40px (text-3xl to text-4xl), font-semibold
- Card Titles: Inter, 18-20px (text-lg to text-xl), font-semibold
- Body Text: Inter, 16px (text-base), font-normal
- Captions/Metadata: Inter, 14px (text-sm), font-normal
- Button Text: Inter, 16px (text-base), font-medium

---

## Layout System

**Spacing Primitives**: Tailwind units of **2, 4, 8, 12, 16** (e.g., p-2, m-4, gap-8, py-12, px-16)

**Grid Structure**:
- Desktop: max-w-7xl container with 24-column flexible grid
- Tablet: max-w-4xl, 12-column grid
- Mobile: max-w-full with px-4, single column

**Sectional Rhythm**:
- Large sections: py-16 to py-24
- Medium sections: py-12 to py-16
- Component spacing: gap-8 to gap-12
- Card internal padding: p-6 to p-8

---

## Component Library

### 1. Navigation Bar
- Sticky header with backdrop blur
- Logo (left) + Main navigation (center) + Token balance + Login button (right)
- Height: h-16
- Shadow: subtle drop shadow (shadow-sm)
- Rounded token balance indicator with custom token icon

### 2. Token System Components

**Token Name**: "학습코인" (Learning Coins) or "강의크레딧" (Course Credits)
**Token Icon**: Circular coin with graduation cap symbol (use Font Awesome fa-graduation-cap within a circular badge)

**Token Display**:
- Always visible in nav bar: rounded-full badge with icon + number
- Token purchase modal: Grid of 3-4 package cards (rounded-2xl)
- Transaction history: Clean table with token icon in each row

### 3. Course Cards (Grid Layout)

**Standard Course Card**:
- Rounded corners: rounded-xl
- Thumbnail: 16:9 aspect ratio, rounded-t-xl
- Padding: p-6
- Shadow: shadow-md with subtle lift on hover
- Contains: thumbnail, title, creator name, total videos, token price range
- Fabric texture overlay option for featured cards

**Video Item Card** (within course):
- Horizontal layout: thumbnail (4:3) + content
- Rounded: rounded-lg
- Individual purchase button with token icon + price
- Lock icon for unpurchased, checkmark for purchased
- Duration badge on thumbnail

### 4. Video Editor Interface

**Layout**: Two-panel horizontal split
- Left (60%): Video preview player
- Right (40%): Control panels (tabbed: Trim/Cut, Subtitles)

**Timeline Component**:
- Full-width below player
- Waveform visualization
- Draggable trim handles (rounded endpoints)
- Playhead with timestamp
- Zoom controls (+ / - buttons)

**Subtitle Panel**:
- List of subtitle entries with timestamp inputs
- Add/Delete buttons
- Text input fields (rounded-lg)
- Timeline sync indicators

**Upload Area**:
- Large dashed border box with rounded-2xl
- Drag-and-drop zone with upload icon (cloud-upload from Heroicons)
- File size/format indicators

### 5. Course Detail Page

**Hero Section**:
- Large video player (16:9) with course intro/preview
- Right sidebar: Course title, creator info, token pricing summary
- Fabric texture background option for warmth

**Table of Contents**:
- Expandable sections (accordion pattern)
- Each video: thumbnail, title, duration, token price, purchase/play button
- Progress indicators for purchased content
- Rounded containers: rounded-lg with borders

### 6. Creator Dashboard

**Stats Cards**:
- Grid of 4 metric cards: rounded-xl, p-8
- Large numbers (text-4xl) with labels (text-sm)
- Icons from Heroicons (chart-bar, currency-dollar, users, video-camera)
- Fabric texture backgrounds for warmth

**Course Management Table**:
- Sortable columns: Course name, Videos, Total sales, Revenue (tokens)
- Action buttons: Edit, View stats, Delete
- Alternating row subtle backgrounds

### 7. Student Learning Page

**Purchased Videos Grid**:
- 3-column grid (desktop), 2-column (tablet), 1-column (mobile)
- Progress bars below thumbnails
- Continue watching vs. Completed states
- Filter/sort options with rounded-full pill buttons

### 8. Buttons & CTAs

**Primary Actions**: 
- Rounded-lg, px-8, py-3
- Medium font weight
- Clear hierarchy (solid vs. outline)

**Token Purchase Buttons**:
- Include token icon inline
- Price in tokens prominently displayed
- Disabled state for insufficient funds

**Fabric Texture Integration**:
- Apply to hero sections, featured course backgrounds, dashboard stat cards
- Subtle opacity (10-20%) to maintain readability
- Use CSS background-image with repeat pattern

---

## Page Layouts

### Homepage
1. Hero: Large search bar + featured categories (fabric texture background)
2. Token benefits section: 3-column grid explaining individual purchase model
3. Popular courses: 4-column grid of course cards
4. Categories: Rounded pill navigation
5. Creator highlight: Side-by-side layout with fabric texture
6. Footer: Sitemap, social links, simple

### Course Detail
1. Video player + sidebar (70/30 split)
2. Course description: max-w-prose
3. Full table of contents: Expandable sections
4. Reviews section (mocked): 2-column testimonial cards

### Video Editor
1. Header: Course title + Save/Publish buttons
2. Main workspace: Video preview + controls
3. Timeline: Full-width scrubber
4. Right panel: Tabbed editing tools
5. Bottom: Action buttons (Cancel, Save Draft, Publish)

---

## Accessibility & Interactions

- All interactive elements: min-height of h-12 (48px)
- Focus states: 2px outline with offset
- Skip-to-content link
- Keyboard navigation for video timeline
- ARIA labels for all icon buttons
- Form inputs: Consistent rounded-lg, p-3, clear labels

---

## Images

**Hero Section**: Yes - Large background image showing diverse learners or creative workspace with fabric texture overlay (warm, inviting photography). Blurred button backgrounds for CTAs over image.

**Course Thumbnails**: Placeholder for user-generated content - design should gracefully accommodate varying quality with consistent aspect ratios and rounded corners

**Creator Profile Photos**: Circular avatars throughout, consistent sizing (w-10 h-10 for small, w-16 h-16 for large)

**Token Icon**: Custom SVG or Font Awesome graduation cap within circular badge, used consistently across all token references

**Empty States**: Friendly illustrations for "no courses yet", "no purchases", etc. - simple line art style

---

## Special Considerations

- Design accommodates imperfect user content through consistent framing (rounded cards, shadows, fabric backgrounds)
- Token pricing always clear and prominent
- Video duration always visible
- Creator attribution consistent across all contexts
- Warm fabric textures balance modern cleanliness (20-30% of page area)
- All corners rounded (xl, 2xl for major components; lg for smaller elements)