# Арт-бриф комнаты

Отдельная иллюстрация, созданная для проекта встроенным генератором изображений. В игре используется оптимизированный WebP `dist/assets/room.webp`, 1536×1024, около 660 KiB. Фон показывается внутри сцены 16:9 с пересчётом активных зон. Интерфейс и анимация — отдельные программные слои.

Исходный промпт:

> A beautiful mysterious cozy abandoned astronomer's study floating between time, highly polished painterly 3D storybook game art, tactile wood and aged brass, deep midnight teal and warm amber, cinematic magical lighting, exquisite richly detailed stylized environment, inviting not horror. Frontal slightly elevated view of entire room, fairly symmetrical architecture. Tall huge arched glowing circular star window at center back wall with starry turquoise night and a luminous moon, an elegant small brass orrery on an ornate central round table at lower center. Large round antique clock on LEFT wall, large ornate oval standing mirror on RIGHT wall, low cabinet on LEFT with antique rotary telephone, huge potted fern and glass greenhouse terrarium on RIGHT foreground, small closed antique brass treasure box on center table. A closed tall arched door center back just to right of window, shelves and books in dark corners, glowing floating fireflies, dust motes, vines, worn teal Persian carpet on wooden floor, delicate celestial brass details. Main five interactive objects visually distinct and well separated. No humans, no cats, no text, no letters, no watermark, no interface, no collage. The room fills entire frame edge to edge, central composition readable at small sizes, warm light pool on foreground rug.

При замене фона проверить координаты `OBJECTS` в `dist/content.js`. Не встраивать текст интерфейса в растр.
