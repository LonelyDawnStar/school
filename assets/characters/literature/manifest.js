(globalThis.CharacterPacks ??= []).push({
  "id": "literature",
  "style": "language",
  "version": "0.13.1",
  "color": "#ffce42",
  "tip": "후렴구로 견제하고 행갈이로 물러나기",
  "placement": [0.809, 0.269, 1.117],
  "cell": [384, 384],
  "pivot": [192, 368],
  "facing": 1,
  "scale": 0.88,
  "units": "ms",
  "menu": {
    "literature": {
      "name": "문학",
      "role": "중거리 견제형",
      "model": "menu/model.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "labels": [
        "운율",
        "후렴구",
        "행갈이",
        "시적 허용"
      ],
      "splash": "menu/splash.webp"
    }
  },
  "cut": {
    "fps": 60,
    "count": 240,
    "subjects": {
      "literature": {
        "name": "시적 허용",
        "video": "cut/ultimate.mp4",
        "fallbackSound": "cut/score.mp3",
        "actor": [45, 153],
        "finale": [153, 240],
        "layers": [
          "cut/00.webp",
          "cut/05.webp",
          "cut/13.webp"
        ],
        "sky": "cut/sky.webp"
      }
    }
  },
  "characters": {
    "literature": {
      "idle": {
        "label": "대기",
        "ms": 890,
        "edges": [0, 110, 220, 315, 435, 560, 660, 770, 890],
        "repeat": "loop",
        "file": "motion/idle.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 110
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 110
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 95
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 120
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 125
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 100
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 110
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 120
          }
        ]
      },
      "run": {
        "label": "달리기",
        "ms": 500,
        "edges": [0, 63, 125, 188, 250, 313, 375, 438, 500],
        "repeat": "loop",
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
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 63
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 62
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 63
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 62
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 63
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 62
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 63
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 62
          }
        ]
      },
      "dashForward": {
        "label": "전진 대시",
        "ms": 150,
        "edges": [0, 19, 38, 56, 75, 94, 113, 131, 150],
        "repeat": "once",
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
        "edges": [0, 19, 38, 56, 75, 94, 113, 131, 150],
        "repeat": "once",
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
        "edges": [0, 95, 210, 345, 510, 670, 800, 915, 1018, 1042, 1067, 1097, 1133],
        "repeat": "once",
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
        "edges": [0, 25, 50, 75, 100, 125, 150, 175, 200],
        "repeat": "hold",
        "file": "motion/guard.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 25
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 25
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 25
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 25
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 25
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 25
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 25
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 25
          }
        ]
      },
      "normal1": {
        "label": "운율 · 1타",
        "ms": 360,
        "edges": [0, 34, 67, 100, 147, 195, 243, 298, 360],
        "repeat": "once",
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
            "ms": 34,
            "grip": [223, 154]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 33,
            "grip": [234, 154]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 33,
            "grip": [278, 144]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 47,
            "grip": [290, 147]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 48,
            "grip": [289, 151]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 48,
            "grip": [273, 161]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 55,
            "grip": [233, 165]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 62,
            "grip": [221, 156]
          }
        ]
      },
      "normal2": {
        "label": "운율 · 2타",
        "ms": 330,
        "edges": [0, 44, 86, 128, 171, 215, 253, 289, 330],
        "repeat": "once",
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
            "ms": 44,
            "grip": [220, 224]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 42,
            "grip": [228, 191]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 42,
            "grip": [257, 147]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 43,
            "grip": [273, 100]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 44,
            "grip": [253, 87]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 38,
            "grip": [229, 63]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 36,
            "grip": [260, 107]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 41,
            "grip": [227, 198]
          }
        ]
      },
      "normal3": {
        "label": "운율 · 3타",
        "ms": 460,
        "edges": [0, 56, 122, 180, 241, 299, 358, 415, 460],
        "repeat": "once",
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
            "ms": 56,
            "grip": [222, 167]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 66,
            "grip": [211, 158]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 58,
            "grip": [238, 162]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 61,
            "grip": [291, 141]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 58,
            "grip": [307, 139]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 59,
            "grip": [308, 142]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 57,
            "grip": [284, 163]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 45,
            "grip": [256, 179]
          }
        ]
      },
      "hurt": {
        "label": "피격",
        "ms": 360,
        "edges": [0, 45, 90, 135, 180, 225, 270, 315, 360],
        "repeat": "once",
        "sync": "stunSpan",
        "file": "motion/hurt.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 45
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 45
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 45
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 45
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 45
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 45
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 45
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 45
          }
        ]
      },
      "skill1": {
        "label": "후렴구",
        "ms": 560,
        "edges": [0, 60, 120, 180, 240, 313, 391, 471, 560],
        "repeat": "once",
        "events": [
          {
            "ms": 240,
            "tag": "cast"
          }
        ],
        "file": "motion/skill1.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 60,
            "grip": [265, 148]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 60,
            "grip": [230, 102]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 60,
            "grip": [207, 95]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 60,
            "grip": [257, 217]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 73,
            "grip": [268, 256]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 78,
            "grip": [270, 283]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 80,
            "grip": [251, 181]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 89,
            "grip": [237, 153]
          }
        ]
      },
      "skill2": {
        "label": "행갈이",
        "ms": 530,
        "edges": [0, 52, 104, 160, 215, 281, 352, 430, 530],
        "repeat": "once",
        "events": [
          {
            "ms": 160,
            "tag": "active"
          }
        ],
        "file": "motion/skill2.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 52,
            "grip": [254, 85]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 52,
            "grip": [263, 126]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 56,
            "grip": [270, 213]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 55,
            "grip": [266, 285]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 66,
            "grip": [273, 240]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 71,
            "grip": [273, 145]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 78,
            "grip": [270, 118]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 100,
            "grip": [279, 139]
          }
        ]
      },
      "ultimate": {
        "label": "시적 허용",
        "ms": 550,
        "edges": [0, 69, 138, 206, 275, 344, 413, 481, 550],
        "repeat": "once",
        "events": [
          {
            "ms": 0,
            "tag": "resolve"
          }
        ],
        "file": "motion/ultimate.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 69,
            "grip": [215, 153]
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 69,
            "grip": [219, 147]
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 68,
            "grip": [241, 136]
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 69,
            "grip": [273, 100]
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 69,
            "grip": [261, 86]
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 69,
            "grip": [261, 93]
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 68,
            "grip": [268, 137]
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 69,
            "grip": [268, 185]
          }
        ]
      },
      "victory": {
        "label": "승리",
        "ms": 550,
        "edges": [0, 69, 138, 206, 275, 344, 413, 481, 550],
        "repeat": "hold",
        "file": "motion/victory.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 69
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 69
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 68
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 69
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 69
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 69
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 68
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 69
          }
        ]
      },
      "down": {
        "label": "쓰러짐",
        "ms": 450,
        "edges": [0, 113, 225, 338, 450],
        "repeat": "hold",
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
        "edges": [0, 80, 160, 240, 320],
        "repeat": "once",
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
        "edges": [0, 225, 450, 675, 900],
        "repeat": "loop",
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
  "fx": {
    "litNormal1": {
      "file": "fx/litNormal1.webp",
      "character": "literature",
      "action": "normal1",
      "label": "운율 1타",
      "size": [336, 306],
      "pivot": [167, 153],
      "cols": 4,
      "count": 8,
      "ms": 200,
      "repeat": "once",
      "edges": [0, 25, 50, 75, 100, 125, 150, 175, 200],
      "anchor": "actor",
      "offset": [153, -147],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame"
    },
    "litNormal2": {
      "file": "fx/litNormal2.webp",
      "character": "literature",
      "action": "normal2",
      "label": "운율 2타",
      "size": [336, 306],
      "pivot": [167, 153],
      "cols": 4,
      "count": 8,
      "ms": 205,
      "repeat": "once",
      "edges": [0, 26, 51, 77, 103, 128, 154, 179, 205],
      "anchor": "actor",
      "offset": [179, -199],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame"
    },
    "litNormal3": {
      "file": "fx/litNormal3.webp",
      "character": "literature",
      "action": "normal3",
      "label": "운율 3타",
      "size": [408, 356],
      "pivot": [203, 178],
      "cols": 4,
      "count": 10,
      "ms": 300,
      "repeat": "once",
      "edges": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300],
      "anchor": "actor",
      "offset": [140, -143],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame"
    },
    "litWaveOut": {
      "file": "fx/litWaveOut.webp",
      "character": "literature",
      "action": "skill1",
      "label": "후렴구 · 가는 물결",
      "size": [288, 192],
      "pivot": [154, 105],
      "cols": 4,
      "count": 10,
      "ms": 520,
      "repeat": "once",
      "edges": [0, 52, 104, 156, 208, 260, 312, 364, 416, 468, 520],
      "anchor": "projectile",
      "offset": [0, -72],
      "mirror": true,
      "flip": false,
      "startOn": "outbound"
    },
    "litWaveReturn": {
      "file": "fx/litWaveReturn.webp",
      "character": "literature",
      "action": "skill1",
      "label": "후렴구 · 돌아오는 물결",
      "size": [288, 192],
      "pivot": [154, 105],
      "cols": 4,
      "count": 10,
      "ms": 520,
      "repeat": "once",
      "edges": [0, 52, 104, 156, 208, 260, 312, 364, 416, 468, 520],
      "anchor": "projectile",
      "offset": [0, -72],
      "mirror": true,
      "flip": true,
      "startOn": "return"
    },
    "litWaveTurn": {
      "file": "fx/litWaveTurn.webp",
      "character": "literature",
      "action": "skill1",
      "label": "후렴구 · 방향 전환",
      "size": [316, 260],
      "pivot": [158, 140],
      "cols": 4,
      "count": 5,
      "ms": 120,
      "repeat": "once",
      "edges": [0, 24, 48, 72, 96, 120],
      "anchor": "projectile",
      "offset": [0, -72],
      "mirror": true,
      "flip": false,
      "startOn": "turn"
    },
    "litSkill2": {
      "file": "fx/litSkill2.webp",
      "character": "literature",
      "action": "skill2",
      "label": "행갈이 · 먹물과 책장",
      "size": [376, 384],
      "pivot": [183, 352],
      "cols": 4,
      "count": 10,
      "ms": 485,
      "repeat": "once",
      "edges": [0, 49, 97, 146, 194, 243, 291, 340, 388, 437, 485],
      "anchor": "origin",
      "offset": [103, 0],
      "mirror": true,
      "flip": false,
      "startOn": "cast"
    },
    "litUltimate": {
      "file": "fx/litUltimate.webp",
      "character": "literature",
      "action": "ultimate",
      "label": "시적 허용 · 하늘고래",
      "size": [936, 372],
      "pivot": [468, 350],
      "cols": 4,
      "count": 16,
      "ms": 790,
      "repeat": "once",
      "edges": [0, 49, 99, 148, 198, 247, 296, 346, 395, 444, 494, 543, 593, 642, 691, 741, 790],
      "anchor": "origin",
      "offset": [420, 0],
      "mirror": true,
      "flip": false,
      "startOn": "cutReturn",
      "layer": "behind"
    }
  }
});
