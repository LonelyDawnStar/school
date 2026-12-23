(globalThis.CharacterPacks ??= []).push({
  "id": "ethics",
  "style": "heritage",
  "version": "0.27.0",
  "color": "#649bff",
  "tip": "거리를 조절해 금빛 꽃이 피면 중용",
  "placement": [
    0.7075,
    0.41,
    1.079
  ],
  "cell": [
    384,
    384
  ],
  "pivot": [
    192,
    368
  ],
  "facing": 1,
  "scale": 0.88,
  "units": "ms",
  "menu": {
    "ethics": {
      "name": "윤리",
      "role": "중용의 무도가",
      "labels": [
        "문답",
        "중용",
        "성찰의 한 걸음",
        "화이부동"
      ],
      "model": "menu/model.webp",
      "splash": "menu/splash.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "normalIcon": "hud/glyph/basic.png",
      "icons": [
        "hud/glyph/skill1.png",
        "hud/glyph/skill2.png",
        "hud/glyph/ultimate.png"
      ]
    }
  },
  "cut": {
    "fps": 60,
    "count": 192,
    "subjects": {
      "ethics": {
        "name": "화이부동",
        "video": "cut/cross.mp4",
        "fallbackSound": "cut/cross.mp3",
        "layers": [
          "cut/scenes.webp",
          "cut/actor-0.webp",
          "cut/actor-1.webp",
          "cut/motifs.webp"
        ],
        "opening": [
          0,
          45
        ],
        "actor": [
          45,
          124
        ],
        "finale": [
          108,
          192
        ],
        "beats": [
          5,
          45,
          64,
          80,
          93,
          107,
          124,
          143,
          160
        ]
      }
    }
  },
  "characters": {
    "ethics": {
      "idle": {
        "label": "대기",
        "ms": 890,
        "repeat": "loop",
        "file": "motion/idle.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          111,
          223,
          334,
          445,
          556,
          668,
          779,
          890
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 111
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 112
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 111
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 111
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 111
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 112
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 111
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 111
          }
        ]
      },
      "run": {
        "label": "달리기",
        "ms": 500,
        "repeat": "loop",
        "file": "motion/run.webp",
        "cols": 4,
        "count": 16,
        "edges": [
          0,
          31,
          63,
          94,
          125,
          156,
          188,
          219,
          250,
          281,
          313,
          344,
          375,
          406,
          438,
          469,
          500
        ],
        "events": [
          {
            "ms": 63,
            "tag": "foot"
          },
          {
            "ms": 313,
            "tag": "foot"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 32
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 32
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              0,
              768,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              384,
              768,
              384,
              384
            ],
            "ms": 32
          },
          {
            "rect": [
              768,
              768,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              1152,
              768,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              0,
              1152,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              384,
              1152,
              384,
              384
            ],
            "ms": 32
          },
          {
            "rect": [
              768,
              1152,
              384,
              384
            ],
            "ms": 31
          },
          {
            "rect": [
              1152,
              1152,
              384,
              384
            ],
            "ms": 31
          }
        ]
      },
      "dashForward": {
        "label": "전진 대시",
        "ms": 150,
        "repeat": "once",
        "file": "motion/dashForward.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          19,
          38,
          56,
          75,
          94,
          113,
          131,
          150
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 18
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 18
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 19
          }
        ]
      },
      "dashBack": {
        "label": "후진 대시",
        "ms": 150,
        "repeat": "once",
        "file": "motion/dashBack.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          19,
          38,
          56,
          75,
          94,
          113,
          131,
          150
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 18
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 19
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 18
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 19
          }
        ]
      },
      "jump": {
        "label": "점프 · 착지",
        "ms": 1133,
        "repeat": "once",
        "landingIndex": 8,
        "file": "motion/jump.webp",
        "cols": 4,
        "count": 12,
        "edges": [
          0,
          95,
          210,
          345,
          510,
          670,
          800,
          915,
          1018,
          1042,
          1067,
          1097,
          1133
        ],
        "events": [
          {
            "ms": 1018,
            "tag": "land"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 95
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 115
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 135
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 165
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 160
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 130
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 115
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 103
          },
          {
            "rect": [
              0,
              768,
              384,
              384
            ],
            "ms": 24
          },
          {
            "rect": [
              384,
              768,
              384,
              384
            ],
            "ms": 25
          },
          {
            "rect": [
              768,
              768,
              384,
              384
            ],
            "ms": 30
          },
          {
            "rect": [
              1152,
              768,
              384,
              384
            ],
            "ms": 36
          }
        ]
      },
      "guard": {
        "label": "방어",
        "ms": 200,
        "repeat": "hold",
        "file": "motion/guard.webp",
        "cols": 3,
        "count": 6,
        "edges": [
          0,
          33,
          67,
          100,
          133,
          167,
          200
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 33
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 34
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 33
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 33
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 34
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 33
          }
        ]
      },
      "normal1": {
        "label": "문답 · 1",
        "ms": 360,
        "repeat": "once",
        "file": "motion/normal1.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          30,
          64,
          100,
          163,
          219,
          276,
          321,
          360
        ],
        "events": [
          {
            "ms": 100,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 30
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 34
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 36
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 63,
            "grip": [
              351,
              178
            ]
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 56
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 57
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 39
          }
        ]
      },
      "normal2": {
        "label": "문답 · 2",
        "ms": 330,
        "repeat": "once",
        "file": "motion/normal2.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          38,
          80,
          128,
          182,
          230,
          266,
          301,
          330
        ],
        "events": [
          {
            "ms": 128,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 38
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 42
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 48
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 54,
            "grip": [
              348,
              283
            ]
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 48
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 36
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 35
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 29
          }
        ]
      },
      "normal3": {
        "label": "문답 · 3",
        "ms": 460,
        "repeat": "once",
        "file": "motion/normal3.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          55,
          119,
          180,
          228,
          290,
          350,
          410,
          460
        ],
        "events": [
          {
            "ms": 180,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 55
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 64
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 61
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 48,
            "grip": [
              312,
              75
            ]
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 62
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 60
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 60
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 50
          }
        ]
      },
      "hurt": {
        "label": "피격",
        "ms": 360,
        "repeat": "once",
        "sync": "stunSpan",
        "file": "motion/hurt.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          45,
          90,
          135,
          180,
          225,
          270,
          315,
          360
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 45
          }
        ]
      },
      "skill1": {
        "label": "중용",
        "ms": 480,
        "repeat": "once",
        "file": "motion/skill1.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          45,
          96,
          150,
          201,
          260,
          330,
          405,
          480
        ],
        "events": [
          {
            "ms": 150,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 51
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 54
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 51,
            "grip": [
              294,
              148
            ]
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 59
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 70
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 75
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 75
          }
        ]
      },
      "skill2": {
        "label": "성찰의 한 걸음",
        "ms": 560,
        "repeat": "once",
        "file": "motion/skill2.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          54,
          111,
          165,
          234,
          314,
          399,
          480,
          560
        ],
        "events": [
          {
            "ms": 165,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 54
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 57
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 54
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 69,
            "grip": [
              343,
              223
            ]
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 80
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 85
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 81
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 80
          }
        ]
      },
      "ultimate": {
        "label": "화이부동",
        "ms": 550,
        "repeat": "once",
        "file": "motion/ultimate.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          45,
          99,
          155,
          211,
          280,
          368,
          456,
          550
        ],
        "events": [
          {
            "ms": 0,
            "tag": "resolve"
          },
          {
            "ms": 211,
            "tag": "active"
          }
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 45
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 54
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 56
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 56
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 69,
            "grip": [
              339,
              123
            ]
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 88
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 88
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 94
          }
        ]
      },
      "victory": {
        "label": "승리",
        "ms": 550,
        "repeat": "hold",
        "file": "motion/victory.webp",
        "cols": 4,
        "count": 5,
        "edges": [
          0,
          110,
          220,
          330,
          440,
          550
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 110
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 110
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 110
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 110
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 110
          }
        ]
      },
      "down": {
        "label": "쓰러짐",
        "ms": 450,
        "repeat": "hold",
        "file": "motion/down.webp",
        "cols": 4,
        "count": 4,
        "edges": [
          0,
          113,
          225,
          338,
          450
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 113
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 112
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 113
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 112
          }
        ]
      },
      "rise": {
        "label": "기상",
        "ms": 320,
        "repeat": "once",
        "file": "motion/rise.webp",
        "cols": 4,
        "count": 4,
        "edges": [
          0,
          80,
          160,
          240,
          320
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 80
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 80
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 80
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 80
          }
        ]
      },
      "tired": {
        "label": "저체력 대기",
        "ms": 900,
        "repeat": "loop",
        "file": "motion/tired.webp",
        "cols": 3,
        "count": 6,
        "edges": [
          0,
          150,
          300,
          450,
          600,
          750,
          900
        ],
        "frames": [
          {
            "rect": [
              0,
              0,
              384,
              384
            ],
            "ms": 150
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 150
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 150
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 150
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 150
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 150
          }
        ]
      }
    }
  },
  "fx": {
    "basic": {
      "file": "fx/basic.webp",
      "character": "ethics",
      "action": "normal1",
      "label": "문답 1타",
      "size": [
        264,
        184
      ],
      "pivot": [
        130,
        112
      ],
      "cols": 4,
      "count": 12,
      "ms": 250,
      "edges": [
        0,
        21,
        42,
        63,
        83,
        104,
        125,
        146,
        167,
        188,
        208,
        229,
        250
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "문답 1타 · 첫 타격 궤적",
      "origin": "original grip",
      "fps": 48
    },
    "basic2": {
      "file": "fx/basic2.webp",
      "character": "ethics",
      "action": "normal2",
      "label": "문답 2타",
      "size": [
        264,
        200
      ],
      "pivot": [
        123,
        108
      ],
      "cols": 4,
      "count": 12,
      "ms": 250,
      "edges": [
        0,
        21,
        42,
        63,
        83,
        104,
        125,
        146,
        167,
        188,
        208,
        229,
        250
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "문답 2타 · 두 번째 휘두름",
      "origin": "original grip",
      "fps": 48
    },
    "basic3": {
      "file": "fx/basic3.webp",
      "character": "ethics",
      "action": "normal3",
      "label": "문답 3타",
      "size": [
        272,
        200
      ],
      "pivot": [
        126,
        104
      ],
      "cols": 4,
      "count": 12,
      "ms": 300,
      "edges": [
        0,
        25,
        50,
        75,
        100,
        125,
        150,
        175,
        200,
        225,
        250,
        275,
        300
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "문답 3타 · 마지막 올려치기",
      "origin": "original grip",
      "fps": 40
    },
    "skill1": {
      "file": "fx/skill1.webp",
      "character": "ethics",
      "action": "skill1",
      "label": "중용",
      "size": [
        520,
        216
      ],
      "pivot": [
        242,
        102
      ],
      "cols": 4,
      "count": 16,
      "ms": 400,
      "edges": [
        0,
        25,
        50,
        75,
        100,
        125,
        150,
        175,
        200,
        225,
        250,
        275,
        300,
        325,
        350,
        375,
        400
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "중용 · 발동 지점에 나타나는 효과",
      "origin": "chest",
      "fps": 40,
      "variants": 2
    },
    "skill2": {
      "file": "fx/skill2.webp",
      "character": "ethics",
      "action": "skill2",
      "label": "성찰의 한 걸음",
      "size": [
        416,
        264
      ],
      "pivot": [
        211,
        224
      ],
      "cols": 4,
      "count": 20,
      "ms": 500,
      "edges": [
        0,
        25,
        50,
        75,
        100,
        125,
        150,
        175,
        200,
        225,
        250,
        275,
        300,
        325,
        350,
        375,
        400,
        425,
        450,
        475,
        500
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "성찰의 한 걸음 · 지면 기준 동작",
      "origin": "ground",
      "fps": 40,
      "impactMs": 0
    },
    "ultimate": {
      "file": "fx/ultimate.webp",
      "character": "ethics",
      "action": "ultimate",
      "label": "화이부동",
      "size": [
        584,
        424
      ],
      "pivot": [
        289,
        206
      ],
      "cols": 4,
      "count": 24,
      "ms": 660,
      "edges": [
        0,
        28,
        55,
        83,
        110,
        138,
        165,
        193,
        220,
        248,
        275,
        303,
        330,
        358,
        385,
        413,
        440,
        468,
        495,
        523,
        550,
        578,
        605,
        633,
        660
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "화이부동 · 적중점에서 펼쳐지는 문양",
      "origin": "opponent chest",
      "fps": 36
    }
  },
  "fxRevision": "9c4a0d1d1388",
  "heritage": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          351,
          178
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          348,
          283
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          312,
          75
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          294,
          148
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          343,
          223
        ]
      },
      "ultimate": {
        "frame": 4,
        "ms": 211,
        "grip": [
          339,
          123
        ]
      }
    },
    "audio": {
      "basic": "audio/basic.ogg",
      "basic2": "audio/basic2.ogg",
      "basic3": "audio/basic3.ogg",
      "skill1": "audio/skill1.ogg",
      "skill2": "audio/skill2.ogg",
      "ultimate": "audio/ultimate.ogg"
    },
    "start": {
      "sheet": "victory",
      "count": 3,
      "edges": [
        0,
        24,
        48,
        80
      ],
      "frames": [
        {
          "rect": [
            384,
            384,
            384,
            384
          ]
        },
        {
          "rect": [
            768,
            384,
            384,
            384
          ]
        },
        {
          "rect": [
            1152,
            384,
            384,
            384
          ]
        }
      ]
    },
    "bloom": {
      "idle": [
        [
          289,
          110
        ],
        [
          293,
          111
        ],
        [
          295,
          114
        ],
        [
          295,
          118
        ],
        [
          291,
          120
        ],
        [
          287,
          119
        ],
        [
          284,
          115
        ],
        [
          286,
          112
        ]
      ],
      "run": [
        [
          298,
          190
        ],
        [
          300,
          190
        ],
        [
          296,
          156
        ],
        [
          295,
          163
        ],
        [
          312,
          166
        ],
        [
          310,
          166
        ],
        [
          313,
          151
        ],
        [
          315,
          148
        ],
        [
          298,
          172
        ],
        [
          300,
          171
        ],
        [
          303,
          161
        ],
        [
          303,
          169
        ],
        [
          316,
          176
        ],
        [
          314,
          178
        ],
        [
          313,
          164
        ],
        [
          313,
          162
        ]
      ],
      "dashForward": [
        [
          294,
          130
        ],
        [
          306,
          156
        ],
        [
          313,
          169
        ],
        [
          303,
          188
        ],
        [
          296,
          186
        ],
        [
          282,
          174
        ],
        [
          290,
          156
        ],
        [
          287,
          128
        ]
      ],
      "dashBack": [
        [
          278,
          121
        ],
        [
          295,
          139
        ],
        [
          292,
          167
        ],
        [
          309,
          171
        ],
        [
          291,
          177
        ],
        [
          307,
          162
        ],
        [
          306,
          150
        ],
        [
          300,
          128
        ]
      ],
      "jump": [
        [
          300,
          166
        ],
        [
          277,
          129
        ],
        [
          278,
          128
        ],
        [
          284,
          201
        ],
        [
          284,
          198
        ],
        [
          281,
          187
        ],
        [
          279,
          128
        ],
        [
          303,
          166
        ],
        [
          300,
          170
        ],
        [
          292,
          189
        ],
        [
          296,
          159
        ],
        [
          290,
          132
        ]
      ],
      "guard": [
        [
          290,
          130
        ],
        [
          275,
          123
        ],
        [
          280,
          126
        ],
        [
          292,
          167
        ],
        [
          290,
          164
        ],
        [
          285,
          153
        ]
      ],
      "normal1": [
        [
          282,
          121
        ],
        [
          283,
          128
        ],
        [
          308,
          150
        ],
        [
          363,
          175
        ],
        [
          366,
          173
        ],
        [
          303,
          147
        ],
        [
          294,
          128
        ],
        [
          290,
          128
        ]
      ],
      "normal2": [
        [
          271,
          124
        ],
        [
          271,
          135
        ],
        [
          291,
          159
        ],
        [
          348,
          283
        ],
        [
          352,
          281
        ],
        [
          289,
          140
        ],
        [
          286,
          134
        ],
        [
          290,
          128
        ]
      ],
      "normal3": [
        [
          283,
          245
        ],
        [
          281,
          247
        ],
        [
          289,
          153
        ],
        [
          326,
          72
        ],
        [
          333,
          69
        ],
        [
          295,
          139
        ],
        [
          291,
          250
        ],
        [
          290,
          128
        ]
      ],
      "tired": [
        [
          269,
          255
        ],
        [
          271,
          259
        ],
        [
          272,
          264
        ],
        [
          270,
          267
        ],
        [
          267,
          264
        ],
        [
          266,
          258
        ]
      ],
      "start": [
        [
          293,
          132
        ],
        [
          294,
          151
        ],
        [
          307,
          168
        ]
      ]
    },
    "audioRevision": {
      "basic": "8619514281b4",
      "basic2": "66a73068318b",
      "basic3": "5315fe7ac688",
      "skill1": "17e91650b091",
      "skill2": "175edd0bc315",
      "ultimate": "bc57cb79ca3d"
    }
  }
});
