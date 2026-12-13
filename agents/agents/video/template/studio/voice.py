"""Cleans or replaces the speaker's voice, which the video otherwise plays as it was recorded.

`process` declips, denoises, filters or replaces the voice over spans of the base and keeps the
result in project/voice.flac, over the whole source, so a later cut keeps it and a pack carries it.
`vid cut` builds the base's sound from that track, and `assemble` plays the voice from
`voice_input`. Declipping is slow, so `find_clipped` lists the spans of the base where the voice
reaches full scale, the only ones worth declipping.
"""

import hashlib
import time

import numpy as np

from common import (
    BASE,
    EDIT,
    SAMPLE_RATE,
    VOICE_HEADROOM_DB,
    VOICE_TRACK,
    base_info,
    fail,
    ffmpeg,
    has_audio,
    voice_track,
)
from footage import audio_span, parse_keep

AUDIO = f"aresample={SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo"
DECLIP = "aformat=channel_layouts=mono,adeclip,aformat=channel_layouts=stereo"
DEFAULT_DENOISE_DB = 12
FILTER_PAD_SECONDS = 0.15
PROBE_SECONDS = 0.6
CLIP_LEVEL = 0.95
CLIP_WINDOW_SECONDS = 0.01
MIN_CLIPPED_SAMPLES = 3
CLIP_GAP_SECONDS = 0.25
CLIP_PAD_SECONDS = 0.1
DECLIP_SECONDS_PER_SECOND = 25


def samples(seconds):
    return round(seconds * SAMPLE_RATE)


def source_pieces(spans, keep):
    """Maps spans of the base onto the source through the cut, as (source start, source end, base start)."""

    pieces = []
    offset = 0.0

    for keep_start, keep_end in keep:
        for start, end in spans:
            first, last = max(start, offset), min(end, offset + keep_end - keep_start)

            if last > first:
                pieces.append((round(keep_start + first - offset, 4), round(keep_start + last - offset, 4), round(first, 4)))

        offset += keep_end - keep_start

    return pieces


def segments(pieces, duration):
    """Splits the source into the pieces to process, each with its base start, and the voice between them, with None."""

    found = []
    cursor = 0.0

    for start, end, at in pieces:
        if start > cursor:
            found.append((cursor, start, None))

        found.append((start, end, at))
        cursor = end

    if cursor < duration:
        found.append((cursor, duration, None))

    return found


def measure_latency(chain):
    """Measures how many samples a filter chain delays sound by, on a probe of noise and a sweep, so its output can be put back in step."""

    times = np.arange(samples(PROBE_SECONDS)) / SAMPLE_RATE
    probe = 0.05 * np.random.default_rng(0).standard_normal(len(times)) + 0.4 * np.sin(2 * np.pi * (200 + 2000 * times) * times)
    raw, heard_file = EDIT / "probe.f32", EDIT / "probe-heard.f32"

    np.repeat(probe[:, None], 2, axis=1).astype("<f4").tofile(raw)
    ffmpeg(
        "-f", "f32le", "-ar", SAMPLE_RATE, "-ac", 2, "-i", raw,
        "-af", f"{AUDIO},{chain},{AUDIO},asetpts=N/SR/TB", "-ac", 1, "-f", "f32le", heard_file,
    )

    most = samples(FILTER_PAD_SECONDS)
    heard = np.pad(np.fromfile(heard_file, "<f4"), (0, len(probe)))
    window = probe[most : len(probe) - most]
    delay = int(np.argmax(np.correlate(heard[most : most + len(window) + most], window, "valid")))

    raw.unlink()
    heard_file.unlink()

    if delay == most:
        fail(f"The filter delays the voice by {FILTER_PAD_SECONDS}s or more, which is too far to put back in step with the picture")

    return delay


def rewrite(found, chain, replacement):
    """Writes the voice track again over the whole source, with each piece that has a base start replaced, filtered or both."""

    track, gain = voice_track()
    inputs = ["-i", track, *(["-i", replacement] if replacement else [])]
    delay = measure_latency(chain) if chain else 0
    pad = samples(FILTER_PAD_SECONDS)
    steps = []

    for index, (start, end, at) in enumerate(found):
        first, length = samples(start), samples(end) - samples(start)

        if at is None:
            steps.append(
                f"[0:a]volume={gain}dB,{AUDIO},asetpts=N/SR/TB,apad,"
                f"atrim=start_sample={first}:end_sample={first + length},asetpts=PTS-STARTPTS[s{index}]"
            )
            continue

        stream, offset, level = ("1:a", samples(at), 0) if replacement else ("0:a", first, gain)
        lead = min(pad, offset)
        read = (
            f"[{stream}]volume={level}dB,{AUDIO},asetpts=N/SR/TB,apad,"
            f"atrim=start_sample={offset - lead}:end_sample={offset + length + pad},asetpts=PTS-STARTPTS"
        )
        filtered = f",{chain},{AUDIO},asetpts=N/SR/TB" if chain else ""

        steps.append(f"{read}{filtered},atrim=start_sample={lead + delay}:end_sample={lead + delay + length},asetpts=PTS-STARTPTS[s{index}]")

    joined = "".join(f"[s{index}]" for index in range(len(found)))
    steps.append(f"{joined}concat=n={len(found)}:v=0:a=1,volume=-{VOICE_HEADROOM_DB}dB[voice]")
    draft = VOICE_TRACK.with_suffix(".draft.flac")

    VOICE_TRACK.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(*inputs, "-filter_complex", ";".join(steps), "-map", "[voice]", "-c:a", "flac", "-sample_fmt", "s32", draft)
    draft.replace(VOICE_TRACK)


def describe(declip, denoise, chain, replacement):
    done = [
        *(["replaced"] if replacement else []),
        *(["declipped"] if declip else []),
        *(["denoised"] if denoise else []),
        *(["filtered"] if chain else []),
    ]

    return " and ".join(done).capitalize()


def process(spans_text, declip, denoise, chain, replacement):
    """Processes the voice over spans of the base, or the whole base, and keeps it for the cut and the assembly.

    Each step starts from the voice as the last one left it, so a declip and a denoise stack. The
    voice is replaced from a file aligned with the base, and filtered in step with the picture.
    """

    filters = [*([DECLIP] if declip else []), *([f"afftdn=nr={denoise}:tn=1"] if denoise else []), *([chain] if chain else [])]

    if not filters and replacement is None:
        fail("Pass --declip, --denoise, --filter or --replace, or --reset to go back to the recorded voice")

    if replacement is not None and not (replacement.exists() and has_audio(replacement)):
        fail(f"{replacement} isn't an audio file")

    info = base_info()
    spans = parse_keep(spans_text, info["duration"]) if spans_text else [[0.0, info["duration"]]]
    pieces = source_pieces(spans, info["keep"])
    started = time.monotonic()

    rewrite(segments(pieces, info["sourceDuration"]), ",".join(filters), replacement)
    print(
        f"{describe(declip, denoise, chain, replacement)} {sum(end - start for start, end, _ in pieces):.1f}s of the voice "
        f"in {time.monotonic() - started:.0f}s. `vid cut` and `vid assemble` play it from now on, and `vid voice --reset` "
        "goes back to the recorded voice."
    )


def reset():
    VOICE_TRACK.unlink(missing_ok=True)
    print("The voice is the recorded one again.")


def voice_input(inputs):
    """Adds the voice to inputs that start with the base, returning the filters that play it over the base and their output's name.

    The voice is the base's own sound until `vid voice` keeps a track, which is cut as `vid cut` cut the picture.
    """

    if not VOICE_TRACK.exists():
        return ["[0:a]anull[voice]"], "voice"

    inputs += ["-i", VOICE_TRACK]
    index = inputs.count("-i") - 1
    keep = base_info()["keep"]
    steps = [audio_span(f"{index}:a", start, end, f"voice{number}", VOICE_HEADROOM_DB) for number, (start, end) in enumerate(keep)]
    steps.append("".join(f"[voice{number}]" for number in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1[voice]")

    return steps, "voice"


def identity():
    return hashlib.sha1(VOICE_TRACK.read_bytes()).hexdigest() if VOICE_TRACK.exists() else None


def clipped_spans(heard, rate):
    """Finds where a voice reaches full scale, as spans in seconds, padded and joined where they nearly touch."""

    size = round(CLIP_WINDOW_SECONDS * rate)
    windows = len(heard) // size
    loud = (np.abs(heard[: windows * size]) >= CLIP_LEVEL).reshape(windows, size).sum(axis=1) >= MIN_CLIPPED_SAMPLES
    spans = []

    for index in np.flatnonzero(loud):
        start, end = index * size / rate, (index + 1) * size / rate

        if spans and start - spans[-1][1] <= CLIP_GAP_SECONDS:
            spans[-1][1] = end
        else:
            spans.append([start, end])

    duration = len(heard) / rate

    return [[round(max(0.0, start - CLIP_PAD_SECONDS), 2), round(min(duration, end + CLIP_PAD_SECONDS), 2)] for start, end in spans]


def find_clipped():
    """Prints the spans of the base where the voice reaches full scale, ready for `vid voice --declip --spans`, and returns them."""

    heard = EDIT / "voice-heard.f32"
    inputs = ["-i", BASE]
    steps, name = voice_input(inputs)

    ffmpeg(*inputs, "-filter_complex", ";".join(steps), "-map", f"[{name}]", "-ac", 1, "-ar", SAMPLE_RATE, "-f", "f32le", heard)
    spans = clipped_spans(np.fromfile(heard, "<f4"), SAMPLE_RATE)
    heard.unlink()

    if not spans:
        print("The voice never reaches full scale, so there is nothing to declip.")

        return spans

    seconds = sum(end - start for start, end in spans)
    listed = ",".join(f"{start:g}-{end:g}" for start, end in spans)

    print(
        f"The voice reaches full scale over {seconds:.1f}s, which takes about {seconds * DECLIP_SECONDS_PER_SECOND:.0f}s "
        f'to declip: vid voice --declip --spans "{listed}"'
    )

    return spans
