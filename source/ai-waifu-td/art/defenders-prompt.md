# 八组防御角色的低多边形图集

采用内置图像生成工具 image_gen，启用 `transparent_background: true`。每张图均为 2172 × 724 的透明 PNG。角色外观以工作区 `AI娘人设/` 中的九张用户立绘为准。保留发型、配色、服装和道具的主要特征，简化装饰并去除文字商标，方便在小尺寸棋子上辨认。

## 第一组 defenders.png

依次引用 `guardians.png` 作为低多边形风格模板，`GPT.webp`、`gemini.webp`、`claude.webp`、`deepseek.webp` 作为龙娘、哈基米、圣女、大肥鱼的原画。

```text
Use case: style-transfer
Transform the four character illustrations (images 2 through 5) into a transparent sprite sheet of four geometric low polygon chibi 3D figurines. Use the first image ONLY to define the blocky faceted 3D style, chibi proportions (very large heads, tiny bodies), eye shapes, front view and directional lighting. Discard the first image's costumes, colors, props and accessories entirely. Recreate the four specific character designs from images 2–5 in order. All four are fully clothed. Simplify small details to big bold planes like geometric painted wooden toys. All eyes are big expressive polygonal gemstones, all hair and clothing made of big simple wedges with flat shading. No linework.
Need exactly FOUR characters in ONE SINGLE HORIZONTAL ROW on a very wide landscape transparent canvas. Four equal columns. Center each full figure in a separate column with feet on same baseline. Each complete miniature fits in 90% of its own column with full transparent gutters.
1. Image 2: Pure WHITE dragon priestess, all white hair, white curved dragon horns, elf ears, pale lavender eyes, white bat wings and white tail. Long flowing all white gown with draped sleeves shaded in very pale lavender. NO green, no gold, no weapons.
2. Image 3: Periwinkle blue-purple long-haired cat girl with little side buns and cat ears, pink/magenta eye on viewer's LEFT and golden eye on viewer's RIGHT. Navy and lavender star outfit with white flared sleeves and white-and-navy skirt. Four-point star hairclip on viewer's right. Fluffy purple cat tail. NO wand.
3. Image 4: Long copper-orange hair, amber eyes, orange flower in hair with black ribbon on viewer's right, white long gown with black trim, orange sash and narrow black collar ribbon. HOLDING a dark brown closed BOOK. NO halo, NO wand.
4. Image 5: Long dark ocean blue hair, blue eyes, dark blue fin ears, frilled white maid headband, long navy blue maid dress and large white apron. A slim dark whale TAIL curves up beside her. NO whale pet, no crown, no trident.
Uniform simple geometric low-poly 3D style, each face distinct and cute. Exclude all brands, logos, letters, text, grid lines, shadows on ground, backgrounds and bases. Keep all feet, wings, tails, ears inside their own cells and completely separated. Transparent alpha background.
```

## 第二组 defenders-2.png

依次引用 `qwen.webp`、`grok.webp`、`doubao.webp`、`kimi.webp`、`glm.webp` 作为大小姐、暴力女、豆姐与双子星两位成员的原画。

```text
Use case: style-transfer
Transform the five character illustrations (images 1 through 5) into a single-row transparent sprite sheet of geometric low polygon chibi 3D figurines. Each miniature looks like a very cute JRPG chibi made from a few chunky geometric primitives. Giant heads approximately HALF the miniature's height, tapered square faces with chamfered corners, tiny bodies, short limbs, standing upright, eyes front facing. All fully clothed. Simplify small details to big bold planes like geometric painted wooden toys. All eyes are big expressive polygonal gemstones, dark chunky upper eyelashes, iris with a single bright white diamond-shaped highlight, very small adorable smiling mouth and no nose. All hair and clothing made of big simple wedges with flat triangular and quadrilateral shading. Vibrant colors, painterly soft directional warm light from top-left, light ambient occlusion, orthographic front view of matte low-poly Blender renders. No linework, no smooth shapes.
Need exactly FOUR groups in ONE SINGLE HORIZONTAL ROW on a very wide landscape transparent canvas, ratio 3:1. Four equal columns. Center each full figure in a separate column with feet on same baseline. Each complete miniature fits in 90% of its own column with full transparent gutters. The last group is two smaller figures together in a single column. Use the supplied character illustrations to match every character's distinct styling and outfit.
1. Image 1: Pale periwinkle blue hair with a long single side braid, violet eyes, tiny tilted dark blue hat with white trim on viewer's LEFT. Long blue and white Chinese princess dress with dark indigo shawl. Open blue folding fan on viewer's left. NO hair buns.
2. Image 2: Pale golden BLONDE twin ponytails with black bows and little black crown, blue eyes, little bat wings. Long black gothic gown with golden trim and burgundy lining. She wields an impressive BLACK double headed battle axe with GOLD edges, NO red axe, NO X.
3. Image 3: Short straight dark brown chin-length blunt bob with side part tucked behind the ear visible on viewer's RIGHT, brown eyes, plain BLACK casual sweater, black sweatpants, black shoes and a bright RED scarf hanging at the front. No hair accessories, NO armor, no weapon. Keep her normal contemporary outfit just like image 3.
4. Images 4 and 5 together within ONE cell. Two maids side by side as one group. LEFT maid with long silver-lavender hair, pale blue eyes, white frill headpiece, crescent moon hairclip, midnight blue and white long gown. RIGHT maid with long black hair, wide black fox ears, black sleep mask UP on top of her hair, dark eyes visible, black and white maid dress, holding a black closed book, black fox tail tipped white. No shields, NO swords.
Uniform simple geometric low-poly 3D style, each face distinct and cute. Exclude all brands, logos, letters, text, grid lines, shadows on ground, backgrounds and bases. Keep all feet, wings, tails, ears, weapons inside their own cells and completely separated. Transparent alpha background.
```

最后一步引用第二组草稿与第一组图集 `defenders.png`，清除背景残影、分离相邻轮廓并统一光影。

```text
Use case: background-extraction
Take the FIRST image as edit target. Remove the cloudy gray backdrop completely so that every character, and the pair as one unit, is a clean isolated cutout surrounded by perfectly clear transparent pixels. Keep a single wide row of four complete separate groups with a wide transparent gap between their silhouettes. IMPORTANT: Move the blonde warrior's axe closer to her body, or make her slightly smaller, so the axe is entirely right of the edge of the blue princess's skirt. Each sprite must fall completely within its own vertical strip for separate cropping. Add extra separation between figures. 
Keep all the specific character designs, distinctive clothing, hair, colors and poses from the FIRST image. Preserve from left to right the light blue-haired braided princess with tilted hat and fan, the blonde black and gold axe warrior with blue eyes and black gothic gown, the contemporary short-haired dark bob girl with red scarf black sweater and pants, then the duo of two maids side by side with crescent moon and fox ears. 
Use the SECOND image ONLY as a reference for the slightly more geometric flat low-poly art style, bigger head proportions, larger flat facets, vivid clean colors and shiny eyes with diamond highlight dot. DO NOT import the characters or clothing from the SECOND image. Render the first image's five characters only.
3:1 panoramic transparent alpha sprite sheet. No words, no letters, no brands, no logos. Zero background, no backdrops, no haze, NO shadows outside characters, no glow, no gradients, no floor, no touching between groups.
```
