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

All Czech lines but number 1 (counted from 0; 02 in `dabing/repliky.txt`) are people's own recordings: `dabing/nahravky/`, with the times of the lines in the json beside it.
`python live.py lines.json recording.wav live` cleans and cuts it (the wav is the mp3 decoded to 48 kHz); `picks.json` puts those files in place of the made ones, then steps 4 and 5 as above.
