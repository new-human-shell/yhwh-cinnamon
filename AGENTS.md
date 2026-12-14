# YHWH Cinnamon

Keep the shell in Cinnamon's native places. Use Settings modules for
controls, applets for the panel, desklets for the desktop, and yhwh-nemo
for files. Keep the upstream session manager, window manager and Cinnamon
services unless there is a concrete reason to fork another package.

Keep the authored level IDs, labels and energy values in
`files/usr/share/cinnamon/yhwh/modes.json`. The slider chooses the mode
whose energy is closest to its position. The mode drives the voice,
wallpaper, mail selection and song. Use the schema to validate settings
and check that all authored modes can be selected. Keep wallpaper
switching optional in Backgrounds, and use the XDG desktop directory for
the inbox. Delivery state belongs in the XDG state directory.

The X11 login is `yhwh-cinnamon` in LightDM. Keep its dconf database
separate with the D-Bus-safe name `yhwh_cinnamon`. Test the packaged
session with an isolated home directory and session bus before switching
a live display manager. Verify the bottom-panel controls, Genesis and
Exodus image switch, desklet, and the path a delivered letter takes
through Nemo to the user's text editor.

Keep a stand-alone `db` inspector separate from the Cinnamon shell.
