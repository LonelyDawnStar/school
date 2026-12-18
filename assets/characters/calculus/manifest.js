(globalThis.CharacterPacks ??= []).push({
  "id": "calculus",
  "style": "math",
  "version": "0.13.1",
  "color": "#16e8ff",
  "tip": "가까이서 띄우고 포물선과 접선으로 추격",
  "placement": [0.8, 0.315, 1.035],
  "cell": [384, 384],
  "pivot": [192, 368],
  "facing": 1,
  "scale": 0.88,
  "units": "ms",
  "menu": {
    "calculus": {
      "name": "미적분",
      "model": "menu/model.webp",
      "splash": "menu/splash.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "normalIcon": "menu/normal.png",
      "icons": [
        "menu/skill1.png",
        "menu/skill2.png",
        "menu/ultimate.png"
      ],
      "labels": [
        "평타",
        "포물선 베기",
        "접선 돌진",
        "정적분"
      ]
    }
  },
  "cut": {
    "fps": 60,
    "count": 240,
    "subjects": {
      "calculus": {
        "name": "정적분",
        "video": "cut/ultimate.mp4",
        "fallbackSound": "cut/score.mp3",
        "opening": [0, 45],
        "actor": [45, 150],
        "finale": [150, 240],
        "layers": [
          "cut/B0.webp",
          "cut/B1.webp",
          "cut/B2.webp",
          "cut/C0.webp",
          "cut/C1.webp",
          "cut/C2.webp",
          "cut/C3.webp"
        ]
      }
    }
  },
  "characters": {
    "calculus": {
      "idle": {
        "label": "대기",
        "ms": 890,
        "repeat": "loop",
        "edges": [0, 80, 160, 240, 320, 385, 445, 500, 565, 645, 725, 805, 890],
        "file": "motion/idle.webp",
        "cols": 4,
        "count": 12,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 65
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 60
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 55
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 65
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 80
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 80
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 80
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 85
          }
        ]
      },
      "run": {
        "label": "달리기",
        "ms": 500,
        "repeat": "loop",
        "edges": [0, 42, 83, 125, 167, 208, 250, 292, 333, 375, 417, 458, 500],
        "events": [
          {
            "ms": 42,
            "tag": "foot"
          },
          {
            "ms": 250,
            "tag": "foot"
          }
        ],
        "file": "motion/run.webp",
        "cols": 4,
        "count": 12,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 42
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 41
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 42
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 42
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 41
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 42
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 42
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 41
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 42
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 42
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 41
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 42
          }
        ]
      },
      "dashForward": {
        "label": "전진 대시",
        "ms": 150,
        "repeat": "once",
        "edges": [0, 19, 38, 56, 75, 94, 113, 131, 150],
        "file": "motion/dashForward.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 18
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 19
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 19
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 18
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 19
          }
        ]
      },
      "dashBack": {
        "label": "후진 대시",
        "ms": 150,
        "repeat": "once",
        "edges": [0, 19, 38, 56, 75, 94, 113, 131, 150],
        "file": "motion/dashBack.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 18
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 19
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 19
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 19
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 18
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 19
          }
        ]
      },
      "jump": {
        "label": "점프 · 착지",
        "ms": 1133,
        "repeat": "once",
        "edges": [0, 95, 210, 345, 510, 670, 800, 915, 1018, 1042, 1067, 1097, 1133],
        "landingIndex": 8,
        "events": [
          {
            "ms": 1018,
            "tag": "land"
          }
        ],
        "file": "motion/jump.webp",
        "cols": 4,
        "count": 12,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 95
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 115
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 135
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 165
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 160
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 130
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 115
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 103
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 24
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 25
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 30
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 36
          }
        ]
      },
      "guard": {
        "label": "방어",
        "ms": 200,
        "repeat": "hold",
        "edges": [0, 33, 67, 100, 133, 167, 200],
        "file": "motion/guard.webp",
        "cols": 3,
        "count": 6,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 33
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 34
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 33
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 33
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 34
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 33
          }
        ]
      },
      "normal1": {
        "label": "평타 · 1타",
        "ms": 360,
        "repeat": "once",
        "edges": [0, 45, 90, 135, 180, 225, 270, 315, 360],
        "events": [
          {
            "ms": 100,
            "tag": "active"
          }
        ],
        "file": "motion/normal1.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 45,
            "grip": [234, 222],
            "rotationRad": 0.5236,
            "penLength": 50
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 45,
            "grip": [232, 203],
            "rotationRad": 0.2269,
            "penLength": 46
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 45,
            "grip": [256, 207],
            "rotationRad": 0.0698,
            "penLength": 54
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 45,
            "grip": [277, 172],
            "rotationRad": 0.0349,
            "penLength": 55
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 45,
            "grip": [256, 187],
            "rotationRad": 0.1222,
            "penLength": 54
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 45,
            "grip": [232, 196],
            "rotationRad": 0.2269,
            "penLength": 51
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 45,
            "grip": [242, 210],
            "rotationRad": 0.4363,
            "penLength": 51
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 45,
            "grip": [257, 208],
            "rotationRad": 0.5061,
            "penLength": 54
          }
        ]
      },
      "normal2": {
        "label": "되베기 · 2타",
        "ms": 330,
        "repeat": "once",
        "edges": [0, 52, 92, 128, 185, 227, 265, 298, 330],
        "events": [
          {
            "ms": 128,
            "tag": "active"
          }
        ],
        "file": "motion/normal2.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 52,
            "grip": [245, 201],
            "rotationRad": 0.3491,
            "penLength": 52
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 40,
            "grip": [223, 148],
            "rotationRad": -0.576,
            "penLength": 52
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 36,
            "grip": [232, 107],
            "rotationRad": -0.8727,
            "penLength": 49
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 57,
            "grip": [230, 180],
            "rotationRad": -0.4712,
            "penLength": 54
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 42,
            "grip": [239, 215],
            "rotationRad": 0.4189,
            "penLength": 54
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 38,
            "grip": [251, 244],
            "rotationRad": 0.5585,
            "penLength": 51
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 33,
            "grip": [234, 225],
            "rotationRad": 0.384,
            "penLength": 53
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 32,
            "grip": [245, 211],
            "rotationRad": 0.4538,
            "penLength": 54
          }
        ]
      },
      "normal3": {
        "label": "올려치기 · 3타",
        "ms": 460,
        "repeat": "once",
        "edges": [0, 55, 119, 180, 228, 290, 350, 410, 460],
        "events": [
          {
            "ms": 180,
            "tag": "active"
          }
        ],
        "file": "motion/normal3.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 55,
            "grip": [258, 244],
            "rotationRad": 0.8727,
            "penLength": 52
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 64,
            "grip": [271, 290],
            "rotationRad": 1.117,
            "penLength": 52
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 61,
            "grip": [254, 338],
            "rotationRad": 0.835,
            "penLength": 37
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 48,
            "grip": [275, 254],
            "rotationRad": 0.5934,
            "penLength": 50
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 62,
            "grip": [272, 144],
            "rotationRad": -0.3491,
            "penLength": 51
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 60,
            "grip": [268, 93],
            "rotationRad": -0.5236,
            "penLength": 49
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 60,
            "grip": [261, 119],
            "rotationRad": -0.5061,
            "penLength": 49
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 50,
            "grip": [257, 177],
            "rotationRad": -0.3491,
            "penLength": 52
          }
        ]
      },
      "hurt": {
        "label": "피격",
        "ms": 360,
        "repeat": "once",
        "edges": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360],
        "sync": "stunSpan",
        "file": "motion/hurt.webp",
        "cols": 4,
        "count": 12,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 30
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 30
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 30
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 30
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 30
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 30
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 30
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 30
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 30
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 30
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 30
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 30
          }
        ]
      },
      "skill1": {
        "label": "포물선 베기",
        "ms": 780,
        "repeat": "once",
        "edges": [0, 49, 98, 146, 195, 244, 293, 341, 390, 439, 488, 536, 585, 634, 683, 731, 780],
        "file": "motion/skill1.webp",
        "cols": 4,
        "count": 16,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 49,
            "grip": [248, 213],
            "rotationRad": 0.1047,
            "penLength": 46
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 49,
            "grip": [242, 142],
            "rotationRad": -0.1745,
            "penLength": 43
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 48,
            "grip": [237, 105],
            "rotationRad": -0.1571,
            "penLength": 47
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 49,
            "grip": [236, 74],
            "rotationRad": -0.1571,
            "penLength": 46
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 49,
            "grip": [244, 77],
            "rotationRad": -0.1571,
            "penLength": 43
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 49,
            "grip": [262, 120],
            "rotationRad": -0.0524,
            "penLength": 46
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 48,
            "grip": [279, 174],
            "rotationRad": 0.0175,
            "penLength": 47
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 49,
            "grip": [288, 232],
            "rotationRad": 0.0175,
            "penLength": 47
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 49,
            "grip": [288, 261],
            "rotationRad": 0.0873,
            "penLength": 47
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 49,
            "grip": [276, 281],
            "rotationRad": 0.0698,
            "penLength": 47
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 48,
            "grip": [270, 298],
            "rotationRad": 0.0524,
            "penLength": 48
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 49,
            "grip": [265, 286],
            "rotationRad": 0.0873,
            "penLength": 48
          },
          {
            "rect": [0, 1152, 384, 384],
            "ms": 49,
            "grip": [257, 251],
            "rotationRad": 0.1396,
            "penLength": 46
          },
          {
            "rect": [384, 1152, 384, 384],
            "ms": 49,
            "grip": [242, 219],
            "rotationRad": 0.0698,
            "penLength": 46
          },
          {
            "rect": [768, 1152, 384, 384],
            "ms": 48,
            "grip": [240, 207],
            "rotationRad": 0.0524,
            "penLength": 45
          },
          {
            "rect": [1152, 1152, 384, 384],
            "ms": 49,
            "grip": [246, 216],
            "rotationRad": 0.0524,
            "penLength": 49
          }
        ]
      },
      "skill2": {
        "label": "접선 돌진",
        "ms": 430,
        "repeat": "once",
        "edges": [0, 27, 54, 81, 108, 134, 161, 188, 215, 242, 269, 296, 323, 349, 376, 403, 430],
        "events": [
          {
            "ms": 220,
            "tag": "brake"
          }
        ],
        "file": "motion/skill2.webp",
        "cols": 4,
        "count": 16,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 27,
            "grip": [257, 220],
            "rotationRad": 0.5934,
            "penLength": 54
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 27,
            "grip": [257, 157],
            "rotationRad": -0.4363,
            "penLength": 52
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 27,
            "grip": [265, 147],
            "rotationRad": -0.6981,
            "penLength": 44
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 27,
            "grip": [280, 153],
            "rotationRad": -0.5236,
            "penLength": 52
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 26,
            "grip": [283, 180],
            "rotationRad": -0.3491,
            "penLength": 47
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 27,
            "grip": [308, 179],
            "rotationRad": -0.384,
            "penLength": 49
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 27,
            "grip": [302, 221],
            "rotationRad": -0.1571,
            "penLength": 50
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 27,
            "grip": [317, 207],
            "rotationRad": -0.1745,
            "penLength": 50
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 27,
            "grip": [306, 223],
            "rotationRad": 0,
            "penLength": 50
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 27,
            "grip": [316, 232],
            "rotationRad": -0.0698,
            "penLength": 47
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 27,
            "grip": [306, 234],
            "rotationRad": -0.0175,
            "penLength": 49
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 27,
            "grip": [274, 210],
            "rotationRad": 0.1571,
            "penLength": 50
          },
          {
            "rect": [0, 1152, 384, 384],
            "ms": 26,
            "grip": [277, 214],
            "rotationRad": 0,
            "penLength": 47
          },
          {
            "rect": [384, 1152, 384, 384],
            "ms": 27,
            "grip": [249, 227],
            "rotationRad": 0.733,
            "penLength": 52
          },
          {
            "rect": [768, 1152, 384, 384],
            "ms": 27,
            "grip": [252, 222],
            "rotationRad": 0.6981,
            "penLength": 53
          },
          {
            "rect": [1152, 1152, 384, 384],
            "ms": 27,
            "grip": [257, 218],
            "rotationRad": 0.5061,
            "penLength": 51
          }
        ]
      },
      "ultimate": {
        "label": "정적분",
        "ms": 550,
        "repeat": "once",
        "edges": [0, 34, 69, 103, 138, 172, 206, 241, 275, 309, 344, 378, 413, 447, 481, 516, 550],
        "events": [
          {
            "ms": 0,
            "tag": "resolve"
          }
        ],
        "file": "motion/ultimate.webp",
        "cols": 4,
        "count": 16,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 34,
            "grip": [195, 179],
            "rotationRad": -0.8378,
            "penLength": 41
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 35,
            "grip": [194, 171],
            "rotationRad": -0.6632,
            "penLength": 36
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 34,
            "grip": [212, 152],
            "rotationRad": -0.843,
            "penLength": 47
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 35,
            "grip": [199, 155],
            "rotationRad": -0.803,
            "penLength": 13
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 34,
            "grip": [189, 153],
            "rotationRad": -0.866,
            "penLength": 12
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 34,
            "grip": [179, 152],
            "rotationRad": -0.911,
            "penLength": 13
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 35,
            "grip": [167, 153],
            "rotationRad": -0.926,
            "penLength": 30
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 34,
            "grip": [183, 149],
            "rotationRad": -0.876,
            "penLength": 32
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 34,
            "grip": [194, 160],
            "rotationRad": -2.42,
            "penLength": 17
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 35,
            "grip": [268, 140],
            "rotationRad": 0.0175,
            "penLength": 49
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 34,
            "grip": [276, 136],
            "rotationRad": -0.0349,
            "penLength": 50
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 35,
            "grip": [288, 132],
            "rotationRad": 0,
            "penLength": 51
          },
          {
            "rect": [0, 1152, 384, 384],
            "ms": 34,
            "grip": [285, 131],
            "rotationRad": 0.0349,
            "penLength": 50
          },
          {
            "rect": [384, 1152, 384, 384],
            "ms": 34,
            "grip": [274, 142],
            "rotationRad": -0.0175,
            "penLength": 47
          },
          {
            "rect": [768, 1152, 384, 384],
            "ms": 35,
            "grip": [261, 149],
            "rotationRad": -0.0349,
            "penLength": 52
          },
          {
            "rect": [1152, 1152, 384, 384],
            "ms": 34,
            "grip": [241, 204],
            "rotationRad": 0.4712,
            "penLength": 54
          }
        ]
      },
      "victory": {
        "label": "승리",
        "ms": 550,
        "repeat": "hold",
        "edges": [0, 46, 92, 138, 183, 229, 275, 321, 367, 413, 458, 504, 550],
        "file": "motion/victory.webp",
        "cols": 4,
        "count": 12,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 46
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 46
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 46
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 45
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 46
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 46
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 46
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 46
          },
          {
            "rect": [0, 768, 384, 384],
            "ms": 46
          },
          {
            "rect": [384, 768, 384, 384],
            "ms": 45
          },
          {
            "rect": [768, 768, 384, 384],
            "ms": 46
          },
          {
            "rect": [1152, 768, 384, 384],
            "ms": 46
          }
        ]
      },
      "down": {
        "label": "쓰러짐",
        "ms": 450,
        "repeat": "hold",
        "edges": [0, 113, 225, 338, 450],
        "file": "motion/down.webp",
        "cols": 4,
        "count": 4,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 113
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 112
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 113
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 112
          }
        ]
      },
      "rise": {
        "label": "기상",
        "ms": 320,
        "repeat": "once",
        "edges": [0, 80, 160, 240, 320],
        "file": "motion/rise.webp",
        "cols": 4,
        "count": 4,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 80
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 80
          }
        ]
      },
      "tired": {
        "label": "저체력 대기",
        "ms": 900,
        "repeat": "loop",
        "edges": [0, 225, 450, 675, 900],
        "file": "motion/tired.webp",
        "cols": 4,
        "count": 4,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 225
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 225
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 225
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 225
          }
        ]
      }
    }
  },
  "fx": {}
});
