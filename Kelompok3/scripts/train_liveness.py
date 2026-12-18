#!/usr/bin/env python3
"""Train and export the EAR sequence liveness model.

This script keeps every window from a participant in one split. The supplied
pilot set is small; its metrics are diagnostic and do not establish production
readiness.
"""
from __future__ import annotations

import argparse
import csv
import json
import random
import tempfile
from collections import Counter
from pathlib import Path

import numpy as np
import tensorflow as tf

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATA = ROOT / "datasets" / "incoming" / "data_aligned.csv"
DEFAULT_MODEL = ROOT / "assets" / "models" / "liveness.tflite"
FEATURES = [f"ear_{i}" for i in range(20)]
SEED = 42


def normalize_sequences(x: np.ndarray) -> np.ndarray:
    """Normalize each sequence by its median, matching the mobile preprocessor."""
    medians = np.median(x, axis=1, keepdims=True)
    if np.any(~np.isfinite(medians)) or np.any(medians <= 1e-6):
        raise ValueError("Median EAR sequence tidak valid.")
    return (x / medians).astype(np.float32)


def load_csv(path: Path):
    with path.open(newline="", encoding="utf-8-sig") as stream:
        rows = list(csv.DictReader(stream))
    required = {"subject_id", "label", *FEATURES}
    missing = required.difference(rows[0].keys() if rows else ())
    if missing:
        raise ValueError(f"Kolom CSV tidak ditemukan: {', '.join(sorted(missing))}")
    if not rows:
        raise ValueError("CSV tidak berisi data.")

    try:
        raw = np.asarray([[float(row[key]) for key in FEATURES] for row in rows], dtype=np.float32)
        labels = np.asarray([int(row["label"]) for row in rows], dtype=np.int32)
    except (TypeError, ValueError) as error:
        raise ValueError(f"Nilai fitur atau label tidak valid: {error}") from error
    subjects = np.asarray([row["subject_id"].strip() for row in rows])
    if np.any(~np.isfinite(raw)) or np.any(raw <= 0):
        raise ValueError("EAR harus bernilai positif dan finite.")
    if set(np.unique(labels)) != {0, 1}:
        raise ValueError("CSV harus memiliki kedua label: 0=spoof dan 1=live.")
    if np.any(subjects == ""):
        raise ValueError("subject_id tidak boleh kosong; pemisahan data perlu berdasarkan peserta.")
    return normalize_sequences(raw), labels, subjects, rows


def grouped_splits(y: np.ndarray, subjects: np.ndarray):
    """Find a deterministic 60/20/20 subject split containing both classes."""
    groups = sorted(set(subjects))
    if len(groups) < 5:
        raise ValueError("Perlu sedikitnya 5 peserta untuk train/validation/test terpisah.")
    rng = random.Random(SEED)
    best = None
    for _ in range(20_000):
        order = groups[:]
        rng.shuffle(order)
        test_n = max(1, round(len(groups) * 0.2))
        val_n = max(1, round(len(groups) * 0.2))
        test_groups = set(order[:test_n])
        val_groups = set(order[test_n:test_n + val_n])
        train_groups = set(order[test_n + val_n:])
        if not train_groups:
            continue
        masks = [np.isin(subjects, list(g)) for g in (train_groups, val_groups, test_groups)]
        if any(len(np.unique(y[m])) != 2 for m in masks):
            continue
        sizes = np.asarray([m.sum() for m in masks], dtype=float)
        target = np.asarray([0.6, 0.2, 0.2]) * len(y)
        score = float(np.abs(sizes - target).sum())
        if best is None or score < best[0]:
            best = (score, masks, (train_groups, val_groups, test_groups))
    if best is None:
        raise ValueError("Tidak bisa membuat train/validation/test berisi kedua kelas dengan split peserta.")
    return best[1], best[2]


def build_model():
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(20,)),
        tf.keras.layers.Dense(16, activation="relu"),
        tf.keras.layers.Dense(8, activation="relu"),
        tf.keras.layers.Dense(1, activation="sigmoid"),
    ])
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL)
    parser.add_argument("--epochs", type=int, default=80)
    args = parser.parse_args()

    tf.keras.utils.set_random_seed(SEED)
    x, y, subjects, rows = load_csv(args.data)
    masks, groups = grouped_splits(y, subjects)
    (train_mask, val_mask, test_mask) = masks
    train_subjects, val_subjects, test_subjects = groups

    train_counts = Counter(y[train_mask])
    class_weights = {
        label: float(train_mask.sum() / (2 * count))
        for label, count in train_counts.items()
    }
    model = build_model()
    model.fit(
        x[train_mask], y[train_mask],
        validation_data=(x[val_mask], y[val_mask]),
        epochs=args.epochs, batch_size=8, verbose=0, class_weight=class_weights,
        callbacks=[tf.keras.callbacks.EarlyStopping(
            monitor="val_loss", patience=10, restore_best_weights=True
        )],
    )

    probabilities = model.predict(x[test_mask], verbose=0).ravel()
    predictions = (probabilities >= 0.5).astype(np.int32)
    test_y = y[test_mask]
    live_mask = test_y == 1
    spoof_mask = test_y == 0
    accuracy = float(np.mean(predictions == test_y))
    far = float(np.mean(predictions[spoof_mask] == 1))
    frr = float(np.mean(predictions[live_mask] == 0))

    source_counts = Counter(
        (row.get("attack_type", "unknown"), row.get("source", "unknown"))
        for row in rows if row.get("label") == "0"
    )
    spoof_subjects = {subject for subject, label in zip(subjects, y) if label == 0}
    attack_types = sorted({row.get("attack_type", "unknown") for row in rows if row.get("label") == "0"})
    metrics = {
        "data": str(args.data),
        "rows": len(y),
        "class_rows": {"spoof": int(np.sum(y == 0)), "live": int(np.sum(y == 1))},
        "subjects": len(set(subjects)),
        "spoof_subjects": len(spoof_subjects),
        "spoof_source_videos": len({source for kind, source in source_counts}),
        "attack_types": attack_types,
        "split_subjects": {
            "train": sorted(train_subjects),
            "validation": sorted(val_subjects),
            "test": sorted(test_subjects),
        },
        "test_rows": int(test_mask.sum()),
        "accuracy": accuracy,
        "FAR": far,
        "FRR": frr,
        "threshold": 0.5,
        "readiness": "pilot_only" if len(spoof_subjects) < 20 or len(attack_types) < 2 else "requires_device_validation",
        "input_preprocessing": "20 EAR samples; each sequence divided by its median",
        "warning": "Metrics use a small pilot dataset and do not establish production readiness.",
    }

    args.model.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="k3-liveness-savedmodel-") as saved_model_dir:
        model.export(saved_model_dir)
        converter = tf.lite.TFLiteConverter.from_saved_model(saved_model_dir)
        args.model.write_bytes(converter.convert())
    args.model.with_name("liveness_metrics.json").write_text(
        json.dumps(metrics, indent=2), encoding="utf-8"
    )
    print(json.dumps(metrics, indent=2))
    print(f"TFLite tersimpan: {args.model}")


if __name__ == "__main__":
    main()
