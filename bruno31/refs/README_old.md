# Bruno Studio • три выпуска V2
На Linux с Node 22, Python 3 и FFmpeg распаковать архив в отдельную директорию. Установить шрифт Montserrat Bold из fonts. Рядом с тремя исходными голосами в upload сохранены три готовых микса WAV. При повторном рендере они подключаются автоматически.
```
npm ci
node verify.cjs
node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath())"
chmod +x chrome.sh
mkdir -p Sframes Gframes Kframes
python3 sync.py
bash full.sh G
bash full.sh S
bash full.sh K
node post.cjs
```
S — евро за шаг, G — Гюнтер, K — ругань. Сценарии отрисовки лежат в S.ts, G.ts, K.ts. Точки входа entryS.tsx, entryG.tsx и entryK.tsx содержат финальное время, координаты караоке и задержку на лай. В Kactors и Kfriends добавлены жесты для этой истории. Перед полным рендером новой версии создавайте чистую папку кадров. Для отдельных кадров можно вызвать node run.cjs G 120 300 450.
В lines заданы интервалы исходной речи, в sync.py — пересчёт после вставки 1,15 с перед финальной репликой и приблизительная разметка внутри фраз. Проверять слова по аудио при дальнейших изменениях. Картинка 2,5D, холст 1080×1920, 30 fps. Для пересборки миксов из исходников через mix.py нужны numpy, scipy, libfluidsynth3, TimGM6mb.sf2. Лай Wurst_Wuff.wav из старого проекта (по его документации ivolipa, Freesound 332457, CC0). Каталог Locations_V2.csv включает новые и повторно использованные места и виды, включая графические сцены. Для будущих эпизодов проверяйте каталог перед выбором фонов.
