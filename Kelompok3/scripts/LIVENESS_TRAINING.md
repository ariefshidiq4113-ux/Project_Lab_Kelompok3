# Latih model liveness

Jalankan dari folder `Kelompok3` setelah Python 3.11 terpasang:

```powershell
$livenessVenv = Join-Path $env:TEMP 'k3-liveness-venv'
$python311 = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python311\python.exe'
$mediaRoot = Join-Path $env:TEMP 'k3_liveness_work_20261202'
& $python311 -m venv $livenessVenv
& "$livenessVenv\Scripts\python.exe" -m pip install --upgrade pip
& "$livenessVenv\Scripts\python.exe" -m pip install -r scripts\requirements-liveness.txt
New-Item -ItemType Directory -Path $mediaRoot -Force | Out-Null
Expand-Archive (Join-Path $env:USERPROFILE 'Downloads\live-20261202T103344Z-1-001.zip') -DestinationPath $mediaRoot -Force
Expand-Archive (Join-Path $env:USERPROFILE 'Downloads\spoof-20261202T102954Z-1-001.zip') -DestinationPath $mediaRoot -Force
& "$livenessVenv\Scripts\python.exe" scripts\extract_ear.py --live "$mediaRoot\live" --spoof "$mediaRoot\spoof" --out datasets\incoming\data_aligned.csv
& "$livenessVenv\Scripts\python.exe" scripts\train_liveness.py --data datasets\incoming\data_aligned.csv
```

Ekstraktor memakai kontur mata 16 titik dan rasio yang sama dengan aplikasi, lalu
menghasilkan 20 sampel per jendela 1,5 detik. Pelatihan membagi peserta ke train,
validation, dan test agar jendela orang yang sama tidak bocor antarbagian.

Model dan metrik dihasilkan di `assets/models/liveness.tflite` dan
`assets/models/liveness_metrics.json`. `readiness: pilot_only` berarti dataset
belum cukup untuk penggunaan produksi. Data yang tersedia saat ini hanya punya
5 peserta/rekaman spoof replay dan tidak memiliki contoh serangan foto cetak;
hasilnya hanya untuk uji teknis awal.

Jangan mencatat presensi produksi dari model ini sampai evaluasi lintas peserta,
serangan foto/replay, serta uji langsung di perangkat memenuhi ambang FAR/FRR
yang ditetapkan.
