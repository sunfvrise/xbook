"""Build the site's narrated communication examples, locally.

Requires macOS with its Tingting Mandarin voice, Python, Pillow and imageio-ffmpeg.
Set XBOOK_FONT to override the macOS default. No remote voice service.
Build into --output first to review a complete batch before replacing site assets.
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import wave

from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
FONT = os.environ.get("XBOOK_FONT", "/System/Library/Fonts/Hiragino Sans GB.ttc")
FF = imageio_ffmpeg.get_ffmpeg_exe()
# Each step is a spoken line, the visible prompt, and the highlighted response.
LESSONS = {
    "listen": ("听词指图", ["杯子", "钥匙"], [
        ("看看这两样东西。", "先看看两张图", -1),
        ("请指出杯子。", "请指出杯子", -1),
        ("你指的是杯子。", "照护者确认：杯子", 0)]),
    "name": ("看图命名", ["钥匙"], [
        ("看看这张图。它叫什么？", "它叫什么？", -1),
        ("钥匙。", "示范词：钥匙", 0),
        ("我的钥匙。", "生活短句：我的钥匙", 0)]),
    "choose": ("表达需要", ["休息", "聊天"], [
        ("你想休息，还是聊天？", "一次给两个选择", -1),
        ("可以指给我看。", "等一等，也可以指认", -1),
        ("你想休息，对吗？", "确认，而不替对方作答", 0)])
}
rows = json.loads((ROOT/"stroke/dialogues.json").read_text())
scene_no = 0
for row in (ROOT/"stroke/speech-scenes.txt").read_text().splitlines():
    if not row or row.startswith("#"): continue
    if row.startswith("["):
        group = row[1:-1]; continue
    title, first, second, third = row.split("|")
    scene_no += 1
    rows.append([f"scene-{scene_no:03}",title,f"{group}：和同伴轮流说，也可以指读其中一句。",["听一听","说一说"],[first,second,third]])
assert scene_no == 96
dialogues = json.dumps(rows,ensure_ascii=False)
(ROOT/"stroke/dialogues.js").write_text("// Generated from dialogues.json\nconst dialogues = "+dialogues+";\n")
for key, title, _, labels, lines in json.loads(dialogues):
    LESSONS[key] = (title, labels, [(line, line, -1) for line in lines])
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("lessons", nargs="*", help="Only rebuild these lesson IDs; omit to rebuild all.")
parser.add_argument("--output", type=Path, default=ROOT/"resources/speech",
                    help="Destination for the matching audio, video and subtitles.")
args = parser.parse_args()
selected = args.lessons
if any(key not in LESSONS for key in selected):
    parser.error("Unknown lesson ID")
if selected:
    LESSONS = {key: LESSONS[key] for key in selected}
OUT = args.output.resolve()
OUT.mkdir(parents=True, exist_ok=True)
SAY = shutil.which("say")
if not SAY:
    parser.error("This build requires the macOS say command and its Tingting Mandarin voice.")
VOICE = "Tingting"
VOICE_RATE = 150
rate = 22050


def speech(text):
    # Use a file so punctuation and any leading '-' stay speech, never CLI options.
    with tempfile.TemporaryDirectory() as directory:
        folder = Path(directory)
        source, audio = folder/"line.txt", folder/"line.aiff"
        source.write_text(text, encoding="utf-8")
        subprocess.run([SAY, "-v", VOICE, "-r", str(VOICE_RATE),
                        "-f", str(source), "-o", str(audio)], check=True, timeout=60)
        samples = subprocess.run(
            [FF, "-loglevel", "error", "-i", str(audio), "-ac", "1",
             "-ar", str(rate), "-f", "s16le", "-"],
            check=True, capture_output=True, timeout=60).stdout
    if len(samples) < rate // 4 or not any(samples):
        raise RuntimeError("empty speech: " + text)
    return samples


def frame(title, labels, prompt, active, step, target):
    im = Image.new("RGB", (896, 504), "#f7f5e9")
    d = ImageDraw.Draw(im)
    ink = "#214c42"

    def text(x, y, txt, size, anchor="mm"):
        d.text((x, y), txt, font=ImageFont.truetype(FONT, size), fill=ink, anchor=anchor)
    text(40, 47, f"沟通练习   /   {title}", 24, "lm")
    text(848, 47, f"0{step} / 03", 22, "rm")
    text(448, 112, prompt, min(42,800//max(len(prompt),1)))
    for i, label in enumerate(labels):
        x = 448 if len(labels) == 1 else [273, 623][i]
        y = 253
        d.rounded_rectangle((x-136, 164, x+136, 382), 22,
                            fill="#dfebd8" if i == active else "#ffffff",
                            outline=ink if i == active else "#abbfb1", width=6 if i == active else 2)
        if label == "杯子":
            d.arc((x+17,y-30,x+68,y+23),-94,94,fill=ink,width=9)
            d.rounded_rectangle((x-39,y-39,x+32,y+40),10,outline=ink,width=9)
            d.line((x-48,y+49,x+45,y+49),fill=ink,width=7)
        elif label == "钥匙":
            d.ellipse((x-54,y-42,x-2,y+10),outline=ink,width=11)
            d.line((x-8,y+5,x+39,y+47,x+56,y+30),fill=ink,width=10)
            d.line((x+22,y+30,x+36,y+15),fill=ink,width=9)
        elif label == "休息":
            d.line((x-52,y-26,x-52,y+31,x+52,y+31,x+52,y+9),fill=ink,width=8)
            d.ellipse((x-41,y-15,x-20,y+6),fill=ink)
            d.rounded_rectangle((x-16,y-8,x+51,y+21),7,fill=ink)
        elif label == "聊天":
            d.rounded_rectangle((x-52,y-34,x+52,y+30),15,outline=ink,width=7)
            d.polygon([(x-25,y+27),(x-27,y+48),(x-4,y+29)],fill=ink)
            for dx in (-22,0,22):
                d.ellipse((x+dx-4,y-5,x+dx+4,y+3),fill=ink)
        else:
            # Text-based dialogue prompts: show the actual choice instead of an unrelated icon.
            text(x, y, label, 40)
            continue
        # Do not reveal the word during the initial naming prompt.
        text(x, 344, "？" if title == "看图命名" and step == 1 else label, 32)
    text(448, 446, "示范普通话  ·  可以暂停，留出回应时间", 24)
    im.save(target)


def stamp(s):
    ms = round(s*1000)
    return f"00:{ms//60000:02d}:{ms//1000%60:02d}.{ms%1000:03d}"


with tempfile.TemporaryDirectory() as tmp:
    t = Path(tmp)
    for key, (title, labels, lines) in LESSONS.items():
        print(f"Building {key}: {title} [{VOICE}, {VOICE_RATE}]", flush=True)
        pcm = bytearray()
        cues = ["WEBVTT\n"]
        playlist = []
        for i, (line, prompt, active) in enumerate(lines):
            start = len(pcm) / (rate*2)
            pcm.extend(speech(line))
            end = len(pcm) / (rate*2)
            pcm.extend(bytes(rate*2 * (4 if i < 2 else 2)))
            duration = len(pcm)/(rate*2)-start
            pic = t/f"{i}.png"
            frame(title, labels, prompt, active, i+1, pic)
            playlist.extend([f"file '{pic}'", f"duration {duration:.6f}"])
            cues.append(f"{stamp(start)} --> {stamp(end)}\n{line}\n")
        (OUT/f"{key}.vtt").write_text("\n".join(cues), encoding="utf-8")
        playlist.append(f"file '{pic}'")
        (t/"frames.txt").write_text("\n".join(playlist))
        with wave.open(str(t/"audio.wav"), "wb") as wav:
            wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
            wav.writeframes(pcm)
        def encode(args):
            subprocess.run([FF,"-loglevel","error","-y",*map(str,args)],check=True)
        encode(["-i",t/"audio.wav","-c:a","aac","-b:a","80k","-movflags","+faststart",OUT/f"{key}.m4a"])
        encode(["-f","concat","-safe","0","-i",t/"frames.txt","-i",OUT/f"{key}.m4a",
                "-vf","fps=12,format=yuv420p","-c:v","libx264","-c:a","copy",
                "-t",f"{len(pcm)/(rate*2):.6f}","-movflags","+faststart",OUT/f"{key}.mp4"])
