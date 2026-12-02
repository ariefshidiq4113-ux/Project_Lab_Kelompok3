#!/usr/bin/env python3
"""
extract_ear.py — Ubah video (live / spoof) menjadi data.csv untuk train_liveness.py

Alur per video:
  1. Baca frame + timestamp (OpenCV; rotasi HP otomatis diterapkan)
  2. Landmark mata (MediaPipe FaceMesh) -> Eye Aspect Ratio (EAR) per frame
  3. Isi frame tanpa wajah (interpolasi), haluskan (median filter 3 frame)
  4. Normalisasi: bagi dengan median EAR rekaman (hilangkan baseline antar-orang)
  5. Jendela geser berbasis WAKTU (default 1.5 dtk, langkah 0.25 dtk)
     -> resample ke tepat 20 titik (T=20, sama dengan train_liveness.py)
  6. Simpan baris: subject_id, attack_type, source, window_start, has_blink,
     ear_0..ear_19, label

Penamaan file yang dikenali:  S{id}_{LIVE|REPLAY|CETAK|LAYAR}_{no}.{mp4|mov|mo}
    contoh: S01_LIVE_01.mp4, S03_REPLAY_03.mp4

Cara pakai:
    python extract_ear.py --live dataset/live --spoof dataset/spoof --out data.csv
Foto (.jpg) dilewati: model EAR butuh urutan waktu, bukan gambar diam.
"""
import argparse
import csv
import json
import os
import re
import sys

import cv2
import numpy as np
import mediapipe as mp

T = 20                      # titik per sekuen (harus sama dengan train_liveness.py)
WIN_SEC = 1.5               # 20 sampel sekitar 79 ms cocok dengan aplikasi
STRIDE_SEC = 0.75           # overlap 50%; split train/test tetap wajib per peserta
BLINK_THRESH = 0.80         # EAR ternormalisasi < ini dianggap kedipan (hasil cek visual)
MAX_SIDE = 960              # perkecil frame agar cepat (landmark tetap akurat)
MIN_DETECT_RATIO = 0.80     # minimal 80% frame harus terdeteksi wajah
VIDEO_EXT = (".mp4", ".mov", ".mo", ".m4v", ".avi", ".mkv")

# 16 titik kontur mata MediaPipe FaceMesh; rasio dihitung dengan rumus yang
# sama dengan eyeAspectRatio() di aplikasi (kontur ML Kit).
LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
RIGHT_EYE = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]

NAME_RE = re.compile(r"^S0*(\d+)_([A-Za-z]+)_0*(\d+)", re.I)


def ear_from_points(points):
    """Same orientation independent, three-slice contour ratio as the app."""
    width = 0.0
    corner_a, corner_b = points[0], points[1]
    for i in range(len(points)):
        for j in range(i + 1, len(points)):
            span = np.linalg.norm(points[i] - points[j])
            if span > width:
                width, corner_a, corner_b = span, points[i], points[j]
    if width < 1:
        return np.nan
    unit = (corner_b - corner_a) / width
    projections = np.stack([
        (points - corner_a) @ unit,
        -(points - corner_a) @ np.array([-unit[1], unit[0]]),
    ], axis=1)
    heights = []
    for fraction in (0.25, 0.5, 0.75):
        nearby = projections[np.abs(projections[:, 0] - width * fraction) <= width * 0.18, 1]
        if len(nearby) < 2:
            return np.nan
        heights.append(float(nearby.max() - nearby.min()))
    return sum(heights) / (3.0 * width)


def read_ear_series(path, face_mesh):
    """Return (t_sec[N], ear[N] dengan NaN bila wajah tak terdeteksi, info)."""
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        return None, None, {"error": "tidak bisa dibuka"}
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    ts, ears, idx = [], [], 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000.0
        ts.append(t if t > 0 or idx == 0 else idx / fps)
        h, w = frame.shape[:2]
        s = MAX_SIDE / max(h, w)
        if s < 1:
            frame = cv2.resize(frame, (int(w * s), int(h * s)))
            h, w = frame.shape[:2]
        res = face_mesh.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        if res.multi_face_landmarks:
            lm = res.multi_face_landmarks[0].landmark
            pts = lambda ids: np.array([[lm[i].x * w, lm[i].y * h] for i in ids])
            left_ear = ear_from_points(pts(LEFT_EYE))
            right_ear = ear_from_points(pts(RIGHT_EYE))
            ears.append((left_ear + right_ear) / 2 if np.isfinite(left_ear) and np.isfinite(right_ear) else np.nan)
        else:
            ears.append(np.nan)
        idx += 1
    cap.release()
    ts = np.array(ts, dtype=float)
    # Timestamp tidak valid / tidak naik -> pakai indeks/fps
    if len(ts) < 2 or np.any(np.diff(ts) <= 0):
        ts = np.arange(len(ts)) / fps
    return ts, np.array(ears, dtype=float), {"fps": float(fps), "frames": int(idx)}


def clean(ts, ear):
    ok = ~np.isnan(ear)
    ratio = float(ok.mean()) if len(ok) else 0.0
    if ok.sum() < 5:
        return None, ratio
    e = np.interp(ts, ts[ok], ear[ok])          # isi frame kosong
    k = np.pad(e, 1, mode="edge")
    e = np.median(np.stack([k[:-2], k[1:-1], k[2:]]), axis=0)   # median filter 3 frame
    e = e / (np.median(e) + 1e-9)               # normalisasi per rekaman
    return e, ratio


def windows(ts, e):
    """Jendela waktu -> (start, sekuen 20 titik)."""
    t0, t1 = ts[0], ts[-1]
    out, s = [], t0
    while s + WIN_SEC <= t1 + 1e-6:
        grid = np.linspace(s, s + WIN_SEC, T)
        out.append((s - t0, np.interp(grid, ts, e)))
        s += STRIDE_SEC
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", required=True)
    ap.add_argument("--spoof", required=True)
    ap.add_argument("--out", default="data.csv")
    ap.add_argument("--keep-live-noblink", action="store_true",
                    help="Jangan buang jendela live tanpa kedipan (TIDAK disarankan: label noise)")
    args = ap.parse_args()

    fm = mp.solutions.face_mesh.FaceMesh(
        static_image_mode=False, max_num_faces=1, refine_landmarks=False,
        min_detection_confidence=0.5, min_tracking_confidence=0.5)

    jobs = []
    for folder, default_label in ((args.live, 1), (args.spoof, 0)):
        for fn in sorted(os.listdir(folder)):
            if fn.lower().endswith(VIDEO_EXT):
                jobs.append((os.path.join(folder, fn), fn, default_label))
            elif fn.lower().endswith((".jpg", ".jpeg", ".png")):
                print(f"[lewati] {fn}: foto diam tidak bisa jadi sekuen EAR")

    header = ["subject_id", "session_id", "attack_type", "source", "window_start", "has_blink"] \
        + [f"ear_{i}" for i in range(T)] + ["label"]
    rows, report = [], []
    for path, fn, label in jobs:
        m = NAME_RE.match(fn)
        if not m:
            report.append({"file": fn, "status": "nama file tidak dikenali"})
            continue
        subject = f"S{int(m.group(1)):02d}"
        kind = m.group(2).upper()
        attack = "live" if label == 1 else kind.lower()

        ts, ear, info = read_ear_series(path, fm)
        if ts is None or len(ts) < 5:
            report.append({"file": fn, "status": f"GAGAL dibaca: {info.get('error', 'frame < 5')}"})
            continue
        e, ratio = clean(ts, ear)
        dur = float(ts[-1] - ts[0])
        entry = {"file": fn, "subject": subject, "type": attack, "dur_s": round(dur, 2),
                 "fps": round(info["fps"], 1), "face_detect": round(ratio, 2),
                 "min_norm_ear": None, "windows": 0, "kept": 0}
        if e is None or ratio < MIN_DETECT_RATIO:
            entry["status"] = f"DIBUANG: wajah terdeteksi hanya {ratio:.0%} frame"
            report.append(entry)
            continue
        entry["min_norm_ear"] = round(float(e.min()), 2)
        wins = windows(ts, e)
        entry["windows"] = len(wins)
        if not wins:
            entry["status"] = f"DIBUANG: durasi {dur:.2f}s < jendela {WIN_SEC}s"
            report.append(entry)
            continue
        for start, seq in wins:
            blink = bool(seq.min() < BLINK_THRESH)
            # Live tanpa kedipan terlihat sama dengan foto diam -> label bohong, buang.
            if label == 1 and not blink and not args.keep_live_noblink:
                continue
            rows.append([subject, os.path.splitext(fn)[0], attack, fn, round(start, 2), int(blink)]
                        + [round(float(v), 5) for v in seq] + [label])
            entry["kept"] += 1
        entry["status"] = "ok" if entry["kept"] else "DIBUANG: tidak ada jendela dengan kedipan"
        report.append(entry)
        print(f"[{entry['status'][:2]:>2}] {fn:<24} dur={dur:4.1f}s fps={info['fps']:5.1f} "
              f"wajah={ratio:.0%} minEAR={entry['min_norm_ear']} jendela={len(wins)} dipakai={entry['kept']}")

    with open(args.out, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    with open(os.path.splitext(args.out)[0] + "_report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)

    n1 = sum(r[-1] == 1 for r in rows)
    n0 = len(rows) - n1
    print(f"\n[selesai] {len(rows)} baris -> {args.out}  (live={n1}, spoof={n0}, "
          f"orang={len({r[0] for r in rows})})")
    if n1 == 0 or n0 == 0:
        print("[peringatan] salah satu kelas kosong — cek laporan.", file=sys.stderr)


if __name__ == "__main__":
    main()
