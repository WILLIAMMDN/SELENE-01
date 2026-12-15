"""Assemble the 3-minute (180 s) SELENE-01 trailer + gameplay + 3D graphics film."""
import json
from pathlib import Path
import shutil
import subprocess
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
WORK = Path(__file__).resolve().parent
CAP = WORK / 'capture'
PREV_CAP = Path(r'C:\Users\MEDINA\Documents\Codex\2026-11-15\re\outputs\selene-video-30s')
SEG_DIR = WORK / 'render_segments'
SEG_DIR.mkdir(exist_ok=True)
VOICE_DIR = WORK / 'voice'
OUT_MP4 = WORK / 'SELENE-01-Presentacion-3min.mp4'

# Ensure supporting clips from the Nov capture are mirrored locally for full reproducibility.
for extra in ['02_construccion', '03_plataforma', '05_separacion', '06_orbita']:
    dst = CAP / f'gameplay-{extra}.webm'
    src = PREV_CAP / f'gameplay-{extra}.webm'
    if not dst.exists() and src.exists():
        shutil.copy2(src, dst)

# (seg_id, source_name, start_s, src_dur_s, out_dur_s, extra_vf)
# Total out_dur_s = 180.00 s (5400 frames @ 30 fps)
SHOTS = [
    # ACT I: Movie-Trailer Cold Open (0.0 -> 27.0 s = 27.0 s)
    ('01_trailer_orbit',     'orbit_ops',          0.5,  5.2,  5.2, 'fade=t=in:st=0:d=0.6'),
    ('02_trailer_descent',   'cinema_moon',        2.5,  3.8,  3.8, ''),
    ('03_trailer_eva',       'moon_turn_1',        1.5,  3.2,  3.2, ''),
    ('04_trailer_blueprint', 'hangar_exploded',    1.0,  3.0,  3.0, ''),
    ('05_trailer_ignition',  'cinema_launch',     13.5,  3.6,  3.6, ''),
    ('06_trailer_mars',      'cinema_mars',        2.0,  3.5,  3.5, ''),
    ('07_trailer_title',     'cinema_earth',       1.5,  4.7,  4.7, ''),

    # ACT II: Campus Artemisa & Scientific Question (27.0 -> 48.0 s = 21.0 s)
    ('08_campus_walk',       'earth_run_1',        1.0,  6.5,  6.5, ''),
    ('09_campus_turn',       'earth_turn_1',       1.0,  6.0,  6.0, ''),
    ('10_campus_research',   'earth_run_2',        1.5,  8.5,  8.5, ''),

    # ACT III: Hangar ODYSSEY Modular Construction & Design (48.0 -> 92.0 s = 44.0 s)
    ('11_hangar_build',      'hangar_build',       0.1, 11.0, 11.0, ''),
    ('12_hangar_exploded',   'hangar_exploded',    0.5,  7.5,  7.5, ''),
    ('13_hangar_details',    '02_construccion',    1.5,  3.0,  3.0, ''),
    ('14_pad_orbit',         'hangar_orbit_pad',   0.3,  6.0,  6.0, ''),
    ('15_pad_alt',           '03_plataforma',      0.1,  2.7,  3.5, ''),
    ('16_hangar_final',      'hangar_build',       8.0,  3.0,  3.0, ''),
    ('17_hangar_retry',      '02_construccion',    0.2,  5.3,  5.3, ''),
    ('18_hangar_recheck',    'hangar_exploded',    3.5,  4.7,  4.7, ''),

    # ACT IV: Countdown, Launch, Lunar Orbit & Evidence (92.0 -> 124.0 s = 32.0 s)
    ('19_launch_liftoff',    'cinema_launch',     14.0, 10.0, 10.0, ''),
    ('20_launch_separation', '05_separacion',      0.2,  4.0,  4.0, ''),
    ('21_orbit_ops',         'orbit_ops',          2.5,  9.0,  9.0, ''),
    ('22_orbit_report_a',    '06_orbita',          0.2,  3.5,  4.5, ''),
    ('23_orbit_report_b',    'orbit_ops',          7.5,  4.5,  4.5, 'crop=1536:864:192:96,scale=1920:1080:flags=lanczos'),

    # ACT V: Lunar Base, Rover, EVA & Mars Sector Ares (124.0 -> 146.0 s = 22.0 s)
    ('24_moon_landing',      'cinema_moon',        1.2,  4.0,  4.0, ''),
    ('25_moon_rover',        'moon_rover',         0.2,  3.5,  4.0, ''),
    ('26_moon_base_eva',     'moon_base',          2.0,  4.0,  4.0, ''),
    ('27_mars_flyover',      'cinema_mars',        1.0,  4.5,  4.5, ''),
    ('28_mars_explore',      'mars_run_1',         2.0,  5.5,  5.5, ''),

    # ACT VI: 3D Computer Graphics Showcase & Finale (146.0 -> 180.0 s = 34.0 s)
    ('29_gfx_mesh_solid',    'mesh_solid',         0.5,  2.8,  2.8, ''),
    ('30_gfx_mesh_edges',    'mesh_edges',         0.5,  2.8,  2.8, ''),
    ('31_gfx_mesh_vertices', 'mesh_vertices',      0.5,  2.7,  2.7, ''),
    ('32_gfx_mesh_normals',  'mesh_normals',       0.5,  2.7,  2.7, ''),
    ('33_gfx_transform',     'graphics_transform', 1.0,  5.0,  5.0, ''),
    ('34_gfx_camera',        'graphics_camera',    0.8,  5.0,  5.0, ''),
    ('35_gfx_tars',          'graphics_tars_walk', 1.0,  3.2,  3.2, ''),
    ('36_gfx_light',         'graphics_light',     1.5,  3.0,  3.0, ''),
    ('37_finale_hero',       'orbit_ops',          4.0,  6.8,  6.8, 'fade=t=out:st=6.0:d=0.8'),
]

assert round(sum(s[4] for s in SHOTS), 2) == 180.0

# Balanced 2-line English subtitles matching timeline.json
BALANCED_EN = [
    r'Some questions cannot be answered by looking at the Moon from afar.',
    r'How would you investigate its poles?\NWhich instrument would you take, and what would you sacrifice?',
    r'In SELENE-01, that decision becomes a journey.',
    r'At the Artemisa campus, you explore a 3D world\Nand receive your mission alongside TARS.',
    r'The scientific question guides everything: map terrain,\Nanalyze minerals, or study signals that still need verification.',
    r'In the hangar, you build ODYSSEY,\Nan uncrewed orbiter, piece by piece.',
    r'The camera, spectrometer, and radar provide different data.\NNone can answer every question alone.',
    r'Every choice affects mass, power, data, and budget.\NIt also shapes your orbit and launcher.',
    r'If a design is not viable, you must correct it.\NLearning also means trying again.',
    r'Then the countdown begins.\NThe spacecraft leaves Earth for lunar orbit.',
    r'In flight, you choose when to observe, transmit, or save power.\NYour decisions have consequences.',
    r'The report explains what you achieved\Nand the limits of the evidence.',
    r'In a separate field exercise, you explore\Nthe lunar base, rover, and EVA experience.',
    r'On Mars, you explore Sector Ares\Nand see the terrain from another perspective.',
    r'Behind every scene is real geometry:\Nvertices, edges, and normals that shape the models.',
    r'Transforms move, rotate, and scale objects.\NThe camera changes how we see them.',
    r'TARS animation and lighting make the world\Nrespond and feel alive.',
    r'SELENE-01. Design the mission.\NDiscover what you can prove.',
]


def ass_tc(seconds):
    h = int(seconds // 3600)
    m = int(seconds // 60) % 60
    s = int(seconds) % 60
    cs = int(round((seconds % 1) * 100))
    if cs == 100:
        s += 1
        cs = 0
    return f'{h}:{m:02d}:{s:02d}.{cs:02d}'


def srt_tc(seconds):
    ms = round(seconds * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def build_subtitles():
    tl = json.loads((VOICE_DIR / 'timeline.json').read_text(encoding='utf-8'))
    assert len(tl) == len(BALANCED_EN)

    ass = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Arial,42,&H00F8F8F5,&H00F8F8F5,&H78141B22,&H8C141B22,-1,0,0,0,100,100,0,0,3,12,0,2,140,140,46,1
Style: Title,Georgia,80,&H00FFFFFF,&H00FFFFFF,&H00121820,&H00000000,-1,0,0,0,100,100,8,0,1,4,2,8,120,120,76,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
    srt_lines = []
    for i, (item, text) in enumerate(zip(tl, BALANCED_EN), 1):
        start = item['start']
        end = min(item['end'] + 0.22, 179.90)
        ass += f'Dialogue: 0,{ass_tc(start)},{ass_tc(end)},Main,,0,0,0,,{text}\n'
        srt_text = text.replace(r'\N', '\n')
        srt_lines.append(f'{i}\n{srt_tc(start)} --> {srt_tc(end)}\n{srt_text}\n\n')

    # Cinematic movie-trailer title cards (no browser UI)
    ass += 'Dialogue: 1,0:00:19.00,0:00:24.80,Title,,0,0,0,,{\\fad(400,500)}SELENE — 01\n'
    ass += 'Dialogue: 1,0:02:53.20,0:02:59.60,Title,,0,0,0,,{\\fad(400,600)}SELENE — 01\n'

    ass_path = WORK / 'captions_en.ass'
    ass_path.write_text(ass, encoding='utf-8')
    (VOICE_DIR / 'English.srt').write_text(''.join(srt_lines), encoding='utf-8')
    return tl, ass_path


def render_segments(force_ids=None):
    manifest_lines = []
    for seg_id, src_name, start_s, src_dur, out_dur, extra_vf in SHOTS:
        src = CAP / f'gameplay-{src_name}.webm'
        dst = SEG_DIR / f'{seg_id}.mp4'
        frames = round(out_dur * 30)
        if dst.exists() and dst.stat().st_size > 1000 and (not force_ids or seg_id not in force_ids):
            manifest_lines.append(f"file '{dst.as_posix()}'\n")
            continue
        speed_factor = out_dur / src_dur
        vf_parts = [
            f'trim=start={start_s}:duration={src_dur}',
            'setpts=PTS-STARTPTS',
            f'setpts=PTS*{speed_factor:.8f}',
            'fps=30',
            'scale=1920:1080:flags=lanczos',
        ]
        if extra_vf:
            # Handle zoompan / crop / fade safely after scaling to 1920x1080
            if 'zoompan=' in extra_vf:
                vf_parts.append(extra_vf)
            else:
                vf_parts.append(extra_vf)
        vf_parts.extend([
            'tpad=stop_mode=clone:stop_duration=1.0',
            f'trim=duration={out_dur}',
            'setpts=PTS-STARTPTS',
            'format=yuv420p',
        ])
        cmd = [
            FF, '-y', '-loglevel', 'error',
            '-i', str(src),
            '-vf', ','.join(vf_parts),
            '-frames:v', str(frames),
            '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
            '-pix_fmt', 'yuv420p', '-video_track_timescale', '30000',
            str(dst),
        ]
        print(f'Segment {seg_id:24s} ({out_dur:4.1f}s / {frames:3d}f) <- {src_name}', flush=True)
        subprocess.run(cmd, check=True)
        manifest_lines.append(f"file '{dst.as_posix()}'\n")
    manifest = WORK / 'concat_3min.txt'
    manifest.write_text(''.join(manifest_lines), encoding='utf-8')
    return manifest


def build_audio(tl):
    # First mix all 18 Spanish narration clips into a clean 180s voice track
    voice_mix = WORK / 'voice_track_180s.wav'
    cmd = [FF, '-y', '-loglevel', 'error']
    filters = []
    for i, item in enumerate(tl):
        cmd += ['-i', item['file']]
        delay_ms = round(item['start'] * 1000)
        filters.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay_ms}:all=1[v{i}]')
    inputs = ''.join(f'[v{i}]' for i in range(len(tl)))
    filters.append(f'{inputs}amix=inputs={len(tl)}:duration=longest:normalize=0,apad=pad_dur=180,atrim=duration=180[vout]')
    cmd += ['-filter_complex', ';'.join(filters), '-map', '[vout]', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', str(voice_mix)]
    subprocess.run(cmd, check=True)

    # Mix voice + score with gentle sidechain ducking and broadcast loudness
    master_audio = WORK / 'master_audio_180s.wav'
    score = WORK / 'score.wav'
    cmd_mix = [
        FF, '-y', '-loglevel', 'error',
        '-i', str(voice_mix),
        '-i', str(score),
        '-filter_complex',
        '[0:a]volume=1.30,asplit=2[vmain][vsc];'
        '[1:a]volume=0.82,atrim=duration=180[bg];'
        '[bg][vsc]sidechaincompress=threshold=0.02:ratio=3.2:attack=25:release=320[ducked];'
        '[vmain][ducked]amix=inputs=2:duration=first:normalize=0,'
        'loudnorm=I=-16:TP=-1.5:LRA=9[aout]',
        '-map', '[aout]', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', str(master_audio),
    ]
    subprocess.run(cmd_mix, check=True)
    return master_audio


def render_final(manifest, master_audio, ass_path):
    cmd = [FF, '-y', '-loglevel', 'error']
    for seg_id, *_ in SHOTS:
        cmd += ['-i', str(SEG_DIR / f'{seg_id}.mp4')]
    audio_idx = len(SHOTS)
    cmd += ['-i', str(master_audio)]
    v_inputs = ''.join(f'[{i}:v]' for i in range(len(SHOTS)))
    fc = f"{v_inputs}concat=n={len(SHOTS)}:v=1:a=0,setpts=N/(30*TB),ass={ass_path.name},format=yuv420p[v]"
    cmd += [
        '-filter_complex', fc,
        '-map', '[v]', '-map', f'{audio_idx}:a',
        '-r', '30', '-frames:v', '5400', '-t', '180',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '224k', '-ar', '48000', '-ac', '2',
        '-movflags', '+faststart',
        str(OUT_MP4),
    ]
    subprocess.run(cmd, check=True, cwd=WORK)
    print('RENDERED:', OUT_MP4, OUT_MP4.stat().st_size, flush=True)


if __name__ == '__main__':
    import sys
    force = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    tl, ass_path = build_subtitles()
    manifest = render_segments(force)
    master_audio = build_audio(tl)
    render_final(manifest, master_audio, ass_path)
