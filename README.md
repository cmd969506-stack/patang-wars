# Patang Wars

Punjab ki chhaton par patangbazi ka browser game (v0.4). Pure HTML5 Canvas, koi library nahi.

## Kaise khelein
- Screen par ungli rakho: patang ungli ki taraf jaati hai. Chhodo to neeche aati hai.
- Apni dor dushman ki dor se cross karao, "PECH" shuru hoga.
- Pech mein jaldi-jaldi tap karo (desktop par Space), lekin tension laal na ho.
- Dushman se upar raho, height bonus milega. Hawa har 15 second mein badalti hai.
- Har level mein tay ginti ki patang kaatni hai, 3 jaan ke saath.

## Levels
8 shehar (Ludhiana, Amritsar, Jaipur, Ahmedabad, Delhi, Lucknow, Hyderabad, Varanasi), har shehar mein 3 level (kul 24). Naye shehron mein Imambara, Charminar aur ghat ke mandir ki jhalak dikhti hai. Teesra level Boss ka hai: kuch patang kaatne ke baad Ustaad aata hai. Jaan bachao to zyada star milenge.

## Dukaan
Sikke kamao aur 5 patang (Guddi se Shahi Basant tak) aur 4 cotton manjha kharido. Patang se Control, Taakat aur Lift badhti hai; manjha se Kaat, Mazbooti aur Aaram (tension jaldi utarna).

## Aawaz
Web Audio se bana dhol aur tumbi wala music, pech aur dor tootne ki aawaz, aur "Bo Kaata!" bolne wali aawaz (browser speech). Upar daayein button se aawaz band/chalu karo.

## Save
`save.js` sikke, kharidi hui patang/manjha, star aur khule level browser mein save karta hai (GitHub Pages par). Reload ke baad bhi progress rehti hai.

## Online Muqabla (2-4 khiladi)
Menu mein "Online Muqabla" dabao, apna naam likho. Ek player "Room banao" karke 5 akshar ka code bhejta hai, baaki 1-3 dost code daal kar "Judo" karte hain. Sab jud jaayein to room wala "Muqabla shuru karo" dabata hai.
- Har khiladi ki 3 jaan, 2.5 minute. Patang kat jaaye to ek jaan jaati hai. Jo aakhir tak bacha rahe wo jeetta hai; time khatam ho to zyada jaan, phir zyada kaati wala aage.
- Result screen par sabki ranking aur room mein kitni jeet, dikhti hai.

## Leaderboard
Menu mein "Leaderboard": aapke records (kul kaati, star, shehar jeete, online muqable aur jeet), har shehar ke star, aur pichhle online room ki ranking. Sab data phone par save hota hai. Duniya bhar ka leaderboard ke liye online database (jaise Supabase/Firebase) chahiye, wo abhi nahi hai.

- Connection: WebRTC peer-to-peer, [PeerJS](https://peerjs.com/) ke free public server se. Koi apna backend nahi chahiye.
- Room banane wala (host) pech ka faisla karta hai; sabke taps host tak jaate hain.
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
