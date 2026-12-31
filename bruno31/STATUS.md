# STATUS — Bruno 3.1 (Claude, long videos)
- 2026-12-18: unpacked Bruno_31_Lite, `node verify.cjs` OK (17 core files), `npm ci`, `node render.cjs` → Short.mp4 (1080×1920) + Long.mp4 (1920×1080), 4 s, 30 fps, muted.
  Compared with refs/video/Bruno_Short_Test.mp4 + Bruno_Wide_Test.mp4 at 0.5/2.0/3.5 s: same characters, colours, outlines, framing (diff only from the refs' downscale/compression). No fixes needed.
- WAITING: user approval of the two tests. Do NOT start a full episode before approval.
- Next CTA letter for Shorts: unknown (ask / read from ChatGPT's STATUS).
- Pending project: long video "1997" (old engine, /home/user/project/video_97) — to be rebuilt on Bruno 3.1 after approval.

## 2026-12-19 — решение Кузи
- Следующие выпуски: ТОЛЬКО длинные видео, шортсы не делаем. Качество важнее лимита: проверять так же тщательно, как раньше (листы кадров, правки, проверка перед сдачей).
- Последний выпуск: «1 € pro Sekunde» (epEU) — длинное, превью, тексты и шортс сданы.

## Nachbar (3 Teile) — подготовка (2026-12-20)
- epNB/chars.ts: Томас (5 стилей + эволюция), Лена (4 варианта + повар + финал); листы epNB/out/*.png
- epNB/voices: 5 голосов Лены (одна реплика на всех + демо), Lena_Stimmen.html, общий mp3
- SCENARIOS/02_Nachbar_PRODUKTION.md: план на пятницу (30 локаций, квартира, персонажи, переходы)
- Точка продолжения: ждём выбор Кузи (стиль Томаса, вариант Лены, голос) + скрины референса; дальше сценарии 3 (1950) и 4 (миллиардеры)
- ✅ Голос Лены утверждён: Ela – Empathetic & Warm, SJJe86Va82zRzg6zi2dX (№5)
- Пятница: SCENARIOS/ПРОМПТ_ПЯТНИЦА.md + немецкие тексты SCENARIOS/VO/*_VO.md (футбол + сосед 1–3); стиль Томаса/Лены по умолчанию 4/A ⚑
- ✅ Образы утверждены: Томас t1 худи+широкие штаны / t2 курьер+чёрные / t3 рубашка+чёрные брюки; Лена B в штанах, повар в штанах, финал платье (epNB/out/Thomas_Lena_FREIGEGEBEN_v2.png)
- СЛЕДУЮЩИЙ ШАГ (Кузя напишет в 20:50, когда лимит станет 100 %):
  - построить бóльшую часть локаций для футбола и всех 3 серий соседа (квартира в 3 состояниях, подъезд, магазины, склад, стадионы и т. д.);
  - собрать 4 тизера по ~15 с (футбол, сосед 1, 2, 3) в утверждённых образах, с камерой издалека, светом, HUD;
  - звук в тизерах временный, без озвучки ⚑;
  - отправить лёгкие MP4;
  - локации потом переиспользовать в полных видео.
- ✅ 4 тизера (без звука) готовы и отправлены: epFB/out/Fussball_Teaser.mp4, epNB/t1..t3/out/Nachbar*_Teaser.mp4
  - Локации готовы:
    - футбол (epFB/loc): stadiumNightFB/DayFB, finalStadiumFB, trainingFB, lockerFB;
    - сосед (epNB/loc): flatNB_living/kitchen (messy/clean/studio-заготовка), flatNB_sky, stairsNB, shopNB, bathNB, depotNB, cityRainNB, neighbourFlatNB, doorNB, studioKitchenNB, hallNB, officeNightNB, restaurantNB.
  - Ограничение камеры: Z ≥ ~0.9 (дальний слой 2600 px).
  - Нет позы «сидит»: обёртка sitting() в epNB/t1/nb1kit.ts, ноги простоваты.
  - Нет позы «на велике»: Томас едет стоя на педалях.
  - Тренер-футбол в берете.
  - Счётчик доверия в тизере 2 начинается с 0 % (по сценарию −100).
- ✅ 2026-12-20: +6 локаций для «Nachbar» (epNB/loc): houseFacadeNB (фасад №12, facadeView для сверхширокого), bedroomNB (inBed, чемодан), grandmaFlatNB (teaSet, кукушка, seated), policeNB (стойка, скамейка), vogelFlatNB (дверь «Dr. H. Vogel» + кабинет), trainNB (анимированное окно). Пробы: loc_probe2.tsx / loc_probe3.tsx. Пределы камеры: fx∈[1000/Z, 2600−1000/Z], fy≤1500−562/Z. Ночью в помещениях — look 'inside'/'evening'.
- ⏰ Напоминание 2026-12-21 02:00 Berlin: проверить локации + подготовить ответ «не скучно ли» (сколько локаций в каждой серии), предложить +5 сериал / +2–3 футбол — делать только после ответа Кузи.
- ✅ 2026-12-21: +6 локаций. Футбол (epFB/loc): villaFB (villaKind, phoneCalls 312), hospitalFB (road+ambulance, corridor OP, op room, onStretcher), tunnelPressFB (tunnelKind/pressKind, LINE_HOME/AWAY, pressCrowd/Flashes), sportsBarFB (tvScreen со счётом, fansFB moods). Сосед (epNB/loc): techShopNB (fridgeTag цена, cart), spielhalleNB (slotSeat, рулетка). Пробы: epFB/loc_probe5/6.tsx, epNB/loc_probe4.tsx.
  - Итог: сосед 22 новых, футбол 8 новых + старые (Bolzplatz, stadiumMIL, zoneMIL, busEU, parkMIL).
  - ⚑ В эпизоде: игроки/медики — kitMan без шляп/усов/пучков; персонажи только лицом в камеру; тексты озвучки НЕ меняем (локации под них).
- 📅 График выкладки (со слов Кузи, 2026-12-22): 1997 — ✅ выложено; «1 € pro Sekunde» — ~24.12; «Millionär → obdachlos» — 27.12 (⚑ порядок 2-го/3-го уточнить); дальше Сосед 1–3 + Футбол (делаем в пятницу, выходят по своему графику). Всего 7 лонгов на Bruno 3.1.

## 2026-12-29 — ПАЧКА 4 ЛОНГОВ (Сосед 1–3 + Футбол) из озвучки Кузи
- Голоса: epNB/audio/src (FB_ben, T1–T3_ben, T1–T3_lena). ASR: epNB/audio/asr. Сборка дорожки: epNB/audio/build_vo.py <T1|T2|T3|FB> → <EP>/audio/vo.wav, vo_final.json, transcript.txt (Лена вставлена после якорей, 1 с после 3 вопросов).
- Эпизоды: epNB/e1 (6:20, 6 частей), epNB/e2 (6:00, 7 частей), epNB/e3 (7:02), epFB/full (6:46). Части делают агенты по LONG_BRIEF.md → <EP>/scenes/P*.ts + .cues.json + .hud.json.
- Общие соседи: epNB/cast.ts (MEYER, BECKER, OMA, VOGEL, COP, KRALLE). HUD/сборка: epNB/longkit.ts, epNB/make_full.py, рендер+микс: epNB/render_long.sh <EP> <Comp> <Name>, микс epNB/audio/mixLong.py (music_plan.json), SRT epNB/audio/srt.py, музыка epNB/audio/music4.py (pluck, courier, drama, epic, warm, heart).
- Новые локации: epFB/loc/billboardStreetFB, loewenFB (готовы); epNB/loc/discountNB, longStreetNB; brunoRoomNB, epFB/loc/gymFB, gardenFB (в работе).
- Точка продолжения: дождаться частей e1/e2 → make_full → проверка кадров → render_long. Затем агенты e3 и FB.

## 2026-12-30 — ПАЧКА 4 ЛОНГОВ ОТРЕНДЕРЕНА
- Готово: epFB/full/out/Bruno_Fussball_{Final,Light}.mp4 (6:48), epNB/e1..e3/out/Bruno_Nachbar{1,2,3}_{Final,Light}.mp4 (6:22 / 6:02 / 7:05), −12 LUFS, 1080p30.
- SRT по точному тексту сценария: epNB/audio/srt_script.py (выравнивание сценария по словам ASR).
- Исправлено: HUD не появлялся в e1/e2 (нет hide:0); лица happy/sad/angry у людей → маппинг в chars.ts/fit.ts; render_long.sh resume (.done -e).
- Важно: облачный контейнер выключается при простое сессии — рендер держать активным ожиданием; tools/queue_long.sh — очередь.
- Осталось (завтра вместе с Кузей): 3 превью на видео, названия/описания/хештеги/закреп (черновики e1/e2 Texte.md есть).

## ПРАВКИ ПОСЛЕ ПРОСМОТРА (копим список, перерендер одним заходом после того, как Кузя досмотрит все 4 видео)
1. ⚽ Синий квадратик на подбородке Бруно в форме (epFB/fit.ts, «blue collar V-strip»). Строка уже убрана в коде, нужен перерендер Футбола и превью.
2. Костюмы: Кузя хочет, чтобы Бруно был ОДЕТ как одна модель, а не персонаж + отдельно двигающаяся/перекрашенная одежда. Сейчас brunoKit перекрашивает худи в форму и докрашивает полосы и номер поверх. Если номер, полосы или вставки отстают от тела в падениях и беге, это видно. Решение для согласования: вариант одежды в самой модели (параметр outfit в core). Это правка core, нужно ОК Кузи и пересчёт контрольных сумм. Альтернатива: только перекраска без накладок (без номера на груди).
3. (ждём остальные замечания Кузи по всем 4 видео)
4. ОДЕЖДА — ОДОБРЕНО Кузей 2026-12-30: одеть Бруно полностью вариантом одежды в самой модели (core: o.outfit → своя spec 'bruno_kit' и т.п.; торс, рукава, шорты, ноги рисуются ядром, одежда двигается вместе с телом). Никаких перекрасок пикселей и наклеек поверх (номер, вставки, полосы) — правило для ВСЕХ следующих видео. Так же проверить переодетых людей (Томас: велик, падения), чтобы ничего не отлетало.
5. Сосед 1 (e1 P5/P6, Бруно/Томас кормит Вурст, она лижет, он падает и лежит): тело квадратное, на правом бедре «разрез», ноги овальные и не совпадают по пропорциям. Сделать лежачую позу без разрывов, ноги не летают. То же во 2-й части (сцена воспоминания).
6. Превью футбола: выбран вариант 1 (v3: Бруно в полный рост с аптечкой, вратарь на линии ворот в перчатках, белый текст под фон).
7. ⚽ Футбол, ПЛАН ПРАВОК (Кузя 2026-12-31):
   a) Интрига перед пенальти: +2 фразы Бена (паузы, сердце) + после гола «Aber bleib bis zum Ende dran – das war noch nicht alles!» (ElevenLabs, голос Ben aTTiK3YzK3dXETpuDE2h, настройки как в выпуске).
   b) Пенальти одним планом: лицо Бруно на весь кадр (страх, сердце) → отъезд: справа Бруно на разбеге, слева ворота/вратарь → камера к мячу, низко → Бруно бежит НА камеру, удар прямо перед ней → камера летит за мячом → в девятку.
   c) Одежда частью модели: Бруно в форме (и в финале), Феликс в форме (шапка и волосы те же), костюм Вурст — без перекрасок/наклеек.
   d) +3–4 новых NPC (больница, поле).
   e) Раздевалка: у игроков ноги просвечивают через шорты. Нужно: футболка → шорты → голое колено (кожа) → синие гетры → бутсы. Это для ВСЕХ игроков-NPC.
   f) Сцена на ступеньках (Бруно после провала, Вурст носит ему мяч, он отпинывает): ноги овальные, тело кривое → вернуть обычные ноги Бруно; лучше переставить его стоя.
   g) Озвучку 3 фраз Кузя делает сам одним файлом (epFB/audio/NEU_Saetze_Ben.txt), я режу и ставлю.

## 2026-12-31 · Football V2 (items 7a–g) — DONE in code, render running
- core: outfits as spec variants (bruno_kit, wurst_kit, felix kit '12', person(...,kit)); lock.json updated, verify OK. Rule in CLAUDE.md.
- epFB/fit.ts: kitMan → one rig (rigKit) for all players: shorts → bare knee → socks → boots; no pixel recolour, no chin square.
- Stairs (P4 brunoSit): Bruno now STANDS on the tread with the normal model legs.
- P7: Bruno in the #9 kit to the end; hospital +4 extras (nurse, porter, patient, anaesthetist).
- V2 timeline: audio/warp.json (inserts at V1 341.15 +11.15 s, 343.0 +1.6 s, 345.0 +4.13 s). T.ts reads vo_v1.json (scene time),
  full.tsx maps V2→V1 (toV1) and draws P6.oneShot (V2 341.1–356.05) + P6.cheer (357.75–361.88). audio/build_v2.py builds vo.wav,
  vo_final.json, music_plan.json, shifted scenes/*.cues.json from the *_v1 copies (+ scenes/V2.cues.json). Rerun it if warp changes.
- New lines: epFB/audio/neu/L1–L3.wav (re-cut 31.12 with atrim — the first L2/L3 cut was silent!). SRT script: SCENARIOS/PAKET/VO_1_Fussball_BEN_V2.txt.
- V1 light kept as out/Bruno_Fussball_V1_Light.mp4, V1 srt as out/Bruno_Fussball_v1.srt.
- 31.12 11:15 RENDERED + SENT: Light 7:05, 373 MB, −12.2 LUFS, SRT updated.
- NEXT: FB thumbnails #6/#10 with the new kit → Nachbar fixes (e1 P5/P6 fall, e2 flashback, Thomas bike) → Nachbar thumbs TEIL 1/2/3.

## 31.12 — Nachbar 1–3 V2 + Fußball V3 — GERENDERT + GESENDET (Batch epNB/render_batch_v2.sh; alte Lights als *_V1/_V2_Light.mp4)
- Core b.ts: drawBody zeichnet statische Beine nur bei withLegs → keine Beine/Schuhe mehr durch Röcke/Hosen (alle Riggs). lock.json aktualisiert.
- Kleidung = Teil des Modells: Toque als headProp, Kralles Kette als bodyProp, Rock kürzer, keine Quadrate/Innenpanel.
- Gesichter: keine Timer-Wechsel mehr (tools/calm_faces.py, calm_toggles.py) — beim Sprechen ein Gesicht 'talk'.
- Wurst-Gate (epNB/doggate.ts + __DOGGATE in e*/full.tsx): Wurst nur in Shots, deren VO Hund/Wurst/bellen… nennt.
- e1: Wurst kriecht sichtbar unter den Tisch; Frau Meyers Hund = eigener weißer Hund (meyer_dog, ohne Kappe).
- e2: Hecke — ganze Wurst rennt mit (kein Riesen-Schwanz). e2/e3: kein «2 KM»-Schild (__NOSIGN).
- e3: Festnahme ohne schwebende Hände; Polizisten stehen direkt neben Kralle. Sitzen = flache Frontpose.
- FB V3: Felix in der Kabine komplett im Trikot #12 (kein gefaltetes Hemd am Bauch).
