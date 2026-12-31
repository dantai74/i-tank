# Pocket Arcade

Open **i-tank.html** directly to choose any of the three games for solo play. Run `node build.mjs` after changing web sources to refresh this self-contained file. Run `node --test` with Node 24.2 or later. No package installation required.

## Multiplayer troubleshooting

Open **Server help** from i-Tank Multiplayer or Skybreak’s squad menu, or **Render help** in Mahjong Club’s Friends screen. **Check server** contacts Render without creating a room. The health report lists supported games and the deployed revision when available. If the server is waking up, wait a minute and retry. Check the room code before redeploying. The dashboard link requires owner access and redeploying ends active rooms.

## Offline travel

While connected, open the arcade on the device you will take with you. On iPhone, use Safari’s **Share → Add to Home Screen**, then open Pocket Arcade from that icon before downloading. Tap **Save offline** on the game chooser and wait for **Offline ready · All 3 solo games**. Turn on airplane mode, close the arcade and reopen it from the same icon to check before leaving.

The download covers i-Tank, Skybreak and Mahjong Club, including their local graphics, music and effects. Play solo or against Mahjong computers. Rooms need a connection. Cantonese and Mandarin calls need a locally available voice for offline use. Tap **Update offline** while connected to refresh your saved version. Browser storage can be cleared or evicted, so check readiness before each trip. The standalone **i-tank.html** is also self-contained on computers.

## Mahjong Club v0.9

Pocket Arcade has one **Mahjong Club** entry. Choose **香港麻雀 · Hong Kong** or **台灣麻將 · Taiwanese** inside the club. Each variant has its own saved solo match. Both share the avatar picker, settings, touch controls, hand review and offline support. After deployment, choose **Update offline** to refresh an existing travel download.

### Taiwanese scoring · 台灣十六張 · v0.8

Choose a computer strength and tap an avatar to start. The dealer has 17 tiles, the other three seats have 16. Complete five groups and a pair. Flowers are replaced, Kongs count as one group, and the wall keeps a 16-tile reserve. LEFT shows the drawable count.

Open **自訂規則 · House Rules** to choose the base, value per tai, advanced patterns, dealer streaks, special flower wins, multiple winners, match length and starting balance. The default allows zero-tai wins and charges 30 points plus 10 per tai. Only the discarder pays on a discard win. All three opponents pay on self-draw. Each payment involving the dealer adds one tai plus two per consecutive repeat when streaks are on.

Advanced hands include single waits, all sequences, fully exposed hands, three to five concealed triplets, big and little wind and dragon patterns and complete flower sets. The guide shows examples and the active table’s scoring. With special flowers enabled, collecting all eight ends the hand for eight tai from each opponent. Under **Both**, a seven–one split also ends the hand for eight tai from the single flower holder. Disable advanced patterns, streaks and special flower wins for starter play. Existing v0.7 solo saves keep the starter rules.

### Friends tables · Both variants · v0.9

Choose the variant before hosting. Guests use the host’s rules regardless of their selected variant. Expand **Room rules** in a Taiwanese lobby to inspect the options. Room credentials are remembered separately for each variant in the same tab. Both the Node server and static client must be updated for Taiwanese rooms.

Choose the house rules and computer strength, tap **好友桌 · Play online**, enter your nickname, choose a portrait and tap **Host**. Friends enter the six-character code and tap **Join**. Once two to four people are seated, the host starts the match. Computers fill unoccupied seats. The server deals, checks moves, scores the hand and sends each browser its own concealed tiles. Solo saves stay separate.

A disconnected seat is reserved for 60 seconds. The active host can then choose **Let computer play** or **Wait another minute**, repeatedly if needed. If the host disconnects, the next connected player takes over hosting. Connected players have 30 seconds to answer claims. An offline player's unanswered claim stays open pending reconnection or takeover. Choose **Rejoin** in the same browser tab to reclaim your seat, even after computer takeover. Rooms are held in one Node process and expire after 30 minutes without requests or when the server restarts.

### Table style · v0.6

Open **設定 · Settings** from setup or the table speaker, including in Clean mode. Choose Jade, Midnight or Ruby, mute all audio, or adjust tile sounds, win music, Cantonese or Mandarin calls and haptics separately. The shuffle lasts about 1.5 seconds. Haptics require browser vibration support and are unavailable in iPhone Safari. Tile sounds default to on. Choose **國語 · Mandarin** or **廣東話 · Cantonese** and tap a phrase to preview it. Mandarin prefers a Taiwan voice. Tap the selected language again to disable calls. Display and audio preferences stay local. The table animates the shuffle, deal, discards, calls and wins, with an extra celebration at 10 uncapped Hong Kong faan or 8 Taiwanese tai and above. System reduced-motion preferences suppress the effects.

Under **Settings**, tap **Tap**, **Clack** or **Deep** to preview and select a tile sound. These are short, speed-adjusted excerpts from [Mahjong Tiles Sound Effect by Alexander, Orange Free Sounds](https://orangefreesounds.com/mahjong-tiles-sound-effect/), licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The recording is for noncommercial use. Pages fetches it at deployment and Node fetches it on demand. Offline saving includes the optional recording when available. Soft is synthesized, and all three clip options have synthesized fallbacks. The original victory tune has its own **Win music** switch.

### Discards and hand review

Swipe a player's discard strip sideways to see older tiles. New discards appear on the right. Portrait uses one strip per row and landscape uses a two-by-two grid. Tap a discard to inspect it.

After a win or draw, tap **覆盤 · Review all hands** or scroll past the scores. Each seat shows its final hand, groups, flowers and discards in order. Gold outlines identify tiles taken by other players. In online games, concealed hands are revealed only after settlement. The host starts the next hand.

### Hong Kong solo play and rules

Choose a preset and tap a zodiac avatar to play against three computer opponents. Every preset shuffles the opening hand. For the scripted Beginner exercise choose **Rules → Guided hand** before finishing the first hand. Tap **Hint** to select a suggested discard, then **Discard** to confirm. Drag a tile upward about one tile height to discard immediately. A shorter drag snaps back. You can also tap the raised incoming tile once to discard it immediately. For other tiles, select first and tap the highlighted tile again to discard. On a winning draw, choose **自摸 · Self-draw** to settle the hand or discard to keep playing. Choose **簡潔 · Clean** for larger tiles and a prominent latest discard without coaching text. **完整 · Full** restores the controls. **全牌 · Tiles** shows all 42 tile designs. **玩法 · Rules** pauses the game and opens a parallel English and Traditional Chinese guide with examples.

| Preset | Minimum | Cap | Opponents | Coach |
| --- | ---: | ---: | --- | --- |
| Beginner | 0 | 8 | Beginner | On |
| Standard | 3 | 8 | Regular | On |
| Advanced | 3 | 13 | Expert | Off |

Before choosing an avatar, open **自訂規則 · House Rules**. A match keeps the rules it started with, including when resumed. Your browser remembers the last setup. **Reset to preset** restores defaults.

| Setting | Choices |
| --- | --- |
| Minimum / maximum faan | 0, 1, 3 or 5 / 8, 10, 13 or unlimited |
| Flowers | Traditional, disabled (136 tiles), or wild |
| Wildcards | None, White Dragon or flowers and seasons |
| Seven Pairs | Optional 4 faan for seven distinct concealed pairs |
| Multiple winners | Allow more than one win on one discard or robbed Kong |
| Responsibility | The player supplying the fourth exposed group pays the entire self-draw bill |
| Repeat dealer | None, add one faan, or double the payout on a retained dealer win |
| Length | Single hand, East only, half (East and South), or full |
| Starting balance | 500, 1,000, 2,000 or 5,000 per player |

Wildcards stay in the hand and can substitute for missing tiles at completion. The receipt shows each substitution. Wildcards cannot be claimed from discards or used in declared groups. Flower and season bonuses, including no flowers, are off when flowers are wild or disabled. The two flower settings stay synchronized. With multiple winners, each hand pays separately and the discarder covers co-winners’ shares. With no cap, the base doubles every two faan beyond 13 and special limit hands count as 13.

You start as East. Two dice cut the shuffled wall. East starts with 14 tiles and stays dealer after a win or draw. A win by another player passes the deal to the next seat. Four dealer changes complete a round. Play East, South, West and North for a full match. Shorter matches stop at the selected round boundary or after one deal. Scores and avatars stay with the players. **紀錄 · History** shows rankings and past hands. The highest score after the last North dealer change wins.

Choose **對手實力 · Opponents** before selecting your avatar, or tap the current difficulty in the top bar to cycle all three opponents through four levels during play. Your chosen strength overrides the preset default and is remembered locally. Coaching and scoring remain independent.

| Strength | Strategy |
| --- | --- |
| Beginner 初級 | Keeps obvious connections but sometimes makes mistakes. |
| Regular 中級 | Keeps pairs and adjacent tiles. |
| Expert 高級 | Considers distance to a ready hand, scoring patterns, useful draws and minimum faan before claiming. |
| Master 大師 | Also weighs visible threats, points, remaining wall size and whether to protect a lead or chase a higher payout. |

With coaching on, select a discard to preview waits and estimated faan. **Hint** highlights a suggested discard and explains the choice. Unseen counts deduct your tiles, discards, and declared groups. They include tiles hidden in opponents’ hands. Self-draw-only waits are labeled. The coach flags risky discards and calls that could break a scoring pattern. These are estimates based on the same public information available to the opponents.

One solo match per variant saves automatically in this browser when local storage is available. Choose **繼續 · Resume** on the same device and site. Starting a new match replaces the save for that variant. Opening the standalone file and playing on GitHub Pages use separate storage.

The 144-tile set supports Chow, Pung, exposed and concealed Kongs, added Kongs, robbing a Kong, Thirteen Orphans and Nine Gates. The eight flowers and seasons are revealed and replaced from the back of the wall. Gold outlines mark seat matches (1 East, 2 South, 3 West, 4 North). No flowers earns 1 faan, each seat match earns 1 and a complete quartet earns 2 instead of its seat match.

By default each player starts with 1,000 points. Base values for 0 through 8 faan are 1, 2, 4, 8, 16, 24, 32, 48 and 64. Advanced extends the house table through 13 with 96, 128, 192, 256 and 384. Choose the payment rule before selecting an avatar. **Split payment** (default) charges the discarder twice the base and each other opponent once. **Discarder pays all** charges only the discarder four times the base. This also applies to robbing a Kong. Saved matches retain their original rule. On self-draw all opponents pay double. Draws transfer no points. Tap an award in the results to see its explanation and the tiles that earned it.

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
