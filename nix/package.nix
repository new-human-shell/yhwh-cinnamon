{ cinnamon, cinnamon-session, cinnamon-screensaver, cinnamon-settings-daemon
, lib, makeWrapper, nemo, python3, celluloid, yt-dlp, xdg-user-dirs, src
}:

assert lib.assertMsg (cinnamon.version == "6.6.9")
  "Build yhwh-cinnamon with the Cinnamon 6.6.9 Nixpkgs pin in flake.lock.";

(cinnamon.override { inherit nemo; }).overrideAttrs (old: {
  pname = "yhwh-cinnamon";
  inherit src;
  nativeBuildInputs = old.nativeBuildInputs ++ [ makeWrapper ];
  postInstall = (old.postInstall or "") + ''
    rm -f "$out/share/xsessions/"*.desktop "$out/share/wayland-sessions/"*.desktop
    install -Dm644 ${src}/yhwh/session/yhwh-cinnamon.session \
      "$out/share/cinnamon-session/sessions/yhwh-cinnamon.session"
    install -Dm644 ${src}/yhwh/session/dconf-profile "$out/share/yhwh-cinnamon/dconf-profile"
    install -Dm644 ${src}/yhwh/session/fontconfig.conf "$out/share/yhwh-cinnamon/fontconfig.conf"
    substitute ${src}/yhwh/session/yhwh-cinnamon.desktop.in \
      "$out/share/xsessions/yhwh-cinnamon.desktop" \
      --replace-fail @session@ "$out/bin/yhwh-cinnamon-session"
    install -Dm755 ${src}/yhwh/session/start "$out/libexec/yhwh-cinnamon-start"
    patchShebangs "$out/libexec/yhwh-cinnamon-start"
    makeWrapper "$out/libexec/yhwh-cinnamon-start" "$out/bin/yhwh-cinnamon-session" \
      --set YHWH_CINNAMON_ROOT "$out" \
      --set YHWH_SESSION_MANAGER "${cinnamon-session}/bin/cinnamon-session" \
      --prefix PATH : "$out/bin:${lib.makeBinPath [ nemo cinnamon-screensaver cinnamon-settings-daemon xdg-user-dirs ]}" \
      --prefix XDG_CONFIG_DIRS : "$out/etc/xdg:${cinnamon-settings-daemon}/etc/xdg" \
      --prefix XDG_DATA_DIRS : "$out/share:${lib.makeSearchPath "share" [ nemo cinnamon-screensaver cinnamon-settings-daemon ]}"

    wrapProgram "$out/share/cinnamon/yhwh/inbox.py" \
      --prefix PATH : "${lib.makeBinPath [ python3 xdg-user-dirs ]}"
    makeWrapper ${celluloid}/bin/celluloid "$out/bin/yhwh-media" \
      --prefix PATH : "${yt-dlp}/bin"
  '';
  passthru = (old.passthru or { }) // {
    providedSessions = [ "yhwh-cinnamon" ];
    inherit nemo;
  };
  meta = old.meta // {
    description = "YHWH desktop built into Cinnamon";
    homepage = "https://github.com/new-human-shell/yhwh-cinnamon";
    mainProgram = "yhwh-cinnamon-session";
  };
})
