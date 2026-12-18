(globalThis.CharacterPacks ??= []).push({
  "id": "speech-language",
  "style": "language",
  "version": "0.13.1",
  "color": "#3ae2cd",
  "tip": "호명이나 반론으로 끌어당긴 뒤 평타 연계",
  "placement": [0.642, 0.292, 1.018],
  "cell": [384, 384],
  "pivot": [192, 368],
  "facing": 1,
  "scale": 0.88,
  "units": "ms",
  "menu": {
    "speech-language": {
      "name": "화법과 언어",
      "role": "근접 반격형",
      "model": "menu/model.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "labels": [
        "음절 조립",
        "호명",
        "반론",
        "최종 발언"
      ],
      "splash": "menu/splash.webp"
    }
  },
  "cut": {
    "fps": 60,
    "count": 240,
    "subjects": {
      "speech-language": {
        "name": "최종 발언",
        "video": "cut/ultimate.mp4",
        "fallbackSound": "cut/score.mp3",
        "actor": [45, 155],
        "finale": [155, 240],
        "layers": [
          "cut/000.webp",
          "cut/001.webp",
          "cut/002.webp",
          "cut/003.webp",
          "cut/004.webp",
          "cut/005.webp",
          "cut/006.webp",
          "cut/007.webp",
          "cut/008.webp",
          "cut/009.webp",
          "cut/010.webp",
          "cut/011.webp",
          "cut/012.webp",
          "cut/013.webp",
          "cut/014.webp",
          "cut/015.webp",
          "cut/016.webp",
          "cut/017.webp"
        ]
      }
    }
  },
  "characters": {
    "speech-language": {
      "idle": {
        "label": "대기",
        "ms": 890,
        "edges": [0, 111, 223, 334, 445, 556, 668, 779, 890],
        "repeat": "loop",
        "file": "motion/idle.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "ms": 111
          },
          {
            "rect": [384, 0, 384, 384],
            "ms": 112
          },
          {
            "rect": [768, 0, 384, 384],
            "ms": 111
          },
          {
            "rect": [1152, 0, 384, 384],
            "ms": 111
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 111
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 112
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 111
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 111
          }
        ]
      },
      "run": {
        "label": "달리기",
        "ms": 500,
        "edges": [0, 42, 83, 125, 167, 208, 250, 292, 333, 375, 417, 458, 500],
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
        "edges": [0, 33, 67, 100, 133, 167, 200],
        "repeat": "hold",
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
        "label": "음절 조립 · ㄱ",
        "ms": 360,
        "edges": [0, 30, 64, 100, 163, 219, 276, 321, 360],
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
            "grip": [251, 222],
            "ms": 30
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [235, 141],
            "ms": 34
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [232, 126],
            "ms": 36
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [252, 147],
            "ms": 63
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [253, 139],
            "ms": 56
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [232, 131],
            "ms": 57
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [226, 128],
            "ms": 45
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [252, 220],
            "ms": 39
          }
        ]
      },
      "normal2": {
        "label": "음절 조립 · ㅏ",
        "ms": 330,
        "edges": [0, 38, 80, 128, 182, 230, 266, 301, 330],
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
            "grip": [212, 129],
            "ms": 38
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [211, 128],
            "ms": 42
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [210, 128],
            "ms": 48
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [211, 128],
            "ms": 54
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [212, 128],
            "ms": 48
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [213, 128],
            "ms": 36
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [211, 128],
            "ms": 35
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [208, 129],
            "ms": 29
          }
        ]
      },
      "normal3": {
        "label": "음절 조립 · 가!",
        "ms": 460,
        "edges": [0, 55, 119, 180, 228, 290, 350, 410, 460],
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
            "grip": [249, 187],
            "ms": 55
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [232, 156],
            "ms": 64
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [228, 145],
            "ms": 61
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [227, 143],
            "ms": 48
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [243, 140],
            "ms": 62
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [245, 142],
            "ms": 60
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [235, 146],
            "ms": 60
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [224, 142],
            "ms": 50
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
        "label": "호명",
        "ms": 565,
        "edges": [0, 71, 142, 213, 283, 353, 423, 494, 565],
        "repeat": "once",
        "events": [
          {
            "ms": 0,
            "tag": "cast"
          },
          {
            "ms": 283,
            "tag": "pull"
          }
        ],
        "file": "motion/skill1.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "grip": [212, 128],
            "ms": 71
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [208, 129],
            "ms": 71
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [206, 129],
            "ms": 71
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [203, 129],
            "ms": 70
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [203, 126],
            "ms": 70
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [203, 129],
            "ms": 70
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [205, 131],
            "ms": 71
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [206, 130],
            "ms": 71
          }
        ]
      },
      "skill2": {
        "label": "반론",
        "ms": 780,
        "edges": [0, 64, 129, 216, 324, 500, 542, 662, 780],
        "repeat": "once",
        "events": [
          {
            "ms": 0,
            "tag": "listen"
          },
          {
            "ms": 500,
            "tag": "counter"
          },
          {
            "ms": 542,
            "tag": "active"
          }
        ],
        "counterIndex": 5,
        "file": "motion/skill2.webp",
        "cols": 4,
        "count": 8,
        "frames": [
          {
            "rect": [0, 0, 384, 384],
            "grip": [218, 122],
            "ms": 64
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [220, 124],
            "ms": 65
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [216, 130],
            "ms": 87
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [217, 146],
            "ms": 108
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [220, 152],
            "ms": 176
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [223, 156],
            "ms": 42
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [215, 144],
            "ms": 120
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [229, 140],
            "ms": 118
          }
        ]
      },
      "ultimate": {
        "label": "최종 발언",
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
            "grip": [229, 182],
            "ms": 69
          },
          {
            "rect": [384, 0, 384, 384],
            "grip": [225, 173],
            "ms": 69
          },
          {
            "rect": [768, 0, 384, 384],
            "grip": [223, 152],
            "ms": 68
          },
          {
            "rect": [1152, 0, 384, 384],
            "grip": [219, 142],
            "ms": 69
          },
          {
            "rect": [0, 384, 384, 384],
            "grip": [220, 142],
            "ms": 69
          },
          {
            "rect": [384, 384, 384, 384],
            "grip": [218, 138],
            "ms": 69
          },
          {
            "rect": [768, 384, 384, 384],
            "grip": [217, 134],
            "ms": 68
          },
          {
            "rect": [1152, 384, 384, 384],
            "grip": [216, 130],
            "ms": 69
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
        "edges": [0, 113, 225, 338, 450, 563, 675, 788, 900],
        "repeat": "loop",
        "file": "motion/tired.webp",
        "cols": 4,
        "count": 8,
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
          },
          {
            "rect": [0, 384, 384, 384],
            "ms": 113
          },
          {
            "rect": [384, 384, 384, 384],
            "ms": 112
          },
          {
            "rect": [768, 384, 384, 384],
            "ms": 113
          },
          {
            "rect": [1152, 384, 384, 384],
            "ms": 112
          }
        ]
      }
    }
  },
  "fx": {
    "speechNormal1": {
      "file": "fx/speechNormal1.webp",
      "character": "speech-language",
      "action": "normal1",
      "label": "음절 조립 · ㄱ",
      "size": [244, 236],
      "pivot": [122, 118],
      "cols": 4,
      "count": 8,
      "ms": 210,
      "repeat": "once",
      "edges": [0, 26, 53, 79, 105, 131, 158, 184, 210],
      "anchor": "actor",
      "offset": [149, -141],
      "mirror": false,
      "flip": false,
      "startOn": "firstActiveFrame",
      "screenAligned": true
    },
    "speechNormal2": {
      "file": "fx/speechNormal2.webp",
      "character": "speech-language",
      "action": "normal2",
      "label": "음절 조립 · ㅏ",
      "size": [244, 236],
      "pivot": [122, 118],
      "cols": 4,
      "count": 8,
      "ms": 205,
      "repeat": "once",
      "edges": [0, 26, 51, 77, 103, 128, 154, 179, 205],
      "anchor": "actor",
      "offset": [148, -211],
      "mirror": false,
      "flip": false,
      "startOn": "firstActiveFrame",
      "screenAligned": true
    },
    "speechNormal3": {
      "file": "fx/speechNormal3.webp",
      "character": "speech-language",
      "action": "normal3",
      "label": "음절 조립 · 가!",
      "size": [326, 286],
      "pivot": [163, 143],
      "cols": 4,
      "count": 8,
      "ms": 290,
      "repeat": "once",
      "edges": [0, 36, 73, 109, 145, 181, 218, 254, 290],
      "anchor": "actor",
      "offset": [179, -163],
      "mirror": false,
      "flip": false,
      "startOn": "firstActiveFrame",
      "screenAligned": true
    },
    "speechSkill1": {
      "file": "fx/speechSkill1.webp",
      "character": "speech-language",
      "action": "skill1",
      "label": "호명 · 메아리",
      "size": [544, 308],
      "pivot": [50, 154],
      "cols": 4,
      "count": 14,
      "ms": 565,
      "repeat": "once",
      "edges": [0, 40, 81, 121, 161, 202, 242, 283, 323, 363, 404, 444, 484, 525, 565],
      "anchor": "origin",
      "offset": [31, -210],
      "mirror": true,
      "flip": false,
      "startOn": "cast"
    },
    "speechGuard": {
      "file": "fx/speechGuard.webp",
      "character": "speech-language",
      "action": "skill2",
      "label": "반론 · 대기",
      "size": [236, 300],
      "pivot": [119, 150],
      "cols": 4,
      "count": 10,
      "ms": 500,
      "repeat": "once",
      "edges": [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500],
      "anchor": "actor",
      "offset": [109, -144],
      "mirror": true,
      "flip": false,
      "startOn": "windowOpen"
    },
    "speechCounter": {
      "file": "fx/speechCounter.webp",
      "character": "speech-language",
      "action": "skill2",
      "label": "반론 · 성공",
      "size": [388, 302],
      "pivot": [190, 151],
      "cols": 4,
      "count": 9,
      "ms": 305,
      "repeat": "once",
      "edges": [0, 34, 68, 102, 136, 169, 203, 237, 271, 305],
      "anchor": "actor",
      "offset": [177, -155],
      "mirror": true,
      "flip": false,
      "startOn": "counterHit"
    },
    "speechUltimate": {
      "file": "fx/speechUltimate.webp",
      "character": "speech-language",
      "action": "ultimate",
      "label": "최종 발언 · 마침표",
      "size": [580, 390],
      "pivot": [290, 195],
      "cols": 4,
      "count": 15,
      "ms": 710,
      "repeat": "once",
      "edges": [0, 47, 95, 142, 189, 237, 284, 331, 379, 426, 473, 521, 568, 615, 663, 710],
      "anchor": "origin",
      "offset": [240, -159],
      "mirror": false,
      "flip": false,
      "startOn": "cutReturn",
      "layer": "behind"
    }
  }
});
