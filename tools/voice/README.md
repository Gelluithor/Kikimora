# How the voices are made

Both languages have the same three invented actors (`cast/`). English is spoken by VoxCPM2 (OpenBMB, Apache 2.0) with a direction for every line (`direct.py`).
Each Czech line takes the voice and the feeling from the best English take of the same line and is spoken by MOSS-TTS Local v1.5 (OpenMOSS, Apache 2.0).
Everything runs on this computer, one model at a time (8 GB of memory is enough for one).

In a work folder with these files, the environment (`mlx-audio`) and the measuring tools (`mlx-whisper`, `parselmouth`, `onnxruntime`, UTMOS22, a Wespeaker model):

1. `python entakes.py 1,2` – English takes; `python judge.py en en` – measures them and picks the best ones
2. `python csjobs.py 1,2,3,4 jobs.json`, `python codec.py enc feel/*.wav`, `python moss.py jobs.json cs`, `python codec.py dec cs`, `python judge.py cs cs`
3. a line that is still weak: the same with new seeds and the numbers of the lines as the last argument
4. `python master.py cs` and `python master.py en` – trims, levels and prepares the chosen takes
5. in the project: `node tools/dubpack.mjs <work folder>/pack` – writes `public/voice/*.bin`

`cs.json` and `en.json` hold what is spoken (`say`), which may be spelled differently from the subtitle (`text`).
Speech recognition only measures; it is not part of the game.

## Recorded by a person

All Czech lines are people's own recordings; the computer made Czech above is only a spare: `dabing/nahravky/`, with the times of the lines in the json beside it.
`python live.py lines.json recording.wav live` cleans and cuts it (the wav is the mp3 decoded to 48 kHz); `picks.json` puts those files in place of the made ones, then steps 4 and 5 as above.

Lines 2, 3, 6 and 13 (Kolář) were recorded again: `kolar-cesky-03.mp3`. Line 13 is whispered and has its own softer curve (`kolar-cesky-03-sepot.json`); its end is new, "tak můžete jít", and the subtitle follows it.

The narrator and the telephone are cleaned by `python clean.py telefon-a-vypravec-cesky.json recording.wav live` instead of `live.py`: she is heard without any radio, so clicks and hiss between the words have to go completely.
Line 62: the recording ends the word "Hluchova" after "Hluch". The rest is hers too: "o" from "Hluchově" (line 50) and "va" from "slova" (line 64), see `join` in the json.
