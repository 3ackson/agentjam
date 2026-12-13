import importlib.util
import shutil
import subprocess
import unittest
import wave
from contextlib import redirect_stdout
from io import StringIO

# WARNING: the studio's scripts import numpy and OpenCV, which its template installs but a test machine may lack.
if not all(importlib.util.find_spec(name) for name in ("numpy", "cv2")):
    raise unittest.SkipTest("needs numpy and OpenCV")

import numpy as np
from support import FPS, HOME

import assemble
import footage
import project
import voice
from common import ANALYSIS, EDIT, PROJECT, SOURCE, VOICE_TRACK, Problem, write_json

HAS_FFMPEG = shutil.which("ffmpeg") is not None and shutil.which("ffprobe") is not None
RATE = 48_000
SECONDS = 4.0


def tone(seconds, amplitude=0.5, clipped=()):
    """A 220 Hz tone, flattened at nearly full scale over each (start, end) in `clipped`, as a clipped voice is."""

    times = np.arange(int(seconds * RATE)) / RATE
    samples = amplitude * np.sin(2 * np.pi * 220 * times)

    for start, end in clipped:
        loud = (times >= start) & (times < end)
        samples[loud] = np.clip(2.0 * np.sin(2 * np.pi * 220 * times[loud]), -0.98, 0.98)

    return samples


def write_wav(path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)

    with wave.open(str(path), "wb") as file:
        file.setnchannels(2)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes((np.repeat(samples[:, None], 2, axis=1) * 32767).astype("<i2").tobytes())


def decoded(path):
    output = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True
    ).stdout

    return np.frombuffer(output, "<f4")


def loudness(samples, start, end):
    return float(np.sqrt(np.mean(samples[int(start * RATE) : int(end * RATE)] ** 2)))


class SpansTest(unittest.TestCase):
    def test_maps_spans_of_the_base_onto_the_source_through_the_cut(self):
        self.assertEqual(voice.source_pieces([[3.0, 5.0]], [[0.0, 4.0], [6.0, 10.0]]), [(3.0, 4.0, 3.0), (6.0, 7.0, 4.0)])

    def test_fills_the_rest_of_the_source_with_the_voice_as_it_is(self):
        self.assertEqual(
            voice.segments([(3.0, 4.0, 3.0), (6.0, 7.0, 4.0)], 10.0),
            [(0.0, 3.0, None), (3.0, 4.0, 3.0), (4.0, 6.0, None), (6.0, 7.0, 4.0), (7.0, 10.0, None)],
        )

    def test_finds_where_the_voice_reaches_full_scale(self):
        self.assertEqual(voice.clipped_spans(tone(3.0, clipped=[(1.0, 1.4)]), RATE), [[0.9, 1.5]])
        self.assertEqual(voice.clipped_spans(tone(3.0), RATE), [])

    def test_packs_the_voice_with_the_project(self):
        self.assertFalse(project.derived(VOICE_TRACK.relative_to(PROJECT).parts, {}))
        self.assertIn(VOICE_TRACK.suffix, project.STORED_SUFFIXES)


@unittest.skipUnless(HAS_FFMPEG, "needs ffmpeg")
class VoiceTrackTest(unittest.TestCase):
    def setUp(self):
        recorded = HOME / "recorded.wav"

        write_wav(recorded, tone(SECONDS, clipped=[(1.0, 1.5)]))
        footage.make_directories()
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=gray:size=320x240:rate={FPS}:duration={SECONDS}",
                "-i", recorded, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ar", str(RATE), "-ac", "2", "-shortest", SOURCE,
            ],
            check=True,
        )
        write_json(
            ANALYSIS,
            {"durationSeconds": SECONDS, "width": 320, "height": 240, "hasAudio": True, "shots": [], "words": [], "faces": []},
        )
        footage.use_whole_source(footage.read_json(ANALYSIS))
        self.addCleanup(shutil.rmtree, EDIT, ignore_errors=True)
        self.addCleanup(shutil.rmtree, PROJECT, ignore_errors=True)

    def voice_now(self):
        exported = HOME / "voice.wav"
        inputs = ["-i", footage.BASE]
        steps, name = voice.voice_input(inputs)

        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", *map(str, inputs), "-filter_complex", ";".join(steps), "-map", f"[{name}]", "-c:a", "pcm_f32le", exported],
            check=True,
        )

        return decoded(exported)

    def test_replaces_the_voice_over_spans_of_the_base_and_keeps_it_through_a_cut(self):
        quiet = PROJECT / "media" / "quiet.wav"

        write_wav(quiet, np.zeros(int(SECONDS * RATE)))
        footage.rebuild([[0.0, 2.0], [3.0, 4.0]])

        with redirect_stdout(StringIO()) as printed:
            voice.process("1.0-2.5", declip=False, denoise=None, chain=None, replacement=quiet)

        footage.rebuild([[0.5, 4.0]])
        cut = decoded(footage.BASE)
        played = self.voice_now()

        self.assertIn("Replaced 1.5s of the voice", printed.getvalue())
        self.assertAlmostEqual(len(cut) / RATE, 3.5, delta=0.05)
        self.assertGreater(loudness(cut, 0.1, 0.4), 0.2)
        self.assertLess(loudness(cut, 0.7, 1.3), 0.01)
        self.assertGreater(loudness(cut, 1.6, 2.4), 0.2)
        self.assertLess(loudness(cut, 2.6, 2.9), 0.01)
        self.assertGreater(loudness(cut, 3.1, 3.4), 0.2)
        self.assertAlmostEqual(len(played) / RATE, 3.5, delta=0.01)
        self.assertLess(loudness(played, 0.7, 1.3), 0.01)
        self.assertGreater(loudness(played, 3.1, 3.4), 0.2)

    def test_declips_only_the_spans_it_is_given(self):
        before = self.voice_now()

        with redirect_stdout(StringIO()):
            voice.process("1.1-1.35", declip=True, denoise=None, chain=None, replacement=None)

        after = self.voice_now()
        untouched = slice(int(0.2 * RATE), int(0.8 * RATE))
        declipped = slice(int(1.15 * RATE), int(1.25 * RATE))

        self.assertAlmostEqual(len(after) / RATE, len(before) / RATE, delta=0.02)
        np.testing.assert_allclose(after[untouched], before[untouched], atol=1e-3)
        self.assertGreater(np.abs(after[declipped]).max(), np.abs(before[declipped]).max() + 0.1)

    def test_keeps_a_filter_that_delays_the_voice_in_step_with_the_picture(self):
        before = self.voice_now()

        with redirect_stdout(StringIO()):
            voice.process(None, declip=False, denoise=None, chain="adelay=40:all=1", replacement=None)

        after = self.voice_now()
        steady = slice(int(0.2 * RATE), int(0.8 * RATE))

        np.testing.assert_allclose(after[steady], before[steady], atol=1e-3)

    def test_lists_the_spans_where_the_voice_clips(self):
        with redirect_stdout(StringIO()) as printed:
            [(start, end)] = voice.find_clipped()

        self.assertAlmostEqual(start, 0.9, delta=0.05)
        self.assertAlmostEqual(end, 1.6, delta=0.05)
        self.assertIn('vid voice --declip --spans "', printed.getvalue())

    def test_goes_back_to_the_recorded_voice(self):
        with redirect_stdout(StringIO()):
            voice.process(None, declip=False, denoise=12, chain=None, replacement=None)
            voice.reset()

        self.assertFalse(VOICE_TRACK.exists())

    def test_hashes_the_voice_into_what_the_video_was_made_from(self):
        info = footage.base_info()
        recorded = assemble.footage_hash(info, [])

        with redirect_stdout(StringIO()):
            voice.process(None, declip=False, denoise=12, chain=None, replacement=None)

        self.assertNotEqual(assemble.footage_hash(info, []), recorded)

    def test_exports_the_voice_as_the_base_plays_it_at_the_video_s_loudness(self):
        exported = HOME / "out" / "voice.wav"

        with redirect_stdout(StringIO()):
            assemble.export_voice(exported)

        self.assertAlmostEqual(len(decoded(exported)) / RATE, SECONDS, delta=0.05)
        self.assertLess(np.abs(decoded(exported)).max(), 0.95)

    def test_refuses_what_it_cant_do(self):
        with self.assertRaisesRegex(Problem, "Pass --declip, --denoise, --filter or --replace"):
            voice.process(None, declip=False, denoise=None, chain=None, replacement=None)

        with self.assertRaisesRegex(Problem, "isn't an audio file"):
            voice.process(None, declip=False, denoise=None, chain=None, replacement=PROJECT / "media" / "missing.wav")


if __name__ == "__main__":
    unittest.main()
