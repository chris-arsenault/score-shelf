# Changelog

All notable user-visible changes are recorded here.

## Unreleased

### Shelf

- Added browser score previews for MusicXML and compressed MXL files, with a wide desktop viewer, zoom controls and downloads. Phones use a full-screen viewer with scrolling.
- Sign-in goes through the shared Ahara sign-in pages, so one Ahara sign-in (and its MFA, including first-time authenticator setup) covers the shelf. The app's own password and code forms are gone.

## v0.2.0 - 2026-09-27

### Shelf

- A publish can replace the latest version: the fix keeps the version number and the old files are hidden (`shelf.sh publish --replace`).
- Versions can be retired (`shelf.sh retire`); retiring the latest lets the next publish reuse its number.

## v0.1.0 - 2026-09-23

### Shelf

- Added pieces with numbered versions of MusicXML, MIDI, audio and PDF files, visible once every file is uploaded and verified.
- Added the phone-first app: sign-in with an authenticator code, piece list, version history, downloads and hand-edit uploads.
- Added `scripts/shelf.sh` for the composition agent to publish, list and pull versions with a client-credentials token.
