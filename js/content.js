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
        m('The Tempok is finished! Now the Sungu basket. Its thorny points protect the rice seeds. This pattern also uses a dark-dyed strip.', 
          'stand', 'assets/audio/act2/act2_switch.mp3')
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
      man:      { name: 'Moyang Puting Beliung',        
                  story: "Carved by the Mah Meri of Carey Island, Moyang Puting Beliung embodies the raw, sweeping force of whirlwinds, sudden gusts, and coastal waterspouts experienced along the sea and mangroves. In Mah Meri tradition, sculptures like this act as respectful vessels to appease powerful nature spirits rather than idols of worship, helping keep the settlement and seafarers safe from severe weather. Carvers often shape the spirit's form and expression from visions and dreams shared by elders and pawang. Through its dynamic presence, the carving captures the respect and caution required when living alongside nature's untamed forces.",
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
      {text:'This is Moyang Harimau Berantai, the Chained Tiger. Elders tell that its chain binds the tiger\'s fierce power, so its strength guards the village instead of harming it.',
        audio:'assets/audio/act3/act3_folklore3.mp3'},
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
        history: 'The sungu is a distinctive Mah Meri basket woven with thorn-like points. Traditionally it held and protected rice seeds.',
        myth: 'Its thorns are said to guard the seeds, and the offerings placed inside, from harm until the next harvest.'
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
        history: 'The Tarian Jo\'oh (Jungle Dance) and the Tarian Topeng (Mask Dance) bring the masks and woven headgear to life. Dancers move to the beat of bamboo stampers (tuntung), drums and gongs during celebrations such as Hari Moyang.',
        myth: 'During the dances, masked performers playfully interact with the community to invite the ancestral spirits to join the celebration.'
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
          m('Long before Pulau Carey, the elders say our people lived at Johor Lama. When the old Sultan died, robbers and pirates roamed, and families fled by land and by sea.', 'speak'),
          m('Take the sampan and follow their sea road up the Straits of Malacca. Steer up and down, dodge the rocks and pirate boats, and gather coconuts for the long journey.', 'stand')
        ],
        // Arrival at Pulau Carey: the cutscene, then these words over its last frame, then the reward.
        cutscene: S.johor.arrivalVideo,
        cutsceneSubtitles: ['Pulau Carey at last: the end of the old sea road from Johor.'],
        arrival: [
          m('We have reached Pulau Carey, my child. Look, the Tok Batin is waiting at the jetty to welcome us home.', 'speak'),
          { speaker: 'Tok Batin', avatar: S.johor.batin,
            text: 'Welcome home to Pulau Carey. I am the Tok Batin, the headman of this village. I look after the safety and welfare of every family here, and I guard our ways from harmful outside influences.' },
          { speaker: 'Tok Batin', avatar: S.johor.batin,
            text: 'Beside me works the Halak, who protects the health of the whole village. Both of us are usually chosen from the men over thirty: family men who can carry responsibility.' }
        ],
        // Played on the map the first time the site is finished.
        outro: [
          m('You followed the old sea road, and three treasures have returned to the Spirit Archive: the Journey from Johor, Batin and Halak, and the Orang Asli. Open the Archive to read them.', 'speak')
        ],
        reward: {
          title: 'The Old Sea Route Sailed',
          text: 'You followed the elders\' sea road from Johor Lama to Pulau Carey. The Journey from Johor, Batin & Halak and The Orang Asli now rest in the Spirit Archive.',
          statsText: (s) => s.coconuts ? 'You brought ' + s.coconuts + ' coconut bundle' + (s.coconuts === 1 ? '' : 's') + ' to the village.' : '',
          images: [S.johor.sampan, S.johor.routeMap]
        }
      }
    ],

    // Escape from Johor: the stop cards between each stretch of sea (museum board text).
    johorJourney: {
      start: {
        name: 'Johor Lama',
        text: 'Elders tell that the Mah Meri once lived at Johor Lama, also called Kota Linggi. When the late Sultan Mahmud died, his people scattered in every direction to escape robbers and pirates.'
      },
      stops: [
        { name: 'Batu Pahat', text: 'Some families fled overland; others followed the coast of the Straits of Malacca. The beaches of Batu Pahat were one of their first resting places.' },
        { name: 'Muar', text: '"Mah" means people and "Meri" means forest: the forest people. Living by the sea as fishermen, they also became known as the sea people.' },
        { name: 'Melaka', text: 'Researchers place the Mah Meri in the Senoi group of the Orang Asli. Their speech is of the Mon-Khmer family, while their culture is close to that of the Proto-Malay.' },
        { name: 'Kuala Linggi', text: 'Wherever they rested, they kept their beliefs: the forest and the sea have souls, and the ancestor spirits, the Moyang, can bring good or harm.' },
        { name: 'Sungai Sepang', text: 'The journey went on past Kuala Sungai Lukut, Sungai Sepang and Sungai Rawang. A small group travelled by way of Ulu Chuchuh and Bukit Bangkong towards Tanjung Sepat.' },
        { name: 'Pulau Carey', text: 'Journey\'s end. A small group settled at Tanjung Sepat, Pulau Carey and Port Klang. Today most Mah Meri live in villages on Pulau Carey, between the mangroves and the sea.' }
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
})();
