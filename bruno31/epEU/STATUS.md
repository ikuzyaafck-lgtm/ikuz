# «1 € pro Sekunde» — STATUS (19.12.2026)
- Сюжет согласован (флешфорвард «ABGELEHNT» → «3 Tage vorher» 2 с на чёрном; автобус/зависший телефон ~2:00; ночь 1;
  поезд + телевизор на кассе 4-3-2; Феликс узнаёт, смены по ночам; 3-я ночь: банк блокирует (Geldwäscheverdacht),
  дозвонились и доказали; осталось ~500 до лимита; Вурст обижена (ей ничего не купили) — хватает телефон, драка;
  касса пустая (кассирша на перекуре) → 5000 → приложение обновляется → счёт в минус; незнакомец пишет; к Феликсу; финал → лайк/подписка, часть 2).
- Длина ~8 мин. Стиль: день как раньше, плавно вечер, ночь тёмная с фонарями, тёмная комната — свет только от синего телефона.
- Музыка тише, чем в 1997 (−33 dB), громче только в напряжённых местах (−26 dB).
- Сделано: 15-с тест стиля epEU/test.tsx (EUtest) → out/EU_Stiltest_Light.mp4, отправлен. Ждём правки Кузи.
- Дальше: правки стиля → немецкий текст → озвучка (≈7k символов, на счету 13 228) → сцены → рендер.
- Файлы: epEU/kit.ts (tod/light/cone/darkness/view2), loc/streetEU, shopEU, roomEU, audio/mixtest.py.

## Правки Кузи (19.12, после теста)
- Локации: ~90% новые; 1–2 из прошлых Shorts (терраса кафе, игровая Феликса), 1 из 1997 (Bolzplatz yard97). Фонтан и прочие 97-е не брать.
- Сцена с Вурст: Вурст выхватывает телефон → Бруно 0,4 с в ахуе (shocked, наезд камеры) → погоня: Бруно злой (annoyed, run),
  Вурст злая убегает с телефоном в зубах → драка, оба злые → Бруно достаёт телефон: «фух» (aah) → видит таймер (scared) и бежит в магазин.

## Стиль по времени суток (утверждено 19.12, версия 2)
- День 1: свежее утро (dayLook 2) почти весь день: спальня, кухня, кафе, автобус. Потом «как в тесте» (0): киоск, самокат. Потом вечер → ночь 1.
- День 2: пасмурно мягко (4): курьер, перрон, поезд; в поезде выходит солнце → золотой полдень (3): выход, магазин, телевизор. Потом вечер (Феликс, план) → ночь 2.
- День 3 и ночь 3: всё ночью.
- Смена стиля только там, где по сюжету прошло время (смена сцены/таймлапс), и плавно (crossfade 1,5–2 с), не каждые 15 с.
- Тёмная комната: свет только от синего телефона (Fix_Handylicht — эталон). В монтаже ночей на фоне иногда спит второй (Бруно или Феликс), один раз спящая Вурст.
- Озвучка: lines_v3.json (50 реплик, 6247 симв.), Ben eleven_v3, SPEED 1.1 для ВСЕХ реплик, без [whispers]; video_eu/vo.
- Громкость (Кузя 19.12): всё видео целиком на ~20 % громче, чем 1997: мастер −11.5 LUFS (было −13), пик −1 dBTP; голос, музыка и звуки поднимаются одинаково (mixEU.py, loudnorm).

## ТОЧКА ПРОДОЛЖЕНИЯ (если упрёмся в лимит, продолжить после 20:40)
1. Сцены: epEU/scenes/*.ts — 4 сборщика; файлы с PLACEHOLDER ещё не готовы (grep -l PLACEHOLDER epEU/scenes/*.ts). Бриф: epEU/BRIEF_SCENES.md. Готово: A,B,C,U (агент 1).
2. Проверка: стиллы каждые ~3 с: SCALE=0.5 node ep97/stills.cjs epEU/full.tsx LongEU <dir> <frames>; без лиц за краем, без 'stunned', планы ≤8 с.
3. Рендер: bash epEU/out/render_all.sh (6 кусков, пропускает готовые) → bash epEU/out/finish.sh (cues → mixEU −11.5 LUFS → Final + Light).
4. Отправить ТОЛЬКО Bruno_1Euro_Light.mp4; затем тексты (название/описание/хештеги/закреп + RU), 3 превью, коммит.

## 19:48 UTC — resume
- Agent 4 segments O–V checked via contact sheet 258–515 s: OK.
- Fix R_bank shot 1: cashier was cut at the right edge (zoom 1.3–1.38, cx 2330); NACHT 3 / 03:00 text moved to the top.
- Render: chunks 1–2 running, then 3–5 queued (render_b.log / render_c.log). Then finish.sh → send Light only.
- Thumbs v1 (Monopology style ref): epEU/thumbs.tsx → out/thumbs/Thumb1..3 (sent).
- Thumbs v2 (user: other colours, pencil look, fewer details, premise bait): Nicht reich werden / Stopp noch 1 € / Jede Sekunde 1 € (sent). v1 in out/thumbs/v1.
- Thumbs v3: fat italic font from v1, gradient colours (gold/lime/red), no white outlines anywhere (sent). v2 in out/thumbs/v2.
- Thumbs v4 APPROVED («мясо»): Thumb4 (sly) / Thumb5 (worried): ICH DARF NICHT REICH WERDEN + note ÜBER 5.000 € BIN ICH ERLEDIGT.

## 20:20 UTC — DELIVERED
- Bruno_1Euro_Light.mp4 sent (254 MB, 515.6 s, 1080p30, mix −11.7 LUFS). Final (CRF16, 379 MB) on disk.
- Texte.md + SRT sent. finish.sh fixed (absolute concat paths).
- Next: user feedback on video → Short for this episode.

## 20:50 UTC — Short delivered
- epEU/short: lines.json (11 lines, Ben v3 SPEED 1.1), asm.py → vo.wav/vo.json (48.4 s), short.tsx (EDL of long scenes re-painted 9:16,
  own keywords + core subtitle karaoke, CTA freeze), mixS.py (−11.7 LUFS), Short_1Euro.mp4 (49.3 s, 27 MB) sent + Short_Texte.md + SRT.
- Short mode flags: globalThis.__SHORT/__CX (epEU/kit.ts kw off, ui.ts hud follows crop).
- 21:15 Short v2 (user feedback): wide hook + shake/red pulse, music2.py comedy_tense building (−23 dB), bus line rewritten (3.500 → Handy hing → 4.700), seat fix in loc/busEU.ts (long needs re-render of bus part!), night2 sleep/flash/Felix/flash/Bruno, caption break at dashes. 53.1 s sent.
