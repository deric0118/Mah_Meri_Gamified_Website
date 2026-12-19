/* =========================================================================
   CONTENT: all player-facing text (dialogue, museum, folklore, portal).
   Writers (Member 3) can edit this file without touching game logic.
   Sources: team plan PDF ("Spirit of the Mangroves") history section.
   TODO Member 3: run the cultural-accuracy review on every line marked
   "verify", and add real artisan photos / official links.
   ========================================================================= */
(function () {
  const A = window.ASSETS;
  const S = A.sites;
  const R = 'assets/images/Spirit Archive real photos/';
  const MOYANG = 'Moyang Tok Naning';

  // Helper: a dialogue line spoken by Moyang
  const m = (text, pose, audioPath) => ({ speaker: MOYANG, text: text, pose: pose || 'speak', audio: audioPath });

  window.CONTENT = {
    actNames: {
      1: 'The Mangrove Swamp',
      2: "The Weaver's Hut",
      3: "The Carver's Bench",
      4: 'The Ceremonial Fire'
    },

    actTitles: {
      1: 'Act I: The Call of the Mangroves',
      2: 'Act II: Weaving the Welcome',
      3: 'Act III: Awakening the Wood',
      4: 'Act IV: The Spirits Dance'
    },

    quests: {
      1: 'Head to the Mangrove Swamp',
      2: "Bring the pandanus to the Weaver's Hut",
      3: "Take the Nyireh Batu wood to the Carver's Bench",
      4: 'Join the Tarian Jo\'oh at the Ceremonial Fire',
      done: 'Journey complete: explore the Spirit Archive'
    },

    lockedMessage: function (n) {
      return 'This path is still quiet. Finish ' + window.CONTENT.actNames[n - 1] + ' first.';
    },

    // Ambient soundscape per screen (see audio.js)
    ambience: { map: 'map', 1: 'mangrove', 2: 'hut', 3: 'bench', 4: 'fire' },

    /* ------------------------------ Cutscene subtitles ------------------------------ */
    // Each string is one on-screen caption. Captions are spread across the
    // video automatically (longer captions stay up longer), so keep each one
    // to roughly one or two lines.
    cutsceneSubtitles: {
      // One array per video, in the same order as ASSETS.cutscenes.opening.
      opening: [
        [ // opening_1.mp4
          'Long ago, on Hari Moyang, our Ancestors’ Day,',
          'our village danced as one, honoring the spirits who guide us,',
          'celebrating life, unity, and heritage under the golden sun.'
        ],
        [ // opening_2.mp4
          'Time moves fast. The fires burn lower, the songs grow quiet.',
          'When a culture fades, a piece of our soul goes silent with it.'
        ],
        [ // opening_3.mp4
          'But heritage does not truly die, it waits to be remembered.',
          'Help me revive the spirit of Hari Moyang before the echoes fade forever.'
        ]
      ],

      // The cutscene that plays after each act's mini-game is finished
      // (ASSETS.cutscenes.actEnd).
      actEnd: {
        1: [ // Swamp
          'Great job, my child. Now, let’s head back before it gets dark.'
        ],
        2: [ // Hut
          'Fascinating, you have done well, my child.'
        ],
        3: [ // Carver
          'The beautiful Moyang Harimau Berantai,',
          'WHAT!? For me?…',
          '…my child, thank you.'
        ],
        4: [ // Ceremonial Fire
          'The spirit of the ancestors, the community awakens once more.',
          'You’ve saved Hari Moyang, thank you so much, my child.'
        ]
      }
    },

    /* ------------------------------ Dialogue ------------------------------ */
    // act1..act4 play inside the game scene when the act opens
    // (see SCENE_INTRO_ACTS in main.js).
    dialogues: {
      prologue: [
        m('Welcome, my child, to Pulau Carey. I am Moyang Tok Naning, a spirit of the ancestors. They have grown quiet… The People of the Forest.', 
          'speak', 'assets/audio/prologue/prologue_1.mp3'),
        m('Hari Moyang, our Ancestor\'s Day, is near. But the threads of our heritage are slipping away, and the crafts we used to offer to the spirits have also been lost.', 
          'stand', 'assets/audio/prologue/prologue_2.mp3'),
        m('My child, you have to walk four ancient paths with me: Gathering, Weaving, Carving, and the Dance. Each to restore a piece of our celebration.', 
          'stand', 'assets/audio/prologue/prologue_3.mp3'),
        m('First, we begin at the Mangrove Swamp. Now, tap the glowing marker on the map.', 
          'stand', 'assets/audio/prologue/prologue_4.mp3')
      ],

      act1: [
        m('Before we craft, we must ask the forest. Gather the coastal pandanus leaves for weaving, and look near the roots for fallen Nyireh Batu wood.',
          'speak', 'assets/audio/act1/act1_dialogue1.mp3'),
        m('Take only what nature provides: three pandanus leaves and two pieces of wood. Look closely, they hide among the roots.', 
          'stand', 'assets/audio/act1/act1_dialogue2.mp3')
      ],
      act1_outro: [
        m('The mangroves have been generous. For generations our people have lived from these coasts and forests as fishermen, gatherers and craftspeople.',
          'speak', 'assets/audio/act1/act1_outro1.mp3'
        ),
        m('Now, quickly, bring the pandanus to the Weaver\'s Hut.', 
          'stand', 'assets/audio/act1/act1_outro2.mp3')
      ],

      act2: [
        m('I have dried up the pandanus leaves and coloured them with red and black.', 
          'speak', 'assets/audio/act2/act2_dialogue1.mp3'),
        m('Interlock the natural and dyed strips to form the kelarai motif. First, a Tempok to guard your spirit, then a Sungu basket to hold our offerings.', 
          'stand', 'assets/audio/act2/act2_dialogue2.mp3')
      ],
      act2_switch: [
        // The recording also says the thorns protect rice seeds; the museum says they keep evil spirits away,
        // so that sentence (4.3-7.1 s) is skipped.
        Object.assign(m('The Tempok is finished! Now the Sungu basket. This pattern also uses a dark-dyed strip.',
          'stand', 'assets/audio/act2/act2_switch.mp3'), { audioClip: { cut: [3.95, 7.55] } })
      ],
      act2_outro: [
        m('Kelarai patterns are more than decoration: they welcome guests and protect the harvest.', 
          'speak', 'assets/audio/act2/act2_outro1.mp3'),
        m('Now take the Nyireh Batu wood to the Carver\'s Bench.', 
          'stand', 'assets/audio/act2/act2_outro2.mp3')
      ],

      act3: [
        m('Mah Meri carvers are known around the world. Every figure tells the story of a spirit: of the forest, the sea, or our ancestors.', 
          'speak', 'assets/audio/act3/act3_dialogue1.mp3'),
        m('First, learn the carvings. Then we will release a spirit from the wood.', 
          'speak', 'assets/audio/act3/act3_dialogue2.mp3'),
        m('There are 16 cards in total, holding 8 pairs of sacred carvings. Choose two, unveil their forms, and learn the hidden knowledge of the ancestors.', 
          'stand', 'assets/audio/act3/act3_dialogue3.mp3')
      ],
      act3_chisel: [
        m('You know the carvings now. Take up the pahat, the carver\'s chisel.',
          'speak', 'assets/audio/act3/act3_chisel1.mp3'
        ),
        m('Do not force the wood. Drag across the block to chisel gently, and release the spirit waiting inside.', 
          'stand', 'assets/audio/act3/act3_chisel2.mp3')
      ],
      act3_outro: [
        m('Now that we\'ve done the carving.',
          'speak', 'assets/audio/act3/act3_outro1.mp3'),
        m('My child, you are more than ready. It\'s time to join our people at the Ceremonial Fire for the Tarian Jo\'oh.', 
          'stand', 'assets/audio/act3/act3_outro2.mp3')
      ],

      act4: [
        m('The crafts are ready! The dancers wear the carved masks and woven headbands, and the tuntung bamboo stampers are calling.',
          'speak', 'assets/audio/act4/act4_dialogue1.mp3'
        ),
        m('Listen: this beat is called cekak musang. The girls circle the resam tree as many as nine times, and the shaman dances in the mask of Moyang Bojos.',
          'speak'),
        m('Strike the tuntung to the rhythm of the Tarian Jo\'oh. Fill the Spirit Harmony before the song ends!', 
          'stand', 'assets/audio/act4/act4_dialogue2.mp3')
      ],

      ending: [
        m('Everything you gathered, wove and carved now rests in the Spirit Archive. Open the Museum to learn the real history behind each piece.',
          'speak', 'assets/audio/ending/ending1.mp3'
        ),
        m('Remember: our heritage is living, not only virtual. Visit the Mah Meri on Pulau Carey and support the artisans who keep these crafts alive.', 
          'stand', 'assets/audio/ending/ending2.mp3')
      ]
    },

    /* ------------------------------ Act I ------------------------------ */
    act1Facts: {
      leaf: [
        'Pandanus (mengkuang) leaves are softened, dried and split into strips for weaving.',
        'The Mah Meri also weave with nipah palm leaves gathered along the coast.',
        'Woven leaf crafts are made for both daily life and ceremonies.'
      ],
      wood: [
        'Nyireh Batu is a dense, reddish hardwood from the mangroves, the carver\'s favourite timber.',
        'Hard Nyireh Batu wood lasts for generations, so the spirits carved in it endure.'
      ]
    },

    /* ------------------------------ Act III ------------------------------ */
    // In-game notes for each carving card. verify (Member 3)
    cards: {
      fish:     { name: 'Moyang Ikan Tembakul',
                  story: "This figure honors the mudskipper (ikan tembakul), an iconic creature of the intertidal mudflats that walks and leaps between land and sea. In Mah Meri animism, where every living creature possesses a soul, the sculpture serves as a physical vessel to appease coastal spirits (Moyang) and maintain harmony with nature. Rooted in cautionary lore, it warns against disrespecting or mocking wildlife to avoid provoking an angry spirit (badi). Above all, it stands as an enduring tribute to the fragile mangrove ecosystem and the sacred balance governing the community's survival.",         
                  note: 'The Mah Meri are also called Orang Laut, "people of the sea". Sea creatures appear often in their carvings.', 
                  audio: 'assets/audio/act3/act3_fish.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/fish_real.jpg'},
      frogs:    { name: 'Moyang Katak Kala',       
                  story: "Carved as a guardian spirit of the mangrove wetlands, this sculpture reflects the Mah Meri belief that every creature in the ecosystem plays a vital role in keeping nature in balance. Through its watchful form, it reminds players to respect the rhythms of the tide, the swamp, and the unseen forces that shape Pulau Carey. Every curve in the wood carries ancestral memory, turning local folklore into a living guide for the journey ahead.",         
                  note: 'Creatures of the swamp and the rain. Carvings honour the spirits of the animals that share the mangrove.', 
                  audio: 'assets/audio/act3/act3_frogs.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/frogs_real.jpg'},
      lintah:   { name: 'Moyang Lintah',      
                  story: "Traced back to Moyang Melur’s legend, this spirit embodies the paradox between the sting of a swamp parasite and the healing practice of drawing out bad blood. Carved from dense nyireh batu hardwood based on carvers' visions, the sculpture acts as a sacred vessel during traditional healing ceremonies to appease the spirit. Through this woodcraft, the Mah Meri transform a painful pest into a revered symbol of physical and spiritual restoration.",         
                  note: 'Even the smallest wetland creatures have a place in Mah Meri carving, because every living thing has a soul.', 
                  audio: 'assets/audio/act3/act3_lintah.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/lintah_real.jpg'},
      man:      { name: 'Moyang Puting Beliong',        
                  story: "Carved by the Mah Meri of Carey Island, Moyang Puting Beliong embodies the raw, sweeping force of whirlwinds, sudden gusts, and coastal waterspouts experienced along the sea and mangroves. In Mah Meri tradition, sculptures like this act as respectful vessels to appease powerful nature spirits rather than idols of worship, helping keep the settlement and seafarers safe from severe weather. Carvers often shape the spirit's form and expression from visions and dreams shared by elders and pawang. Through its dynamic presence, the carving captures the respect and caution required when living alongside nature's untamed forces.",
                  note: 'Many carvings show people and ancestors, keeping the memory of the Moyang alive.', 
                  audio: 'assets/audio/act3/act3_man.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/man_real.jpg'},
      mask:     { name: 'Topeng Moyang',       
                  story: "Carved from indigenous wood by the Mah Meri of Pulau Carey, this traditional ancestral mask blends distinctive spiritual features—most notably a bulbous nose, furrowed brow, and elongated chin. Depending on the carver's interpretation, it evokes either Moyang Bajus, the forest spirit known for his prominent nose and aversion to rain, or Moyang Tok Naning, the revered elder guardian. Worn during sacred jo'oh and sewang healing dances, it channels ancestral presence to ward off misfortune, illnesses, and evil spirits. Whether representing playful myth or solemn guardianship, the carving captures the deep bond between the Mah Meri people, their folklore, and the spiritual world.",
                  note: 'Spirit masks come alive in the Tarian Topeng (Mask Dance), when performers invite ancestral spirits to the celebration.', 
                  audio: 'assets/audio/act3/act3_mask.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/mask_real.jpg'},
      skeleton: { name: 'Moyang Kala',
                  story: "Embodying the spirit of twilight (senjakala), Moyang Kala marks the mysterious threshold when day fades to night and the spiritual world draws close to human settlements. Carved from dense nyireh batu hardwood, its ribbed, skeletal patterns and hanging forms evoke the shifting shadows of the evening mangrove forest. In village lore, the figure serves as a cautionary guardian reminding everyone to return home before dusk to avoid spiritual disturbances or illness. Worn during sacred jo'oh masked dances, the carving bridges the seen and unseen realms, preserving harmony and mutual respect between the living and the spirit world.",     
                  note: 'A reminder of the ancestors who have passed on, honoured each year on Hari Moyang.', 
                  audio: 'assets/audio/act3/act3_skeleton.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/skeleton_real.jpg'},
      snake:    { name: 'Moyang Sauh',
                  story: "Revered by the coastal Mah Meri of Pulau Carey as the \"Anchor Spirit,\" this guardian watches over fishermen venturing into treacherous waters. Believed to ensure safe voyages and prevent boat anchors (sauh) from lodging in the seabed, the spirit embodies divine protection at sea. In traditional wood carvings and masks, Moyang Sauh comes to life as a fierce yet intricate marine creature resembling a mystical fish or sea dragon.",        
                  note: 'Snakes live among the mangrove roots and appear in many spirit stories of the forest.', 
                  audio: 'assets/audio/act3/act3_snake.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/snake_real.jpg'},
      shell:    { name: 'Moyang Siput',   
                  story: "Carved to honor the marine spirits of the coastal mudflats, this sculpture serves as a physical vessel ensuring safe passage and protection for the Mah Meri when foraging along the shores. It embodies the practice of mindful harvesting—taking only what is needed and showing gratitude to maintain ecological harmony. Prominent in oral folklore such as the tale of the snail outsmarting the proud eagle, the snail teaches enduring lessons in humility, cooperation, and the strength of smaller creatures. Often modeled after spiny species like the siput duri, its sharp shell symbolizes natural armor, resilience, and a shield against misfortune.",
                  note: 'A spiky shell from the shore: a symbol of the coastal life of the Mah Meri.', 
                  audio: 'assets/audio/act3/act3_shell.mp3',
                  realImg: 'assets/images/Game 3 Card Match Carving/real_images/shell_real.jpg'}
    },

    // Folklore subtitles shown while chiselling (0 / 25 / 50 / 75 / 100 %). verify (Member 3)
    folklore: [
      {text:'The Mah Meri believe all of nature has a soul: the trees, the sea, the animals and the wind. The spirits of the ancestors are called Moyang.',
        audio:'assets/audio/act3/act3_folklore1.mp3'},
      {text:'A carver does not invent a spirit. Elders say the spirit is already living inside the wood, and the carver\'s hands simply set it free.',
        audio:'assets/audio/act3/act3_folklore2.mp3'},
      // The recording goes on to say the chain binds the tiger's power, which the museum does not say, so it stops
      // after the first sentence. The museum's story (a tiger lost in a wild-boar trap) is in the Archive entry.
      {text:'This is Moyang Harimau Berantai, the Chained Tiger.',
        audio:'assets/audio/act3/act3_folklore3.mp3', audioClip: { end: 5.1 }},
      {text:'We carve from Nyireh Batu, a dense, reddish hardwood from the mangroves, strong enough to hold a spirit for generations.',
        audio:'assets/audio/act3/act3_folklore4.mp3'},
      {text:'The spirit is free! Carvings like this are used in prayers and rituals, and shared through stories so they are never forgotten.',
        audio:'assets/audio/act3/act3_folklore5.mp3'}
    ],

    /* ------------------------------ Rewards ------------------------------ */
    rewards: {
      1: {
        title: 'Resources Gathered',
        text: '5/5 collected. Pandanus leaves and Nyireh Batu wood have been added to the Spirit Archive. The Weaver\'s Hut is now open.',
        images: [A.act1.leaves[0], A.act1.wood[0]]
      },
      2: {
        title: 'Tempok & Sungu Woven',
        text: 'Your kelarai patterns hold true. Both woven crafts rest in the Spirit Archive. The Carver\'s Bench is now open.',
        images: [A.act2.tempok, A.act2.sungu]
      },
      3: {
        title: 'The Chained Tiger Awakens',
        text: 'You matched all eight carvings and released Moyang Harimau Berantai from the wood. The Ceremonial Fire is now lit.',
        images: [A.act3.carving]
      },
      4: {
        title: 'Spirit Harmony 100%',
        text: 'The Tarian Jo\'oh is complete and the ancestors have joined the dance. The full Spirit Archive and the Support the Artisans portal are unlocked.',
        images: [A.act4.tuntung[0], A.act3.carving, A.act2.sungu]
      }
    },

    /* ------------------------------ Spirit Archive ------------------------------ */
    // act: 0 = always unlocked; otherwise unlocked when that act is completed.
    museum: [
      {
        id: 'moyang', act: 0, name: 'Moyang: The Ancestral Spirits', img: A.moyang.stand,
        realImg: 'assets/images/Spirit Archive real photos/moyang_dancer.jpg', realCaption: 'Moyang masked dancer',
        history: 'The Mah Meri ("People of the Forest") are an Orang Asli people of the Senoi group. Their ancestors are linked to early Austro-Asiatic migrants who brought agriculture to the Malay Peninsula. Today most Mah Meri live in five villages on Pulau Carey, Selangor. Because they have long been coastal fishermen, they are also called Orang Laut, "people of the sea".',
        myth: 'The Mah Meri practise animism: forests, seas and every natural element possess souls. Ancestral spirits, the Moyang, are honoured every year on Hari Moyang (Ancestor\'s Day), when communities pray with shamans for blessings.'
      },
      {
        id: 'pandanus', act: 1, name: 'Pandanus Leaves', img: A.act1.leaves[0],
        realImg: 'assets/images/Spirit Archive real photos/pandanus_leaf.jpg', realCaption: 'Mengkuang leaf',
        realCredit: { text: 'Photo: Surat Layang · CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Mengkuang_leaf.jpg' },
        history: 'Pandanus and mengkuang leaves, together with nipah palm, are gathered from the forest and the coast. The leaves are softened, dried, split into strips and often dyed before weaving into mats, baskets and ceremonial headgear.',
        myth: 'Because plants are believed to have souls, gatherers take only what they need from the forest. It is a quiet agreement between people and nature.'
      },
      {
        id: 'nyireh', act: 1, name: 'Nyireh Batu Wood', img: A.act1.wood[0],
        realImg: 'assets/images/Spirit Archive real photos/nyireh_real.jpg', realCaption: 'Nyireh batu tree',
        realCredit: { text: 'Photo: Steve Fitzgerald · CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Xylocarpus-moluccensis-SF23250-05.jpg' },
        history: 'Nyireh Batu is a dense, reddish hardwood from the mangrove forests. Its strength and fine grain make it the traditional timber for Mah Meri masks and statues.',
        myth: 'Carvers say the spirit already lives inside the wood. Choosing the right piece of Nyireh Batu is the first step in meeting that spirit.'
      },
      // Restored at Batin's Jetty (Escape from Johor). Source: Mah Meri Cultural Village museum boards.
      {
        id: 'journey', site: 'johor', name: 'The Journey from Johor', img: S.johor.routeMap,
        realImg: 'assets/images/Spirit Archive real photos/johor_boat_model.jpg', realCaption: 'Boat model, Mah Meri Cultural Village museum',
        history: 'Researchers believe the Mah Meri were not the first people of this land. They belong to the Senoi group of the Orang Asli; their speech is of the Mon-Khmer family, while their culture and social structure are close to those of the Proto-Malay. There is still no firm historical evidence of where they lived before reaching the coast of Selangor.',
        myth: 'Elders tell that the Mah Meri once lived at Johor Lama, also called Kota Linggi. When the late Sultan Mahmud died, his people scattered to escape robbers and pirates. Some went overland; others followed the Straits of Malacca, resting on the beaches of Batu Pahat, Muar, Melaka, Kuala Linggi, Kuala Sungai Lukut, Sungai Sepang and Sungai Rawang. A small group went on by way of Ulu Chuchuh and Bukit Bangkong to Tanjung Sepat, Pulau Carey and Port Klang.'
      },
      {
        id: 'batin', site: 'johor', name: 'Batin & Halak', img: 'assets/images/Spirit Archive real photos/batin_halak_panel.jpg',
        history: 'The Tok Batin (village headman) and the Halak are the most influential and respected people in a Mah Meri community. The Batin is consulted on every matter and answers for the safety and welfare of the village, keeping out outside influences that could harm its way of life. The Halak protects the health and wellbeing of the whole village. Under the Orang Asli Act (Act 134, section 16(1)), the hereditary head of an Orang Asli community leads it; both figures are usually chosen from men over thirty who have families of their own and can carry responsibility.',
        myth: 'The Mah Meri believe unseen beings shape and judge their lives. Besides the Batin and his helpers, the jenang, jukerah, penggawa and laksamana, the Poyang (shaman) is one of the most important people in the village, because he is a link to the unseen world. The Halak, too, is chosen for special qualities that let him guard the village from danger, calamity and illness.'
      },
      {
        id: 'orangasli', site: 'johor', name: 'The Orang Asli', img: 'assets/images/Spirit Archive real photos/orang_asli_map.jpg',
        history: 'Orang Asli are the first peoples of Peninsular Malaysia. They form three main groups, the Negrito, the Senoi and the Proto-Malay, divided into 18 tribes. The 2007 count found 141,230 Orang Asli, about 0.6% of Malaysia\'s population. The Mah Meri are one of the six Senoi tribes: 3,675 people, of whom 3,647 lived in Selangor.',
        myth: 'The Orang Asli are famous for their handicrafts, above all the figure and mask carvings of the Jah Hut and the Mah Meri. These crafts are handed down from one generation to the next. They are useful objects, but they also express how closely each community lives with the forest, the sea and the spirits around it.'
      },
      {
        id: 'tempok', act: 2, name: 'Tempok & Kelarai Weave', img: A.act2.tempok,
        realImg: 'assets/images/Spirit Archive real photos/tempok_real.jpg', realCaption: 'Mah Meri tempok',
        realCredit: { text: 'Photo: Ahmad Ali Karim · CC0', url: 'https://commons.wikimedia.org/wiki/File:Tempok_Daun_Nipah_Mah_Meri.jpg' },
        history: 'The tempok is a traditional, origami-like woven headgear worn during rituals. Its folded pandanus strips form kelarai: geometric motifs made by interlacing natural and dyed strips.',
        myth: 'Kelarai patterns carry meaning: some welcome guests and ancestral spirits, others protect the harvest. Wearing the tempok guards the dancer\'s spirit during ceremonies.'
      },
      {
        id: 'sungu', act: 2, name: 'Sungu Basket', img: A.act2.sungu,
        realImg: 'assets/images/Spirit Archive real photos/sungu_real.jpg', realCaption: 'Mah Meri woven basket',
        history: 'The sungu is a Mah Meri basket woven from the same dyed pandanus strips as the tempok, with thorn-like points folded all over it. The museum at the Mah Meri Cultural Village shows this thorny basket as the Bujam Berduri.',
        myth: 'Its thorns are believed to stop evil spirits from coming to spoil what is kept inside, such as the offerings for the ancestors.'
      },
      {
        id: 'harimau', act: 3, name: 'Moyang Harimau Berantai', img: A.act3.carving,
        realImg: 'assets/images/Spirit Archive real photos/harimau_real.jpg', realCaption: 'Harimau Berantai statue',
        history: 'Mah Meri woodcarving is internationally renowned and recognised by UNESCO. Master carvers shape hardwoods and softwoods into expressive masks and statues of deities, flora, fauna and spirits, which are used in prayer rituals and storytelling.',
        myth: "Carved to honor a tiger left to die in a wild boar trap, this spirit sculpture reflects the Mah Meri belief that any life taken must be replaced to keep balance with nature. Inspired by a dream and placed where the tiger fell, it turns a tragic fate into a symbol of rebirth and stewardship. The ball in its mouth represents the earth, while the carved rings evoke the continuity of life and hidden secrets within the wood itself."
      },
      {
        id: 'carvings', act: 3, name: 'Carving Motifs', img: A.act3.cards.mask, gallery: true,
        history: 'Mah Meri carvings show the living world of Pulau Carey: fish and shells from the sea; frogs, snakes and leeches from the swamp; and human and ancestral figures.',
        myth: 'Every figure is linked to a spirit. Carvings are not only art: they are used in rituals and told as stories so the spirits are remembered.'
      },
      {
        id: 'jooh', act: 4, name: 'Tarian Jo\'oh', img: A.act4.bg,
        realImg: 'assets/images/Spirit Archive real photos/jooh_dancers.jpg', realCaption: "Jo'oh dancers", stackImgs: true,
        video: A.act4.danceVideo,
        history: 'The Tarian Jo\'oh (Jungle Dance) and the Tarian Topeng (Mask Dance) bring the masks and woven headgear to life. In the Jo\'oh, young women circle a resam (fern) tree or an anthill, going round as many as nine times, while bamboo stampers (tuntung), drums and gongs keep a rhythm called "cekak musang". It is danced at celebrations such as Hari Moyang.',
        myth: 'The shaman dances wearing the mask of Moyang Bojos. The masks stand for three kinds of spirits: good, bad and joker spirits, and the masked dancers playfully tease the crowd to invite the ancestors to join the celebration.'
      },
      // ---- Restored at the discovery sites (Mah Meri Cultural Village museum boards and labels) ----
      {
        id: 'origamiRecord', site: 'origami', name: 'Palm-leaf Origami', img: S.origami.pieces[0],
        realImg: R + 'origami_cone.jpg', realCaption: 'Woven cone, Mah Meri Cultural Village museum',
        history: 'Visitors to the Mah Meri Cultural Village can try nipah leaf origami weaving: fresh palm leaves folded and woven into birds, stars and flowers. On 12 November 2017 the village displayed 8,888 palm-leaf origami pieces on a single Mah Meri cone at The Curve, Petaling Jaya, and was listed in the Malaysia Book of Records for the most palm-leaf origami displays on a Mah Meri cone.',
        myth: 'Many Mah Meri crafts carry meaning beyond decoration: a woven headdress is a welcome for a guest, and the folded thorns of the Bujam Berduri are believed to guard against spirits.'
      },
      {
        id: 'headdress', site: 'origami', name: 'Nipah Headdress & Tempok', img: A.act2.tempok,
        realImg: R + 'headdress_real.jpg', realCaption: 'Traditional headdresses, museum display',
        history: 'Headdresses woven from nipah palm are worn at special ceremonies. The tempok, a woven head gear, is worn during sewang performances and community gatherings.',
        myth: 'A nipah headdress is also given as a gesture of welcome to a visitor: a woven greeting from the village.'
      },
      {
        id: 'bujam', site: 'origami', name: 'Bujam Berduri', img: S.origami.basket,
        realImg: R + 'bujam_real.jpg', realCaption: 'Bujam Berduri, museum display',
        history: 'Bujam Berduri is a basket woven from mengkuang (pandanus) leaves, with thorn-like points folded all over its surface.',
        myth: 'The thorns on the basket are believed to stop evil spirits from coming to spoil what is kept inside.'
      },
      {
        id: 'spiritCarvings', site: 'gallery', name: 'Spirits of the Gallery', img: S.gallery.carvings.kuhau,
        // pages of an open book, like Carving Motifs
        book: [
          { key: 'kuhau', name: 'Moyang Kuhau', img: S.gallery.carvings.kuhau, realImg: R + 'panel_kuhau_gajah_gayak.jpg',
            story: 'Moyang Kuhau is a creature from the sky who warns people of danger that is coming. Its museum panel shows it among the Mah Meri spirit sculptures honoured with the Seal of Excellence for Handicrafts.' },
          { key: 'gajah', name: 'Moyang Badi Gajah', img: S.gallery.carvings.gajah, realImg: R + 'panel_kuhau_gajah_gayak.jpg',
            story: 'Elephants are respected among the Mah Meri. The spirit of the elephant was carved to remind people never to kill one: whoever does will die from a curse that starts with an excruciating pain in the ears.' },
          { key: 'gayak', name: 'Moyang Gayak', img: S.gallery.carvings.gayak, realImg: R + 'panel_kuhau_gajah_gayak.jpg',
            story: 'Moyang Gayak is said to love kidnapping children or making them cry without end, and it lives in the trees.' },
          { key: 'tenung', name: 'Moyang Tenung Jerat Harimau', img: S.gallery.carvings.tenung, realImg: R + 'tenung_panel.jpg',
            story: 'Tigers are feared by the Mah Meri. This spirit is carved to show the power of the tiger over animals and people. As the Spirit of the Tiger\'s Trap, it received the UNESCO-AHPADA Seal of Excellence for Handicraft Products in Southeast Asia in 2005.' }
        ]
      },
      {
        id: 'seal', site: 'gallery', name: 'Seal of Excellence', img: S.gallery.seal,
        realImg: R + 'seal_board.jpg', realCaption: 'Seal of Excellence panel, museum',
        history: 'The Seal of Excellence for Handicrafts aims to give craft makers market opportunities, set rigorous standards, encourage innovation and offer training. An international panel nominated by UNESCO judges entries each year on six criteria (excellence, authenticity, innovation, eco-friendliness, marketability and fairness), and a product must meet all six. Mah Meri carvings won it as Moyang Harimau Berantai (2004), Moyang Tenung Jerat Harimau and Moyang Puting Beliong (2005).',
        myth: 'To the Mah Meri, each of these figures is more than a craft product: it is a Moyang, an ancestor spirit given form, often in the shape it took in the carver\'s dreams.'
      },
      {
        id: 'woods', site: 'gallery', name: 'Carving Woods & Tools', img: A.act1.wood[1],
        realImg: R + 'carving_woods.jpg', realCaption: 'Wood samples, museum display',
        history: 'Besides hard Nyireh Batu, carvers use soft local woods suited to figure carving: kayu paya, merbau, mempetir, meranti, rengas, cengal, sena and kemuning. A sculpture usually takes about a month, made with traditional tools: chisels of many kinds, a wooden hammer, a carving knife and an axe. Their perfect geometric lines are carved without any mechanical help.',
        myth: 'The Jah Hut and Mah Meri, both of the Senoi group, are famous for figure carving. Their carvings are tied to the elements of nature: soil, earth, sea, rainbow, wood and thunder. Events in the spirit world are believed to touch the physical world, and the other way round. The Jah Hut call such figures Bes; the Mah Meri call them Moyang.'
      },
      {
        id: 'hariMoyang', site: 'puja', name: 'Hari Moyang: Three Houses', img: S.puja.palace,
        realImg: R + 'hari_moyang_board.jpg', realCaption: 'Hari Moyang panel, museum',
        history: 'Hari Moyang, the Ancestors\' Day, is one of the biggest festivals of the Mah Meri of Pulau Carey. It is held in three places: the house of Moyang Gadeng, who looks after the centre of the village; Moyang Amai, who looks after its fringes; and Moyang Keteng, who guards its northern edge. For villages by the coast it is held on the beach as Puja Pantai. Ancestors present include Moyang Getah, Moyang Melur, Moyang Tok Naning, Moyang Bojos and Moyang Tok Pekong Cina.',
        myth: 'Moyang can be good or bad, and are often linked to lightning, rain, thunder and unusual events. Their figures and masks are carved from dreams sent by the ancestors themselves. A carved mask must be kept well and never given away, because it protects its owner and family; the headman hangs it on the wall of the main room, facing the front door, decorated with yellow cloth.'
      },
      {
        id: 'pujaPantai', site: 'puja', name: 'Puja Pantai', img: S.puja.offering,
        realImg: R + 'puja_pantai_board.jpg', realCaption: 'Puja Pantai panel, museum',
        history: 'Mah Meri villages by the sea keep one special day of worship a year, Puja Pantai, for Moyang Laut, the sea ancestor. Headed by the Poyang (Tok Pawang), the villagers walk in procession to the beach with traditional music and offer food for a bountiful catch and protection. It begins at dusk the day before, when a decorated palace and a humble shelter are set up; at night the menurun calls the ancestors.',
        myth: 'On the day itself, Moyang Getah presents items to Moyang Laut, cast into the water from a perahu at several places until it reaches the palace. Moyang Bojos ascends the palace and dances, promising good fortune from the sea and protection for the village, then joins the young girls in the Jo\'oh dance.'
      },
      {
        id: 'wedding', site: 'wedding', name: 'A Mah Meri Wedding', img: S.wedding.couple,
        realImg: R + 'wedding_display.jpg', realCaption: 'Wedding display, museum',
        history: 'Marriage is sacred to the Mah Meri, never to be taken lightly. A couple may come from the same village or from another tribe, and polygamy is seldom practised. It begins with the merisik, getting to know the bride\'s family, then the engagement; the only requirement is the consent of the bride\'s side. The day before the wedding brings the menepung tawar, teeth sharpening, the giving up of tools to cast away bad luck, the hanging of the mosquito net and the henna ceremony. On the day, the groom is led in procession with the tambo gong, songs and pantun, and goes round the anthill near the bride\'s house seven times holding her hand. The next day the couple is bathed in air bunga gomba, and the akad nikah follows.',
        myth: 'The Jo\'oh dance is also danced at weddings and to welcome guests. Then, verses of love are sung in a spirit of festive teasing, as pantun: four-line verses whose first two lines paint a picture and last two carry the meaning, rhyming ABAB.'
      },
      {
        id: 'healing', site: 'healer', name: 'The Healing Rites', img: S.healer.objects.sembuang,
        // each page's story is filled in from CONTENT.healer.exhibits (below)
        book: [
          { key: 'sembuang', name: 'Sembuang', img: S.healer.objects.sembuang, realImg: R + 'sembuang_board.jpg' },
          { key: 'ancak', name: 'Ancak', img: S.healer.objects.ancak, realImg: R + 'ancak_board.jpg' },
          { key: 'balai', name: 'Balai (Rumah Semangat)', img: S.healer.objects.balai, realImg: R + 'balai_board.jpg' },
          { key: 'sampan', name: 'Sampan', img: S.healer.objects.sampan, realImg: R + 'sampan_board.jpg' }
        ]
      }
    ],

    /* ------------------------------ Discovery sites ------------------------------ */
    // Side games hidden in the map's mist. A site appears once `afterAct` is complete;
    // finishing its game restores the museum entries that name it in `site`.
    // pos = pin position in % of the 16:9 map.
    sites: [
      {
        id: 'johor',
        name: 'Batin\'s Jetty',
        game: 'Escape from Johor',
        afterAct: 1,
        icon: '🛶',
        pos: { left: 62.5, top: 71 },
        ambience: 'sea',
        intro: [
          m('Long before Pulau Carey, the elders say our people lived at Johor Lama. When the old Sultan died, robbers and pirates roamed, and families fled by land and by sea.', 'speak', S.johor.voice.intro1),
          m('Take the sampan and follow their sea road up the Straits of Malacca. Steer up and down, dodge the rocks and pirate boats, and gather coconuts for the long journey.', 'stand', S.johor.voice.intro2)
        ],
        // Arrival at Pulau Carey: the cutscene, then these words over its last frame, then the reward.
        cutscene: S.johor.arrivalVideo,
        cutsceneSubtitles: ['Pulau Carey at last: the end of the old sea road from Johor.'],
        cutsceneAudio: { file: S.johor.voice.cutscene, original: 7, target: 7 },
        arrival: [
          m('We have reached Pulau Carey, my child. Look, the Tok Batin is waiting at the jetty to welcome us home.', 'speak', S.johor.voice.arrival1),
          { speaker: 'Tok Batin', avatar: S.johor.batin, audio: S.johor.voice.arrival2,
            text: 'Welcome home to Pulau Carey. I am the Tok Batin, the headman of this village. I look after the safety and welfare of every family here, and I guard our ways from harmful outside influences.' },
          { speaker: 'Tok Batin', avatar: S.johor.batin, audio: S.johor.voice.arrival3,
            text: 'Beside me works the Halak, who protects the health of the whole village. Both of us are usually chosen from the men over thirty: family men who can carry responsibility.' }
        ],
        // Played on the map the first time the site is finished.
        outro: [
          m('You followed the old sea road, and three treasures have returned to the Spirit Archive: the Journey from Johor, Batin and Halak, and the Orang Asli. Open the Archive to read them.', 'speak', S.johor.voice.outro)
        ],
        reward: {
          title: 'The Old Sea Route Sailed',
          text: 'You followed the elders\' sea road from Johor Lama to Pulau Carey. The Journey from Johor, Batin & Halak and The Orang Asli now rest in the Spirit Archive.',
          statsText: (s) => s.coconuts ? 'You brought ' + s.coconuts + ' coconut bundle' + (s.coconuts === 1 ? '' : 's') + ' to the village.' : '',
          images: [S.johor.sampan, S.johor.routeMap]
        }
      },
      {
        id: 'origami',
        name: 'Origami Pavilion',
        game: '8,888 Folds',
        afterAct: 2,
        icon: '🦢',
        pos: { left: 78, top: 30 },
        ambience: 'hut',
        intro: [
          m('The mist has lifted from the Origami Pavilion. Here our weavers fold fresh nipah palm leaves into birds, stars and flowers.', 'speak', S.origami.voice.intro1),
          m('Once, our village covered a single cone with 8,888 of them. Let us fill a cone together, my child.', 'stand', S.origami.voice.intro2)
        ],
        // Played when the game is finished, before the reward.
        cutscene: S.origami.finale,
        cutsceneSubtitles: ['The cone stands full: 8,888 folds of nipah palm.'],
        // Recording is 8.12 s over an 8.00 s clip; slight speed-up keeps the last word from clipping.
        cutsceneAudio: { file: S.origami.voice.cutscene, original: 8.2, target: 7.7 },
        outro: [
          m('Three more treasures rest in the Spirit Archive: Palm-leaf Origami, the Nipah Headdress and Tempok, and the Bujam Berduri.', 'speak', S.origami.voice.outro)
        ],
        reward: {
          title: 'The Cone Is Full',
          text: 'You folded your way to 8,888 and kept the Bujam Berduri safe. Palm-leaf Origami, Nipah Headdress & Tempok and Bujam Berduri now rest in the Spirit Archive.',
          images: [S.origami.pieces[0], S.origami.cone, S.origami.basket]
        }
      },
      {
        id: 'gallery',
        name: 'Spirit Gallery',
        game: 'Spirit Curator',
        afterAct: 3,
        icon: '🏛️',
        pos: { left: 83, top: 70 },
        ambience: 'bench',
        intro: [
          m('Across the water stands the Spirit Gallery, home of carvings honoured far beyond our island.', 'speak', S.gallery.voice.intro1),
          m('But a wind has blown through and scattered every name. Help me give each spirit its name again.', 'stand', S.gallery.voice.intro2)
        ],
        // Played when the game is finished, before the reward.
        cutscene: S.gallery.finale,
        cutsceneSubtitles: ['Every spirit has its name again, and the gallery keeps watch.'],
        cutsceneAudio: { file: S.gallery.voice.cutscene, original: 6, target: 6 },
        outro: [
          m('The gallery is in order. Spirits of the Gallery, the Seal of Excellence, and Carving Woods and Tools now rest in the Spirit Archive.', 'speak', S.gallery.voice.outro)
        ],
        reward: {
          title: 'The Gallery Restored',
          text: 'Every carving has its name back, and you learned how the Seal of Excellence is earned. Spirits of the Gallery, Seal of Excellence and Carving Woods & Tools now rest in the Spirit Archive.',
          images: [S.gallery.carvings.harimau, S.gallery.seal, S.gallery.carvings.beliong]
        }
      },
      {
        id: 'puja',
        name: 'Beach Altar',
        game: 'Puja Pantai',
        afterAct: 4,
        icon: '🌅',
        pos: { left: 21, top: 60 },
        ambience: 'sea',
        intro: [
          m('On the beach, our people keep a day for Moyang Laut, the ancestor of the sea. We call it Puja Pantai.', 'speak', S.puja.voice.intro1),
          m('Help the village prepare, from dusk until the next morning.', 'stand', S.puja.voice.intro2)
        ],
        // Played when the game is finished, before the reward.
        cutscene: S.puja.finale,
        cutsceneSubtitles: ['The palace stands ready for Moyang Laut, the ancestor of the sea.'],
        // Narration over the cutscene; original/target seconds set the playback speed (1:1 here).
        cutsceneAudio: { file: S.puja.voice.cutscene, original: 6, target: 6 },
        outro: [
          m('Hari Moyang: the Three Houses, and Puja Pantai now rest in the Spirit Archive.', 'speak', S.puja.voice.outro)
        ],
        reward: {
          title: 'Moyang Laut Is Honoured',
          text: 'The palace stood on the beach, the lamps burned through the night and the offerings reached the sea. Hari Moyang: Three Houses and Puja Pantai now rest in the Spirit Archive.',
          images: [S.puja.palace, S.puja.offering, S.puja.shelter]
        }
      },
      {
        id: 'wedding',
        name: 'Wedding House',
        game: 'The Procession',
        afterAct: 4,
        icon: '💐',
        pos: { left: 40, top: 20 },
        ambience: 'hut',
        intro: [
          m('Do you hear the tambo gong? A wedding is being prepared in the village to the north.', 'speak', S.wedding.voice.intro1),
          m('Help the families keep each custom in its right time, my child.', 'stand', S.wedding.voice.intro2)
        ],
        // Played when the game is finished, before the reward.
        cutscene: S.wedding.finale,
        cutsceneSubtitles: ['Seven times round the anthill: two families become one.'],
        cutsceneAudio: { file: S.wedding.voice.cutscene, original: 6, target: 6 },
        outro: [
          m('A Mah Meri Wedding now rests in the Spirit Archive.', 'speak', S.wedding.voice.outro)
        ],
        reward: {
          title: 'A Wedding Well Kept',
          text: 'You kept every custom in its right day, walked the couple seven times round the anthill and answered in pantun. A Mah Meri Wedding now rests in the Spirit Archive.',
          images: [S.wedding.couple]
        }
      },
      {
        id: 'healer',
        name: 'Healer\'s Hall',
        game: 'A Quiet Exhibit',
        afterAct: 4,
        icon: '🕯️',
        pos: { left: 70, top: 22 },
        ambience: 'bench',
        intro: [
          m('This hall keeps the ways our healers treated the sick. These are real rites, my child, so here we only look and listen.', 'speak', S.healer.voice.intro)
        ],
        // Played when the game is finished, before the reward.
        cutscene: S.healer.finale,
        cutsceneSubtitles: ['The healer\'s tools rest quietly. These rites are still kept today.'],
        cutsceneAudio: { file: S.healer.voice.cutscene, original: 6, target: 6 },
        outro: [
          m('The Healing Rites now rest in the Spirit Archive.', 'speak', S.healer.voice.outro)
        ],
        reward: {
          title: 'The Healing Rites',
          text: 'You read about the Sembuang, the Ancak, the Balai and the Sampan. The Healing Rites now rest in the Spirit Archive.',
          images: [S.healer.objects.sembuang, S.healer.objects.balai, S.healer.objects.sampan]
        }
      }
    ],

    /* ---------- Origami Pavilion: 8,888 Folds ---------- */
    origami: {
      intro: 'Weavers here fold nipah palm leaves into birds, stars and flowers. Help them cover a cone, as the village did for its 8,888-piece record.',
      // shown after that many pieces are folded
      facts: {
        1: { kicker: 'Palm-leaf origami', title: 'Nipah leaf weaving', text: 'At the Mah Meri Cultural Village, visitors can try nipah leaf origami weaving: fresh palm leaves folded and woven into birds, stars and flowers.' },
        3: { kicker: 'A national record', title: 'The Malaysia Book of Records', text: 'On 12 November 2017 the Mah Meri Cultural Village displayed 8,888 palm-leaf origami pieces on one Mah Meri cone at The Curve, Petaling Jaya: the most ever, said the Malaysia Book of Records.' },
        6: { kicker: 'A woven welcome', title: 'Nipah headdresses', text: 'Headdresses woven from nipah palm are worn at special ceremonies, and are also given as a gesture of welcome to visitors.' },
        9: { kicker: 'Head gear', title: 'The tempok', text: 'The tempok, a woven head gear, is worn during sewang performances and when the community gathers.' }
      },
      guardIntro: 'The thorns on this Bujam Berduri basket are believed to keep evil spirits from spoiling what is inside.',
      guardWin: 'The thorny weave kept the spirits away, and the rice inside is safe.'
    },

    /* ---------- Spirit Gallery: Spirit Curator (clues from the museum's carving panels) ---------- */
    gallery: {
      intro: 'A wind has scattered the name labels of six famous carvings. Read each clue and give every spirit its name back.',
      carvings: [
        { key: 'kuhau', name: 'Moyang Kuhau', clue: 'A creature from the sky who warns people of danger to come.', fact: 'Moyang Kuhau, a creature from the sky, is said to warn people of danger that is on its way.' },
        { key: 'gajah', name: 'Moyang Badi Gajah', clue: 'Carved to remind people never to kill this respected animal. Whoever does is cursed, starting with a sharp pain in the ears.', fact: 'Elephants are respected among the Mah Meri. The spirit of the elephant warns that whoever kills one will suffer a curse that begins with pain in the ears.' },
        { key: 'gayak', name: 'Moyang Gayak', clue: 'Said to snatch children or make them cry without end. It lives in the trees.', fact: 'Moyang Gayak is said to kidnap children or make them cry on and on, and it lives in the trees.' },
        { key: 'tenung', name: 'Moyang Tenung Jerat Harimau', clue: 'Tigers are feared. This spirit shows the power of the tiger over animals and people.', fact: 'Moyang Tenung Jerat Harimau, the Spirit of the Tiger\'s Trap, received the UNESCO-AHPADA Seal of Excellence for Handicraft Products in Southeast Asia in 2005.' },
        { key: 'harimau', name: 'Moyang Harimau Berantai', clue: 'Carved to take the place of a tiger that had to be killed after it was caught in a wild boar\'s trap.', fact: 'Moyang Harimau Berantai, the Spirit of the Tiger in Chain, received the Seal of Excellence in 2004.' },
        { key: 'beliong', name: 'Moyang Puting Beliong', clue: 'Carved to warn people of the power of the spirit of the tornado.', fact: 'Moyang Puting Beliong, the Spirit of the Tornado, received the Seal of Excellence in 2005.' }
      ],
      sealIntro: 'The Seal of Excellence for Handicrafts is judged by a panel nominated by UNESCO. A craft must meet all six of its criteria.',
      // options[0] is the right answer; the game shuffles them
      quiz: [
        { q: 'A Seal of Excellence carving must show authenticity. What does that mean?',
          options: ['It expresses cultural identity and traditional values', 'It is the cheapest carving on sale', 'It was made quickly by machine'],
          title: 'Authenticity', explain: 'Authenticity means the craft expresses cultural identity and traditional aesthetic values, through traditional skills and techniques.' },
        { q: 'Which criterion asks makers to respect the environment, with natural dyes, natural fibres or recycled materials?',
          options: ['Eco-friendly', 'Innovation', 'Marketability'],
          title: 'Eco-friendly', explain: 'An eco-friendly product respects the environment in its materials and in how it is made, for example with natural dyes, natural fibres and recycled materials.' },
        { q: 'What does the "Fair" criterion ask of a producer?',
          options: ['That no labour law or copyright is broken and no one is exploited', 'That the carving is sold at a fair', 'That every carving is the same size'],
          title: 'Fair', explain: 'The producer must confirm that no labour law or copyright was broken, and that no person or group was treated unfairly at any stage of making it.' },
        { q: 'Which Mah Meri carving received the Seal of Excellence in 2004?',
          options: ['Moyang Harimau Berantai', 'Moyang Gayak', 'Moyang Kuhau'],
          title: 'Moyang Harimau Berantai', explain: 'The Spirit of the Tiger in Chain was awarded in 2004; Moyang Tenung Jerat Harimau and Moyang Puting Beliong followed in 2005.' }
      ]
    },

    /* ---------- Beach Altar: Puja Pantai (from the museum's Puja Pantai and Hari Moyang boards) ---------- */
    pujaPantai: {
      intro: 'Once a year, the Mah Meri by the sea honour Moyang Laut, the sea ancestor. At dusk, a decorated "palace" and a humble "shelter" go up on the beach.',
      // shown after that many palace pieces are placed
      buildFacts: {
        1: { kicker: 'Puja Pantai', title: 'Led by the Tok Pawang', text: 'The ceremony is headed by the Poyang, also called the Tok Pawang, and carried out on a large scale by the villagers.' },
        2: { kicker: 'Puja Pantai', title: 'A procession to the beach', text: 'The villagers walk in procession from the village to the beach, to the pounding of traditional music.' },
        3: { kicker: 'Puja Pantai', title: 'For a good catch', text: 'Food is offered to the ancestor to ask for a bountiful catch and for protection.' },
        4: { kicker: 'Puja Pantai', title: 'Moyang Getah', text: 'The day also honours Moyang Metah, or Getah, believed to hold the spirit of the sea, who can protect and provide for the community.' }
      },
      shelterFact: 'Beside the decorated palace stands a humble shelter. Once both are in place, the ancestors are called.',
      nightFact: 'At night the ceremony continues with the menurun. The Tok Pawang acts as go-between for the ancestors who have been called, or lets them speak through him, to the sound of traditional music.',
      offeringFact: 'Food is offered as the ancestors are called, asking for a bountiful catch and protection.',
      morningIntro: 'Next morning, offerings for Moyang Laut are cast into the water from a perahu, all the way to the palace.',
      riverFacts: [
        { title: 'Gifts for the sea', text: 'The items are presented by Moyang Getah to Moyang Laut, the ancestor of the sea.' },
        { title: 'Along the shore', text: 'They are cast in several places as the perahu travels, until it reaches the palace on the beach.' },
        { title: 'Hari Moyang by the sea', text: 'For villages by the coast, Hari Moyang, the Ancestors\' Day, is carried out on the beach as Puja Pantai.' },
        { title: 'The last offering', text: 'The perahu turns for the beach, where the palace is waiting.' }
      ],
      ending: 'Moyang Bojos ascends the palace and dances, calling on the other ancestors and promising good fortune from the sea and protection for the village. Then Moyang Bojos joins the young Mah Meri girls in the Jo\'oh dance, and the villagers celebrate at home.'
    },

    /* ---------- Wedding House: The Procession (from the museum's Perkahwinan / Marriage board) ---------- */
    wedding: {
      intro: 'For the Mah Meri, marriage is sacred. Like a Malay wedding, it unfolds in stages.',
      days: ['Before the wedding', 'The day before', 'The wedding day', 'The next day'],
      // panel = which of the eight custom pictures; order = position within its day, when it matters
      customs: [
        { key: 'merisik', panel: 0, day: 0, order: 0, name: 'Merisik',
          text: 'The groom\'s family gets to know the bride\'s family and learns about her background. A guardian, often the brother of the groom\'s father, handles the merisik and fixes the dates.' },
        { key: 'engagement', panel: 1, day: 0, order: 1, name: 'The engagement',
          text: 'Then comes the engagement. A match has no fixed requirements; the one thing needed is the consent of the bride\'s side.',
          tooSoon: 'First comes the merisik, getting to know the bride\'s family; the engagement follows.' },
        { key: 'tawar', panel: 2, day: 1, name: 'Menepung tawar',
          text: 'Rose water is sprinkled on the couple\'s palms to ward off evil spirits.' },
        { key: 'net', panel: 3, day: 1, name: 'Hanging the mosquito net',
          text: 'The mosquito net is hung. The same day brings teeth sharpening and the giving up of tools to cast away bad luck.' },
        { key: 'henna', panel: 4, day: 1, name: 'Berinai (henna)',
          text: 'The henna ceremony is one of the customs of the day before the wedding.' },
        { key: 'procession', panel: 5, day: 2, name: 'The procession',
          text: 'The groom is carried in procession to the bride\'s house to the beating of the tambo gong, with singing and pantun.' },
        { key: 'bath', panel: 6, day: 3, order: 0, name: 'Air bunga gomba',
          text: 'The next day the couple is bathed in rose water, air bunga gomba, from three or seven large earthenware jars to cast off bad luck.' },
        { key: 'akad', panel: 7, day: 3, order: 1, name: 'Akad nikah',
          text: 'Only after the bath does the solemnisation, the akad nikah, begin. The couple is advised on their duties for a happy and harmonious home.',
          tooSoon: 'The akad nikah can only begin after the bathing ritual.' }
      ],
      anthillIntro: 'On the wedding day, the groom leads the bride seven times round the anthill near her house, to the beat of the tambo gong.',
      lapFacts: {
        1: { title: 'The tambo gong', text: 'The tambo gong is beaten as the groom is led to the bride\'s house.' },
        7: { title: 'To the bridal dais', text: 'After the seventh round the groom leads the bride, hand in hand, to the bridal dais.' }
      },
      pantunIntro: 'Pantun are four-line rhyming verses, sung at weddings in playful teasing. These verses were written for this game.',
      // options[0] is the right closing line; the game shuffles them
      pantun: [
        { lines: ['The tide comes in on Carey\'s shore,', 'The heron waits by mangrove root;', 'I\'ll love you now and evermore,'],
          options: ['As every tree will bear its fruit.', 'The rain is falling on the road.', 'We lost our way and wandered home.'] },
        { lines: ['The nipah leaf is folded fine,', 'The weaver sings beneath the eaves;', 'Your hand is warm inside of mine,'],
          options: ['As sunlight warms the forest leaves.', 'The fishing boats go out at noon.', 'I cannot find my woven hat.'] },
        { lines: ['The gong is beaten loud and clear,', 'The drums reply across the sand;', 'Our families have gathered here,'],
          options: ['To see us walking hand in hand.', 'The tide will turn before the night.', 'The tiger sleeps beneath the tree.'] }
      ],
      ending: 'The next day the couple is bathed in air bunga gomba to cast off bad luck, and then the akad nikah begins, with advice on their duties to each other.'
    },

    /* ---------- Healer's Hall (from the museum's Sembuang, Ancak, Balai and Sampan boards) ---------- */
    healer: {
      intro: 'These healing rites are real practices, led by the shaman (bomoh). Walk quietly, look and read.',
      exhibits: [
        { key: 'sembuang', kicker: 'Stage 1 of healing', name: 'Sembuang',
          text: 'The shaman prepares a bamboo tray and places it near the feet of the patient, who lies down or sits. It holds daily provisions: a candle, rice, turmeric, charcoal, an egg, betel leaf, areca nut, sugar and salt. Burning incense and chanting, the shaman sweeps a pengebas over the patient\'s whole body again and again to draw the illness into the sembuang, which is then placed where the patient is believed to have caught the illness.' },
        { key: 'ancak', kicker: 'Stage 2 of healing', name: 'Ancak',
          text: 'If the sembuang does not cure the patient, the shaman\'s assistant builds an ancak of bamboo about 15 cm across, filled with daily necessities like those in the sembuang. Three figures of pulai wood are added: Moyang Subay, Moyang Jegus and Moyang Langkay, the Guardians of Illness, who strengthen its power. The illness is passed into the ancak, which is hung on the tree where the patient is believed to have caught it.' },
        { key: 'balai', kicker: 'Stage 3 of healing', name: 'Balai (Rumah Semangat)',
          text: 'If the first two stages fail, the shaman takes over with the balai, or rumah semangat, the house of the spirit. Through a dream he asks the spirit of the illness for the cure, then guides the villagers to build a miniature hall like a small house, with tiny daily provisions inside, seven carved Moyang figures within and four outside. Preparing it takes the whole village a whole day. Local food is placed in the balai as an offering to the Moyang, in gratitude for blessings and for protection from disaster.' },
        { key: 'sampan', kicker: 'When many fall ill', name: 'Sampan',
          text: 'When an illness touches the whole community or many people, a sampan is used. As in the three stages, miniature carved Moyang figures and daily necessities are offered to the spirits responsible for the illness. Everything is placed in a sampan and set adrift to the sea; Moyang Panglima Hitam, protector of people, is believed to steer it so the illness does not return. Each patient is still treated one by one.' }
      ],
      outro: 'Healers also use old coins, nails, resin, coconut oil and fish hooks, always with woven palm fronds. Thank you for walking quietly.'
    },

    // Escape from Johor: the stop cards between each stretch of sea (museum board text).
    johorJourney: {
      start: {
        name: 'Johor Lama',
        text: 'Elders say the Mah Meri once lived at Johor Lama (Kota Linggi). When Sultan Mahmud died, they fled from robbers and pirates.'
      },
      stops: [
        { name: 'Batu Pahat', audio: S.johor.voice.batupahat, text: 'Some fled overland, others by sea. The beaches of Batu Pahat were one of their first resting places.' },
        { name: 'Muar', audio: S.johor.voice.muar, text: '"Mah Meri" means forest people. As fishermen by the sea, they also became known as the sea people.' },
        { name: 'Melaka', audio: S.johor.voice.melaka, text: 'The Mah Meri belong to the Senoi group of the Orang Asli. Their language is part of the Mon-Khmer family.' },
        { name: 'Kuala Linggi', audio: S.johor.voice.kualalinggi, text: 'Wherever they rested, they kept their belief: forest and sea have souls, and the Moyang (ancestor spirits) can bring good or harm.' },
        { name: 'Sungai Sepang', audio: S.johor.voice.sungaisepang, text: 'On past Sungai Lukut, Sungai Sepang and Sungai Rawang, one group headed inland towards Tanjung Sepat.' },
        { name: 'Pulau Carey', audio: S.johor.voice.pulaucarey, text: 'Journey\'s end. Today most Mah Meri live on Pulau Carey, between the mangroves and the sea.' }
      ]
    },

    /* ------------------------------ Support portal ------------------------------ */
    // TODO Member 3: replace these search links with verified official links
    // (artisan shop, cultural village booking contact, preservation NGO).
    portal: [
      {
        icon: '🧺', title: 'Purchase Authentic Crafts',
        text: 'Buy woven baskets, tempok and wood carvings made by Mah Meri artisans, so the income goes to the makers.',
        cta: 'Find artisan crafts',
        url: 'https://www.mmcv.org.my/souvenir-shop/'
      },
      {
        icon: '🛶', title: 'Book a Pulau Carey Tour',
        text: 'Visit the Mah Meri Cultural Village on Pulau Carey, Selangor, to watch carvers and weavers at work and see the dances live.',
        cta: 'View tour packages',
        url: 'https://www.mmcv.org.my/tour-packages/'
      },
      {
        icon: '📖', title: 'Learn more about Mah Meri Culture',
        text: 'Read the story of the Mah Meri people, their beliefs, carvings, weaving and dances, from the Mah Meri Cultural Village on Pulau Carey.',
        cta: 'Visit MMCV About Us',
        url: 'https://www.mmcv.org.my/about-us/'
      }
    ]
  };

  // The Healing Rites pages in the Archive tell the same story as the Healer's Hall.
  const C = window.CONTENT;
  C.museum.find((m) => m.id === 'healing').book.forEach((page) => {
    const ex = C.healer.exhibits.find((e) => e.key === page.key);
    page.story = ex.kicker + '. ' + ex.text;
    // Kept from the hall's closing words, which are now shorter.
    if (page.key === 'sampan') page.story += ' When the whole community is threatened, a communal healing ceremony is held.';
  });
})();
