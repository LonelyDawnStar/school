(globalThis.CharacterPacks ??= []).push({
  "id": "biology",
  "style": "science",
  "version": "0.17.3",
  "color": "#0edac5",
  "tip": "7로 발을 묶은 뒤 6으로 세 갈래 공격",
  "placement": [
    0.867,
    0.382,
    1.1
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
    "biology": {
      "name": "생명과학",
      "role": "원거리 궁수",
      "model": "menu/model.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "labels": [
        "신경 전도",
        "세포 분열",
        "종자 발아",
        "생명의 순환"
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
      "biology": {
        "name": "생명의 순환",
        "video": "cut/ultimate-hd.mp4",
        "fallbackSound": "cut/score.mp3",
        "opening": [
          0,
          54
        ],
        "actor": [
          36,
          144
        ],
        "finale": [
          98,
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
            45,
            51,
            56,
            61,
            66,
            71,
            76,
            83,
            89,
            95,
            98,
            101,
            104,
            108,
            113
          ]
        },
        "beats": [
          99,
          190,
          208
        ]
      }
    }
  },
  "characters": {
    "biology": {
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
        "label": "신경 전도 · 1",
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
              335,
              185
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
        "label": "신경 전도 · 2",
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
              304,
              118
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
        "label": "신경 전도 · 3",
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
              337,
              219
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
        "label": "세포 분열",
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
              293,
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
        "label": "종자 발아",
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
              265,
              265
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
        "label": "생명의 순환",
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
              276,
              102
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
      }
    }
  },
  "fx": {
    "bio-arrow": {
      "file": "fx/bio-arrow.webp",
      "character": "biology",
      "action": "normal1",
      "label": "신경 전도",
      "size": [
        288,
        128
      ],
      "pivot": [
        227.52,
        64
      ],
      "cols": 4,
      "count": 12,
      "ms": 400,
      "edges": [
        0,
        33,
        67,
        100,
        133,
        167,
        200,
        233,
        267,
        300,
        333,
        367,
        400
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
      "recommendedScale": 0.61,
      "cue": "발사체 앞부분에 기준점을 맞춘다. 같은 시트를 세포 분열의 중앙 및 양측 자탄에도 사용한다.",
      "fps": 30
    },
    "bio-seed": {
      "file": "fx/bio-seed.webp",
      "character": "biology",
      "action": "skill2",
      "label": "종자 발아 씨앗",
      "size": [
        288,
        128
      ],
      "pivot": [
        227.52,
        64
      ],
      "cols": 4,
      "count": 12,
      "ms": 400,
      "edges": [
        0,
        33,
        67,
        100,
        133,
        167,
        200,
        233,
        267,
        300,
        333,
        367,
        400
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
      "recommendedScale": 0.63,
      "cue": "씨앗 화살로 사용한다. 착지한 곳에서 덩굴 효과로 교체한다.",
      "fps": 30
    },
    "bio-split": {
      "file": "fx/bio-split.webp",
      "character": "biology",
      "action": "skill1",
      "label": "세포 분열",
      "size": [
        384,
        256
      ],
      "pivot": [
        138.24,
        128
      ],
      "cols": 4,
      "count": 12,
      "ms": 333,
      "edges": [
        0,
        28,
        56,
        83,
        111,
        139,
        167,
        194,
        222,
        250,
        278,
        306,
        333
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
      "recommendedScale": 0.69,
      "cue": "분열 좌표에 1회 재생한다. 실제 자탄 3개는 각자 별도의 발사체다.",
      "fps": 36
    },
    "bio-root": {
      "file": "fx/bio-root.webp",
      "character": "biology",
      "action": "germinate",
      "label": "발아",
      "size": [
        320,
        320
      ],
      "pivot": [
        160,
        260.8
      ],
      "cols": 4,
      "count": 12,
      "ms": 333,
      "edges": [
        0,
        28,
        56,
        83,
        111,
        139,
        167,
        194,
        222,
        250,
        278,
        306,
        333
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
      "recommendedScale": 0.66,
      "cue": "씨앗 착지 시 재생한다. 지면에 닿은 프레임부터 속박을 시작한다.",
      "fps": 36
    },
    "bio-bind": {
      "file": "fx/bio-bind.webp",
      "character": "biology",
      "action": "bind",
      "label": "덩굴 속박",
      "size": [
        320,
        320
      ],
      "pivot": [
        160,
        260.8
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
      "recommendedScale": 0.66,
      "cue": "발아 애니메이션 후 남은 속박 시간에만 반복한다. 효과 종료와 함께 제거한다.",
      "fps": 24
    },
    "bio-hit": {
      "file": "fx/bio-hit.webp",
      "character": "biology",
      "action": "contact",
      "label": "에너지 명중",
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
      "ms": 333,
      "edges": [
        0,
        28,
        56,
        83,
        111,
        139,
        167,
        194,
        222,
        250,
        278,
        306,
        333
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
      "recommendedScale": 0.61,
      "cue": "신경 전도 또는 세포 분열 명중점에서 재생한다.",
      "fps": 36
    },
    "bio-dna": {
      "file": "fx/bio-dna.webp",
      "character": "biology",
      "action": "ultimate",
      "label": "생명의 순환 · DNA 화살",
      "size": [
        512,
        192
      ],
      "pivot": [
        256,
        96
      ],
      "cols": 4,
      "count": 24,
      "ms": 800,
      "edges": [
        0,
        33,
        67,
        100,
        133,
        167,
        200,
        233,
        267,
        300,
        333,
        367,
        400,
        433,
        467,
        500,
        533,
        567,
        600,
        633,
        667,
        700,
        733,
        767,
        800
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
      "recommendedScale": 0.93,
      "cue": "화살 중심을 발사체의 중심점에 맞춘다. 한 바퀴는 800ms이며, 오른쪽 진행 방향을 기준으로 그려졌다.",
      "fps": 30
    },
    "bio-dna-rise": {
      "file": "fx/bio-dna-rise.webp",
      "character": "biology",
      "action": "ultimate",
      "label": "생명의 순환 · 이중 나선",
      "size": [
        352,
        448
      ],
      "pivot": [
        176,
        224
      ],
      "cols": 4,
      "count": 24,
      "ms": 800,
      "edges": [
        0,
        33,
        67,
        100,
        133,
        167,
        200,
        233,
        267,
        300,
        333,
        367,
        400,
        433,
        467,
        500,
        533,
        567,
        600,
        633,
        667,
        700,
        733,
        767,
        800
      ],
      "repeat": "once",
      "anchor": "point",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "impact",
      "layer": "front",
      "recommendedScale": 0.92,
      "cue": "궁극기가 처음 적중한 지점에서 한 번 재생한다. 피해 판정은 기존 궁극기 코드에 둔다.",
      "fps": 30
    },
    "bio-dna-heal": {
      "file": "fx/bio-dna-heal.webp",
      "character": "biology",
      "action": "ultimate",
      "label": "생명의 순환 · 회복",
      "size": [
        320,
        384
      ],
      "pivot": [
        160,
        318.72
      ],
      "cols": 4,
      "count": 20,
      "ms": 667,
      "edges": [
        0,
        33,
        67,
        100,
        133,
        167,
        200,
        233,
        267,
        300,
        333,
        367,
        400,
        433,
        467,
        500,
        533,
        567,
        600,
        633,
        667
      ],
      "repeat": "once",
      "anchor": "actor",
      "offset": [
        0,
        0
      ],
      "mirror": true,
      "flip": false,
      "startOn": "heal",
      "layer": "front",
      "recommendedScale": 0.85,
      "cue": "실제로 회복할 때만 시전자 발밑에서 한 번 재생한다.",
      "fps": 30
    }
  },
  "science": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          335,
          185
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          304,
          118
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          337,
          219
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          293,
          158
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          265,
          265
        ]
      },
      "ultimate": {
        "frame": 5,
        "ms": 280,
        "grip": [
          276,
          102
        ]
      }
    },
    "buttons": {
      "4": [
        "bio-dna",
        "bio-dna-rise",
        "bio-dna-heal"
      ],
      "5": [
        "bio-arrow",
        "bio-hit"
      ],
      "6": [
        "bio-arrow",
        "bio-split",
        "bio-hit"
      ],
      "7": [
        "bio-seed",
        "bio-root",
        "bio-bind"
      ]
    },
    "icons": [
      {
        "path": "hud/basic.png",
        "width": 256,
        "height": 256,
        "subject": "biology",
        "id": "basic",
        "label": "신경 전도",
        "glyph": "hud/glyph/basic.png",
        "key": "5"
      },
      {
        "path": "hud/skill1.png",
        "width": 256,
        "height": 256,
        "subject": "biology",
        "id": "skill1",
        "label": "세포 분열",
        "glyph": "hud/glyph/skill1.png",
        "key": "6"
      },
      {
        "path": "hud/skill2.png",
        "width": 256,
        "height": 256,
        "subject": "biology",
        "id": "skill2",
        "label": "종자 발아",
        "glyph": "hud/glyph/skill2.png",
        "key": "7"
      },
      {
        "path": "hud/ultimate.png",
        "width": 256,
        "height": 256,
        "subject": "biology",
        "id": "ultimate",
        "label": "생명의 순환",
        "glyph": "hud/glyph/ultimate.png",
        "key": "4"
      }
    ]
  }
});
