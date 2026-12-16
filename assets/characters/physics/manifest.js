(globalThis.CharacterPacks ??= []).push({
  "id": "physics",
  "style": "science",
  "version": "0.17.3",
  "color": "#ff468f",
  "tip": "6으로 접근하고 7로 빠지기",
  "placement": [
    0.714,
    0.425,
    1.06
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
    "physics": {
      "name": "물리학",
      "role": "근접 돌진형",
      "model": "menu/model.webp",
      "portrait": "menu/portrait.webp",
      "hud": "menu/hud.webp",
      "labels": [
        "충격량",
        "가속도",
        "작용·반작용",
        "단진동"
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
      "physics": {
        "name": "단진동",
        "video": "cut/ultimate-hd.mp4",
        "fallbackSound": "cut/score.mp3",
        "opening": [
          0,
          54
        ],
        "actor": [
          36,
          139
        ],
        "finale": [
          105,
          240
        ],
        "layers": [
          "cut/poses-hd-0.webp",
          "cut/poses-hd-1.webp",
          "cut/poses-hd-2.webp",
          "cut/poses-hd-3.webp",
          "cut/stage.webp",
          "cut/pet.webp",
          "cut/reach-a.webp",
          "cut/reach-b.webp",
          "cut/reach-c.webp",
          "cut/strike.webp",
          "cut/release.webp"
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
            46,
            51,
            56,
            62,
            68,
            75,
            82,
            88,
            92,
            94,
            96,
            97,
            98,
            99,
            100
          ]
        },
        "followThrough": {
          "starts": [
            101,
            103,
            104,
            105,
            110
          ],
          "layers": [
            "cut/reach-a.webp",
            "cut/reach-b.webp",
            "cut/reach-c.webp",
            "cut/strike.webp",
            "cut/release.webp"
          ],
          "size": [
            1536,
            1024
          ],
          "hold": [
            105,
            108
          ],
          "release": 110
        },
        "beats": [
          105,
          110,
          145,
          158,
          171,
          184,
          197,
          210
        ]
      }
    }
  },
  "characters": {
    "physics": {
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
        "label": "충격량 · 1",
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
              314,
              164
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
        "label": "충격량 · 2",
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
              315,
              150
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
        "label": "충격량 · 3",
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
              278,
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
        "label": "가속도",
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
              288,
              216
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
        "label": "작용·반작용",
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
              310,
              156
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
        "label": "단진동",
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
              334,
              164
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
    "phy-impact": {
      "file": "fx/phy-impact.webp",
      "character": "physics",
      "action": "ultimate",
      "label": "충격량",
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
      "startOn": "firstActiveFrame",
      "layer": "front",
      "recommendedScale": 0.72,
      "alsoUsedBy": [
        "normal1",
        "normal2",
        "normal3",
        "skill1",
        "skill2"
      ],
      "cue": "평타에 맞은 지점에서 타격마다 1회.",
      "fps": 36
    },
    "phy-boost": {
      "file": "fx/phy-boost.webp",
      "character": "physics",
      "action": "skill1",
      "label": "가속도",
      "size": [
        384,
        224
      ],
      "pivot": [
        318.72,
        112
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
      "repeat": "loop",
      "anchor": "actor",
      "offset": [
        -20,
        -138
      ],
      "mirror": true,
      "flip": false,
      "startOn": "cast",
      "layer": "behind",
      "recommendedScale": 0.82,
      "cue": "돌진 중 펫 등 뒤에 붙인다. 달리는 방향과 반대로 불꽃이 뻗는다.",
      "fps": 36
    },
    "phy-recoil": {
      "file": "fx/phy-recoil.webp",
      "character": "physics",
      "action": "skill2",
      "label": "작용·반작용",
      "size": [
        384,
        256
      ],
      "pivot": [
        192,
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
      "recommendedScale": 0.86,
      "cue": "펫 분리 위치에 고정해 양방향으로 한 번 펼친다.",
      "fps": 36
    },
    "phy-puppy": {
      "file": "fx/phy-puppy.webp",
      "character": "physics",
      "action": "ultimate",
      "label": "펫 분리",
      "size": [
        384,
        256
      ],
      "pivot": [
        211.2,
        140.8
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
      "recommendedScale": 0.65,
      "cue": "강아지 몸통이 앵커다. 7번 분리·복귀와 4번 단진동 궤적을 따라 좌표를 갱신한다. 이동 방향이 바뀌면 좌우 반전한다.",
      "fps": 24
    },
    "phy-oscillation": {
      "file": "fx/phy-oscillation.webp",
      "character": "physics",
      "action": "ultimate",
      "label": "단진동 궤적",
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
      "recommendedScale": 1,
      "cue": "명중한 상대를 중심으로 배치한다. 펫과 별도 레이어로 사용한다. 양 끝은 셀 너비의 ±42% 지점이다.",
      "fps": 24
    },
    "phy-final": {
      "file": "fx/phy-final.webp",
      "character": "physics",
      "action": "ultimate",
      "label": "단진동 마무리",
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
      "recommendedScale": 1,
      "cue": "여섯 번째 중앙 통과에만 재생한다.",
      "fps": 32
    }
  },
  "science": {
    "origins": {
      "normal1": {
        "frame": 3,
        "ms": 100,
        "grip": [
          314,
          164
        ]
      },
      "normal2": {
        "frame": 3,
        "ms": 128,
        "grip": [
          315,
          150
        ]
      },
      "normal3": {
        "frame": 3,
        "ms": 180,
        "grip": [
          278,
          96
        ]
      },
      "skill1": {
        "frame": 3,
        "ms": 150,
        "grip": [
          288,
          216
        ]
      },
      "skill2": {
        "frame": 3,
        "ms": 165,
        "grip": [
          310,
          156
        ]
      },
      "ultimate": {
        "frame": 5,
        "ms": 280,
        "grip": [
          334,
          164
        ]
      }
    },
    "buttons": {
      "4": [
        "phy-oscillation",
        "phy-puppy",
        "phy-impact",
        "phy-final"
      ],
      "5": [
        "phy-impact"
      ],
      "6": [
        "phy-boost",
        "phy-impact"
      ],
      "7": [
        "phy-recoil",
        "phy-puppy",
        "phy-impact"
      ]
    },
    "icons": [
      {
        "path": "hud/basic.png",
        "width": 256,
        "height": 256,
        "subject": "physics",
        "id": "basic",
        "label": "충격량",
        "glyph": "hud/glyph/basic.png",
        "key": "5"
      },
      {
        "path": "hud/skill1.png",
        "width": 256,
        "height": 256,
        "subject": "physics",
        "id": "skill1",
        "label": "가속도",
        "glyph": "hud/glyph/skill1.png",
        "key": "6"
      },
      {
        "path": "hud/skill2.png",
        "width": 256,
        "height": 256,
        "subject": "physics",
        "id": "skill2",
        "label": "작용·반작용",
        "glyph": "hud/glyph/skill2.png",
        "key": "7"
      },
      {
        "path": "hud/ultimate.png",
        "width": 256,
        "height": 256,
        "subject": "physics",
        "id": "ultimate",
        "label": "단진동",
        "glyph": "hud/glyph/ultimate.png",
        "key": "4"
      }
    ]
  }
});
