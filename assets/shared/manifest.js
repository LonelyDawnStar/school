globalThis.CC_MOTION = {
  "version": "0.13.1",
  "cell": [384, 384],
  "pivot": [192, 368],
  "facing": 1,
  "scale": 0.88,
  "units": "ms",
  "fx": {
    "hit1": {
      "file": "fx/hit1.webp",
      "label": "타격 · 섬광",
      "size": [320, 320],
      "pivot": [160, 160],
      "count": 8,
      "cols": 4,
      "ms": 170
    },
    "hit2": {
      "file": "fx/hit2.webp",
      "label": "타격 · 반전",
      "size": [320, 320],
      "pivot": [160, 160],
      "count": 8,
      "cols": 4,
      "ms": 200
    },
    "hit3": {
      "file": "fx/hit3.webp",
      "label": "타격 · 피니시",
      "size": [320, 320],
      "pivot": [160, 160],
      "count": 8,
      "cols": 4,
      "ms": 280
    },
    "block": {
      "file": "fx/block.webp",
      "label": "방어 성공",
      "size": [320, 320],
      "pivot": [160, 160],
      "count": 10,
      "cols": 4,
      "ms": 250
    },
    "skid": {
      "file": "fx/skid.webp",
      "label": "제동 먼지",
      "size": [480, 160],
      "pivot": [388, 135],
      "count": 10,
      "cols": 4,
      "ms": 260
    },
    "land": {
      "file": "fx/land.webp",
      "label": "착지 먼지",
      "size": [480, 160],
      "pivot": [240, 135],
      "count": 10,
      "cols": 4,
      "ms": 260
    }
  },
  "stage": {
    "cheer": {
      "file": "stage/cheer.webp",
      "label": "응원 · 강타",
      "size": [384, 192],
      "pivot": [192, 168],
      "count": 10,
      "cols": 4,
      "ms": 510
    },
    "ko": {
      "file": "stage/ko.webp",
      "label": "응원 · 승부 결정",
      "size": [448, 256],
      "pivot": [224, 220],
      "count": 16,
      "cols": 4,
      "ms": 940
    },
    "cues": {
      "grid": [2, 2],
      "unit": "ms",
      "hit": {
        "duration": [60, 85, 135, 130, 100],
        "poses": [0, 1, 2, 3, 1],
        "overlay": "cheer"
      },
      "ko": {
        "duration": [90, 70, 180, 100, 170, 90, 140, 100],
        "poses": [1, 3, 2, 3, 2, 3, 2, 1],
        "overlay": "ko"
      },
      "cutin": {
        "dim": "#140d30",
        "opacity": 0.32,
        "fadeIn": 120,
        "fadeOut": 170
      }
    }
  }
};
