# Signing pack: optional rules

Optional. Install it only if someone other than the runner can write your run logs or release files, so an unsigned
pass could be forged. Most projects do not need it: a run log kept by the CI provider, or a plain Ed25519 signature,
is enough. The core package works without it; `green-receipt.mjs --trusted` needs it. The rule keeps its id.

Script: `hybrid-sig.mjs`, Node 24.8 or newer (for ML-DSA), no packages, any OS.

## Signing pack: evidence of a pass

- **S-11. The evidence of a pass is signed, with a post-quantum hybrid, and long-kept secrets are sealed the same
  way.** A run log line, a receipt or a release that nobody signs can be written by anyone who can write the file. The
  runner signs each run with Ed25519 and ML-DSA-65 (FIPS 204) together, both required, from a key no check can see;
  the receipt counts only runs signed by a listed runner key; a release is a signed list of file hashes. A backup or
  other secret kept for years is sealed with a classical and a post-quantum key exchange together (for example X25519
  and ML-KEM-768, FIPS 203), so it stays closed unless both are broken. Keys that are only random bytes, hashes or
  HMACs stay as they are. Keep an inventory of every public-key algorithm the project uses and who controls it, and
  never call anything "quantum-proof". [NIST FIPS 203, 204; NIST IR 8547] *Holds it:* [check] `packs/signing/hybrid-sig.mjs`
  and `green-receipt.mjs --trusted`.
