{
  description = "YHWH Cinnamon desktop";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/c555305170f8bdcc9d420912c04cdf3d6d61d08c";
  inputs.yhwh-nemo = {
    url = "github:new-human-shell/yhwh-nemo/70a921377242f2d6c31ad3fe44ac1881d0de8e02";
    flake = false;
  };

  outputs = { self, nixpkgs, yhwh-nemo }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
    in {
      packages = nixpkgs.lib.genAttrs systems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          nemo = import "${yhwh-nemo}/default.nix" { inherit pkgs; };
          cinnamon = import ./default.nix { inherit pkgs nemo; };
        in { default = cinnamon; inherit nemo; });

      nixosModules.default = { lib, pkgs, ... }: {
        services.xserver.enable = lib.mkDefault true;
        services.xserver.desktopManager.cinnamon.enable = lib.mkDefault true;
        services.displayManager.sessionPackages = [ self.packages.${pkgs.stdenv.hostPlatform.system}.default ];
      };
    };
}
