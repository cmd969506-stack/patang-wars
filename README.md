# Patang Wars

Punjab ki chhaton par patangbazi ka browser game (prototype v0.1). Pure HTML5 Canvas, koi library nahi.

## Kaise khelein
- Screen par ungli rakho: patang ungli ki taraf jaati hai. Chhodo to neeche aati hai.
- Apni dor dushman ki dor se cross karao, "PECH" shuru hoga.
- Pech mein jaldi-jaldi tap karo (desktop par Space), lekin tension laal na ho.
- Dushman se upar raho, height bonus milega. Hawa har 15 second mein badalti hai.
- 90 second, 3 jaan.

## Local chalana
```
python3 -m http.server 8000
```
Phir `http://localhost:8000` kholo.

## Files
- `index.html`: screens aur HUD
- `style.css`: design
- `game.js`: game logic (flight, wind, pech, AI, render)
