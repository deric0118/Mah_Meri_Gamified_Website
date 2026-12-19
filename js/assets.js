/* =========================================================================
   ASSETS: every image / video / site voice path used by the game, in one place.
   Keep the exact filename case (.PNG vs .png). Local Windows servers ignore
   case, but GitHub Pages / Netlify / Vercel (Linux) do not.
   ========================================================================= */
(function () {
  const IMG = 'assets/images/';
  const CUT = 'assets/cutscenes/';
  const AUD = 'assets/audio/';
  const p = (path) => encodeURI(IMG + path);
  const c = (path) => encodeURI(CUT + path);
  const v = (path) => encodeURI(AUD + path);

  const G1 = 'Game 1 Collect Material/';
  const G2 = 'Game 2 Weaving/';
  const G3 = 'Game 3 Card Match Carving/';
  const G4 = 'Game 4 Rhythm Game/';
  const S1 = 'Site 1 Escape from Johor/';
  const S2 = 'Site 2 Origami Pavilion/';
  const S3 = 'Site 3 Spirit Gallery/';
  const S4 = 'Site 4 Beach Altar/';
  const S5 = 'Site 5 Wedding House/';
  const S6 = 'Site 6 Healers Hall/';

  window.ASSETS = {
    title: {
      video: p('mainpage_video.mp4'),
      photo: p('mainpage_pic.jpg')
    },
    cutscenes: {
      opening: [
        c('opening_1.mp4'),
        c('opening_2.mp4'),
        c('opening_3.mp4')
      ],
      actEnd: {
        1: [p(G1 + 'act1_end.mp4'), c('act1_end.mp4')],
        2: [c('act2_end.mp4'), p(G2 + 'act2_end.mp4')],
        3: [c('act3_end.mp4'), p(G3 + 'act3_end.mp4')],
        4: [c('act4_end.mp4'), p(G4 + 'act4_end.mp4')]
      }
    },
    map: {
      image: p('map_plain.jpg'),
      labelled: p('map.jpg'),
      video: p('Essential/bg_map.mp4')
    },
    moyang: {
      speak: p('Essential/moyang_speaks_1.png'),
      stand: p('Essential/moyang_stands_1.png'),
      stand2: p('Essential/moyang_stands_2.png')
    },
    ui: {
      panel: p('Essential/ui_wood_panel.png'),
      arrow: p('Essential/ui_wood_button.png'),
      table: p('Essential/bg_table.jpg')
    },
    act1: {
      bg: p(G1 + 'bg_mangroves.jpg'),
      video: p(G1 + 'bg_mangroves.mp4'),
      leaves: [1, 2, 3].map((n) => p(G1 + 'leaf_padanus_' + n + '.png')),
      wood: [1, 2].map((n) => p(G1 + 'wood_nyireh_' + n + '.png'))
    },
    act2: {
      bg: p(G2 + 'bg_weavers_hut.jpg'),
      video: p(G2 + 'bg_weavers_hut.mp4'),
      tempok: p(G2 + 'game_pandanus.png'),
      sungu: p(G2 + 'game_basket.png')
    },
    act3: {
      table: p('Essential/bg_table.jpg'),
      cardBack: p(G3 + 'card_back.jpg'),
      carving: p(G3 + 'game_carving.PNG'),
      cards: {
        fish: p(G3 + 'card_fish.jpg'),
        frogs: p(G3 + 'card_frogs.jpg'),
        lintah: p(G3 + 'card_lintah.jpg'),
        man: p(G3 + 'card_man.jpg'),
        mask: p(G3 + 'card_mask.jpg'),
        skeleton: p(G3 + 'card_skeleton.jpg'),
        snake: p(G3 + 'card_snake.jpg'),
        shell: p(G3 + 'card_something.jpg')
      }
    },
    act4: {
      bg: p(G4 + 'tarian_jooh.jpg'),
      video: p('act4_background.mp4'),
      videos: [
        p(G4 + 'game4_dance_1.mp4'),
        p(G4 + 'game4_dance_2.mp4')
      ],
      music: p(G4 + 'carey.ogg'),
      danceVideo: p('Essential/dance.mp4'),
      tuntung: [1, 2, 3].map((n) => p(G4 + 'tuntog_' + n + '.png'))
    },
    // Discovery sites (side games revealed in the map's mist)
    sites: {
      johor: {
        // Painted with Google Flow (Nano Banana 3), cut out to transparent PNGs.
        sampan: p(S1 + 'sampan.png'),
        pirate: p(S1 + 'pirate.png'),
        rocks: p(S1 + 'rocks.png'),
        coconuts: p(S1 + 'coconuts.png'),
        village: p(S1 + 'village.png'),
        sea: p(S1 + 'sea.jpg'),
        coast: p(S1 + 'coast.jpg'),
        batin: p(S1 + 'tok_batin.png'),
        arrivalVideo: p(S1 + 'arrival.mp4'),
        routeMap: p(S1 + 'route_map.svg'),
        // Moyang & Tok Batin voice lines (assets/audio/Site 1 Escape from Johor)
        voice: {
          intro1: v(S1 + 'site1_intro1.mp3'),
          intro2: v(S1 + 'site1_intro2.mp3'),
          cutscene: v(S1 + 'site1_cutscene.mp3'),
          arrival1: v(S1 + 'site1_arrival1.mp3'),
          arrival2: v(S1 + 'site1_arrival2.mp3'),
          arrival3: v(S1 + 'site1_arrival3.mp3'),
          outro: v(S1 + 'site1_outro.mp3'),
          // stop banners read aloud as the sampan passes each village
          batupahat: v(S1 + 'site1_batupahat.mp3'),
          muar: v(S1 + 'site1_muar.mp3'),
          melaka: v(S1 + 'site1_melaka.mp3'),
          kualalinggi: v(S1 + 'site1_kualalinggi.mp3'),
          sungaisepang: v(S1 + 'site1_sungaisepang.mp3'),
          pulaucarey: v(S1 + 'site1_pulaucarey.mp3')
        }
      },
      origami: {
        bg: p(S2 + 'bg.jpg'),
        finale: p(S2 + 'finale.mp4'),   // Flow cutscene (Veo 3.1 Lite) after the game
        cone: p(S2 + 'cone.png'),
        pieces: [p(S2 + 'bird.png'), p(S2 + 'star.png'), p(S2 + 'flower.png')],
        spirit: p(S2 + 'spirit.png'),
        basket: p(G2 + 'game_basket.png'),
        voice: {
          intro1: v(S2 + 'site2_intro1.mp3'),
          intro2: v(S2 + 'site2_intro2.mp3'),
          cutscene: v(S2 + 'site2_cutscene.mp3'),
          outro: v(S2 + 'site2_outro.mp3')
        }
      },
      gallery: {
        bg: p(S3 + 'bg.jpg'),
        finale: p(S3 + 'finale.mp4'),
        seal: p(S3 + 'seal.png'),
        carvings: {
          kuhau: p(S3 + 'kuhau.png'),
          gajah: p(S3 + 'badi_gajah.png'),
          gayak: p(S3 + 'gayak.png'),
          tenung: p(S3 + 'tenung_jerat_harimau.png'),
          harimau: p(S3 + 'harimau_berantai.png'),
          beliong: p(S3 + 'puting_beliong.png')
        },
        voice: {
          intro1: v(S3 + 'site3_intro1.mp3'),
          intro2: v(S3 + 'site3_intro2.mp3'),
          cutscene: v(S3 + 'site3_cutscene.mp3'),
          outro: v(S3 + 'site3_outro.mp3')
        }
      },
      puja: {
        bg: p(S4 + 'bg.jpg'),
        finale: p(S4 + 'finale.mp4'),
        palace: p(S4 + 'palace.png'),
        shelter: p(S4 + 'shelter.png'),
        offering: p(S4 + 'offering.png'),
        // Moyang's voice lines (assets/audio/Site 4 Beach Altar)
        voice: {
          intro1: v(S4 + 'site4_intro1.mp3'),
          intro2: v(S4 + 'site4_intro2.mp3'),
          cutscene: v(S4 + 'site4_cutscene.mp3'),
          outro: v(S4 + 'site4_outro.mp3')
        }
      },
      wedding: {
        bg: p(S5 + 'bg.jpg'),
        finale: p(S5 + 'finale.mp4'),
        couple: p(S5 + 'couple.png'),
        customs: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => p(S5 + 'custom_' + n + '.jpg')),   // the eight customs, in order
        voice: {
          intro1: v(S5 + 'site5_intro1.mp3'),
          intro2: v(S5 + 'site5_intro2.mp3'),
          cutscene: v(S5 + 'site5_cutscene.mp3'),
          outro: v(S5 + 'site5_outro.mp3')
        }
      },
      healer: {
        bg: p(S6 + 'bg.jpg'),
        finale: p(S6 + 'finale.mp4'),
        objects: {
          sembuang: p(S6 + 'sembuang.png'),
          ancak: p(S6 + 'ancak.png'),
          balai: p(S6 + 'balai.png'),
          sampan: p(S6 + 'sampan.png')
        },
        voice: {
          intro: v(S6 + 'site6_intro.mp3'),
          cutscene: v(S6 + 'site6_cutscene.mp3'),
          outro: v(S6 + 'site6_outro.mp3'),
          // each exhibit board, read aloud when its card opens
          sembuang: v(S6 + 'site6_sembuang.mp3'),
          ancak: v(S6 + 'site6_ancak.mp3'),
          balai: v(S6 + 'site6_balai.mp3'),
          sampan: v(S6 + 'site6_sampan.mp3')
        }
      }
    }
  };
})();
