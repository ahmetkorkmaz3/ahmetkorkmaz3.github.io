---
title: Monitor Phone Mount
date: 2026-12-25
kind: model
model_file: /assets/3d/monitor-phone-mount/model.glb
download: /assets/3d/monitor-phone-mount/monitor-phone-mount-stl.zip
camera_orbit: 32deg 72deg 0.3m
assembly:
  seconds: 3
  # Camera distance and target (m), put together and taken apart
  distance: [0.3, 0.41]
  target: [-0.02, 0.013, 0]
  # Label anchors (m) when the parts are apart. A label is above its anchor, or below it with below: true
  parts:
    - name: Bolt
      position: -0.076m 0.015m -0.003m
    - name: Knob
      position: 0.062m 0.02m -0.003m
    - name: Phone cradle
      position: 0m 0.087m -0.003m
    - name: Monitor clamp
      position: 0m -0.061m -0.02m
      below: true
videos:
  - file: /assets/3d/monitor-phone-mount/video-in-use.mp4
    poster: /assets/3d/monitor-phone-mount/video-in-use-poster.jpg
    label: the mount on a monitor
  - file: /assets/3d/monitor-phone-mount/video-hinge.mp4
    poster: /assets/3d/monitor-phone-mount/video-hinge-poster.jpg
    label: the hinge
og_image: /assets/3d/monitor-phone-mount/og.jpg
images:
  - /assets/3d/monitor-phone-mount/1.webp
  - /assets/3d/monitor-phone-mount/2.webp
printer: Creality Ender 3 S1
filament: PLA, orange
designer: Ahmet Korkmaz
---

A mount that holds my phone above the monitor, with the back camera toward me. A hinge sets the angle of the phone.

## How it works

The mount has four printed parts. The clamp hooks over the top edge of the monitor, and its long leg rests on the back. The phone lies on its side in the cradle, in a slot that is 11.8 mm wide.

One bolt joins the two parts at the hinge. The hexagonal head of the bolt sits in a pocket of the same shape, so the bolt does not turn. The knob on the other end tightens the hinge by hand, without a tool.

I designed the parts in OpenSCAD. The mount is about 62 × 119 × 47 mm when it is put together.
