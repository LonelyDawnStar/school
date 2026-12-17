(globalThis.CharacterPacks ??= []).push({
  "id": "world-history",
  "style": "heritage",
  "version": "0.22.0",
  "color": "#ffbf29",
  "tip": "시대 전환 시 스킬 1 쿨타임 초기화",
  "placement": [
    0.76,
    0.3425,
    1.032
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
    "world-history": {
      "name": "세계사",
      "role": "문명의 계승자",
      "labels": [
        "유물 탐사",
        "문명의 유산",
        "시대 전환",
        "모래의 심판"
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
      "world-history": {
        "name": "모래의 심판",
        "video": "cut/encore.mp4",
        "fallbackSound": "cut/encore.mp3",
        "layers": [
          "cut/stage.webp",
          "cut/actor-0.webp",
          "cut/actor-1.webp",
          "cut/motifs.webp",
          "cut/eras.webp"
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
          18,
          45,
          66,
          87,
          100,
          115,
          140,
          168
        ],
        "forms": [
          {
            "video": "cut/encore.mp4",
            "fallbackSound": "cut/encore.mp3"
          },
          {
            "video": "cut/rome.mp4",
            "fallbackSound": "cut/rome.mp3"
          },
          {
            "video": "cut/joseon.mp4",
            "fallbackSound": "cut/joseon.mp3"
          }
        ]
      }
    }
  },
  "characters": {
    "world-history": {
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
        "label": "유물 탐사 · 1",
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
              330,
              158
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
        "label": "유물 탐사 · 2",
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
              326,
              252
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
        "label": "유물 탐사 · 3",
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
              330,
              54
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
        "label": "문명의 유산",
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
              348,
              138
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
        "label": "시대 전환",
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
              344,
              268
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
        "label": "모래의 심판",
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
              330,
              46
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
      "character": "world-history",
      "action": "normal1",
      "label": "유물 탐사 1타",
      "size": [
        232,
        192
      ],
      "pivot": [
        109,
        93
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
      "cue": "유물 탐사 1타 · 첫 타격 궤적",
      "origin": "original grip",
      "fps": 48
    },
    "basic2": {
      "file": "fx/basic2.webp",
      "character": "world-history",
      "action": "normal2",
      "label": "유물 탐사 2타",
      "size": [
        224,
        192
      ],
      "pivot": [
        99,
        96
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
      "cue": "유물 탐사 2타 · 두 번째 휘두름",
      "origin": "original grip",
      "fps": 48
    },
    "basic3": {
      "file": "fx/basic3.webp",
      "character": "world-history",
      "action": "normal3",
      "label": "유물 탐사 3타",
      "size": [
        224,
        216
      ],
      "pivot": [
        100,
        98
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
      "cue": "유물 탐사 3타 · 마지막 올려치기",
      "origin": "original grip",
      "fps": 40
    },
    "skill1": {
      "file": "fx/skill1.webp",
      "character": "world-history",
      "action": "skill1",
      "label": "문명의 유산",
      "size": [
        312,
        200
      ],
      "pivot": [
        157,
        100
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
      "cue": "문명의 유산 · 발동 지점에 나타나는 효과",
      "origin": "chest",
      "fps": 40,
      "variants": 3
    },
    "skill2": {
      "file": "fx/skill2.webp",
      "character": "world-history",
      "action": "skill2",
      "label": "시대 전환",
      "size": [
        272,
        240
      ],
      "pivot": [
        135,
        227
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
      "cue": "시대 전환 · 지면 기준 동작",
      "origin": "ground",
      "fps": 40,
      "impactMs": 0
    },
    "ultimate": {
      "file": "fx/ultimate.webp",
      "character": "world-history",
      "action": "ultimate",
      "label": "모래의 심판",
      "size": [
        448,
        424
      ],
      "pivot": [
        235,
        227
      ],
      "cols": 8,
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
      "cue": "모래의 심판 · 적중점에서 펼쳐지는 문양",
      "origin": "opponent chest",
      "fps": 36,
      "variants": 3
    }
  },
  "fxRevision": "c30b1aeaf767",
  "heritage": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          330,
          158
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          326,
          252
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          330,
          54
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          348,
          138
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          344,
          268
        ]
      },
      "ultimate": {
        "frame": 4,
        "ms": 211,
        "grip": [
          330,
          46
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
    "eraIcons": [
      "hud/glyph/skill1.png",
      "hud/glyph/skill1-rome.png",
      "hud/glyph/skill1-joseon.png"
    ],
    "eraUltimates": [
      "모래의 심판",
      "군단의 진격",
      "신기전"
    ],
    "eraUltIcons": [
      "hud/glyph/ultimate.png",
      "hud/glyph/ultimate-rome.png",
      "hud/glyph/ultimate-joseon.png"
    ]
  }
});
