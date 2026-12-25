# i-Tank v0.1

Open **i-tank.html** directly for a solo campaign. Run `node build.mjs` after changing web sources to refresh this self-contained file. Run `node --test` with Node 24.2 or later. No package installation required.

Protect the turquoise core and fight through 20 missions. Use the left pad or WASD / arrows to steer. Hold FIRE or Space to shoot. Escape pauses solo. Grass is passable, water blocks movement, and shots break brick. Shoot incoming enemy shells to intercept them. Friendly shells pass each other. Pick up a blue shield for protection, yellow chevrons for rapid fire, purple lightning for EMP, a green cross for repair or an orange shell for armor-piercing shots. The built-in 32-second chiptune “Copper Run” loops during play. The ♫ button remembers your preference when local storage is available. Toggle music and SFX independently. Losing the core or all players ends the campaign.

## Play on phones

Run `npm start` from this folder. Open http://localhost:8080 on the host, or use the host computer’s LAN address on phones connected to the same Wi-Fi. Allow local network access if prompted. Choose Multiplayer, create a room and share its five-character code. Open the LAN address on the host too if sharing a link. The host starts the game once everyone joins. To replace a departed player, create a new room.

## Deployment

The intended remote is https://github.com/dantai74/i-tank.git. Select GitHub Actions as the Pages source. The workflow publishes web/ directly on a main push or manual run. Run tests locally before pushing. Expected URL after deployment is https://dantai74.github.io/i-tank/.

For online co-op, run the same repository on a single persistent Node server using npm start with PORT supplied by the host. The GitHub Pages client uses https://i-tank.onrender.com for rooms. Local and Render-hosted clients use their own origin. Update web/config.js if the hostname changes. The server must support unbuffered event streams. With no separate server, GitHub Pages supports solo only.

This is a private playtest prototype. Rooms are in memory. The server accepts cross-origin requests and lacks abuse controls. Restrict origins, add rate limits and avoid logging session keys in URLs before exposing it to public traffic. It uses HTTP inputs and server-sent events. Real-device latency, reconnects and mobile browser compatibility still need testing.

Each brick tile cracks on the first hit and breaks on the second. The turquoise shield with a diamond protects the core for 15 seconds. Watch the countdown beside CORE. The first pickup on Copper Basin drops after two kills and grants this shield.

Copper Basin sends 6, 9, 12 or 15 enemies for teams of 1–4, with 2, 3, 4 or 5 active at once. Regular missions add two hostiles per stage up to stage seven. The simultaneous limit increases through stage four.


## Campaign controls

Choose **Class** on the title screen or tap the class button in a multiplayer room to cycle roles. Use the button beside the cannon or press **E**. The other button shows your charge. At 100%, tap **Nova** or press **Q** to clear hostile shots and hit every enemy. A gold star from a parachute drop fills Nova and resets the class cooldown.

| Class | Ability | Cooldown |
| --- | --- | --- |
| Assault | Six seconds of rapid fire | 15s |
| Guardian | Seven-second protective dome | 20s |
| Engineer | Automatic turret for 12 seconds | 25s |
| Medic | Restore one life to yourself and nearby surviving teammates | 20s |

After each nonfinal mission, pick one of three random upgrades. Ranks stack through the run and survive respawns. In co-op, the next mission starts once everyone picks or after 25 seconds. Anyone still deciding gets their first offer. Starting over clears upgrades.

Dodge the Juggernaut's marked charge on stage 5, intercept the Spider's missiles on 10, weave between the Fortress's rotating shots on 15 and watch for the Phantom to decloak on 20. Clearing a boss grants an extra life and full Nova for the following mission.

Look for warning rings before lava erupts and leave the tracks when the red rail warning appears. Ice adds momentum. Red barrels damage nearby enemies when shot. Night missions and passing sandstorms limit visibility.
