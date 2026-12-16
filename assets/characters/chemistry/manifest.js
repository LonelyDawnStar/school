(globalThis.CharacterPacks ??= []).push({
  "id": "chemistry",
  "style": "science",
  "version": "0.17.3",
  "color": "#ff665d",
  "tip": "6과 7을 두 번 조합해 반응 일으키기",
  "placement": [
    0.737,
    0.423,
    1.055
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
    "chemistry": {
      "name": "화학",
      "role": "조합형 마법사",
      "model": "menu/model.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "labels": [
        "분자탄",
        "시약 A",
        "시약 B",
        "연쇄 반응"
      ],
      "splash": "menu/splash.webp",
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
    "count": 240,
    "subjects": {
      "chemistry": {
        "name": "연쇄 반응",
        "video": "cut/ultimate-hd.mp4",
        "fallbackSound": "cut/score.mp3",
        "opening": [
          0,
          54
        ],
        "actor": [
          36,
          141
        ],
        "finale": [
          93,
          240
        ],
        "layers": [
          "cut/poses-hd-0.webp",
          "cut/poses-hd-1.webp",
          "cut/poses-hd-2.webp",
          "cut/poses-hd-3.webp",
          "cut/stage.webp"
        ],
        "sprites": {
          "sheets": [
            "cut/poses-hd-0.webp",
            "cut/poses-hd-1.webp",
            "cut/poses-hd-2.webp",
            "cut/poses-hd-3.webp"
          ],
          "cols": 2,
          "rows": 2,
          "perPage": 4,
          "count": 16,
          "size": [
            887,
            887
          ],
          "starts": [
            38,
            44,
            50,
            55,
            62,
            67,
            72,
            76,
            79,
            82,
            85,
            88,
            92,
            97,
            101,
            107
          ]
        },
        "beats": [
          107,
          148,
          169,
          190,
          210
        ]
      }
    }
  },
  "characters": {
    "chemistry": {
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
        "count": 8,
        "edges": [
          0,
          63,
          125,
          188,
          250,
          313,
          375,
          438,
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
            "ms": 63
          },
          {
            "rect": [
              384,
              0,
              384,
              384
            ],
            "ms": 62
          },
          {
            "rect": [
              768,
              0,
              384,
              384
            ],
            "ms": 63
          },
          {
            "rect": [
              1152,
              0,
              384,
              384
            ],
            "ms": 62
          },
          {
            "rect": [
              0,
              384,
              384,
              384
            ],
            "ms": 63
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 62
          },
          {
            "rect": [
              768,
              384,
              384,
              384
            ],
            "ms": 63
          },
          {
            "rect": [
              1152,
              384,
              384,
              384
            ],
            "ms": 62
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
        "label": "분자탄 · 1",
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
              282,
              139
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
        "label": "분자탄 · 2",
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
              287,
              123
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
        "label": "분자탄 · 3",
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
              284,
              113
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
        "label": "시약 A",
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
            "ms": 0,
            "tag": "cast"
          },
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
              310,
              153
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
        "label": "시약 B",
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
              259,
              96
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
        "label": "연쇄 반응",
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
            "ms": 280,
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
            "ms": 69
          },
          {
            "rect": [
              384,
              384,
              384,
              384
            ],
            "ms": 88,
            "grip": [
              247,
              106
            ]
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
      },
      "mix": {
        "label": "시약 조합",
        "ms": 560,
        "repeat": "once",
        "file": "motion/mix.webp",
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
              257,
              151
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
      }
    }
  },
  "fx": {
    "chem-shot": {
      "file": "fx/chem-shot.webp",
      "character": "chemistry",
      "action": "normal1",
      "label": "분자탄",
      "size": [
        256,
        160
      ],
      "pivot": [
        179.2,
        80
      ],
      "cols": 4,
      "count": 12,
      "ms": 500,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500
      ],
      "repeat": "loop",
      "anchor": "projectile",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "outbound",
      "layer": "front",
      "recommendedScale": 0.48,
      "cue": "플라스크 입구에서 발사한 탄의 중심에 붙인다.",
      "fps": 24
    },
    "chem-load-a": {
      "file": "fx/chem-load-a.webp",
      "character": "chemistry",
      "action": "skill1",
      "label": "시약 A",
      "size": [
        256,
        256
      ],
      "pivot": [
        128,
        128
      ],
      "cols": 4,
      "count": 12,
      "ms": 500,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.36,
      "cue": "첫 입력 직후 플라스크 위에 부유시키고 다음 조합 발동 시 제거한다.",
      "fps": 24
    },
    "chem-load-b": {
      "file": "fx/chem-load-b.webp",
      "character": "chemistry",
      "action": "skill2",
      "label": "시약 B",
      "size": [
        256,
        256
      ],
      "pivot": [
        128,
        128
      ],
      "cols": 4,
      "count": 12,
      "ms": 500,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.36,
      "cue": "첫 입력 직후 플라스크 위에 부유시키고 다음 조합 발동 시 제거한다.",
      "fps": 24
    },
    "chem-load-s": {
      "file": "fx/chem-load-s.webp",
      "character": "chemistry",
      "action": "ultimate",
      "label": "시약 S",
      "size": [
        256,
        256
      ],
      "pivot": [
        128,
        128
      ],
      "cols": 4,
      "count": 12,
      "ms": 500,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.3,
      "cue": "궁극기 발동 직후 캐릭터 양쪽으로 2개를 띄운다. 특별 시약 1회 사용당 1개씩 없앤다.",
      "fps": 24
    },
    "chem-aa": {
      "file": "fx/chem-aa.webp",
      "character": "chemistry",
      "action": "reaction-aa",
      "label": "발열 반응",
      "size": [
        384,
        384
      ],
      "pivot": [
        192,
        192
      ],
      "cols": 4,
      "count": 16,
      "ms": 500,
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
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.9,
      "cue": "지정된 폭발 중심에 1회 재생한다.",
      "fps": 32
    },
    "chem-aa-plus": {
      "file": "fx/chem-aa-plus.webp",
      "character": "chemistry",
      "action": "reaction-aa-plus",
      "label": "열폭주",
      "size": [
        384,
        384
      ],
      "pivot": [
        192,
        192
      ],
      "cols": 4,
      "count": 16,
      "ms": 500,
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
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 1.16,
      "cue": "넓게 전개한 발열 반응 뒤 두 번째 폭발로 사용한다.",
      "fps": 32
    },
    "chem-ab": {
      "file": "fx/chem-ab.webp",
      "character": "chemistry",
      "action": "reaction-ab",
      "label": "중화 반응",
      "size": [
        512,
        256
      ],
      "pivot": [
        256,
        128
      ],
      "cols": 4,
      "count": 16,
      "ms": 500,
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
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.85,
      "cue": "시전자 중심에서 양쪽으로 파동이 퍼진다.",
      "fps": 32
    },
    "chem-shield": {
      "file": "fx/chem-shield.webp",
      "character": "chemistry",
      "action": "reaction-ab",
      "label": "중화 보호막",
      "size": [
        320,
        320
      ],
      "pivot": [
        160,
        160
      ],
      "cols": 4,
      "count": 16,
      "ms": 667,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500,
        542,
        583,
        625,
        667
      ],
      "repeat": "loop",
      "anchor": "actor",
      "offset": [
        0,
        -133
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "가슴 중앙에 배치한다. 보호막 종료 시 제거한다.",
      "fps": 24
    },
    "chem-ab-plus": {
      "file": "fx/chem-ab-plus.webp",
      "character": "chemistry",
      "action": "reaction-ab-plus",
      "label": "화학 평형",
      "size": [
        320,
        320
      ],
      "pivot": [
        160,
        160
      ],
      "cols": 4,
      "count": 16,
      "ms": 667,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500,
        542,
        583,
        625,
        667
      ],
      "repeat": "loop",
      "anchor": "actor",
      "offset": [
        0,
        -133
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 1,
      "cue": "강화된 보호막이다. 중화 파동과 함께 사용한다.",
      "fps": 24
    },
    "chem-weaken": {
      "file": "fx/chem-weaken.webp",
      "character": "chemistry",
      "action": "reaction-ab-plus",
      "label": "공격 약화",
      "size": [
        256,
        192
      ],
      "pivot": [
        128,
        96
      ],
      "cols": 4,
      "count": 12,
      "ms": 500,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.34,
      "cue": "화학 평형에 맞은 상대의 머리 위에 작게 유지한다.",
      "fps": 24
    },
    "chem-bb": {
      "file": "fx/chem-bb.webp",
      "character": "chemistry",
      "action": "reaction-bb",
      "label": "흡열 반응",
      "size": [
        512,
        256
      ],
      "pivot": [
        256,
        160
      ],
      "cols": 4,
      "count": 16,
      "ms": 667,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500,
        542,
        583,
        625,
        667
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "behind",
      "recommendedScale": 0.83,
      "cue": "지면에 붙이고 범위 지속 시간 동안 반복한다. 너비 91%가 영역의 지름이다.",
      "fps": 24
    },
    "chem-bb-plus": {
      "file": "fx/chem-bb-plus.webp",
      "character": "chemistry",
      "action": "reaction-bb-plus",
      "label": "절대영도",
      "size": [
        384,
        384
      ],
      "pivot": [
        192,
        314.88
      ],
      "cols": 4,
      "count": 16,
      "ms": 667,
      "edges": [
        0,
        42,
        83,
        125,
        167,
        208,
        250,
        292,
        333,
        375,
        417,
        458,
        500,
        542,
        583,
        625,
        667
      ],
      "repeat": "loop",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.6,
      "cue": "이동 제한 중 상대의 발밑에 유지한다. 상체를 가리지 않도록 높이를 조절한다.",
      "fps": 24
    },
    "chem-chain": {
      "file": "fx/chem-chain.webp",
      "character": "chemistry",
      "action": "ultimate",
      "label": "연쇄 반응",
      "size": [
        384,
        384
      ],
      "pivot": [
        192,
        192
      ],
      "cols": 4,
      "count": 16,
      "ms": 500,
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
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "front",
      "recommendedScale": 0.8,
      "cue": "대상 주변의 각 반응 지점에서 시작 시차를 두고 재생한다.",
      "fps": 32
    }
  },
  "science": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          282,
          139
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          287,
          123
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          284,
          113
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          310,
          153
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          259,
          96
        ]
      },
      "ultimate": {
        "frame": 5,
        "ms": 280,
        "grip": [
          247,
          106
        ]
      },
      "mix": {
        "frame": 3,
        "ms": 165,
        "grip": [
          257,
          151
        ]
      }
    },
    "buttons": {
      "4": [
        "chem-chain",
        "chem-load-s"
      ],
      "5": [
        "chem-shot"
      ],
      "6": [
        "chem-load-a"
      ],
      "7": [
        "chem-load-b"
      ],
      "66": [
        "chem-aa"
      ],
      "67": [
        "chem-ab",
        "chem-shield"
      ],
      "76": [
        "chem-ab",
        "chem-shield"
      ],
      "77": [
        "chem-bb"
      ],
      "66+": [
        "chem-aa",
        "chem-aa-plus"
      ],
      "67+": [
        "chem-ab",
        "chem-ab-plus",
        "chem-weaken"
      ],
      "76+": [
        "chem-ab",
        "chem-ab-plus",
        "chem-weaken"
      ],
      "77+": [
        "chem-bb",
        "chem-bb-plus"
      ]
    },
    "icons": [
      {
        "path": "hud/basic.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "basic",
        "label": "분자탄",
        "glyph": "hud/glyph/basic.png",
        "key": "5"
      },
      {
        "path": "hud/skill1.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "skill1",
        "label": "시약 A",
        "glyph": "hud/glyph/skill1.png",
        "key": "6"
      },
      {
        "path": "hud/skill2.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "skill2",
        "label": "시약 B",
        "glyph": "hud/glyph/skill2.png",
        "key": "7"
      },
      {
        "path": "hud/ultimate.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "ultimate",
        "label": "연쇄 반응",
        "glyph": "hud/glyph/ultimate.png",
        "key": "4"
      },
      {
        "path": "hud/aa.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "aa",
        "label": "발열 반응",
        "glyph": "hud/glyph/aa.png",
        "key": "66",
        "special": false
      },
      {
        "path": "hud/aaPlus.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "aaPlus",
        "label": "열폭주",
        "glyph": "hud/glyph/aaPlus.png",
        "key": "66",
        "special": true
      },
      {
        "path": "hud/ab.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "ab",
        "label": "중화 반응",
        "glyph": "hud/glyph/ab.png",
        "key": "67|76",
        "special": false
      },
      {
        "path": "hud/abPlus.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "abPlus",
        "label": "화학 평형",
        "glyph": "hud/glyph/abPlus.png",
        "key": "67|76",
        "special": true
      },
      {
        "path": "hud/bb.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "bb",
        "label": "흡열 반응",
        "glyph": "hud/glyph/bb.png",
        "key": "77",
        "special": false
      },
      {
        "path": "hud/bbPlus.png",
        "width": 256,
        "height": 256,
        "subject": "chemistry",
        "id": "bbPlus",
        "label": "절대영도",
        "glyph": "hud/glyph/bbPlus.png",
        "key": "77",
        "special": true
      }
    ],
    "plate": {
      "width": 416,
      "height": 96,
      "slots": {
        "stock": [
          {
            "x": 17,
            "y": 20,
            "w": 50,
            "h": 56
          },
          {
            "x": 58,
            "y": 20,
            "w": 50,
            "h": 56
          }
        ],
        "formula": [
          {
            "x": 122,
            "y": 16,
            "w": 64,
            "h": 64
          },
          {
            "x": 213,
            "y": 16,
            "w": 64,
            "h": 64
          }
        ],
        "special": [
          {
            "x": 285,
            "y": 16,
            "w": 56,
            "h": 64
          },
          {
            "x": 339,
            "y": 16,
            "w": 56,
            "h": 64
          }
        ]
      },
      "images": {
        "plate": {
          "path": "hud/ui/plate.png",
          "width": 416,
          "height": 96,
          "label": "조합 표시판 바탕"
        },
        "stockOff": {
          "path": "hud/ui/stockOff.png",
          "width": 50,
          "height": 56,
          "label": "충전 대기"
        },
        "stockOn": {
          "path": "hud/ui/stockOn.png",
          "width": 50,
          "height": 56,
          "label": "충전 완료"
        },
        "pending": {
          "path": "hud/ui/pending.png",
          "width": 64,
          "height": 64,
          "label": "시약 입력 대기"
        },
        "a": {
          "path": "hud/ui/a.png",
          "width": 64,
          "height": 64,
          "label": "A 시약"
        },
        "b": {
          "path": "hud/ui/b.png",
          "width": 64,
          "height": 64,
          "label": "B 시약"
        },
        "specialOff": {
          "path": "hud/ui/specialOff.png",
          "width": 56,
          "height": 64,
          "label": "특수 시약 없음"
        },
        "specialOn": {
          "path": "hud/ui/specialOn.png",
          "width": 56,
          "height": 64,
          "label": "특수 시약 보유"
        },
        "focus": {
          "path": "hud/ui/focus.png",
          "width": 256,
          "height": 256,
          "label": "선택한 시약 강조"
        },
        "cooldown": {
          "path": "hud/ui/cooldown.png",
          "width": 256,
          "height": 256,
          "label": "공유 충전 대기 마스크"
        }
      },
      "examples": [
        {
          "label": "일반 2",
          "stock": [
            "stockOn",
            "stockOn"
          ],
          "formula": [
            "pending",
            "pending"
          ],
          "special": [
            "specialOff",
            "specialOff"
          ]
        },
        {
          "label": "일반 1 · A 장전 · 특수 2",
          "stock": [
            "stockOn",
            "stockOff"
          ],
          "formula": [
            "a",
            "pending"
          ],
          "special": [
            "specialOn",
            "specialOn"
          ]
        },
        {
          "label": "강화 중화 반응 직후",
          "stock": [
            "stockOff",
            "stockOff"
          ],
          "formula": [
            "a",
            "b"
          ],
          "special": [
            "specialOn",
            "specialOff"
          ]
        }
      ]
    }
  }
});
