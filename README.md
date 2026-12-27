# Pocket Arcade

Open **i-tank.html** directly to choose either game for solo play. Run `node build.mjs` after changing web sources to refresh this self-contained file. Run `node --test` with Node 24.2 or later. No package installation required.

## Skybreak

Choose **Solo flight** or **Create squad**. For co-op, use the local Node server or the deployed game. Share the five-character squad code with up to three friends. Everyone joins through Skybreak, and the host launches when 2–4 pilots are connected. Pausing in co-op only pauses your controls. The battle continues. A downed pilot can spectate until the next mission. The host advances or retries. Rooms are in memory and end on server restart.

Drag anywhere in portrait orientation or use WASD / arrow keys. Guns fire automatically. Tap **Missiles** or press **Space** to launch four to twelve seekers. Dodge marked attack lanes before the countdown expires. Graze hostile shots to charge a defensive Pulse. Weapon capsules level up the squad's cannon, piercing laser, seeker count, drone escort and regenerating shield. Green crosses repair only the collecting pilot. Equipment carries to the next mission. A retry restores the starting equipment for that mission.

| Mission | Route | After wave 12 | Final boss | Original score |
| --- | --- | --- | --- | --- |
| Azure Strait | Sea patrol | Viper Squadron | Carrier | Saltwind |
| Thunderhead | Air combat | Ghost Ace | Tempest | Static Front |
| Glacier Run | Land assault | Glacier Express | Icebreaker | Glass Meridian |
| Ember Rift | Land and sky | Hive Mother | Caldera | Cinder Drive |
| Neon Harbor | Sea and sky | Citadel | Eclipse | Afterimage |

Each mission has 24 waves lasting 132 seconds in total, plus a mid-mission battle. Defeat the marked enemy group to resume the route. Patrol boats fire pairs, frigates guide shots, destroyers sweep the sky, cruisers fire five-shot spreads and submarines surface to launch guided missiles. Naval fire has a gold rim. Fly over ships, tanks, jeeps and depots safely or destroy them for points. Taking out a radar station silences its linked guns.

Watch for strafing helicopters, cloaking fighters, fast interceptors, cluster bombers and evasive aces. Red drones dive at pilots. Shoot the mothership to stop reinforcements. Incoming attacks use visual markers and sound effects without spoken or written callouts. A destroyed enemy adds 3 Pulse points. A fully upgraded shield regenerates one charge every 10 seconds.

Fighters weave in figure eights, cross in pairs and reverse direction before breaking away. Destroy every aircraft of one type in a wave to earn a capsule. Bombers and their escorts count separately. If one escapes, that group loses its drop. All pilots contribute to the same clear. Individual kills still earn points and Pulse charge. Surface targets and extra drones launched by carriers award no capsules. Clearing the mid-mission battle earns a repair.

A dashed red lane counts down for 1.55 seconds. The solid beam lasts 0.9 seconds and hits each pilot inside it once, including late arrivals. It burns through brief hit immunity, spending one barrier charge first or taking one hull point. Move sideways until your center clears the lane.

After wave 24, target the illuminated turrets, launchers and reactor in sequence. Hold missiles while the blue shield is up. Extra pilots increase formation size, armor, hostile fire rate and attack lanes. Squads of three or four also face flanking escorts. The report shows the team's accuracy, kills, damage and combo. Best scores are saved locally by mission and solo or squad mode.

Skybreak renders aircraft with native WebGL when available and falls back to Canvas. The soundtracks use original synth scores, with denser boss arrangements. A worker renders audio in small sections when supported. Use the music and SFX buttons independently. No external assets or downloads are needed.

## i-Tank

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

Starting in mission 2, the third enemy destroyed in each regular wave drops a purple-ringed special item. Drive over it for Triple Shot, Ricochet, Chain Lightning, Vampire, Drone or Explosive Shells. Only the collector gets the ability. It survives respawns but expires at the end of the mission. In co-op the host advances the team with **Next Mission**.

Armored tanks have two, three or four hit points. Count the armor segments or watch the plating change from ice blue to yellow, orange and red as normal shots strip armor. Armor-piercing shells deal double damage.

Dodge the Juggernaut's marked charge on stage 5, intercept the Spider's missiles on 10, weave between the Fortress's rotating shots on 15 and watch for the Phantom to decloak on 20.

Look for warning rings before lava erupts and leave the tracks when the red rail warning appears. Ice adds momentum. Red barrels damage nearby enemies when shot. Night missions and passing sandstorms limit visibility.
