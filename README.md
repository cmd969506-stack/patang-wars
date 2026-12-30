# Patang Wars

Punjab ki chhaton par patangbazi ka browser game (v0.2). Pure HTML5 Canvas, koi library nahi.

## Kaise khelein
- Screen par ungli rakho: patang ungli ki taraf jaati hai. Chhodo to neeche aati hai.
- Apni dor dushman ki dor se cross karao, "PECH" shuru hoga.
- Pech mein jaldi-jaldi tap karo (desktop par Space), lekin tension laal na ho.
- Dushman se upar raho, height bonus milega. Hawa har 15 second mein badalti hai.
- Har level mein tay ginti ki patang kaatni hai, 3 jaan ke saath.

## Levels
5 shehar (Ludhiana, Amritsar, Jaipur, Ahmedabad, Delhi), har shehar mein 3 level. Teesra level Boss ka hai: kuch patang kaatne ke baad Ustaad aata hai. Jaan bachao to zyada star milenge.

## Dukaan
Sikke kamao aur 5 patang (Guddi se Shahi Basant tak) aur 4 cotton manjha kharido. Patang se Control, Taakat aur Lift badhti hai; manjha se Kaat, Mazbooti aur Aaram (tension jaldi utarna).

## Aawaz
Web Audio se bana dhol aur tumbi wala music, pech aur dor tootne ki aawaz, aur "Bo Kaata!" bolne wali aawaz (browser speech). Upar daayein button se aawaz band/chalu karo.

Note: Progress abhi sirf us session tak rehti hai; page reload karne par sikke aur levels reset ho jaate hain.

## Local chalana
```
python3 -m http.server 8000
```
Phir `http://localhost:8000` kholo.

## Files
- `index.html`: screens aur HUD
- `style.css`: design
- `game.js`: game logic (flight, wind, pech, AI, render)

## Live
https://cmd969506-stack.github.io/patang-wars/
