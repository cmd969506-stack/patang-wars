# Patang Wars

Punjab ki chhaton par patangbazi ka browser game (v0.3). Pure HTML5 Canvas, koi library nahi.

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

## Save
`save.js` sikke, kharidi hui patang/manjha, star aur khule level browser mein save karta hai (GitHub Pages par). Reload ke baad bhi progress rehti hai.

## Online Muqabla (1v1)
Menu mein "Dost se Muqabla" dabao. Ek player "Room banao" karke 5 akshar ka code dost ko bhejta hai, doosra code daal kar "Judo" karta hai. 2 minute mein pehle 5 patang kaatne wala jeetta hai.
- Connection: WebRTC peer-to-peer, [PeerJS](https://peerjs.com/) ke free public server se. Koi apna backend nahi chahiye.
- Room banane wala (host) pech ka faisla karta hai; dono ke taps host tak jaate hain.
- Kuch mobile networks (strict NAT) par direct connection nahi ban paata; aisa ho to Wi-Fi badal kar try karo.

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
