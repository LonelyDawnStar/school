(globalThis.CharacterPacks ??= []).push({
  "id": "politics",
  "style": "heritage",
  "version": "0.27.0",
  "color": "#43cf86",
  "tip": "발의 후 방어하는 상대에게 불신임",
  "placement": [
    0.7125,
    0.3975,
    1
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
    "politics": {
      "name": "정치",
      "role": "원탁의 전략가",
      "labels": [
        "원탁 강타",
        "발의",
        "불신임",
        "만장일치"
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
      "politics": {
        "name": "만장일치",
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
          66,
          103,
          111,
          119,
          127,
          135,
          156
        ]
      }
    }
  },
  "characters": {
    "politics": {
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
        "label": "원탁 강타 · 1",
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
              194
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
        "label": "원탁 강타 · 2",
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
              294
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
        "label": "원탁 강타 · 3",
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
              294,
              94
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
        "label": "발의",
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
              296,
              188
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
        "label": "불신임",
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
              322,
              142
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
        "label": "만장일치",
        "ms": 550,
        "repeat": "once",
        "file": "motion/ultimate.webp",
        "cols": 4,
        "count": 8,
        "edges": [
          0,
          90,
          197,
          309,
          420,
          446,
          480,
          514,
          550
        ],
        "events": [
          {
            "ms": 0,
            "tag": "resolve"
          },
          {
            "ms": 420,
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
            "ms": 90
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 107
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 112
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
            "ms": 26,
            "grip": [
              332,
              134
            ]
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
            "ms": 34
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 36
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
      "character": "politics",
      "action": "normal1",
      "label": "원탁 강타 1타",
      "size": [
        208,
        168
      ],
      "pivot": [
        101,
        75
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
      "cue": "원탁 강타 1타 · 첫 타격 궤적",
      "origin": "original grip",
      "fps": 48
    },
    "basic2": {
      "file": "fx/basic2.webp",
      "character": "politics",
      "action": "normal2",
      "label": "원탁 강타 2타",
      "size": [
        224,
        200
      ],
      "pivot": [
        101,
        97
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
      "cue": "원탁 강타 2타 · 두 번째 휘두름",
      "origin": "original grip",
      "fps": 48
    },
    "basic3": {
      "file": "fx/basic3.webp",
      "character": "politics",
      "action": "normal3",
      "label": "원탁 강타 3타",
      "size": [
        216,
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
      "cue": "원탁 강타 3타 · 마지막 올려치기",
      "origin": "original grip",
      "fps": 40
    },
    "skill1": {
      "file": "fx/skill1.webp",
      "character": "politics",
      "action": "skill1",
      "label": "발의",
      "size": [
        288,
        184
      ],
      "pivot": [
        275,
        170
      ],
      "cols": 4,
      "count": 16,
      "ms": 340,
      "edges": [
        0,
        21,
        43,
        64,
        85,
        106,
        128,
        149,
        170,
        191,
        213,
        234,
        255,
        276,
        298,
        319,
        340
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
      "cue": "발의 · 발동 지점에 나타나는 효과",
      "origin": "ground",
      "fps": 47
    },
    "skill2": {
      "file": "fx/skill2.webp",
      "character": "politics",
      "action": "skill2",
      "label": "불신임",
      "size": [
        360,
        272
      ],
      "pivot": [
        178,
        233
      ],
      "cols": 5,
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
      "cue": "불신임 · 지면 기준 동작",
      "origin": "ground",
      "fps": 40,
      "variants": 2,
      "impactMs": 0
    },
    "ultimate": {
      "file": "fx/ultimate.webp",
      "character": "politics",
      "action": "ultimate",
      "label": "만장일치",
      "size": [
        512,
        424
      ],
      "pivot": [
        250,
        202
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
      "cue": "만장일치 · 적중점에서 펼쳐지는 문양",
      "origin": "opponent chest",
      "fps": 36
    }
  },
  "fxRevision": "2de28f4a19e8",
  "heritage": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          330,
          194
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          326,
          294
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          294,
          94
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          296,
          188
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          322,
          142
        ]
      },
      "ultimate": {
        "frame": 4,
        "ms": 420,
        "grip": [
          332,
          134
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
    "audioRevision": {
      "basic": "bcfc97244184",
      "basic2": "4a21152c033a",
      "basic3": "863c38815096",
      "skill1": "3b001baef403",
      "skill2": "6863fa75a5bf",
      "ultimate": "ea55700609f1"
    }
  }
});
