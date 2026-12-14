{ pkgs ? import <nixpkgs> { }
, nemo ? import ../yhwh-nemo { inherit pkgs; }
}:
pkgs.callPackage ./nix/package.nix {
  inherit nemo;
  src = pkgs.lib.cleanSourceWith {
    src = ./.;
    filter = path: type:
      !(builtins.elem (baseNameOf path) [ ".git" "build" "result" "__pycache__" ]);
  };
}
