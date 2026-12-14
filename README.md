# 𐤉𐤄𐤅𐤄 Cinnamon

A Cinnamon 6.6.9 desktop with the voice of the shell built into its panel,
desklets, settings and file manager.

- Click **𐤉** on the bottom panel to change YHWH-ness. Genesis leaves the
  Wadi el-Hol tracings on the desktop. Exodus brings up Sinai and addresses
  you as Mo. 曰 brings back Josh. The names and levels live in
  [modes.json](files/usr/share/cinnamon/yhwh/modes.json).
- The play button opens the current mode’s song or the songbook in
  Celluloid. Cinnamon’s Sound applet can control the player.
- Abe’s desklet opens your desktop inbox in **yhwh-nemo**. Letters are
  ordinary text files. New ones arrive while the session is running.
- **Backgrounds** controls the mode wallpaper. Its **Images → YHWH** gallery
  lets you choose the artwork directly. **Notifications** controls
  letter delivery, timing and alerts. **Sound** controls the player button.
  **Desktop** controls the house reminder. The usual Applets and Desklets
  settings let you move or remove the YHWH pieces.

## Build and sign in

Run `nix build` from the checkout. The pinned build includes
[yhwh-nemo](https://github.com/new-human-shell/yhwh-nemo) and produces
`result/share/xsessions/yhwh-cinnamon.desktop`.

On NixOS add `github:new-human-shell/yhwh-cinnamon` as a flake input and
import its `nixosModules.default` along with your LightDM configuration.
Then choose **YHWH Cinnamon** in the greeter. The session uses a separate
dconf database, `yhwh_cinnamon`, so its settings can be edited independently.

## Change the shell

Edit the JSON under [yhwh](files/usr/share/cinnamon/yhwh) to add a song or a
letter. Give each letter a stable ID within its mode. The delivery log is
in `$XDG_STATE_HOME/yhwh-cinnamon/deliveries`, with `~/.local/state` as
the default state directory. The level slider reads the authored energies
from the same JSON the desklet uses.

The [wallpaper renderer](yhwh/wadi-wallpaper.py) preserves the two crops
from YHWH El’s Wadi el-Hol tracing and CSS. Run it with Python and Pillow
to rebuild the JPEG. `sinai.png` comes from The Root Enterprise’s
`img/wall`. The bundled Phoenician typeface has its license alongside it.

Rebuild with `nix build` after editing source. A separate repository
inspector for `db` is future work.

Cinnamon’s original docs remain in [README.rst](README.rst).
See [COPYING](COPYING) for the desktop’s license.
